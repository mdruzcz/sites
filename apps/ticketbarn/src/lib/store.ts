import "server-only";
import { getDb, q, q1, type Sql } from "./db";
import { computeTotals } from "./fees";
import { randomCode } from "./util";
import { checkInTicket } from "./scan";
import { ORGANIZER_COLS, type EventRow, type Order, type OrderItem, type Organizer, type PromoCode, type SessionAvail, type SessionRow, type Ticket, type TicketType } from "./types";

/** Minutes a basket is held while the buyer checks out. */
export const HOLD_MINUTES = 10;

/** An order uses up inventory when it is paid, or pending and its hold has not run out. */
const LIVE = "(o.status = 'paid' or (o.status = 'pending' and o.expires_at > now()))";

const SOLD_IN_SESSION = `coalesce((
  select sum(oi.qty * tt.admits) from ticketbarn_order_items oi
  join ticketbarn_orders o on o.id = oi.order_id
  join ticketbarn_ticket_types tt on tt.id = oi.ticket_type_id
  where oi.session_id = s.id and tt.counts_capacity and ${LIVE}), 0)`;

// ---------------------------------------------------------------- reading

export interface EventCard extends EventRow { organizer_name: string; organizer_slug: string; next_at: Date | null; last_at: Date | null; session_count: number; from_cents: number | null }

export async function listEvents(where = "e.status = 'published' and not e.hidden", params: unknown[] = []): Promise<EventCard[]> {
  return q<EventCard>(
    `select e.*, og.name as organizer_name, og.slug as organizer_slug,
       (select min(s.starts_at) from ticketbarn_sessions s where s.event_id = e.id and s.status = 'open' and s.starts_at > now()) as next_at,
       (select max(s.starts_at) from ticketbarn_sessions s where s.event_id = e.id and s.status = 'open') as last_at,
       (select count(*) from ticketbarn_sessions s where s.event_id = e.id and s.status = 'open' and s.starts_at > now())::int as session_count,
       (select min(t.price_cents) from ticketbarn_ticket_types t where t.event_id = e.id and t.active and t.kind <> 'addon')::int as from_cents
     from ticketbarn_events e join ticketbarn_organizers og on og.id = e.organizer_id
     where ${where} order by next_at asc nulls last, e.created_at desc`,
    params,
  );
}

export async function getEventBySlug(slug: string): Promise<{ event: EventRow; organizer: Organizer; types: TicketType[] } | null> {
  const event = await q1<EventRow>("select * from ticketbarn_events where slug = $1", [slug]);
  if (!event) return null;
  const organizer = (await q1<Organizer>(`select ${ORGANIZER_COLS} from ticketbarn_organizers where id = $1`, [event.organizer_id]))!;
  const types = await getTicketTypes(event.id);
  return { event, organizer, types };
}

export async function getTicketTypes(eventId: string, activeOnly = true): Promise<TicketType[]> {
  return q<TicketType>(`select * from ticketbarn_ticket_types where event_id = $1 ${activeOnly ? "and active" : ""} order by sort, name`, [eventId]);
}

export async function getSessions(eventId: string, upcomingOnly = true, run: Sql = q): Promise<SessionAvail[]> {
  return run<SessionAvail>(
    `select s.*, greatest(0, s.capacity - ${SOLD_IN_SESSION})::int as remaining
     from ticketbarn_sessions s
     where s.event_id = $1 ${upcomingOnly ? "and s.status = 'open' and coalesce(s.ends_at, s.starts_at + interval '1 hour') > now()" : ""}
     order by s.starts_at`,
    [eventId],
  );
}

/** For each ticket type: how many more can be sold, given the chosen session (or none). */
export async function typeRemaining(eventId: string, sessionId: string | null, types: TicketType[], run: Sql = q): Promise<Record<string, number>> {
  const sold = await run<{ ticket_type_id: string; in_session: number; overall: number }>(
    `select oi.ticket_type_id,
       coalesce(sum(oi.qty) filter (where oi.session_id = $2::uuid), 0)::int as in_session,
       coalesce(sum(oi.qty), 0)::int as overall
     from ticketbarn_order_items oi join ticketbarn_orders o on o.id = oi.order_id
     where o.event_id = $1 and ${LIVE} group by 1`,
    [eventId, sessionId],
  );
  const by = new Map(sold.map((r) => [r.ticket_type_id, r]));
  let sessionLeft = Infinity;
  if (sessionId) {
    const s = await run<{ remaining: number }>(`select greatest(0, s.capacity - ${SOLD_IN_SESSION})::int as remaining from ticketbarn_sessions s where s.id = $1`, [sessionId]);
    sessionLeft = s[0]?.remaining ?? 0;
  }
  const out: Record<string, number> = {};
  for (const t of types) {
    const s = by.get(t.id);
    let left = Infinity;
    if (t.kind !== "pass" && t.counts_capacity) left = Math.min(left, Math.floor(sessionLeft / Math.max(1, t.admits)));
    if (t.per_session_limit != null && t.kind !== "pass") left = Math.min(left, t.per_session_limit - (s?.in_session ?? 0));
    if (t.quantity_total != null) left = Math.min(left, t.quantity_total - (s?.overall ?? 0));
    out[t.id] = left === Infinity ? 9999 : Math.max(0, left);
  }
  return out;
}

