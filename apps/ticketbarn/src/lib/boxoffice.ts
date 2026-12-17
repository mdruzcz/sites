import "server-only";
import { getDb, q, q1 } from "./db";
import { BOX_OFFICE_FEE_CENTS } from "./fees";
import { LIVE, UUID, todayRange } from "./organizer";
import QRCode from "qrcode";
import { checkInTicket, type ScanBy } from "./scan";
import { siteUrl } from "./site";
import { sendOrderConfirmation } from "./email";
import { createOrder, getSessions, orderView, typeRemaining } from "./store";
import { isEmail, randomCode } from "./util";
import type { EventRow, Order, SessionAvail, SessionRow, TicketType } from "./types";

/**
 * Box office: tickets sold in person from the dashboard.
 *
 *  - "cash" and "terminal" sales are channel 'door'. The organizer collects the money themselves,
 *    so these never appear in a Ticketbarn remittance.
 *  - "comp" tickets are channel 'comp' and always free.
 *  - Capacity is checked exactly like an online order: the event row is locked, then each
 *    ticket type's remaining count and the session's remaining places are checked.
 */
export type DoorPayment = "cash" | "terminal" | "comp";
export const DOOR_PAYMENTS: DoorPayment[] = ["cash", "terminal", "comp"];
export const MAX_DOOR_QTY = 50;

/** Same sum store.ts uses: places taken in a session by paid orders and live holds. */
const SOLD_IN_SESSION = `coalesce((
  select sum(oi.qty * tt.admits) from ticketbarn_order_items oi
  join ticketbarn_orders o on o.id = oi.order_id
  join ticketbarn_ticket_types tt on tt.id = oi.ticket_type_id
  where oi.session_id = s.id and tt.counts_capacity and ${LIVE}), 0)`;

/** Open sessions from the start of today (event time) onward, and the one a door sale most likely belongs to. */
export async function doorSessions(event: EventRow): Promise<{ sessions: SessionAvail[]; defaultId: string | null }> {
  const [from] = todayRange(event.timezone);
  const start = new Date(from).getTime();
  const sessions = (await getSessions(event.id, false)).filter((s) => s.status === "open" && new Date(s.starts_at).getTime() >= start).slice(0, 80);
  // The session running now (started within the last two hours) or else the next one to start.
  const now = Date.now();
  const current = [...sessions].reverse().find((s) => { const t = new Date(s.starts_at).getTime(); return t <= now && t > now - 2 * 3600000; });
  const next = sessions.find((s) => new Date(s.starts_at).getTime() > now);
  return { sessions, defaultId: (current ?? next ?? sessions[0])?.id ?? null };
}

export interface DoorTotals { cash: { tickets: number; cents: number; sales: number }; terminal: { tickets: number; cents: number; sales: number }; comp: { tickets: number; cents: number; sales: number } }
/** Today's in-person sales for an event, split by how they were paid. */
export async function doorTotals(event: EventRow): Promise<DoorTotals> {
  const [from, to] = todayRange(event.timezone);
  const rows = await q<{ provider: string; sales: number; cents: number; tickets: number }>(
    `select coalesce(o.payment_provider, '') as provider, count(*)::int as sales, coalesce(sum(o.total_cents), 0)::int as cents,
       coalesce(sum((select coalesce(sum(oi.qty), 0) from ticketbarn_order_items oi where oi.order_id = o.id)), 0)::int as tickets
     from ticketbarn_orders o
     where o.event_id = $1 and o.channel in ('door', 'comp') and o.status = 'paid' and o.paid_at >= $2 and o.paid_at < $3
     group by coalesce(o.payment_provider, '')`,
    [event.id, from, to],
  );
  const pick = (p: string) => { const r = rows.find((x) => x.provider === p); return { tickets: r?.tickets ?? 0, cents: r?.cents ?? 0, sales: r?.sales ?? 0 }; };
  return { cash: pick("cash"), terminal: pick("terminal"), comp: pick("comp") };
}

