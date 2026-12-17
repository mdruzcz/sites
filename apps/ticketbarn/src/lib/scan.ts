import "server-only";
import { NextResponse } from "next/server";
import { getDb, q } from "./db";
import { doorSearch, doorStats, todayRange } from "./organizer";
import { allow, clientIp } from "./rate";
import { dayKey } from "./util";
import type { ScanResult } from "./store";
import type { EventRow, Ticket } from "./types";

/**
 * Gate check-in, shared by every way a ticket gets scanned:
 *   via "link"      the event's scanning link (no login)
 *   via "staff"     a team member signed in at /staff
 *   via "organizer" the organizer's own dashboard (box office "Check in now")
 * Every attempt, admitted or not, is written to ticketbarn_scans so the organizer can see who let whom in.
 * The rules never change: a pass once per day, a timed ticket once and only on its day, force = admit anyway.
 */
export type ScanVia = "link" | "staff" | "organizer";
export interface ScanBy { via: ScanVia; staffId?: string | null; label?: string }

export const MAX_SYNC = 500;

/** Accept a bare code or the ticket URL printed in the QR. */
export function normaliseCode(raw: string): string {
  return raw.trim().toUpperCase().split("/").pop()!.split("?")[0].split("#")[0].slice(0, 64);
}

function byLabel(by: ScanBy): string {
  if (by.label) return by.label.slice(0, 120);
  return by.via === "link" ? "Scan link" : by.via === "organizer" ? "Organizer" : "Staff";
}

export async function checkInTicket(
  eventId: string,
  rawCode: string,
  opts: { force?: boolean; by: ScanBy; at?: Date; offline?: boolean },
): Promise<ScanResult> {
  const code = normaliseCode(rawCode);
  const force = opts.force === true;
  const at = opts.at ?? new Date();
  const db = await getDb();
  return db.tx<ScanResult>(async (t) => {
    const log = (result: ScanResult["result"], ticketId: string | null) =>
      t(
        "insert into ticketbarn_scans (event_id, ticket_id, code, result, forced, staff_id, via, offline, scanned_at) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)",
        [eventId, ticketId, code || "(blank)", result, force, opts.by.staffId ?? null, opts.by.via, opts.offline === true, at.toISOString()],
      );
    if (!code) {
      await log("not_found", null);
      return { result: "not_found", message: "No ticket with that code for this event." };
    }
    const [r] = await t<Ticket & { type: string; admits: number; kind: string; buyer: string; ref: string; order_status: string; session_at: Date | null; tz: string }>(
      `select tk.*, tt.name as type, tt.admits, tt.kind, o.buyer_name as buyer, o.ref, o.status as order_status, s.starts_at as session_at, e.timezone as tz
       from ticketbarn_tickets tk join ticketbarn_ticket_types tt on tt.id = tk.ticket_type_id
       join ticketbarn_orders o on o.id = tk.order_id join ticketbarn_events e on e.id = tk.event_id
       left join ticketbarn_sessions s on s.id = tk.session_id
       where tk.code = $1 and tk.event_id = $2 for update of tk`,
      [code, eventId],
    );
    if (!r) {
      await log("not_found", null);
      return { result: "not_found", message: "No ticket with that code for this event." };
    }
    const ticket = { code: r.code, type: r.type, admits: r.admits, kind: r.kind, buyer: r.buyer, ref: r.ref, sessionAt: r.session_at, lastAt: r.last_checkin_at, count: r.checkin_count };
    if (r.status !== "valid" || r.order_status !== "paid") {
      await log("void", r.id);
      return { result: "void", message: r.order_status === "refunded" ? "This ticket was refunded." : "This ticket is not valid.", ticket };
    }
    const today = dayKey(at, r.tz);
    if (!force) {
      let refuse: ScanResult | null = null;
      if (r.kind === "pass") {
        if (r.last_checkin_at && dayKey(r.last_checkin_at, r.tz) === today) refuse = { result: "already", message: "This pass was already scanned today.", ticket };
      } else if (r.checkin_count > 0) {
        refuse = { result: "already", message: "This ticket has already been used.", ticket };
      } else if (r.session_at && dayKey(r.session_at, r.tz) !== today) {
        refuse = { result: "wrong_day", message: "This ticket is for a different day.", ticket };
      }
      if (refuse) {
        await log(refuse.result, r.id);
        return refuse;
      }
    }
    // An offline scan synced late never moves last_checkin_at backwards.
    await t(
      "update ticketbarn_tickets set checkin_count = checkin_count + 1, last_checkin_at = greatest(coalesce(last_checkin_at, $2::timestamptz), $2::timestamptz), checked_in_by = $3 where id = $1",
      [r.id, at.toISOString(), byLabel(opts.by)],
    );
    await log("ok", r.id);
    return { result: "ok", message: r.admits > 1 ? `Admit ${r.admits}` : "Admit one", ticket: { ...ticket, count: r.checkin_count + 1, lastAt: at } };
  });
}

