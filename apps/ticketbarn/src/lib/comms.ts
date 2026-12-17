import "server-only";
import { q } from "./db";
import { sendEmail } from "./email";
import { refundOrder } from "./refunds";
import { money } from "./fees";
import { dayKey, esc, fmtDate, fmtTime, isEmail } from "./util";
import type { EventRow, Order, Organizer } from "./types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const WRAP = "font-family:system-ui,Segoe UI,Arial,sans-serif;max-width:560px;margin:0 auto;color:#231a15";
const SMALL = "font-size:13px;color:#7a6a5f";

/** "$2,$3,$4" for an id list that follows `start - 1` other parameters. */
const marks = (n: number, start = 2) => Array.from({ length: n }, (_, i) => `$${i + start}`).join(",");

// ---------------------------------------------------------------- who gets a message

export type Audience = { kind: "all" } | { kind: "day"; day: string } | { kind: "session"; sessionId: string };

/** Form value -> audience: "all", "day:2026-12-20" or "session:<uuid>". */
export function parseAudience(v: string): Audience | null {
  if (v === "all") return { kind: "all" };
  if (v.startsWith("day:") && DAY.test(v.slice(4))) return { kind: "day", day: v.slice(4) };
  if (v.startsWith("session:") && UUID.test(v.slice(8))) return { kind: "session", sessionId: v.slice(8) };
  return null;
}

interface Slot { id: string; starts_at: Date; status: string }
interface HolderRow { buyer: string; holder: string | null; session_id: string | null }

async function eventSlots(eventId: string): Promise<Slot[]> {
  return q<Slot>("select id, starts_at, status from ticketbarn_sessions where event_id = $1 order by starts_at", [eventId]);
}

/** One row per (buyer, friend the ticket was sent to, time slot) for every valid ticket on a paid order. */
async function holderRows(eventId: string): Promise<HolderRow[]> {
  return q<HolderRow>(
    `select distinct lower(o.buyer_email) as buyer, lower(tk.holder_email) as holder, tk.session_id
     from ticketbarn_tickets tk join ticketbarn_orders o on o.id = tk.order_id
     where tk.event_id = $1 and tk.status = 'valid' and o.status = 'paid'`,
    [eventId],
  );
}

function emailsOf(rows: HolderRow[]): Set<string> {
  const out = new Set<string>();
  for (const r of rows) {
    if (r.buyer && isEmail(r.buyer)) out.add(r.buyer);
    if (r.holder && isEmail(r.holder)) out.add(r.holder);
  }
  return out;
}

export interface AudienceOptions {
  all: number;
  /** Only days that have at least one ticket holder. */
  days: { day: string; count: number; sessions: { id: string; startsAt: string; count: number }[] }[];
}

/** Recipient counts for every audience the compose form offers, worked out from one query. */
export async function audienceOptions(event: EventRow): Promise<AudienceOptions> {
  const [slots, rows] = await Promise.all([eventSlots(event.id), holderRows(event.id)]);
  const bySlot = new Map<string, HolderRow[]>();
  for (const r of rows) if (r.session_id) bySlot.set(r.session_id, [...(bySlot.get(r.session_id) ?? []), r]);
  const days = new Map<string, { rows: HolderRow[]; sessions: { id: string; startsAt: string; count: number }[] }>();
  for (const s of slots) {
    const mine = bySlot.get(s.id);
    if (!mine) continue;
    const key = dayKey(s.starts_at, event.timezone);
    const d = days.get(key) ?? { rows: [], sessions: [] };
    d.rows.push(...mine);
    d.sessions.push({ id: s.id, startsAt: new Date(s.starts_at).toISOString(), count: emailsOf(mine).size });
    days.set(key, d);
  }
  return {
    all: emailsOf(rows).size,
    days: [...days.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([day, d]) => ({ day, count: emailsOf(d.rows).size, sessions: d.sessions })),
  };
}

/** Email addresses for an audience, or null when the day or time slot is not part of this event. */
export async function audienceEmails(event: EventRow, audience: Audience): Promise<string[] | null> {
  const [slots, rows] = await Promise.all([eventSlots(event.id), holderRows(event.id)]);
  if (audience.kind === "all") return [...emailsOf(rows)];
  const ids = new Set(
    audience.kind === "session"
      ? slots.filter((s) => s.id === audience.sessionId).map((s) => s.id)
      : slots.filter((s) => dayKey(s.starts_at, event.timezone) === audience.day).map((s) => s.id),
  );
  if (ids.size === 0) return null;
  return [...emailsOf(rows.filter((r) => r.session_id && ids.has(r.session_id)))];
}

