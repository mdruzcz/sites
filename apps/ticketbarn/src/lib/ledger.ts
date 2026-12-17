import "server-only";
import { getDb, q, q1 } from "./db";
import { dayKey, todayKey, zonedToUtc } from "./util";

/**
 * The weekly ledger.
 *
 *  - Organizers on Stripe Connect (payout_mode "direct", the default) are paid by Stripe every
 *    Wednesday from their own Stripe balance. For them each week is a sales statement for their
 *    books ("direct" status); Ticketbarn sends nothing and marks nothing as sent.
 *  - The rest of this note is the staff-only fallback (payout_mode "weekly"), where Ticketbarn
 *    collects card money and remits it by hand.
 *
 *  - Settlement weeks run Monday to Sunday in America/Toronto.
 *  - Only ONLINE card orders move money through Ticketbarn. Door and comp sales never
 *    appear here (the organizer already holds that money).
 *  - sales        = organizer's share (payout_cents) of online orders PAID in the week
 *  - refunds      = organizer's share of online orders REFUNDED in the week
 *  - refund_costs = card processing on those refunds (the processor keeps its fee;
 *                   Ticketbarn waives its own $1)
 *  - net          = sales - refunds - refund_costs
 *  - A closed week is "scheduled" for the Wednesday after it ends, until Ticketbarn
 *    marks it sent (a row in ticketbarn_payouts), then it is "paid".
 *  - A closed week that nets to zero or less is "carried": nothing is sent and its balance
 *    comes off the next week that has money owing. That later week's `due` is its own net
 *    plus everything carried into it. When it is marked sent, the carried weeks are closed
 *    off too ("settled") with a zero-dollar row that points at the paying week.
 */
export const LEDGER_TZ = "America/Toronto";

const ONLINE = "o.channel = 'online' and coalesce(o.payment_provider, '') <> 'free' and o.paid_at is not null and o.status in ('paid', 'refunded')";

// ---------------------------------------------------------------- week maths

export function addDays(day: string, n: number): string {
  const d = new Date(day + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
/** Monday (YYYY-MM-DD, Toronto) of the settlement week an instant falls in. */
export function weekStartOf(at: Date | string): string {
  const day = dayKey(at, LEDGER_TZ);
  const dow = new Date(day + "T12:00:00Z").getUTCDay();
  return addDays(day, -((dow + 6) % 7));
}
export function isWeekStart(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + "T12:00:00Z");
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s && d.getUTCDay() === 1;
}
/** [first instant of the week, first instant of the next week). */
export function weekRange(start: string): [Date, Date] {
  return [zonedToUtc(start, "00:00", LEDGER_TZ), zonedToUtc(addDays(start, 7), "00:00", LEDGER_TZ)];
}
export const weekEnd = (start: string) => addDays(start, 6);          // Sunday
export const scheduledFor = (start: string) => addDays(start, 9);     // the Wednesday after
export function weekIsClosed(start: string, now = new Date()): boolean {
  return now.getTime() >= weekRange(start)[1].getTime();
}
/** "Mon, Dec 14" style label for a YYYY-MM-DD day. */
export function dayLabel(day: string, year = false): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric", year: year ? "numeric" : undefined }).format(new Date(day + "T12:00:00Z"));
}

// ---------------------------------------------------------------- shapes

export interface PayoutRow {
  id: string; organizer_id: string; period_start: string; period_end: string;
  sales_cents: number; refunds_cents: number; refund_costs_cents: number; net_cents: number;
  method: string; reference: string; note: string; paid_at: Date;
}

export interface LedgerLine {
  kind: "sale" | "refund";
  ref: string; at: Date; buyer: string; email: string; event_id: string; event_title: string; tickets: number;
  /** Signed: refunds are negative. */
  total_cents: number; tax_cents: number; discount_cents: number;
  platform_cents: number;     // Ticketbarn's fee on the order (0 on refund lines and on sales refunded later: waived)
  processing_cents: number;   // card processing on the order
  payout_cents: number;       // organizer's share, negative on refund lines
  cost_cents: number;         // refund lines only: processing not handed back (shown as a negative)
  net_cents: number;          // payout_cents + cost_cents
  later_refunded: boolean;    // sale lines only
}

export interface Totals {
  sales: number; refunds: number; refund_costs: number; net: number;
  gross: number; refunded_gross: number; tax: number; discounts: number; platform_fees: number; processing: number;
  orders: number; tickets: number; refund_count: number;
}

