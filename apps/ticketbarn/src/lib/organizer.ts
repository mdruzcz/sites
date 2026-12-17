import "server-only";
import { notFound } from "next/navigation";
import { currentOrganizer, requireOrganizer } from "./auth";
import { q, q1 } from "./db";
import { dayKey, slugify, zonedToUtc } from "./util";
import type { EventRow, Order, Organizer, PromoCode } from "./types";

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Same rule as store.ts: an order holds inventory when paid, or pending with a live hold. */
export const LIVE = "(o.status = 'paid' or (o.status = 'pending' and o.expires_at > now()))";

/** For pages: the signed-in organizer's event, or a 404 / login redirect. */
export async function ownedEvent(id: string): Promise<{ org: Organizer; event: EventRow }> {
  const org = await requireOrganizer();
  if (!UUID.test(id)) notFound();
  const event = await q1<EventRow>("select * from ticketbarn_events where id = $1 and organizer_id = $2", [id, org.id]);
  if (!event) notFound();
  return { org, event };
}

/** For actions and routes: null when signed out or the event belongs to someone else. */
export async function actionEvent(id: string): Promise<EventRow | null> {
  const org = await currentOrganizer();
  if (!org || !UUID.test(id)) return null;
  return q1<EventRow>("select * from ticketbarn_events where id = $1 and organizer_id = $2", [id, org.id]);
}

export async function uniqueSlug(table: "ticketbarn_events" | "ticketbarn_organizers", name: string): Promise<string> {
  const base = slugify(name);
  for (let i = 0; i < 50; i++) {
    const slug = i === 0 ? base : `${base}-${i + 1}`;
    if (!(await q1(`select 1 as x from ${table} where slug = $1`, [slug]))) return slug;
  }
  return `${base}-${Date.now().toString(36)}`;
}

export interface DashEvent extends EventRow { next_at: Date | null; sold: number; gross: number; payout: number }
export async function dashboardEvents(organizerId: string): Promise<DashEvent[]> {
  return q<DashEvent>(
    `select e.*,
       (select min(s.starts_at) from ticketbarn_sessions s where s.event_id = e.id and s.status = 'open' and s.starts_at > now()) as next_at,
       (select count(*) from ticketbarn_tickets tk where tk.event_id = e.id and tk.status = 'valid')::int as sold,
       (select coalesce(sum(o.total_cents), 0) from ticketbarn_orders o where o.event_id = e.id and o.status = 'paid')::int as gross,
       (select coalesce(sum(o.payout_cents), 0) from ticketbarn_orders o where o.event_id = e.id and o.status = 'paid')::int as payout
     from ticketbarn_events e where e.organizer_id = $1 order by e.created_at desc`,
    [organizerId],
  );
}

export interface EventStats { orders: number; gross: number; platform: number; processing: number; payout: number; tax: number; discount: number; tickets: number; checked_in: number }
export async function eventStats(eventId: string): Promise<EventStats> {
  const o = (await q1<Omit<EventStats, "tickets" | "checked_in">>(
    `select count(*)::int as orders, coalesce(sum(total_cents), 0)::int as gross, coalesce(sum(platform_fee_cents), 0)::int as platform,
       coalesce(sum(processing_fee_cents), 0)::int as processing, coalesce(sum(payout_cents), 0)::int as payout,
       coalesce(sum(tax_cents), 0)::int as tax, coalesce(sum(discount_cents), 0)::int as discount
     from ticketbarn_orders where event_id = $1 and status = 'paid'`,
    [eventId],
  ))!;
  const t = (await q1<{ tickets: number; checked_in: number }>(
    "select count(*)::int as tickets, (count(*) filter (where checkin_count > 0))::int as checked_in from ticketbarn_tickets where event_id = $1 and status = 'valid'",
    [eventId],
  ))!;
  return { ...o, ...t };
}

export async function salesByType(eventId: string): Promise<{ name: string; qty: number; cents: number }[]> {
  return q(
    `select tt.name, coalesce(sum(oi.qty), 0)::int as qty, coalesce(sum(oi.qty * oi.unit_price_cents), 0)::int as cents
     from ticketbarn_ticket_types tt
     left join ticketbarn_order_items oi on oi.ticket_type_id = tt.id and oi.order_id in (select id from ticketbarn_orders where event_id = $1 and status = 'paid')
     where tt.event_id = $1 group by tt.id, tt.name, tt.sort order by tt.sort, tt.name`,
    [eventId],
  );
}