async function audienceContext(event: EventRow, audience: Audience): Promise<string> {
  if (audience.kind === "day") return fmtDate(audience.day + "T12:00:00Z", "UTC");
  if (audience.kind === "session") {
    const s = (await eventSlots(event.id)).find((x) => x.id === audience.sessionId);
    return s ? `${fmtDate(s.starts_at, event.timezone)} at ${fmtTime(s.starts_at, event.timezone)}` : "";
  }
  return "";
}

function contactLine(org: Organizer): string {
  const how = [org.contact_email, org.contact_phone].filter(Boolean).map((x) => esc(String(x))).join(" or ");
  return how ? `Questions? Contact ${esc(org.name)} at ${how}.` : `Questions? Contact ${esc(org.name)}.`;
}

export interface BroadcastResult { recipients: number; sent: number }

/** Email everyone in the audience and log the message. Returns null when the audience does not belong to the event. */
export async function sendBroadcast(event: EventRow, org: Organizer, audience: Audience, subject: string, body: string): Promise<BroadcastResult | null> {
  const emails = await audienceEmails(event, audience);
  if (emails === null) return null;
  const context = await audienceContext(event, audience);
  const html = `<div style="${WRAP}">
  <p style="${SMALL};margin:0 0 4px">${esc(org.name)}</p>
  <h1 style="font-size:22px;margin:0 0 6px">${esc(subject)}</h1>
  <p style="${SMALL};margin:0 0 18px">About ${esc(event.title)}${context ? `, ${esc(context)}` : ""}</p>
  <div style="font-size:16px;line-height:1.55">${esc(body).replace(/\r?\n/g, "<br>")}</div>
  <p style="${SMALL};margin-top:24px;border-top:1px solid #e5dccf;padding-top:12px">Sent by ${esc(org.name)} through Ticketbarn. ${contactLine(org)}</p>
  <p style="font-size:12px;color:#a09387">You are getting this because you hold a ticket to ${esc(event.title)}.</p></div>`;
  let sent = 0;
  for (const to of emails) if (await sendEmail(to, subject, html)) sent++;
  await q("insert into ticketbarn_messages (event_id, session_id, subject, body, recipients) values ($1,$2,$3,$4,$5)", [
    event.id, audience.kind === "session" ? audience.sessionId : null, subject, body, emails.length,
  ]);
  return { recipients: emails.length, sent };
}

export interface MessageRow { id: string; subject: string; body: string; recipients: number; created_at: Date; session_at: Date | null }
export async function messageHistory(eventId: string): Promise<MessageRow[]> {
  return q<MessageRow>(
    `select m.id, m.subject, m.body, m.recipients, m.created_at, s.starts_at as session_at
     from ticketbarn_messages m left join ticketbarn_sessions s on s.id = m.session_id
     where m.event_id = $1 order by m.created_at desc limit 50`,
    [eventId],
  );
}

// ---------------------------------------------------------------- cancelling a night

export interface CancelSlot { id: string; starts_at: Date; orders: number; cents: number }

/** Open time slots that could still be cancelled, with what is sold on each. */
export async function cancellableSlots(eventId: string): Promise<CancelSlot[]> {
  return q<CancelSlot>(
    `select s.id, s.starts_at,
       (select count(*) from ticketbarn_orders o where o.session_id = s.id and o.status = 'paid')::int as orders,
       (select coalesce(sum(o.total_cents), 0) from ticketbarn_orders o where o.session_id = s.id and o.status = 'paid')::int as cents
     from ticketbarn_sessions s
     where s.event_id = $1 and s.status = 'open' and s.starts_at > now() - interval '12 hours' order by s.starts_at`,
    [eventId],
  );
}

/** Ids of the open time slots a "day:..." or "session:..." choice covers. */
export async function slotIdsFor(event: EventRow, audience: Audience): Promise<string[]> {
  if (audience.kind === "all") return [];
  const slots = (await eventSlots(event.id)).filter((s) => s.status === "open");
  return (audience.kind === "session" ? slots.filter((s) => s.id === audience.sessionId) : slots.filter((s) => dayKey(s.starts_at, event.timezone) === audience.day)).map((s) => s.id);
}

export interface CancelResult { sessions: number; holdsReleased: number; refunded: number; refundedCents: number; notified: number; failed: string[] }

/**
 * Cancel time slots: close them, release live baskets, refund every paid order and email each buyer.
 * Slots are closed first so nobody can buy while refunds run (and the waitlist is not told places opened).
 * An order whose card refund is refused stays paid and is returned in `failed` for a retry from the Orders tab.
 */