export interface DoorSaleRow { ref: string; paid_at: Date; buyer_name: string; channel: string; payment_provider: string | null; total_cents: number; tickets: number }
export async function recentDoorSales(event: EventRow): Promise<DoorSaleRow[]> {
  const [from] = todayRange(event.timezone);
  return q<DoorSaleRow>(
    `select o.ref, o.paid_at, o.buyer_name, o.channel, o.payment_provider, o.total_cents,
       (select coalesce(sum(oi.qty), 0) from ticketbarn_order_items oi where oi.order_id = o.id)::int as tickets
     from ticketbarn_orders o
     where o.event_id = $1 and o.channel in ('door', 'comp') and o.status = 'paid' and o.paid_at >= $2
     order by o.paid_at desc limit 12`,
    [event.id, from],
  );
}

export interface DoorSaleInput {
  eventId: string; sessionId: string | null; lines: { typeId: string; qty: number }[]; payment: DoorPayment;
  buyer: { name: string; email: string; phone: string };
  /** The team member who made the sale; null when the organizer sold it from the dashboard. */
  staffId?: string | null;
}
export type DoorSaleResult =
  | { ok: true; order: Order; tickets: { code: string; type: string; admits: number }[] }
  | { ok: false; error: string };

/** Sell (or comp) tickets in person. One transaction, same capacity rules as the online checkout. */
export async function sellAtDoor(input: DoorSaleInput): Promise<DoorSaleResult> {
  const lines = input.lines.filter((l) => Number.isInteger(l.qty) && l.qty > 0);
  if (!lines.length) return { ok: false, error: "Add at least one ticket." };
  if (lines.some((l) => l.qty > MAX_DOOR_QTY)) return { ok: false, error: `That is more than ${MAX_DOOR_QTY} of one ticket in a single sale. Split it into two sales.` };
  if (!DOOR_PAYMENTS.includes(input.payment)) return { ok: false, error: "Choose how they are paying." };
  const comp = input.payment === "comp";
  const db = await getDb();
  return db.tx<DoorSaleResult>(async (t) => {
    // Lock the event row: online orders and door sales for this event are checked one at a time.
    const [event] = await t<EventRow>("select * from ticketbarn_events where id = $1 for update", [input.eventId]);
    if (!event) return { ok: false, error: "We could not find that event." };
    const types = await t<TicketType>("select * from ticketbarn_ticket_types where event_id = $1 and active", [event.id]);
    const chosen = lines.map((l) => ({ line: l, type: types.find((x) => x.id === l.typeId) }));
    if (chosen.some((c) => !c.type)) return { ok: false, error: "One of those tickets is no longer available." };
    const needsSession = chosen.some((c) => c.type!.kind !== "pass");

    let sessionId: string | null = null;
    if (needsSession) {
      if (!input.sessionId || !UUID.test(input.sessionId)) return { ok: false, error: "Choose the date and time these tickets are for." };
      const [s] = await t<SessionRow>("select * from ticketbarn_sessions where id = $1 and event_id = $2 and status = 'open'", [input.sessionId, event.id]);
      if (!s) return { ok: false, error: "That date is not open for sales." };
      sessionId = s.id;
    }

    const left = await typeRemaining(event.id, sessionId, types, t);
    let seats = 0;
    for (const { line, type } of chosen) {
      if (line.qty > left[type!.id]) return { ok: false, error: left[type!.id] > 0 ? `Only ${left[type!.id]} left for ${type!.name}.` : `${type!.name} is sold out for this time.` };
      if (type!.kind !== "pass" && type!.counts_capacity) seats += line.qty * type!.admits;
    }
    if (sessionId && seats > 0) {
      const [s] = await t<{ remaining: number }>(`select greatest(0, s.capacity - ${SOLD_IN_SESSION})::int as remaining from ticketbarn_sessions s where s.id = $1`, [sessionId]);
      if (seats > s.remaining) return { ok: false, error: s.remaining > 0 ? `Only ${s.remaining} places left at that time.` : "That time is full." };
    }

    const price = (tt: TicketType) => (comp ? 0 : tt.price_cents);
    const subtotal = chosen.reduce((sum, c) => sum + price(c.type!) * c.line.qty, 0);
    const paidTickets = chosen.reduce((sum, c) => sum + (price(c.type!) > 0 ? c.line.qty : 0), 0);
    const tax = comp ? 0 : Math.round((subtotal * event.tax_bp) / 10000);
    const total = subtotal + tax;
    const platform = comp ? 0 : Math.min(total, BOX_OFFICE_FEE_CENTS * paidTickets);
    const ref = "TB-" + randomCode(6);

    const [order] = await t<Order>(
      `insert into ticketbarn_orders (ref, access_token, event_id, session_id, status, buyer_name, buyer_email, buyer_phone,
         subtotal_cents, discount_cents, tax_cents, buyer_fee_cents, total_cents, platform_fee_cents, processing_fee_cents, payout_cents,
         payment_provider, payment_ref, channel, expires_at, paid_at, sold_by_staff_id)
       values ($1,$2,$3,$4,'paid',$5,$6,$7,$8,0,$9,0,$10,$11,0,$12,$13,$14,$15, now(), now(), $16) returning *`,
      [ref, randomCode(24), event.id, sessionId, input.buyer.name, input.buyer.email, input.buyer.phone, subtotal, tax, total, platform, total - platform,
        input.payment, "door-" + ref, comp ? "comp" : "door", input.staffId ?? null],
    );
    const tickets: { code: string; type: string; admits: number }[] = [];
    for (const { line, type } of chosen) {
      const itemSession = type!.kind === "pass" ? null : sessionId;
      await t("insert into ticketbarn_order_items (order_id, ticket_type_id, session_id, qty, unit_price_cents) values ($1,$2,$3,$4,$5)", [order.id, type!.id, itemSession, line.qty, price(type!)]);
      for (let i = 0; i < line.qty; i++) {
        const code = randomCode(12);
        await t("insert into ticketbarn_tickets (code, order_id, event_id, session_id, ticket_type_id) values ($1,$2,$3,$4,$5)", [code, order.id, event.id, itemSession, type!.id]);
        tickets.push({ code, type: type!.name, admits: type!.admits });
      }
    }
    return { ok: true, order, tickets };
  });
}