/** Paid sales per calendar day (event timezone) for the last 14 days, oldest first. */
export async function salesByDay(eventId: string, tz: string): Promise<{ day: string; cents: number; orders: number }[]> {
  const rows = await q<{ paid_at: Date; total_cents: number }>("select paid_at, total_cents from ticketbarn_orders where event_id = $1 and status = 'paid' and paid_at > now() - interval '15 days'", [eventId]);
  const days: { day: string; cents: number; orders: number }[] = [];
  for (let i = 13; i >= 0; i--) days.push({ day: dayKey(new Date(Date.now() - i * 86400000), tz), cents: 0, orders: 0 });
  for (const r of rows) {
    const d = days.find((x) => x.day === dayKey(r.paid_at, tz));
    if (d) { d.cents += r.total_cents; d.orders += 1; }
  }
  return days;
}

export async function listOrders(eventId: string, search: string): Promise<(Order & { tickets: number })[]> {
  const s = search.trim();
  return q(
    `select o.*, (select coalesce(sum(oi.qty), 0) from ticketbarn_order_items oi where oi.order_id = o.id)::int as tickets
     from ticketbarn_orders o
     where o.event_id = $1 and o.status in ('paid', 'refunded')
       ${s ? "and (o.buyer_name ilike $2 or o.buyer_email ilike $2 or o.ref ilike $2)" : ""}
     order by o.created_at desc limit 300`,
    s ? [eventId, `%${s}%`] : [eventId],
  );
}

export async function listPromos(eventId: string): Promise<(PromoCode & { used: number })[]> {
  return q(
    `select p.*, (select count(*) from ticketbarn_orders o where o.event_id = p.event_id and upper(o.promo_code) = upper(p.code) and o.status = 'paid')::int as used
     from ticketbarn_promo_codes p where p.event_id = $1 order by p.code`,
    [eventId],
  );
}

// ---------------------------------------------------------------- the door

export async function eventByScanToken(token: string): Promise<EventRow | null> {
  if (!/^[A-Z0-9]{12,40}$/.test(token)) return null;
  return q1<EventRow>("select * from ticketbarn_events where scan_token = $1", [token]);
}

/** Start of today and tomorrow (event timezone) as UTC instants. */
export function todayRange(tz: string): [string, string] {
  const start = zonedToUtc(dayKey(new Date(), tz), "00:00", tz);
  const end = zonedToUtc(dayKey(new Date(start.getTime() + 30 * 3600000), tz), "00:00", tz);
  return [start.toISOString(), end.toISOString()];
}

export interface DoorStats { checkedToday: number; expected: number; expectedIn: number; sessions: { id: string; starts_at: Date; label: string }[] }
export async function doorStats(event: EventRow, sessionId: string | null): Promise<DoorStats> {
  const [from, to] = todayRange(event.timezone);
  const sessions = await q<{ id: string; starts_at: Date; label: string }>(
    "select id, starts_at, label from ticketbarn_sessions where event_id = $1 and status = 'open' and starts_at >= $2 and starts_at < $3 order by starts_at",
    [event.id, from, to],
  );
  const sid = sessionId && UUID.test(sessionId) && sessions.some((s) => s.id === sessionId) ? sessionId : null;
  const today = (await q1<{ n: number }>("select count(*)::int as n from ticketbarn_tickets where event_id = $1 and last_checkin_at >= $2 and last_checkin_at < $3", [event.id, from, to]))!;
  const exp = (await q1<{ expected: number; expected_in: number }>(
    `select count(*)::int as expected, (count(*) filter (where tk.checkin_count > 0))::int as expected_in
     from ticketbarn_tickets tk join ticketbarn_sessions s on s.id = tk.session_id
     where tk.event_id = $1 and tk.status = 'valid' and s.starts_at >= $2 and s.starts_at < $3 ${sid ? "and s.id = $4" : ""}`,
    sid ? [event.id, from, to, sid] : [event.id, from, to],
  ))!;
  return { checkedToday: today.n, expected: exp.expected, expectedIn: exp.expected_in, sessions };
}

export interface DoorTicket { code: string; type: string; admits: number; kind: string; buyer: string; ref: string; session_at: Date | null; checkin_count: number; last_checkin_at: Date | null }
export async function doorSearch(eventId: string, search: string): Promise<DoorTicket[]> {
  const s = search.trim();
  if (s.length < 2) return [];
  return q<DoorTicket>(
    `select tk.code, tt.name as type, tt.admits, tt.kind, o.buyer_name as buyer, o.ref, s.starts_at as session_at, tk.checkin_count, tk.last_checkin_at
     from ticketbarn_tickets tk join ticketbarn_orders o on o.id = tk.order_id
     join ticketbarn_ticket_types tt on tt.id = tk.ticket_type_id
     left join ticketbarn_sessions s on s.id = tk.session_id
     where tk.event_id = $1 and tk.status = 'valid' and o.status = 'paid' and (o.buyer_name ilike $2 or o.ref ilike $2 or o.buyer_email ilike $2)
     order by o.buyer_name, s.starts_at, tk.code limit 40`,
    [eventId, `%${s}%`],
  );
}