export type WeekStatus = "open" | "scheduled" | "paid" | "carried" | "settled" | "empty" | "direct";
export interface WeekSummary extends Totals {
  start: string; end: string; scheduled_for: string; status: WeekStatus; payout: PayoutRow | null;
  /** Scheduled weeks: what will actually be sent (net plus anything carried in). Paid weeks: what was sent. */
  due: number;
  /** Scheduled weeks: the earlier carried weeks whose balance is included in `due`. */
  absorbs: string[];
}
/** Method recorded on the zero-dollar row that closes off a carried week. */
export const CARRIED_METHOD = "Carried forward";
/** Method on the row that freezes a week Stripe paid, written when staff move an organizer to the hand-paid fallback. */
export const STRIPE_METHOD = "Paid by Stripe Connect";
export interface EventBreakdown extends Totals { event_id: string; event_title: string }
/** direct: the organizer is paid by Stripe Connect, so this is a sales statement, not a remittance. */
export interface Statement { week: WeekSummary; events: EventBreakdown[]; lines: LedgerLine[]; direct: boolean }

interface OrderRow {
  ref: string; event_id: string; event_title: string; buyer_name: string; buyer_email: string; status: string;
  paid_at: Date; refunded_at: Date | null; total_cents: number; tax_cents: number; discount_cents: number;
  platform_fee_cents: number; processing_fee_cents: number; payout_cents: number; tickets: number;
}

// ---------------------------------------------------------------- building blocks

async function onlineOrders(organizerId: string, range?: [Date, Date]): Promise<OrderRow[]> {
  return q<OrderRow>(
    `select o.ref, o.event_id, e.title as event_title, o.buyer_name, o.buyer_email, o.status, o.paid_at, o.refunded_at,
       o.total_cents, o.tax_cents, o.discount_cents, o.platform_fee_cents, o.processing_fee_cents, o.payout_cents,
       (select coalesce(sum(oi.qty), 0) from ticketbarn_order_items oi where oi.order_id = o.id)::int as tickets
     from ticketbarn_orders o join ticketbarn_events e on e.id = o.event_id
     where e.organizer_id = $1 and ${ONLINE}
       ${range ? "and ((o.paid_at >= $2 and o.paid_at < $3) or (o.refunded_at >= $2 and o.refunded_at < $3))" : ""}
     order by o.paid_at`,
    range ? [organizerId, range[0].toISOString(), range[1].toISOString()] : [organizerId],
  );
}

function saleLine(r: OrderRow): LedgerLine {
  const refunded = r.status === "refunded";
  return {
    kind: "sale", ref: r.ref, at: new Date(r.paid_at), buyer: r.buyer_name, email: r.buyer_email, event_id: r.event_id, event_title: r.event_title, tickets: r.tickets,
    total_cents: r.total_cents, tax_cents: r.tax_cents, discount_cents: r.discount_cents,
    platform_cents: refunded ? 0 : r.platform_fee_cents, processing_cents: r.processing_fee_cents,
    payout_cents: r.payout_cents, cost_cents: 0, net_cents: r.payout_cents, later_refunded: refunded,
  };
}
function refundLine(r: OrderRow): LedgerLine {
  return {
    kind: "refund", ref: r.ref, at: new Date(r.refunded_at!), buyer: r.buyer_name, email: r.buyer_email, event_id: r.event_id, event_title: r.event_title, tickets: -r.tickets,
    total_cents: -r.total_cents, tax_cents: -r.tax_cents, discount_cents: -r.discount_cents,
    platform_cents: 0, processing_cents: 0,
    payout_cents: -r.payout_cents, cost_cents: -r.processing_fee_cents, net_cents: -r.payout_cents - r.processing_fee_cents, later_refunded: false,
  };
}

/** Every ledger line of an organizer, keyed by the Monday of the week it lands in. */
function bucket(rows: OrderRow[]): Map<string, LedgerLine[]> {
  const by = new Map<string, LedgerLine[]>();
  const add = (l: LedgerLine) => {
    const k = weekStartOf(l.at);
    by.set(k, [...(by.get(k) ?? []), l]);
  };
  for (const r of rows) {
    add(saleLine(r));
    if (r.status === "refunded" && r.refunded_at) add(refundLine(r));
  }
  return by;
}