// ---------------------------------------------------------------- buying

export interface CartLine { typeId: string; qty: number }
export type OrderResult = { ok: true; order: Order } | { ok: false; error: string };

/** Reserve tickets for HOLD_MINUTES. Runs in one transaction so two buyers cannot take the last place. */
export async function createOrder(input: { eventId: string; sessionId: string | null; lines: CartLine[]; source?: string | null }): Promise<OrderResult> {
  const lines = input.lines.filter((l) => Number.isInteger(l.qty) && l.qty > 0);
  if (!lines.length) return { ok: false, error: "Choose at least one ticket." };
  const db = await getDb();
  return db.tx<OrderResult>(async (t) => {
    // Lock the event row: every order for this event is checked one at a time.
    const [event] = await t<EventRow>("select * from ticketbarn_events where id = $1 and status = 'published' for update", [input.eventId]);
    if (!event) return { ok: false, error: "This event is not on sale." };
    const types = await t<TicketType>("select * from ticketbarn_ticket_types where event_id = $1 and active", [event.id]);
    const chosen = lines.map((l) => ({ line: l, type: types.find((x) => x.id === l.typeId) }));
    if (chosen.some((c) => !c.type)) return { ok: false, error: "One of those tickets is no longer available." };
    const now = Date.now();
    for (const { type } of chosen) {
      if (type!.sales_start && new Date(type!.sales_start).getTime() > now) return { ok: false, error: `${type!.name} is not on sale yet.` };
      if (type!.sales_end && new Date(type!.sales_end).getTime() <= now) return { ok: false, error: `${type!.name} is no longer on sale.` };
    }
    const needsSession = chosen.some((c) => c.type!.kind !== "pass");

    let sessionId: string | null = null;
    if (needsSession) {
      if (!input.sessionId) return { ok: false, error: "Choose a date and time first." };
      const [s] = await t<SessionRow>("select * from ticketbarn_sessions where id = $1 and event_id = $2 and status = 'open' and coalesce(ends_at, starts_at + interval '1 hour') > now()", [input.sessionId, event.id]);
      if (!s) return { ok: false, error: "That time is no longer available." };
      sessionId = s.id;
    }

    const left = await typeRemaining(event.id, sessionId, types, t);
    let seats = 0;
    for (const { line, type } of chosen) {
      if (line.qty > type!.max_per_order) return { ok: false, error: `Limit of ${type!.max_per_order} per order for ${type!.name}.` };
      if (line.qty > left[type!.id]) return { ok: false, error: left[type!.id] > 0 ? `Only ${left[type!.id]} left for ${type!.name}.` : `${type!.name} is sold out for this time.` };
      if (type!.kind !== "pass" && type!.counts_capacity) seats += line.qty * type!.admits;
    }
    if (sessionId && seats > 0) {
      const [s] = await t<{ remaining: number }>(`select greatest(0, s.capacity - ${SOLD_IN_SESSION})::int as remaining from ticketbarn_sessions s where s.id = $1`, [sessionId]);
      if (seats > s.remaining) return { ok: false, error: s.remaining > 0 ? `Only ${s.remaining} places left at that time.` : "That time just sold out. Please pick another." };
    }

    const totals = computeTotals(chosen.map((c) => ({ priceCents: c.type!.price_cents, qty: c.line.qty })), { feeMode: event.fee_mode, taxBp: event.tax_bp });
    const [order] = await t<Order>(
      `insert into ticketbarn_orders (ref, access_token, event_id, session_id, subtotal_cents, discount_cents, tax_cents, buyer_fee_cents, total_cents, platform_fee_cents, processing_fee_cents, payout_cents, source, expires_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13, now() + interval '${HOLD_MINUTES} minutes') returning *`,
      ["TB-" + randomCode(6), randomCode(24), event.id, sessionId, totals.subtotalCents, 0, totals.taxCents, totals.buyerFeeCents, totals.totalCents, totals.platformFeeCents, totals.processingFeeCents, totals.payoutCents, input.source && /^[a-z0-9_-]{1,40}$/i.test(input.source) ? input.source.toLowerCase() : null],
    );
    for (const { line, type } of chosen) {
      await t("insert into ticketbarn_order_items (order_id, ticket_type_id, session_id, qty, unit_price_cents) values ($1,$2,$3,$4,$5)", [order.id, type!.id, type!.kind === "pass" ? null : sessionId, line.qty, type!.price_cents]);
    }
    return { ok: true, order };
  });
}

