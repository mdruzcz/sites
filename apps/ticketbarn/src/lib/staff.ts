import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { q, q1 } from "./db";
import { UUID, todayRange } from "./organizer";
import { dayKey } from "./util";
import type { EventRow } from "./types";

/**
 * Gate and box office team members. Each belongs to one organizer and signs in at /staff
 * with their own email and password. They only ever see the events they are assigned to,
 * and never the organizer's revenue, exports, payouts or settings.
 *   role "gate":       scan tickets
 *   role "box_office": scan tickets and sell at the gate (comps only with can_comp)
 */
const COOKIE = "tb_staff";

export type StaffRole = "gate" | "box_office";
export interface StaffMember {
  id: string; organizer_id: string; name: string; email: string; role: StaffRole; can_comp: boolean;
  all_events: boolean; event_ids: string[]; active: boolean; password_hash: string | null;
  invite_token: string | null; invite_expires_at: Date | null; last_seen_at: Date | null; created_at: Date;
}
export interface Staff extends StaffMember { organizer_name: string }

function secret(): Uint8Array {
  const s = process.env.AUTH_SECRET;
  if (!s && process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET is not set");
  return new TextEncoder().encode((s || "ticketbarn-local-dev-secret-not-for-production") + ":staff");
}

export async function startStaffSession(id: string): Promise<void> {
  const token = await new SignJWT({ sub: id }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("14d").sign(secret());
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 14 });
}
export async function endStaffSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

/** The signed-in team member, or null. A deactivated or removed member is signed out on their next request. */
export async function currentStaff(): Promise<Staff | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  let id: string;
  try {
    const { payload } = await jwtVerify(token, secret());
    id = String(payload.sub ?? "");
  } catch {
    return null;
  }
  if (!UUID.test(id)) return null;
  const staff = await q1<Staff>(
    `select s.*, o.name as organizer_name from ticketbarn_staff s join ticketbarn_organizers o on o.id = s.organizer_id
     where s.id = $1 and s.active and s.password_hash is not null`,
    [id],
  );
  if (!staff) {
    try { jar.delete(COOKIE); } catch { /* pages cannot change cookies; the next action or route will */ }
    return null;
  }
  // Last seen, at most every five minutes.
  if (!staff.last_seen_at || Date.now() - new Date(staff.last_seen_at).getTime() > 5 * 60000) {
    await q("update ticketbarn_staff set last_seen_at = now() where id = $1", [staff.id]);
  }
  return staff;
}

export async function requireStaff(): Promise<Staff> {
  const s = await currentStaff();
  if (!s) redirect("/staff/login");
  return s;
}

/** uuid[] as a text literal, so both database drivers bind it the same way. Ids are checked first. */
export function uuidArray(ids: unknown): string {
  return "{" + staffEventIds(ids).join(",") + "}";
}
/** event_ids may come back as an array or as the "{a,b}" text form. */
export function staffEventIds(v: unknown): string[] {
  const list = Array.isArray(v) ? v : typeof v === "string" ? v.replace(/^\{|\}$/g, "").split(",") : [];
  return list.map((x) => String(x).trim().replace(/"/g, "")).filter((x) => UUID.test(x));
}

const SCOPE = "e.organizer_id = $1 and e.status = 'published' and ($2::boolean or e.id = any($3::uuid[]))";

export interface StaffEvent { id: string; title: string; venue_name: string; city: string; timezone: string; next_at: Date | null; today: boolean }
/** The member's events: published, theirs to work, with today's first. */
export async function staffEvents(staff: StaffMember): Promise<StaffEvent[]> {
  const rows = await q<Omit<StaffEvent, "today">>(
    `select e.id, e.title, e.venue_name, e.city, e.timezone,
       (select min(s.starts_at) from ticketbarn_sessions s where s.event_id = e.id and s.status = 'open' and coalesce(s.ends_at, s.starts_at + interval '4 hours') > now()) as next_at
     from ticketbarn_events e where ${SCOPE} order by e.title`,
    [staff.organizer_id, staff.all_events, uuidArray(staff.event_ids)],
  );
  const now = new Date();
  const list = rows.map((r) => ({ ...r, today: !!r.next_at && dayKey(r.next_at, r.timezone) === dayKey(now, r.timezone) }));
  const at = (e: StaffEvent) => (e.next_at ? new Date(e.next_at).getTime() : Number.MAX_SAFE_INTEGER);
  return list.sort((a, b) => Number(b.today) - Number(a.today) || at(a) - at(b));
}

/** The event, if this member may work it. Every staff page, action and route checks this. */
export async function staffCanWork(staff: StaffMember, eventId: string): Promise<EventRow | null> {
  if (!UUID.test(eventId)) return null;
  return q1<EventRow>(`select e.* from ticketbarn_events e where e.id = $4 and ${SCOPE}`, [staff.organizer_id, staff.all_events, uuidArray(staff.event_ids), eventId]);
}

export function canSell(staff: StaffMember): boolean {
  return staff.role === "box_office";
}

// ---------------------------------------------------------------- the member's own shift

export interface ShiftSale { ref: string; paid_at: Date; channel: string; source: string | null; payment_provider: string | null; total_cents: number; tickets: number }
export interface Shift {
  sales: ShiftSale[];
  count: number;
  cash: { cents: number; sales: number };
  terminal: { cents: number; sales: number };
  comps: { tickets: number; sales: number };
  phone: { cents: number; sales: number };
}

export function saleKind(s: { channel: string; payment_provider: string | null }): "cash" | "terminal" | "comp" | "phone" {
  if (s.channel === "comp" || s.payment_provider === "comp") return "comp";
  if (s.channel === "door") return s.payment_provider === "terminal" ? "terminal" : "cash";
  return "phone";
}

/** Only this member's own sales today at this event. Nothing about anyone else. */
export async function staffShift(staff: StaffMember, event: EventRow): Promise<Shift> {
  const [from, to] = todayRange(event.timezone);
  const sales = await q<ShiftSale>(
    `select o.ref, o.paid_at, o.channel, o.source, o.payment_provider, o.total_cents,
       (select count(*) from ticketbarn_tickets tk where tk.order_id = o.id)::int as tickets
     from ticketbarn_orders o
     where o.event_id = $1 and o.sold_by_staff_id = $2 and o.status = 'paid' and o.paid_at >= $3 and o.paid_at < $4
     order by o.paid_at`,
    [event.id, staff.id, from, to],
  );
  const shift: Shift = { sales, count: sales.length, cash: { cents: 0, sales: 0 }, terminal: { cents: 0, sales: 0 }, comps: { tickets: 0, sales: 0 }, phone: { cents: 0, sales: 0 } };
  for (const s of sales) {
    const k = saleKind(s);
    if (k === "comp") { shift.comps.tickets += s.tickets; shift.comps.sales += 1; }
    else if (k === "cash") { shift.cash.cents += s.total_cents; shift.cash.sales += 1; }
    else if (k === "terminal") { shift.terminal.cents += s.total_cents; shift.terminal.sales += 1; }
    else { shift.phone.cents += s.total_cents; shift.phone.sales += 1; }
  }
  return shift;
}