export function totalsOf(lines: LedgerLine[]): Totals {
  const t: Totals = { sales: 0, refunds: 0, refund_costs: 0, net: 0, gross: 0, refunded_gross: 0, tax: 0, discounts: 0, platform_fees: 0, processing: 0, orders: 0, tickets: 0, refund_count: 0 };
  for (const l of lines) {
    if (l.kind === "sale") {
      t.sales += l.payout_cents; t.gross += l.total_cents; t.tax += l.tax_cents; t.discounts += l.discount_cents;
      t.platform_fees += l.platform_cents; t.processing += l.processing_cents; t.orders += 1; t.tickets += l.tickets;
    } else {
      t.refunds += -l.payout_cents; t.refund_costs += -l.cost_cents; t.refunded_gross += -l.total_cents; t.refund_count += 1;
    }
  }
  t.net = t.sales - t.refunds - t.refund_costs;
  return t;
}

async function payoutRows(organizerId: string): Promise<Map<string, PayoutRow>> {
  const rows = await q<PayoutRow>(
    `select id, organizer_id, to_char(period_start, 'YYYY-MM-DD') as period_start, to_char(period_end, 'YYYY-MM-DD') as period_end,
       sales_cents, refunds_cents, refund_costs_cents, net_cents, method, reference, note, paid_at
     from ticketbarn_payouts where organizer_id = $1`,
    [organizerId],
  );
  return new Map(rows.map((r) => [r.period_start, r]));
}

function blank(start: string, lines: LedgerLine[], payout: PayoutRow | null): WeekSummary {
  return { ...totalsOf(lines), start, end: weekEnd(start), scheduled_for: scheduledFor(start), status: "empty", payout, due: 0, absorbs: [] };
}

// ---------------------------------------------------------------- organizer views

/** Every week with activity (plus the current one), newest first. */
export async function organizerWeeks(org: { id: string; payout_mode: string }): Promise<WeekSummary[]> {
  const now = new Date();
  const by = bucket(await onlineOrders(org.id));
  const paid = await payoutRows(org.id);
  const starts = [...new Set<string>([...by.keys(), ...paid.keys(), weekStartOf(now)])].sort();
  let carry = 0;            // balance (zero or negative) waiting for the next week with money owing
  let pending: string[] = []; // the carried weeks that balance came from
  const out: WeekSummary[] = [];
  for (const start of starts) {
    const lines = by.get(start) ?? [];
    const w = blank(start, lines, paid.get(start) ?? null);
    if (w.payout?.method === STRIPE_METHOD) { w.status = lines.length ? "direct" : "empty"; w.due = w.net; }
    else if (w.payout) { w.status = w.payout.method === CARRIED_METHOD ? "settled" : "paid"; w.due = w.payout.net_cents; }
    else if (!weekIsClosed(start, now)) w.status = "open";
    else if (lines.length === 0) w.status = "empty";
    else if (org.payout_mode === "direct") { w.status = "direct"; w.due = w.net; }
    else if (w.net + carry > 0) { w.status = "scheduled"; w.due = w.net + carry; w.absorbs = pending; carry = 0; pending = []; }
    else { w.status = "carried"; carry += w.net; pending.push(start); }
    out.push(w);
  }
  return out.reverse();
}

export interface Balances { open: number; unpaid: number; paid: number; scheduledCount: number }
/** True once the Wednesday Stripe pays a direct week has come (Toronto date). */
export function stripePaidOut(w: Pick<WeekSummary, "scheduled_for">): boolean {
  return String(w.scheduled_for) <= todayKey(LEDGER_TZ);
}
/**
 * open = this week so far, unpaid = closed weeks not yet paid out, paid = paid to date.
 * For Stripe Connect organizers these come from the statements (Stripe pays each closed week the
 * Wednesday after); the exact deposits are in their Stripe dashboard.
 */
export function balancesOf(weeks: WeekSummary[]): Balances {
  const b: Balances = { open: 0, unpaid: 0, paid: 0, scheduledCount: 0 };
  for (const w of weeks) {
    if (w.status === "open") b.open += w.net;
    else if (w.status === "direct") { if (stripePaidOut(w)) b.paid += w.net; else { b.unpaid += w.net; b.scheduledCount += 1; } }
    else if (w.status === "scheduled" || w.status === "carried") { b.unpaid += w.net; if (w.status === "scheduled") b.scheduledCount += 1; }
    else if (w.status === "paid") b.paid += w.payout!.net_cents;
    // settled and empty weeks move no money
  }
  return b;
}