export interface OrderView { order: Order; items: OrderItem[]; tickets: (Ticket & { type_name: string; admits: number; kind: string })[]; event: EventRow; organizer: Organizer; session: SessionRow | null }

export async function getOrder(ref: string, token: string | null): Promise<OrderView | null> {
  const order = await q1<Order>("select * from ticketbarn_orders where ref = $1", [ref.toUpperCase()]);
  if (!order || (token !== null && order.access_token !== token)) return null;
  return orderView(order);
}

export async function orderView(order: Order): Promise<OrderView> {
  const items = await q<OrderItem>("select oi.*, tt.name, tt.kind, tt.admits from ticketbarn_order_items oi join ticketbarn_ticket_types tt on tt.id = oi.ticket_type_id where oi.order_id = $1 order by tt.sort", [order.id]);
  const tickets = await q<OrderView["tickets"][number]>("select tk.*, tt.name as type_name, tt.admits, tt.kind from ticketbarn_tickets tk join ticketbarn_ticket_types tt on tt.id = tk.ticket_type_id where tk.order_id = $1 order by tt.sort, tk.code", [order.id]);
  const event = (await q1<EventRow>("select * from ticketbarn_events where id = $1", [order.event_id]))!;
  const organizer = (await q1<Organizer>(`select ${ORGANIZER_COLS} from ticketbarn_organizers where id = $1`, [event.organizer_id]))!;
  const session = order.session_id ? await q1<SessionRow>("select * from ticketbarn_sessions where id = $1", [order.session_id]) : null;
  return { order, items, tickets, event, organizer, session };
}

/** Apply (or clear, with an empty code) a promo code on a pending order and re-price it. */
export async function applyPromo(ref: string, token: string, code: string): Promise<{ ok: true; order: Order } | { ok: false; error: string }> {
  const db = await getDb();
  return db.tx(async (t) => {
    const [order] = await t<Order>("select * from ticketbarn_orders where ref = $1 and access_token = $2 for update", [ref, token]);
    if (!order || order.status !== "pending" || new Date(order.expires_at) < new Date()) return { ok: false as const, error: "This basket has expired." };
    const [event] = await t<EventRow>("select * from ticketbarn_events where id = $1", [order.event_id]);
    const items = await t<{ qty: number; unit_price_cents: number }>("select qty, unit_price_cents from ticketbarn_order_items where order_id = $1", [order.id]);
    const subtotal = items.reduce((s, i) => s + i.qty * i.unit_price_cents, 0);
    let discount = 0;
    let applied: string | null = null;
    const wanted = code.trim().toUpperCase();
    if (wanted) {
      const [p] = await t<PromoCode>("select * from ticketbarn_promo_codes where event_id = $1 and upper(code) = $2 and active", [event.id, wanted]);
      if (!p || (p.expires_at && new Date(p.expires_at) < new Date())) return { ok: false as const, error: "That code is not valid for this event." };
      if (p.max_uses != null) {
        const [u] = await t<{ n: number }>("select count(*)::int as n from ticketbarn_orders where event_id = $1 and upper(promo_code) = $2 and status = 'paid'", [event.id, wanted]);
        if (u.n >= p.max_uses) return { ok: false as const, error: "That code has been fully used." };
      }
      discount = p.kind === "percent" ? Math.round((subtotal * p.value) / 100) : Math.min(p.value, subtotal);
      applied = p.code;
    }
    const tot = computeTotals(items.map((i) => ({ priceCents: i.unit_price_cents, qty: i.qty })), { feeMode: event.fee_mode, taxBp: event.tax_bp, discountCents: discount });
    const [updated] = await t<Order>(
      "update ticketbarn_orders set promo_code = $2, discount_cents = $3, tax_cents = $4, buyer_fee_cents = $5, total_cents = $6, platform_fee_cents = $7, processing_fee_cents = $8, payout_cents = $9 where id = $1 returning *",
      [order.id, applied, tot.discountCents, tot.taxCents, tot.buyerFeeCents, tot.totalCents, tot.platformFeeCents, tot.processingFeeCents, tot.payoutCents],
    );
    return { ok: true as const, order: updated };
  });
}

