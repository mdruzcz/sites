import "server-only";
import { cookies, headers } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { q, q1 } from "./db";
import { sendEmail } from "./email";
import { siteUrl } from "./site";
import { randomCode } from "./util";

/**
 * Ticket buyer accounts. Orders are still keyed by the email they were bought with;
 * an account only lists them once that email address has been confirmed, so nobody
 * can sign up with someone else's address and see their tickets.
 */
const COOKIE = "tb_buyer";

export type Buyer = { id: string; email: string; name: string; email_verified_at: string | null };

function secret(): Uint8Array {
  const s = process.env.AUTH_SECRET;
  if (!s && process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET is not set");
  return new TextEncoder().encode((s || "ticketbarn-local-dev-secret-not-for-production") + ":buyer");
}

export async function startBuyerSession(id: string): Promise<void> {
  const token = await new SignJWT({ sub: id }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("60d").sign(secret());
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 60 });
}
export async function endBuyerSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

export async function currentBuyer(): Promise<Buyer | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return await q1<Buyer>("select id, email, name, email_verified_at from ticketbarn_buyers where id = $1", [payload.sub]);
  } catch {
    return null;
  }
}

/** Sends (or re-sends) the confirm-your-email link. A new token each time; older links stop working. */
export async function sendBuyerConfirmation(b: { id: string; email: string; name: string }): Promise<void> {
  const token = randomCode(32);
  await q("update ticketbarn_buyers set verify_token = $2 where id = $1", [b.id, token]);
  const link = `${siteUrl()}/my-tickets/confirm?token=${token}`;
  await sendEmail(
    b.email,
    "Confirm your email for Ticketbarn",
    `<div style="font-family:system-ui,Segoe UI,Arial,sans-serif;max-width:520px;margin:0 auto">
      <h1 style="font-size:22px">One tap to see your tickets</h1>
      <p>Confirm this is your email and every ticket bought with it will show up in My tickets.</p>
      <p><a href="${link}" style="display:inline-block;padding:14px 22px;border-radius:10px;background:#0f1a2e;color:#fff;font-weight:700;text-decoration:none">Confirm my email</a></p>
      <p style="font-size:13px;color:#667">If you did not make a Ticketbarn account, you can ignore this email.</p>
    </div>`,
  );
}

export type BuyerTicketRow = {
  kind: "order" | "gift";
  ref: string;
  link: string;
  status: string;
  title: string;
  slug: string;
  venue: string;
  city: string;
  timezone: string;
  starts_at: string | null;
  qty: number;
  total_cents: number;
};

/** Every order bought with this email, plus single tickets other people sent to it. */
export async function buyerTickets(email: string): Promise<BuyerTicketRow[]> {
  const orders = await q<Omit<BuyerTicketRow, "kind" | "link"> & { access_token: string }>(
    `select o.ref, o.access_token, o.status, o.total_cents, e.title, e.slug, e.venue_name as venue, e.city, e.timezone, s.starts_at,
            (select count(*)::int from ticketbarn_tickets t where t.order_id = o.id) as qty
       from ticketbarn_orders o join ticketbarn_events e on e.id = o.event_id left join ticketbarn_sessions s on s.id = o.session_id
      where lower(o.buyer_email) = $1 and o.status in ('paid', 'refunded')
      order by s.starts_at nulls last, o.paid_at desc limit 100`,
    [email.toLowerCase()],
  );
  const gifts = await q<{ code: string; status: string; title: string; slug: string; venue: string; city: string; timezone: string; starts_at: string | null }>(
    `select t.code, t.status, e.title, e.slug, e.venue_name as venue, e.city, e.timezone, s.starts_at
       from ticketbarn_tickets t join ticketbarn_orders o on o.id = t.order_id join ticketbarn_events e on e.id = t.event_id left join ticketbarn_sessions s on s.id = t.session_id
      where lower(t.holder_email) = $1 and lower(o.buyer_email) <> $1 and o.status = 'paid'
      order by s.starts_at nulls last limit 100`,
    [email.toLowerCase()],
  );
  return [
    ...orders.map(({ access_token, ...o }) => ({ ...o, kind: "order" as const, link: `/order/${o.ref}?t=${access_token}` })),
    ...gifts.map((g) => ({ kind: "gift" as const, ref: g.code, link: `/t/${g.code}`, status: g.status === "void" ? "refunded" : "paid", title: g.title, slug: g.slug, venue: g.venue, city: g.city, timezone: g.timezone, starts_at: g.starts_at, qty: 1, total_cents: 0 })),
  ];
}

/** True only when the request comes to this computer or the office network (never on Vercel). */
export async function isThisComputer(): Promise<boolean> {
  if (process.env.VERCEL) return false;
  const host = (await headers()).get("host") || "";
  return /^(localhost|127\.0\.0\.1|\[::1\]|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/.test(host);
}

/** A demo or test server (TICKETBARN_DEMO=1): seeded accounts exist and payments are simulated. */
export function isDemoServer(): boolean {
  return process.env.TICKETBARN_DEMO === "1";
}

/** Show the seeded test accounts: on this computer, or on a demo server. */
export async function isLocalTesting(): Promise<boolean> {
  return isDemoServer() || (await isThisComputer());
}

/** Splits a buyer's tickets into coming up (including tonight's) and past or refunded. */
export function splitTickets(rows: BuyerTicketRow[]): { upcoming: BuyerTicketRow[]; past: BuyerTicketRow[] } {
  const cutoff = Date.now() - 6 * 3600000;
  const upcoming = rows.filter((r) => r.status !== "refunded" && (!r.starts_at || new Date(r.starts_at).getTime() > cutoff));
  return { upcoming, past: rows.filter((r) => !upcoming.includes(r)) };
}