// ---------------------------------------------------------------- customer pays on their own phone

/** Orders started at the gate for the guest to pay on their phone are tagged with this source. */
export const PHONE_SOURCE = "box-office";

/**
 * A normal online checkout hold (same fees, same 10 minute hold, same capacity rules),
 * tagged as a box office sale so the gate can follow it and the organizer sees who started it.
 */
export async function startPhoneSale(input: { eventId: string; sessionId: string | null; lines: { typeId: string; qty: number }[]; staffId: string | null }):
  Promise<{ ok: true; order: Order } | { ok: false; error: string }> {
  const lines = input.lines.filter((l) => Number.isInteger(l.qty) && l.qty > 0);
  if (lines.some((l) => l.qty > MAX_DOOR_QTY)) return { ok: false, error: `That is more than ${MAX_DOOR_QTY} of one ticket in a single sale.` };
  const r = await createOrder({ eventId: input.eventId, sessionId: input.sessionId && UUID.test(input.sessionId) ? input.sessionId : null, lines, source: PHONE_SOURCE });
  if (!r.ok) return r;
  if (r.order.total_cents <= 0) {
    await q("update ticketbarn_orders set status = 'cancelled' where id = $1 and status = 'pending'", [r.order.id]);
    return { ok: false, error: "These tickets are free. Issue them with Cash instead, no phone payment needed." };
  }
  if (input.staffId) await q("update ticketbarn_orders set sold_by_staff_id = $2 where id = $1", [r.order.id, input.staffId]);
  return { ok: true, order: r.order };
}