export async function setBuyer(orderId: string, b: { name: string; email: string; phone: string; optIn: boolean; answers?: Record<string, string>; waiver?: boolean }): Promise<void> {
  await q("update ticketbarn_orders set buyer_name = $2, buyer_email = $3, buyer_phone = $4, marketing_opt_in = $5, answers = $6::jsonb, waiver_accepted = $7 where id = $1", [orderId, b.name, b.email.toLowerCase(), b.phone, b.optIn, JSON.stringify(b.answers ?? {}), !!b.waiver]);
}

/** Mark an order paid and issue its tickets. Safe to call twice (webhook + redirect). */
export async function completeOrder(orderId: string, provider: string, paymentRef: string): Promise<{ order: Order; fresh: boolean } | null> {
  const db = await getDb();
  return db.tx(async (t) => {
    const [order] = await t<Order>("select * from ticketbarn_orders where id = $1 for update", [orderId]);
    if (!order) return null;
    if (order.status === "paid") return { order, fresh: false };
    if (order.status !== "pending") return null;
    const [paid] = await t<Order>("update ticketbarn_orders set status = 'paid', paid_at = now(), payment_provider = $2, payment_ref = $3 where id = $1 returning *", [orderId, provider, paymentRef]);
    const items = await t<{ ticket_type_id: string; session_id: string | null; qty: number }>("select ticket_type_id, session_id, qty from ticketbarn_order_items where order_id = $1", [orderId]);
    for (const it of items) {
      for (let i = 0; i < it.qty; i++) {
        await t("insert into ticketbarn_tickets (code, order_id, event_id, session_id, ticket_type_id) values ($1,$2,$3,$4,$5)", [randomCode(12), orderId, order.event_id, it.session_id, it.ticket_type_id]);
      }
    }
    return { order: paid, fresh: true };
  });
}

export async function cancelPending(ref: string, token: string): Promise<void> {
  await q("update ticketbarn_orders set status = 'cancelled' where ref = $1 and access_token = $2 and status = 'pending'", [ref, token]);
}

// ---------------------------------------------------------------- the door

export interface ScanResult {
  result: "ok" | "already" | "wrong_day" | "void" | "not_found";
  message: string;
  ticket?: { code: string; type: string; admits: number; kind: string; buyer: string; ref: string; sessionAt: Date | null; lastAt: Date | null; count: number };
}

/** Kept for older callers: a scanning-link check-in. New code calls checkInTicket in scan.ts, which also logs who scanned. */
export async function checkIn(eventId: string, rawCode: string, force = false): Promise<ScanResult> {
  return checkInTicket(eventId, rawCode, { force, by: { via: "link" } });
}

export async function getTicket(code: string) {
  return q1<Ticket & { type: string; admits: number; kind: string; buyer: string; ref: string; access_token: string; order_status: string }>(
    `select tk.*, tt.name as type, tt.admits, tt.kind, o.buyer_name as buyer, o.ref, o.access_token, o.status as order_status
     from ticketbarn_tickets tk join ticketbarn_ticket_types tt on tt.id = tk.ticket_type_id join ticketbarn_orders o on o.id = tk.order_id where tk.code = $1`,
    [code.toUpperCase()],
  );
}

// ---------------------------------------------------------------- self-serve changes

/** Hours before the entry time after which a guest can no longer move their own tickets. */
export const RESCHEDULE_CUTOFF_HOURS = 2;

export function beforeMoveCutoff(startsAt: Date | string): boolean {
  return new Date(startsAt).getTime() - Date.now() > RESCHEDULE_CUTOFF_HOURS * 3600000;
}

