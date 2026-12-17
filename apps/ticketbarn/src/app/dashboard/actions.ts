"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getDb, q, q1 } from "@/lib/db";
import { currentOrganizer } from "@/lib/auth";
import { LIVE, UUID, actionEvent, uniqueSlug } from "@/lib/organizer";
import { orderView } from "@/lib/store";
import { sendOrderConfirmation } from "@/lib/email";
import { refundOrder } from "@/lib/refunds";
import { canSellPaid } from "@/lib/connect";
import { fromLocalInput, randomCode, zonedToUtc } from "@/lib/util";
import { THEME_NAMES } from "@/components/event-art";
import type { ActionState } from "@/components/dashboard/action-form";
import type { Order } from "@/lib/types";

const NOT_YOURS: ActionState = { error: "Please sign in again. We could not find that event on your account." };
const s = (fd: FormData, k: string, max = 5000) => String(fd.get(k) ?? "").trim().slice(0, max);
const intOrNull = (fd: FormData, k: string): number | null => {
  const v = s(fd, k);
  if (!v) return null;
  const n = Math.floor(Number(v));
  return Number.isFinite(n) && n >= 0 ? n : null;
};
const cents = (fd: FormData, k: string): number | null => {
  const n = Number(s(fd, k).replace(/[$,\s]/g, "") || "0");
  return Number.isFinite(n) && n >= 0 && n <= 100000 ? Math.round(n * 100) : null;
};
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^\d{2}:\d{2}$/;
const refresh = (id: string) => revalidatePath(`/dashboard/events/${id}`, "layout");

// ---------------------------------------------------------------- events

export async function createEventAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const org = await currentOrganizer();
  if (!org) return { error: "Please sign in again." };
  const title = s(fd, "title", 140);
  if (title.length < 3) return { error: "Give your event a name." };
  const shape = s(fd, "shape");
  const date = s(fd, "date"), time = s(fd, "time");
  const capacity = intOrNull(fd, "capacity");
  if (shape === "one" && (!DATE.test(date) || !TIME.test(time) || !capacity)) return { error: "For a single date, enter the date, start time and how many people you can fit." };
  const slug = await uniqueSlug("ticketbarn_events", title);
  const tz = "America/Toronto";
  const db = await getDb();
  const id = await db.tx(async (t) => {
    const [row] = await t<{ id: string }>(
      "insert into ticketbarn_events (organizer_id, slug, title, category, venue_name, city, scan_token, timezone) values ($1,$2,$3,$4,$5,$6,$7,$8) returning id",
      [org.id, slug, title, s(fd, "category", 60) || "Community", s(fd, "venue_name", 140), s(fd, "city", 80), randomCode(20), tz],
    );
    if (shape === "one") await t("insert into ticketbarn_sessions (event_id, starts_at, capacity) values ($1,$2,$3)", [row.id, zonedToUtc(date, time, tz).toISOString(), capacity]);
    return row.id;
  });
  redirect(`/dashboard/events/${id}/details`);
}

export async function saveDetailsAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const event = await actionEvent(s(fd, "event_id"));
  if (!event) return NOT_YOURS;
  const title = s(fd, "title", 140);
  if (title.length < 3) return { error: "The event needs a title." };
  let faqs: { q: string; a: string }[] = [];
  try {
    const raw: unknown = JSON.parse(s(fd, "faqs", 60000) || "[]");
    if (Array.isArray(raw)) faqs = raw.map((f) => ({ q: String(f?.q ?? "").trim().slice(0, 300), a: String(f?.a ?? "").trim().slice(0, 3000) })).filter((f) => f.q && f.a).slice(0, 40);
  } catch {
    return { error: "We could not read the questions and answers. Please try again." };
  }
  const theme = THEME_NAMES.includes(s(fd, "theme")) ? s(fd, "theme") : "night";
  await q(
    `update ticketbarn_events set title=$2, tagline=$3, description=$4, category=$5, venue_name=$6, address=$7, city=$8, province=$9, theme=$10,
       refund_policy=$11, important_info=$12, faqs=$13::jsonb, fee_mode=$14, tax_bp=$15 where id=$1`,
    [event.id, title, s(fd, "tagline", 240), s(fd, "description", 20000), s(fd, "category", 60) || "Community", s(fd, "venue_name", 140), s(fd, "address", 200), s(fd, "city", 80),
      (s(fd, "province", 2) || "ON").toUpperCase(), theme, s(fd, "refund_policy", 3000), s(fd, "important_info", 6000), JSON.stringify(faqs),
      s(fd, "fee_mode") === "absorb" ? "absorb" : "pass", fd.get("charge_hst") ? 1300 : 0],
  );
  refresh(event.id);
  revalidatePath(`/e/${event.slug}`);
  return { ok: "Saved." };
}