/** One week in full: summary, per-event breakdown and every order line. Null when `start` is not a Monday or is in the future. */
export async function weekStatement(org: { id: string; payout_mode: string }, start: string): Promise<Statement | null> {
  if (!isWeekStart(start) || weekRange(start)[0].getTime() > Date.now()) return null;
  const rows = await onlineOrders(org.id, weekRange(start));
  const lines = (bucket(rows).get(start) ?? []).sort((a, b) => a.at.getTime() - b.at.getTime());
  // Status and the amount due depend on the weeks before this one, so take them from the full run.
  const week = (await organizerWeeks(org)).find((w) => w.start === start) ?? blank(start, lines, null);
  const perEvent = new Map<string, LedgerLine[]>();
  for (const l of lines) perEvent.set(l.event_id, [...(perEvent.get(l.event_id) ?? []), l]);
  const events = [...perEvent.values()].map((ls) => ({ ...totalsOf(ls), event_id: ls[0].event_id, event_title: ls[0].event_title })).sort((a, b) => a.event_title.localeCompare(b.event_title));
  return { week, events, lines, direct: org.payout_mode !== "weekly" };
}

/** Door and comp sales in a week: reported beside the statement, never part of the remittance. */
export async function offlineSales(organizerId: string, start: string): Promise<{ channel: string; provider: string; orders: number; tickets: number; cents: number }[]> {
  const [from, to] = weekRange(start);
  return q(
    `select o.channel, coalesce(o.payment_provider, '') as provider, count(*)::int as orders, coalesce(sum(o.total_cents), 0)::int as cents,
       coalesce(sum((select coalesce(sum(oi.qty), 0) from ticketbarn_order_items oi where oi.order_id = o.id)), 0)::int as tickets
     from ticketbarn_orders o join ticketbarn_events e on e.id = o.event_id
     where e.organizer_id = $1 and o.channel <> 'online' and o.status = 'paid' and o.paid_at >= $2 and o.paid_at < $3
     group by o.channel, coalesce(o.payment_provider, '') order by o.channel`,
    [organizerId, from.toISOString(), to.toISOString()],
  );
}

const c = (cents: number) => (cents / 100).toFixed(2);
const cell = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;

/** CSV of a statement's order lines plus totals (UTF-8 with BOM so Excel opens it cleanly). */
export function statementCsv(orgName: string, s: Statement): string {
  const w = s.week;
  const head = ["Type", "Order", "Date", "Event", "Buyer", "Email", "Tickets", "Charged to buyer", "HST", "Discount", "Ticketbarn fee", "Card processing", "Your share", "Refund processing cost", "Net to you"];
  const paidBy = w.status === "direct" ? (stripePaidOut(w) ? `Paid out by Stripe on ${w.scheduled_for}` : `Stripe pays this out on ${w.scheduled_for}`) : "";
  const rows = s.lines.map((l) => [
    l.kind === "sale" ? (l.later_refunded ? "Sale (refunded later)" : "Sale") : "Refund", l.ref,
    new Intl.DateTimeFormat("en-CA", { timeZone: LEDGER_TZ, dateStyle: "medium", timeStyle: "short" }).format(l.at),
    l.event_title, l.buyer, l.email, l.tickets, c(l.total_cents), c(l.tax_cents), c(l.discount_cents), c(l.platform_cents), c(l.processing_cents), c(l.payout_cents), c(l.cost_cents), c(l.net_cents),
  ]);
  const summary: (string | number)[][] = [
    [],
    [s.direct ? "Weekly sales statement" : "Remittance statement", orgName],
    ["Period", `${w.start} to ${w.end}`],
    ["Online sales (your share)", c(w.sales)],
    ["Refunds (your share handed back)", c(-w.refunds)],
    ["Card processing kept by the processor on refunds", c(-w.refund_costs)],
    ["Net for the week", c(w.net)],
    ...(s.direct ? [["Paid by", "Stripe, from your own Stripe account, every Wednesday. Exact deposits are in your Stripe dashboard."]] : []),
    ...(w.status === "scheduled" || w.status === "paid" ? [[w.status === "paid" ? "Amount sent" : "Amount to be sent (after balances carried forward)", c(w.due)]] : []),
    ["Status", w.status === "paid" ? `Paid ${dayKey(w.payout!.paid_at, LEDGER_TZ)} by ${w.payout!.method}${w.payout!.reference ? " ref " + w.payout!.reference : ""}`
      : w.status === "direct" ? paidBy : w.status === "open" ? "Week still open" : w.status === "carried" ? "Carried forward to the next remittance"
      : w.status === "settled" ? "Carried forward and taken off a later remittance" : w.status === "empty" ? "Nothing to pay" : `Scheduled for ${w.scheduled_for}`],
  ];
  return "﻿" + [head, ...rows, ...summary].map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}