// ---------------------------------------------------------------- offline support

export interface ManifestTicket {
  code: string; type: string; admits: number; kind: string; buyer: string; ref: string;
  sessionId: string | null; sessionAt: string | null; status: "valid" | "void"; count: number; lastAt: string | null;
}

/** "Jordan Smith" becomes "Jordan S." so a lost phone does not carry the full guest list. */
export function shortName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "";
  return parts.length === 1 ? parts[0] : `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`;
}

/** Every ticket a phone needs to check people in without signal today: today's times plus all season passes. */
export async function scanManifest(event: EventRow): Promise<{ generatedAt: string; tickets: ManifestTicket[] }> {
  const [from, to] = todayRange(event.timezone);
  const rows = await q<{ code: string; type: string; admits: number; kind: string; buyer: string; ref: string; session_id: string | null; starts_at: Date | null; ok: boolean; checkin_count: number; last_checkin_at: Date | null }>(
    `select tk.code, tt.name as type, tt.admits, tt.kind, o.buyer_name as buyer, o.ref, tk.session_id, s.starts_at,
       (tk.status = 'valid' and o.status = 'paid') as ok, tk.checkin_count, tk.last_checkin_at
     from ticketbarn_tickets tk join ticketbarn_ticket_types tt on tt.id = tk.ticket_type_id
     join ticketbarn_orders o on o.id = tk.order_id
     left join ticketbarn_sessions s on s.id = tk.session_id
     where tk.event_id = $1 and (tt.kind = 'pass' or (s.starts_at >= $2 and s.starts_at < $3))
     order by tk.code limit 20000`,
    [event.id, from, to],
  );
  return {
    generatedAt: new Date().toISOString(),
    tickets: rows.map((r) => ({
      code: r.code, type: r.type, admits: r.admits, kind: r.kind, buyer: shortName(r.buyer || ""), ref: r.ref,
      sessionId: r.session_id, sessionAt: r.starts_at ? new Date(r.starts_at).toISOString() : null,
      status: r.ok ? "valid" : "void", count: r.checkin_count, lastAt: r.last_checkin_at ? new Date(r.last_checkin_at).toISOString() : null,
    })),
  };
}

export interface SyncItem { code: string; at: Date; force: boolean }

/** Validate an untrusted queue from a phone: at most MAX_SYNC items, real codes, sensible times. */
export function parseSync(raw: unknown): SyncItem[] | null {
  if (!Array.isArray(raw) || raw.length > MAX_SYNC) return null;
  const now = Date.now();
  const out: SyncItem[] = [];
  for (const x of raw) {
    if (!x || typeof x !== "object") return null;
    const o = x as { code?: unknown; at?: unknown; force?: unknown };
    if (typeof o.code !== "string" || !o.code.trim() || o.code.length > 300) return null;
    let at = new Date(typeof o.at === "string" || typeof o.at === "number" ? o.at : NaN);
    // A phone clock can be off. Never in the future, never more than a week back.
    if (Number.isNaN(at.getTime()) || at.getTime() > now + 5 * 60000) at = new Date(now);
    if (at.getTime() < now - 7 * 86400000) at = new Date(now - 7 * 86400000);
    out.push({ code: o.code, at, force: o.force === true });
  }
  return out;
}

/** Apply scans made offline, oldest first, at the time they happened. Anything not "ok" is a conflict for the phone to show. */
export async function syncScans(event: EventRow, items: SyncItem[], by: ScanBy): Promise<{ code: string; result: ScanResult["result"]; message: string }[]> {
  const sorted = [...items].sort((a, b) => a.at.getTime() - b.at.getTime());
  const results: { code: string; result: ScanResult["result"]; message: string }[] = [];
  for (const it of sorted) {
    const r = await checkInTicket(event.id, it.code, { force: it.force, by, at: it.at, offline: true });
    results.push({ code: normaliseCode(it.code), result: r.result, message: r.result === "already" ? `${r.message} It was let in at another gate too.` : r.message });
  }
  return results;
}