export async function publishAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const event = await actionEvent(s(fd, "event_id"));
  if (!event) return NOT_YOURS;
  if (s(fd, "to") !== "published") {
    await q("update ticketbarn_events set status = 'draft' where id = $1", [event.id]);
    refresh(event.id);
    return { ok: "Unpublished. Buyers can no longer see or buy this event." };
  }
  const types = await q<{ kind: string; price_cents: number }>("select kind, price_cents from ticketbarn_ticket_types where event_id = $1 and active", [event.id]);
  if (!types.length) return { error: "Add at least one ticket type before publishing." };
  if (types.some((t) => t.price_cents > 0)) {
    const org = await currentOrganizer();
    if (!org || !canSellPaid(org)) return { error: "Connect your Stripe account in Settings before selling paid tickets. Stripe pays you every Wednesday. Free tickets can go on sale now." };
  }
  if (types.some((t) => t.kind !== "pass")) {
    const up = await q1<{ n: number }>("select count(*)::int as n from ticketbarn_sessions where event_id = $1 and status = 'open' and coalesce(ends_at, starts_at + interval '1 hour') > now()", [event.id]);
    if (!up?.n) return { error: "Add at least one upcoming date and time before publishing." };
  }
  await q("update ticketbarn_events set status = 'published' where id = $1", [event.id]);
  refresh(event.id);
  return { ok: "Published. Your event is on sale." };
}

// ---------------------------------------------------------------- ticket types

export async function saveTicketTypeAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const event = await actionEvent(s(fd, "event_id"));
  if (!event) return NOT_YOURS;
  const name = s(fd, "name", 80);
  if (!name) return { error: "Give the ticket a name, like Adult or General Admission." };
  const price = cents(fd, "price");
  if (price === null) return { error: "Enter the price in dollars, like 20 or 20.00. Use 0 for a free ticket." };
  const kind = ["timed", "pass", "addon"].includes(s(fd, "kind")) ? s(fd, "kind") : "timed";
  const admits = Math.max(1, intOrNull(fd, "admits") ?? 1);
  const maxPer = Math.min(100, Math.max(1, intOrNull(fd, "max_per_order") ?? 10));
  const vals = [name, s(fd, "description", 300), kind, price, admits, kind !== "pass" && !!fd.get("counts_capacity"), intOrNull(fd, "per_session_limit"), intOrNull(fd, "quantity_total"), maxPer, intOrNull(fd, "sort") ?? 0, !fd.get("inactive"), fromLocalInput(s(fd, "sales_start"), event.timezone)?.toISOString() ?? null, fromLocalInput(s(fd, "sales_end"), event.timezone)?.toISOString() ?? null];
  if (vals[11] && vals[12] && String(vals[11]) >= String(vals[12])) return { error: "The sale window must end after it starts." };
  const id = s(fd, "type_id");
  if (id) {
    if (!UUID.test(id)) return { error: "That ticket type was not found." };
    await q(
      "update ticketbarn_ticket_types set name=$3, description=$4, kind=$5, price_cents=$6, admits=$7, counts_capacity=$8, per_session_limit=$9, quantity_total=$10, max_per_order=$11, sort=$12, active=$13, sales_start=$14, sales_end=$15 where id=$1 and event_id=$2",
      [id, event.id, ...vals],
    );
  } else {
    await q(
      "insert into ticketbarn_ticket_types (event_id, name, description, kind, price_cents, admits, counts_capacity, per_session_limit, quantity_total, max_per_order, sort, active, sales_start, sales_end) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)",
      [event.id, ...vals],
    );
  }
  refresh(event.id);
  revalidatePath(`/e/${event.slug}`);
  return { ok: id ? "Saved." : "Ticket type added." };
}