export async function cancelSessions(event: EventRow, org: Organizer, sessionIds: string[], reason: string): Promise<CancelResult> {
  const result: CancelResult = { sessions: 0, holdsReleased: 0, refunded: 0, refundedCents: 0, notified: 0, failed: [] };
  const wanted = sessionIds.filter((id) => UUID.test(id));
  if (!wanted.length) return result;
  const slots = await q<Slot>(`select id, starts_at, status from ticketbarn_sessions where event_id = $1 and status = 'open' and id in (${marks(wanted.length)})`, [event.id, ...wanted]);
  if (!slots.length) return result;
  const ids = slots.map((s) => s.id);
  const startOf = new Map(slots.map((s) => [s.id, s.starts_at]));
  const inIds = marks(ids.length);

  await q(`update ticketbarn_sessions set status = 'cancelled' where event_id = $1 and id in (${inIds})`, [event.id, ...ids]);
  result.sessions = ids.length;
  const holds = await q<{ id: string }>(`update ticketbarn_orders set status = 'cancelled' where event_id = $1 and status = 'pending' and session_id in (${inIds}) returning id`, [event.id, ...ids]);
  result.holdsReleased = holds.length;

  const orders = await q<Order>(`select * from ticketbarn_orders where event_id = $1 and status = 'paid' and session_id in (${inIds}) order by created_at`, [event.id, ...ids]);
  const why = reason.trim();
  for (const order of orders) {
    const r = await refundOrder(order, `Cancelled by organizer: ${why}`.slice(0, 300));
    if (r.ok) {
      result.refunded++;
      result.refundedCents += order.total_cents;
    } else {
      result.failed.push(order.ref);
    }
    const start = order.session_id ? startOf.get(order.session_id) : null;
    const when = start ? `${fmtDate(start, event.timezone)} at ${fmtTime(start, event.timezone)}` : "your date";
    const subject = `Cancelled: ${event.title}, ${start ? fmtDate(start, event.timezone, false) : "your date"}`;
    let moneyLine: string;
    if (!r.ok) moneyLine = `Your refund of ${money(order.total_cents)} is being arranged by ${esc(org.name)}. You do not need to do anything.`;
    else if (order.total_cents === 0 || order.channel === "comp" || order.payment_provider === "free") moneyLine = "No charge was made for this order, so there is nothing to refund.";
    else if (order.channel === "door") moneyLine = `You paid in person, so please see ${esc(org.name)} for your refund of ${money(order.total_cents)}.`;
    else moneyLine = `The full amount you paid, ${money(order.total_cents)} including fees, is being returned to your original payment method. Banks can take several business days to show it.`;
    const head = `<p style="${SMALL};margin:0 0 4px">${esc(org.name)}</p>
  <h1 style="font-size:22px;margin:0 0 10px">${esc(event.title)} is cancelled for ${esc(when)}</h1>
  <p style="font-size:16px;line-height:1.55">${esc(org.name)} had to cancel this time${why ? `: ${esc(why)}` : "."}</p>`;
    const foot = `<p style="font-size:16px;line-height:1.55">Tickets for this time will no longer scan at the gate.</p>
  <p style="${SMALL};margin-top:24px;border-top:1px solid #e5dccf;padding-top:12px">Order ${order.ref}. ${contactLine(org)}</p>`;
    if (isEmail(order.buyer_email)) {
      await sendEmail(order.buyer_email, subject, `<div style="${WRAP}">${head}<p style="font-size:16px;line-height:1.55"><strong>${moneyLine}</strong></p>${foot}</div>`);
      result.notified++;
    }
    // Friends who were sent a ticket from this order need to know too, without the payment details.
    const friends = await q<{ email: string }>("select distinct lower(holder_email) as email from ticketbarn_tickets where order_id = $1 and holder_email is not null", [order.id]);
    for (const f of friends) {
      if (!isEmail(f.email) || f.email === order.buyer_email.toLowerCase()) continue;
      await sendEmail(f.email, subject, `<div style="${WRAP}">${head}<p style="font-size:16px;line-height:1.55">Any refund goes to ${esc(order.buyer_name || "the person who booked")}, who paid for the order.</p>${foot}</div>`);
      result.notified++;
    }
  }
  return result;
}

// ---------------------------------------------------------------- checkout answers

export interface AnswerRow { answers: Record<string, unknown>; paid_at: Date | null }
export async function paidAnswers(eventId: string): Promise<AnswerRow[]> {
  const rows = await q<AnswerRow>("select answers, paid_at from ticketbarn_orders where event_id = $1 and status = 'paid' order by paid_at desc nulls last limit 3000", [eventId]);
  return rows.filter((r) => r.answers && typeof r.answers === "object" && Object.keys(r.answers).length > 0);
}

/** How a stored tick-box answer reads: buyers' browsers and older rows may store it in different ways. */
export function isTicked(v: unknown): boolean {
  if (typeof v === "boolean") return v;
  const s = String(v ?? "").trim().toLowerCase();
  return s !== "" && s !== "false" && s !== "no" && s !== "0" && s !== "off";
}