// ---------------------------------------------------------------- who scanned (organizer door tab)

export interface ScannerTally { key: string; who: string; via: ScanVia; admitted: number; offline: number }
export async function checkedInBy(event: EventRow): Promise<ScannerTally[]> {
  const [from, to] = todayRange(event.timezone);
  const rows = await q<{ via: ScanVia; staff_id: string | null; name: string | null; admitted: number; offline: number }>(
    `select sc.via, sc.staff_id, st.name, count(*)::int as admitted, (count(*) filter (where sc.offline))::int as offline
     from ticketbarn_scans sc left join ticketbarn_staff st on st.id = sc.staff_id
     where sc.event_id = $1 and sc.result = 'ok' and sc.scanned_at >= $2 and sc.scanned_at < $3
     group by sc.via, sc.staff_id, st.name order by admitted desc`,
    [event.id, from, to],
  );
  return rows.map((r) => ({ key: `${r.via}-${r.staff_id ?? ""}`, who: r.via === "staff" ? r.name ?? "A removed team member" : r.via === "link" ? "Scanning link" : "You (dashboard)", via: r.via, admitted: r.admitted, offline: r.offline }));
}

export interface ScanLogRow { scanned_at: Date; code: string; result: string; forced: boolean; offline: boolean; via: ScanVia; who: string; buyer: string | null; type: string | null }
export async function recentScans(event: EventRow, limit = 25): Promise<ScanLogRow[]> {
  const rows = await q<Omit<ScanLogRow, "who"> & { name: string | null }>(
    `select sc.scanned_at, sc.code, sc.result, sc.forced, sc.offline, sc.via, st.name, o.buyer_name as buyer, tt.name as type
     from ticketbarn_scans sc left join ticketbarn_staff st on st.id = sc.staff_id
     left join ticketbarn_tickets tk on tk.id = sc.ticket_id
     left join ticketbarn_orders o on o.id = tk.order_id
     left join ticketbarn_ticket_types tt on tt.id = tk.ticket_type_id
     where sc.event_id = $1 order by sc.scanned_at desc, sc.created_at desc limit $2`,
    [event.id, limit],
  );
  return rows.map(({ name, ...r }) => ({ ...r, buyer: r.buyer ? shortName(r.buyer) : null, who: r.via === "staff" ? name ?? "Removed member" : r.via === "link" ? "Scanning link" : "You" }));
}

// ---------------------------------------------------------------- the HTTP contract (/api/scan and /api/staff/scan)

const NO_STORE = { "Cache-Control": "no-store" };
export function scanJson(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

/** POST {code, force, session} or {sync: [...]} once the caller is known to be allowed at this event. */
export async function scanPost(event: EventRow, body: Record<string, unknown>, by: ScanBy): Promise<NextResponse> {
  const session = typeof body.session === "string" ? body.session : null;
  if (body.sync !== undefined) {
    const items = parseSync(body.sync);
    if (!items) return scanJson({ error: `Send up to ${MAX_SYNC} scans, each with a code.` }, 400);
    const results = await syncScans(event, items, by);
    return scanJson({ results, stats: await doorStats(event, session) });
  }
  const code = String(body.code ?? "").trim().slice(0, 300);
  if (!code) return scanJson({ error: "No code" }, 400);
  const result = await checkInTicket(event.id, code, { force: body.force === true, by });
  return scanJson({ ...result, stats: await doorStats(event, session) });
}

/** GET: stats by default, ?q= to search buyers, ?manifest=1 for the offline list. */
export async function scanGet(event: EventRow, req: Request): Promise<NextResponse> {
  const url = new URL(req.url);
  if (url.searchParams.get("manifest") === "1") return scanJson(await scanManifest(event));
  const search = url.searchParams.get("q");
  if (search !== null) {
    if (!allow(`scan-q:${clientIp(req)}`, 40, 60000)) return scanJson({ error: "Too many searches. Wait a minute and try again." }, 429);
    return scanJson({ tickets: await doorSearch(event.id, search.slice(0, 80)) });
  }
  return scanJson({ stats: await doorStats(event, url.searchParams.get("session")) });
}