export async function deleteTicketTypeAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const event = await actionEvent(s(fd, "event_id"));
  const id = s(fd, "type_id");
  if (!event || !UUID.test(id)) return NOT_YOURS;
  const used = await q1("select 1 as x from ticketbarn_order_items where ticket_type_id = $1 limit 1", [id]);
  if (used) {
    await q("update ticketbarn_ticket_types set active = false where id = $1 and event_id = $2", [id, event.id]);
    refresh(event.id);
    return { ok: "This ticket has been sold before, so it was switched off instead of deleted." };
  }
  await q("delete from ticketbarn_ticket_types where id = $1 and event_id = $2", [id, event.id]);
  refresh(event.id);
  return { ok: "Deleted." };
}

// ---------------------------------------------------------------- sessions

export async function addSessionAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const event = await actionEvent(s(fd, "event_id"));
  if (!event) return NOT_YOURS;
  const date = s(fd, "date"), time = s(fd, "time");
  const capacity = intOrNull(fd, "capacity");
  const mins = intOrNull(fd, "minutes");
  if (!DATE.test(date) || !TIME.test(time)) return { error: "Enter a date and a start time." };
  if (!capacity) return { error: "Enter how many people this time can hold." };
  const start = zonedToUtc(date, time, event.timezone);
  await q("insert into ticketbarn_sessions (event_id, starts_at, ends_at, capacity, label) values ($1,$2,$3,$4,$5)", [event.id, start.toISOString(), mins ? new Date(start.getTime() + mins * 60000).toISOString() : null, capacity, s(fd, "label", 60)]);
  refresh(event.id);
  return { ok: "Added." };
}

export async function generateSessionsAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const event = await actionEvent(s(fd, "event_id"));
  if (!event) return NOT_YOURS;
  const from = s(fd, "from"), to = s(fd, "to"), first = s(fd, "first"), last = s(fd, "last");
  const slot = intOrNull(fd, "slot"), capacity = intOrNull(fd, "capacity");
  const days = fd.getAll("dow").map((d) => Number(d));
  if (!DATE.test(from) || !DATE.test(to) || to < from) return { error: "Pick a start date and an end date that comes after it." };
  if (!TIME.test(first) || !TIME.test(last) || last < first) return { error: "Pick a first and last entry time. The last time must not be before the first." };
  if (!slot || slot < 5) return { error: "Slot length must be at least 5 minutes." };
  if (!capacity) return { error: "Enter the capacity for each slot." };
  if (!days.length) return { error: "Tick at least one day of the week." };
  const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const starts: Date[] = [];
  const end = new Date(to + "T12:00:00Z").getTime();
  for (let d = new Date(from + "T12:00:00Z").getTime(); d <= end; d += 86400000) {
    const day = new Date(d);
    if (!days.includes(day.getUTCDay())) continue;
    const date = day.toISOString().slice(0, 10);
    for (let m = toMin(first); m <= toMin(last); m += slot) {
      starts.push(zonedToUtc(date, `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`, event.timezone));
      if (starts.length > 2000) return { error: "That would create more than 2,000 time slots. Use a shorter date range or longer slots." };
    }
  }
  if (!starts.length) return { error: "No dates in that range fall on the days you ticked." };
  const existing = new Set((await q<{ starts_at: Date }>("select starts_at from ticketbarn_sessions where event_id = $1", [event.id])).map((r) => new Date(r.starts_at).getTime()));
  const fresh = starts.filter((d) => !existing.has(d.getTime()));
  const db = await getDb();
  await db.tx(async (t) => {
    for (const d of fresh) await t("insert into ticketbarn_sessions (event_id, starts_at, ends_at, capacity) values ($1,$2,$3,$4)", [event.id, d.toISOString(), new Date(d.getTime() + slot * 60000).toISOString(), capacity]);
  });
  refresh(event.id);
  return { ok: `Created ${fresh.length} time slot${fresh.length === 1 ? "" : "s"}${fresh.length < starts.length ? ` (${starts.length - fresh.length} already existed and were skipped)` : ""}.` };
}