/** Move a paid, unused timed order to another session of the same event. */
export async function rescheduleOrder(ref: string, token: string, newSessionId: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const db = await getDb();
  return db.tx(async (t) => {
    const [order] = await t<Order>("select * from ticketbarn_orders where ref = $1 and access_token = $2", [ref, token]);
    if (!order || order.status !== "paid" || !order.session_id) return { ok: false as const, error: "This order cannot be moved." };
    await t("select id from ticketbarn_events where id = $1 for update", [order.event_id]);
    if (order.session_id === newSessionId) return { ok: false as const, error: "That is the time you already have." };
    const [cur] = await t<SessionRow>("select * from ticketbarn_sessions where id = $1", [order.session_id]);
    if (new Date(cur.starts_at).getTime() - Date.now() < RESCHEDULE_CUTOFF_HOURS * 3600000) return { ok: false as const, error: `Changes close ${RESCHEDULE_CUTOFF_HOURS} hours before your entry time. Please contact the organizer.` };
    const [used] = await t<{ n: number }>("select coalesce(sum(checkin_count), 0)::int as n from ticketbarn_tickets where order_id = $1 and session_id is not null", [order.id]);
    if (used.n > 0) return { ok: false as const, error: "These tickets have already been scanned." };
    const [next] = await t<SessionRow>("select * from ticketbarn_sessions where id = $1 and event_id = $2 and status = 'open' and starts_at > now()", [newSessionId, order.event_id]);
    if (!next) return { ok: false as const, error: "That time is not available." };
    const items = await t<{ ticket_type_id: string; qty: number }>("select ticket_type_id, qty from ticketbarn_order_items where order_id = $1 and session_id is not null", [order.id]);
    const types = await t<TicketType>("select * from ticketbarn_ticket_types where event_id = $1", [order.event_id]);
    const left = await typeRemaining(order.event_id, next.id, types, t);
    let seats = 0;
    for (const it of items) {
      const ty = types.find((x) => x.id === it.ticket_type_id)!;
      if (ty.per_session_limit != null && it.qty > left[ty.id]) return { ok: false as const, error: `${ty.name} is not available at that time.` };
      if (ty.counts_capacity) seats += it.qty * ty.admits;
    }
    const [room] = await t<{ remaining: number }>(`select greatest(0, s.capacity - ${SOLD_IN_SESSION})::int as remaining from ticketbarn_sessions s where s.id = $1`, [next.id]);
    if (seats > room.remaining) return { ok: false as const, error: room.remaining > 0 ? `Only ${room.remaining} places left at that time.` : "That time is sold out." };
    await t("update ticketbarn_orders set session_id = $2 where id = $1", [order.id, next.id]);
    await t("update ticketbarn_order_items set session_id = $2 where order_id = $1 and session_id is not null", [order.id, next.id]);
    await t("update ticketbarn_tickets set session_id = $2 where order_id = $1 and session_id is not null", [order.id, next.id]);
    return { ok: true as const };
  });
}

/**
 * Send one ticket to someone else. The old QR code stops working and a new one is issued,
 * so a forwarded screenshot of the old ticket cannot be used as well.
 */
export async function transferTicket(code: string, orderToken: string, name: string, email: string): Promise<{ ok: true; code: string; event: EventRow; from: string } | { ok: false; error: string }> {
  const db = await getDb();
  return db.tx(async (t) => {
    const [tk] = await t<Ticket & { access_token: string; order_status: string; buyer: string }>(
      "select tk.*, o.access_token, o.status as order_status, o.buyer_name as buyer from ticketbarn_tickets tk join ticketbarn_orders o on o.id = tk.order_id where tk.code = $1 for update of tk",
      [code.toUpperCase()],
    );
    if (!tk || tk.access_token !== orderToken) return { ok: false as const, error: "Ticket not found." };
    if (tk.status !== "valid" || tk.order_status !== "paid") return { ok: false as const, error: "This ticket is not valid, so it cannot be sent." };
    if (tk.checkin_count > 0) return { ok: false as const, error: "This ticket has already been scanned." };
    const fresh = randomCode(12);
    await t("update ticketbarn_tickets set code = $2, holder_name = $3, holder_email = $4 where id = $1", [tk.id, fresh, name, email.toLowerCase()]);
    const [event] = await t<EventRow>("select * from ticketbarn_events where id = $1", [tk.event_id]);
    return { ok: true as const, code: fresh, event, from: tk.buyer };
  });
}

export async function getOrganizerBySlug(slug: string): Promise<Organizer | null> {
  return q1<Organizer>(`select ${ORGANIZER_COLS} from ticketbarn_organizers where slug = $1`, [slug]);
}

/** Count a visit that arrived through one of the organizer's tracking links. */
export async function countVisit(eventId: string, code: string): Promise<void> {
  if (!/^[a-z0-9_-]{1,40}$/i.test(code)) return;
  await q("update ticketbarn_tracking_links set visits = visits + 1 where event_id = $1 and code = $2", [eventId, code.toLowerCase()]);
}

/** Ticket types whose sale window has not closed (an ended early-bird price drops off the page). */
export function stillSelling(types: TicketType[]): TicketType[] {
  const now = Date.now();
  return types.filter((t) => !t.sales_end || new Date(t.sales_end).getTime() > now);
}