// ---------------------------------------------------------------- Ticketbarn staff views

export interface PlatformTotals { gross: number; fees: number; processing: number; orders: number; tickets: number; refunds: number; refunded_cents: number }
/** Platform-wide figures. `days` limits to the last N days; omit for all time. */
export async function platformTotals(days?: number): Promise<PlatformTotals> {
  const since = days ? new Date(Date.now() - days * 86400000).toISOString() : "1970-01-01T00:00:00Z";
  const a = (await q1<Omit<PlatformTotals, "refunds" | "refunded_cents">>(
    `select coalesce(sum(total_cents) filter (where status = 'paid'), 0)::int as gross,
       coalesce(sum(platform_fee_cents) filter (where status = 'paid'), 0)::int as fees,
       coalesce(sum(processing_fee_cents), 0)::int as processing,
       (count(*) filter (where status = 'paid'))::int as orders,
       coalesce(sum((select coalesce(sum(oi.qty), 0) from ticketbarn_order_items oi where oi.order_id = o.id)) filter (where status = 'paid'), 0)::int as tickets
     from ticketbarn_orders o where o.status in ('paid', 'refunded') and o.paid_at >= $1`,
    [since],
  ))!;
  const r = (await q1<{ refunds: number; refunded_cents: number }>(
    "select count(*)::int as refunds, coalesce(sum(total_cents), 0)::int as refunded_cents from ticketbarn_orders where status = 'refunded' and refunded_at >= $1",
    [since],
  ))!;
  return { ...a, ...r };
}

export interface OrganizerOverview {
  id: string; name: string; email: string; slug: string; payout_mode: "weekly" | "direct"; payout_email: string | null; is_admin: boolean; created_at: Date;
  stripe_account_id: string | null; stripe_charges_enabled: boolean; stripe_payouts_enabled: boolean; stripe_details_submitted: boolean; stripe_connected_at: Date | null;
  events: number; gross: number; fees: number;
  /** What Ticketbarn still owes (fallback organizers only; Stripe pays everyone else). */
  unpaid: number;
}
export async function organizersOverview(): Promise<OrganizerOverview[]> {
  const rows = await q<Omit<OrganizerOverview, "unpaid">>(
    `select og.id, og.name, og.email, og.slug, og.payout_mode, og.payout_email, og.is_admin, og.created_at,
       og.stripe_account_id, og.stripe_charges_enabled, og.stripe_payouts_enabled, og.stripe_details_submitted, og.stripe_connected_at,
       (select count(*) from ticketbarn_events e where e.organizer_id = og.id)::int as events,
       (select coalesce(sum(o.total_cents), 0) from ticketbarn_orders o join ticketbarn_events e on e.id = o.event_id where e.organizer_id = og.id and o.status = 'paid')::int as gross,
       (select coalesce(sum(o.platform_fee_cents), 0) from ticketbarn_orders o join ticketbarn_events e on e.id = o.event_id where e.organizer_id = og.id and o.status = 'paid')::int as fees
     from ticketbarn_organizers og where not og.is_admin order by og.created_at`,
  );
  const out: OrganizerOverview[] = [];
  for (const r of rows) out.push({ ...r, unpaid: r.payout_mode === "direct" ? 0 : balancesOf(await organizerWeeks(r)).unpaid });
  return out;
}