/** Delete a session nobody has ever ordered; otherwise cancel it (or reopen a cancelled one). */
export async function sessionStatusAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const event = await actionEvent(s(fd, "event_id"));
  const id = s(fd, "session_id");
  if (!event || !UUID.test(id)) return NOT_YOURS;
  const op = s(fd, "op");
  if (op === "reopen") {
    await q("update ticketbarn_sessions set status = 'open' where id = $1 and event_id = $2", [id, event.id]);
  } else if (op === "capacity") {
    const cap = intOrNull(fd, "capacity");
    if (!cap) return { error: "Enter a capacity." };
    await q("update ticketbarn_sessions set capacity = $3 where id = $1 and event_id = $2", [id, event.id, cap]);
  } else {
    const live = await q1<{ n: number }>(`select count(*)::int as n from ticketbarn_order_items oi join ticketbarn_orders o on o.id = oi.order_id where oi.session_id = $1 and ${LIVE}`, [id]);
    const referenced = await q1("select 1 as x from ticketbarn_orders where session_id = $1 union all select 1 from ticketbarn_order_items where session_id = $1 union all select 1 from ticketbarn_tickets where session_id = $1 limit 1", [id]);
    if (!referenced) {
      await q("delete from ticketbarn_waitlist where session_id = $1", [id]);
      await q("delete from ticketbarn_sessions where id = $1 and event_id = $2", [id, event.id]);
    } else {
      await q("update ticketbarn_sessions set status = 'cancelled' where id = $1 and event_id = $2", [id, event.id]);
      refresh(event.id);
      return { ok: live?.n ? `Cancelled. ${live.n} order line${live.n === 1 ? "" : "s"} still hold tickets for this time. Refund them from the Orders tab.` : "Cancelled." };
    }
  }
  refresh(event.id);
  return { ok: "Done." };
}

// ---------------------------------------------------------------- promo codes

export async function savePromoAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const event = await actionEvent(s(fd, "event_id"));
  if (!event) return NOT_YOURS;
  const code = s(fd, "code", 30).toUpperCase().replace(/[^A-Z0-9_-]/g, "");
  if (code.length < 3) return { error: "Codes need at least 3 letters or numbers." };
  const kind = s(fd, "kind") === "fixed" ? "fixed" : "percent";
  const raw = Number(s(fd, "value"));
  if (!Number.isFinite(raw) || raw <= 0) return { error: "Enter how much the code takes off." };
  if (kind === "percent" && raw > 100) return { error: "A percentage cannot be more than 100." };
  const value = kind === "percent" ? Math.round(raw) : Math.round(raw * 100);
  const expires = s(fd, "expires");
  if (expires && !DATE.test(expires)) return { error: "Enter the expiry as a date." };
  if (await q1("select 1 as x from ticketbarn_promo_codes where event_id = $1 and upper(code) = $2", [event.id, code])) return { error: "You already have a code with that name." };
  await q("insert into ticketbarn_promo_codes (event_id, code, kind, value, max_uses, expires_at) values ($1,$2,$3,$4,$5,$6)", [event.id, code, kind, value, intOrNull(fd, "max_uses") || null, expires ? zonedToUtc(expires, "23:59", event.timezone).toISOString() : null]);
  refresh(event.id);
  return { ok: `Code ${code} created.` };
}

export async function togglePromoAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const event = await actionEvent(s(fd, "event_id"));
  const id = s(fd, "promo_id");
  if (!event || !UUID.test(id)) return NOT_YOURS;
  await q("update ticketbarn_promo_codes set active = not active where id = $1 and event_id = $2", [id, event.id]);
  refresh(event.id);
  return null;
}

// ---------------------------------------------------------------- orders

async function ownedOrder(fd: FormData): Promise<Order | null> {
  const event = await actionEvent(s(fd, "event_id"));
  if (!event) return null;
  return q1<Order>("select * from ticketbarn_orders where ref = $1 and event_id = $2", [s(fd, "ref", 20).toUpperCase(), event.id]);
}

export async function resendEmailAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const order = await ownedOrder(fd);
  if (!order) return NOT_YOURS;
  if (order.status !== "paid") return { error: "Only paid orders have tickets to send." };
  await sendOrderConfirmation(await orderView(order));
  return { ok: `Tickets sent again to ${order.buyer_email}.` };
}

export async function refundOrderAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const order = await ownedOrder(fd);
  if (!order) return NOT_YOURS;
  const r = await refundOrder(order, s(fd, "reason", 300));
  if (!r.ok) return { error: r.error };
  refresh(order.event_id);
  return { ok: "Refunded. The tickets no longer scan." };
}

// ---------------------------------------------------------------- door

export async function rotateScanTokenAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const event = await actionEvent(s(fd, "event_id"));
  if (!event) return NOT_YOURS;
  await q("update ticketbarn_events set scan_token = $2 where id = $1", [event.id, randomCode(20)]);
  refresh(event.id);
  return { ok: "New link made. The old link has stopped working." };
}