export interface PhoneSaleStatus {
  status: "pending" | "paid" | "expired" | "cancelled";
  secondsLeft: number;
  tickets: { code: string; type: string; admits: number }[];
}
/**
 * Where a phone payment stands. Only for an order that started at the gate, for this event,
 * and (for a team member) one they started themselves.
 */
export async function phoneSaleStatus(eventId: string, ref: string, staffId: string | null): Promise<PhoneSaleStatus | null> {
  const o = await q1<{ id: string; status: string; secs: number }>(
    `select id, status, greatest(0, extract(epoch from (expires_at - now())))::int as secs from ticketbarn_orders
     where ref = $1 and event_id = $2 and source = $3 and ($4::uuid is null or sold_by_staff_id = $4::uuid)`,
    [ref.toUpperCase().slice(0, 20), eventId, PHONE_SOURCE, staffId],
  );
  if (!o) return null;
  if (o.status === "paid") {
    const tickets = await q<{ code: string; type: string; admits: number }>(
      "select tk.code, tt.name as type, tt.admits from ticketbarn_tickets tk join ticketbarn_ticket_types tt on tt.id = tk.ticket_type_id where tk.order_id = $1 order by tt.sort, tk.code",
      [o.id],
    );
    return { status: "paid", secondsLeft: 0, tickets };
  }
  if (o.status === "pending" && o.secs > 0) return { status: "pending", secondsLeft: o.secs, tickets: [] };
  return { status: o.status === "cancelled" ? "cancelled" : "expired", secondsLeft: 0, tickets: [] };
}

/** Let the places go if the guest changes their mind. Paid orders are never touched. */
export async function cancelPhoneSale(eventId: string, ref: string, staffId: string | null): Promise<boolean> {
  const rows = await q<{ id: string }>(
    `update ticketbarn_orders set status = 'cancelled' where ref = $1 and event_id = $2 and source = $3 and status = 'pending'
       and ($4::uuid is null or sold_by_staff_id = $4::uuid) returning id`,
    [ref.toUpperCase().slice(0, 20), eventId, PHONE_SOURCE, staffId],
  );
  return rows.length > 0;
}

// ---------------------------------------------------------------- today by team member (organizer only)

export interface TeamDayRow { who: string; staffId: string | null; sales: number; cashCents: number; terminalCents: number; compTickets: number; phoneSales: number; phoneCents: number }
/** Today's in-person sales for an event, one row per person who made them. For the organizer's box office tab. */
export async function teamDay(event: EventRow): Promise<TeamDayRow[]> {
  const [from, to] = todayRange(event.timezone);
  const rows = await q<{ staff_id: string | null; name: string | null; channel: string; provider: string | null; sales: number; cents: number; tickets: number }>(
    `select o.sold_by_staff_id as staff_id, st.name, o.channel, o.payment_provider as provider, count(*)::int as sales,
       coalesce(sum(o.total_cents), 0)::int as cents,
       coalesce(sum((select count(*) from ticketbarn_tickets tk where tk.order_id = o.id)), 0)::int as tickets
     from ticketbarn_orders o left join ticketbarn_staff st on st.id = o.sold_by_staff_id
     where o.event_id = $1 and o.status = 'paid' and o.paid_at >= $2 and o.paid_at < $3
       and (o.channel in ('door', 'comp') or o.source = $4)
     group by o.sold_by_staff_id, st.name, o.channel, o.payment_provider`,
    [event.id, from, to, PHONE_SOURCE],
  );
  const by = new Map<string, TeamDayRow>();
  for (const r of rows) {
    const key = r.staff_id ?? "";
    const row = by.get(key) ?? { who: r.staff_id ? r.name ?? "Removed member" : "You (dashboard)", staffId: r.staff_id, sales: 0, cashCents: 0, terminalCents: 0, compTickets: 0, phoneSales: 0, phoneCents: 0 };
    row.sales += r.sales;
    if (r.channel === "comp" || r.provider === "comp") row.compTickets += r.tickets;
    else if (r.channel === "door" && r.provider === "terminal") row.terminalCents += r.cents;
    else if (r.channel === "door") row.cashCents += r.cents;
    else { row.phoneSales += r.sales; row.phoneCents += r.cents; }
    by.set(key, row);
  }
  return [...by.values()].sort((a, b) => b.sales - a.sales);
}