export interface DueRemittance { organizer: { id: string; name: string; email: string; payout_email: string | null }; week: WeekSummary }
/** Closed weeks with money owing that Ticketbarn has not yet marked as sent, oldest first. */
export async function remittancesDue(): Promise<DueRemittance[]> {
  const orgs = await q<{ id: string; name: string; email: string; payout_email: string | null; payout_mode: string }>(
    "select id, name, email, payout_email, payout_mode from ticketbarn_organizers where payout_mode = 'weekly' order by name",
  );
  const due: DueRemittance[] = [];
  for (const o of orgs) for (const w of await organizerWeeks(o)) if (w.status === "scheduled") due.push({ organizer: o, week: w });
  return due.sort((a, b) => a.week.start.localeCompare(b.week.start));
}

/**
 * Record that a week's remittance was sent. Snapshots the figures (one row per organizer and week),
 * and closes off any earlier carried weeks whose balance was taken off this payment.
 */
export async function markRemittanceSent(organizerId: string, start: string, method: string, reference: string, note: string): Promise<{ ok: true; sent: number } | { ok: false; error: string }> {
  const org = await q1<{ id: string; payout_mode: string }>("select id, payout_mode from ticketbarn_organizers where id = $1", [organizerId]);
  if (!org) return { ok: false, error: "Organizer not found." };
  if (org.payout_mode === "direct") return { ok: false, error: "This organizer is paid by Stripe Connect. Stripe sends their money, so there is nothing to mark as sent." };
  if (!isWeekStart(start)) return { ok: false, error: "That is not a settlement week." };
  const weeks = await organizerWeeks(org);
  const w = weeks.find((x) => x.start === start);
  if (!w || w.status === "empty") return { ok: false, error: "There is nothing to pay for that week." };
  if (w.status === "paid" || w.status === "settled") return { ok: false, error: "That week is already marked as sent." };
  if (w.status === "open") return { ok: false, error: "That week has not ended yet." };
  if (w.status !== "scheduled" || w.due <= 0) return { ok: false, error: "Nothing is owed for that week. Its balance carries forward." };
  const INSERT = `insert into ticketbarn_payouts (organizer_id, period_start, period_end, sales_cents, refunds_cents, refund_costs_cents, net_cents, method, reference, note)
     values ($1, $2::date, $3::date, $4, $5, $6, $7, $8, $9, $10) on conflict (organizer_id, period_start) do nothing returning id`;
  const db = await getDb();
  const done = await db.tx(async (t) => {
    const rows = await t<{ id: string }>(INSERT, [org.id, w.start, w.end, w.sales, w.refunds, w.refund_costs, w.due, method, reference, note]);
    if (!rows.length) return false;
    for (const s of w.absorbs) {
      const c = weeks.find((x) => x.start === s);
      if (c) await t(INSERT, [org.id, c.start, c.end, c.sales, c.refunds, c.refund_costs, 0, CARRIED_METHOD, reference, `Balance of ${(c.net / 100).toFixed(2)} taken off the remittance for the week of ${w.start}.`]);
    }
    return true;
  });
  return done ? { ok: true, sent: w.due } : { ok: false, error: "That week is already marked as sent." };
}

// ---------------------------------------------------------------- switching how an organizer is paid

/**
 * Before staff move an organizer from Stripe Connect to the hand-paid fallback: freeze every closed
 * week Stripe already paid, so the fallback ledger never treats that money as owed by Ticketbarn.
 * (Sales in the current, open week are split between the two; staff should switch on a Monday.)
 */
export async function freezeStripeWeeks(organizerId: string): Promise<number> {
  const weeks = await organizerWeeks({ id: organizerId, payout_mode: "direct" });
  let n = 0;
  for (const w of weeks) {
    if (w.status !== "direct" || w.payout) continue;
    await q(
      `insert into ticketbarn_payouts (organizer_id, period_start, period_end, sales_cents, refunds_cents, refund_costs_cents, net_cents, method, reference, note)
       values ($1, $2::date, $3::date, $4, $5, $6, $7, $8, '', 'Paid out by Stripe from the organizer''s own Stripe account.') on conflict (organizer_id, period_start) do nothing`,
      [organizerId, w.start, w.end, w.sales, w.refunds, w.refund_costs, w.net, STRIPE_METHOD],
    );
    n += 1;
  }
  return n;
}

/** Whether Ticketbarn still owes (or is owed a carried balance by) a hand-paid organizer. Must be zero before moving them to Stripe. */
export async function handPaidOutstanding(organizerId: string): Promise<number> {
  const weeks = await organizerWeeks({ id: organizerId, payout_mode: "weekly" });
  return weeks.filter((w) => w.status === "scheduled" || w.status === "carried").length;
}