// ---------------------------------------------------------------- after a sale (organizer and team)

export interface PhoneHold { ref: string; url: string; qr: string; totalCents: number; count: number; minutes: number }
/** What the gate shows the guest: a big QR code for the normal checkout page, and the same link as text. */
export async function phoneHoldView(order: Order): Promise<PhoneHold> {
  const url = `${siteUrl()}/checkout/${order.ref}?t=${order.access_token}`;
  const qr = await QRCode.toDataURL(url, { width: 560, margin: 1 });
  const n = await q1<{ n: number }>("select coalesce(sum(qty), 0)::int as n from ticketbarn_order_items where order_id = $1", [order.id]);
  return { ref: order.ref, url, qr, totalCents: order.total_cents, count: n?.n ?? 0, minutes: Math.max(1, Math.round((new Date(order.expires_at).getTime() - Date.now()) / 60000)) };
}

/** Orders made at the gate: cash, terminal, comps, and phone payments started there. staffId limits it to one member's own sales. */
const GATE_ORDER = `o.event_id = $1 and o.ref = $2 and (o.channel in ('door', 'comp') or o.source = '${PHONE_SOURCE}') and ($3::uuid is null or o.sold_by_staff_id = $3::uuid)`;

/** Check in every ticket on a sale just made at the gate. */
export async function checkInGateSale(eventId: string, ref: string, staffId: string | null, by: ScanBy): Promise<{ ok?: string; error?: string }> {
  const tickets = await q<{ code: string }>(
    `select tk.code from ticketbarn_tickets tk join ticketbarn_orders o on o.id = tk.order_id where ${GATE_ORDER} and o.status = 'paid' and tk.status = 'valid'`,
    [eventId, ref.toUpperCase().slice(0, 20), staffId],
  );
  if (!tickets.length) return { error: "We could not find those tickets." };
  let admitted = 0;
  for (const t of tickets) if ((await checkInTicket(eventId, t.code, { force: true, by })).result === "ok") admitted += 1;
  return admitted === tickets.length
    ? { ok: `Checked in ${admitted} ticket${admitted === 1 ? "" : "s"}.` }
    : { error: `Checked in ${admitted} of ${tickets.length}. Scan the rest at the gate.` };
}

/** Email the tickets from a gate sale to the guest. Only for cash, terminal and comp sales with no email yet on file. */
export async function emailGateSale(eventId: string, ref: string, staffId: string | null, email: string): Promise<{ ok?: string; error?: string }> {
  const to = email.trim().toLowerCase().slice(0, 200);
  if (!isEmail(to)) return { error: "That email does not look right." };
  const order = await q1<Order>(
    `update ticketbarn_orders o set buyer_email = $4 where ${GATE_ORDER} and o.channel in ('door', 'comp') and o.status = 'paid' and coalesce(o.buyer_email, '') in ('', $4) returning o.*`,
    [eventId, ref.toUpperCase().slice(0, 20), staffId, to],
  );
  if (!order) return { error: "These tickets already went to another email, or we could not find the sale." };
  try {
    await sendOrderConfirmation(await orderView(order));
  } catch {
    return { error: "We could not send the email. Show them the codes on screen instead." };
  }
  return { ok: `Tickets emailed to ${to}.` };
}
