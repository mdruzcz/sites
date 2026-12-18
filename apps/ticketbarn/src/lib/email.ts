import "server-only";
import { q } from "./db";
import { money } from "./fees";
import { esc, fmtDate, fmtTime } from "./util";
import { siteUrl } from "./site";
import type { OrderView } from "./store";

/**
 * Every email is saved to ticketbarn_emails. It is also sent through Resend when
 * RESEND_API_KEY is set; without a key (local testing) it is only saved and logged.
 */
/** Seeded and sample addresses: never handed to Resend (bounces hurt the sending domain), only saved. */
const DEMO_ADDRESS = /@example\.(com|org|net)$/i;
/** The seeded test logins use @ticketbarn.ca; on a live server those are real forwarded inboxes. */
const SEEDED_ADDRESS = /@ticketbarn\.ca$/i;
const seededServer = () => process.env.TICKETBARN_DEMO === "1" || !process.env.VERCEL;

export async function sendEmail(to: string, subject: string, html: string): Promise<boolean> {
  let sent = false;
  const key = process.env.RESEND_API_KEY;
  if (key && (DEMO_ADDRESS.test(to) || (seededServer() && SEEDED_ADDRESS.test(to)))) {
    console.log(`[email] (not sent, demo address) to=${to} subject="${subject}"`);
  } else if (key) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: process.env.EMAIL_FROM || "Ticketbarn <tickets@masterdecker.com>", to, subject, html }),
      });
      sent = res.ok;
      if (!res.ok) console.error("[email] Resend refused:", res.status, await res.text());
    } catch (e) {
      console.error("[email] send failed", e);
    }
  } else {
    console.log(`[email] (not sent, no RESEND_API_KEY) to=${to} subject="${subject}"`);
  }
  await q("insert into ticketbarn_emails (to_email, subject, html, sent) values ($1,$2,$3,$4)", [to, subject, html, sent]).catch(() => {});
  return sent;
}

export async function sendOrderConfirmation(v: OrderView): Promise<void> {
  const { order, items, tickets, event, organizer, session } = v;
  const base = siteUrl();
  const link = `${base}/order/${order.ref}?t=${order.access_token}`;
  const when = session ? `${fmtDate(session.starts_at, event.timezone)} at ${fmtTime(session.starts_at, event.timezone)}` : "Valid all season";
  const rows = items.map((i) => `<tr><td style="padding:6px 0">${i.qty} × ${esc(i.name)}</td><td style="padding:6px 0;text-align:right">${money(i.qty * i.unit_price_cents)}</td></tr>`).join("");
  const extra = [
    order.discount_cents ? `<tr><td>Discount (${esc(order.promo_code || "")})</td><td style="text-align:right">-${money(order.discount_cents)}</td></tr>` : "",
    order.tax_cents ? `<tr><td>HST</td><td style="text-align:right">${money(order.tax_cents)}</td></tr>` : "",
    order.buyer_fee_cents ? `<tr><td>Service fee</td><td style="text-align:right">${money(order.buyer_fee_cents)}</td></tr>` : "",
  ].join("");
  const html = `<div style="font-family:system-ui,Segoe UI,Arial,sans-serif;max-width:560px;margin:0 auto;color:#111a2e">
  <p style="font-size:13px;color:#56637a;margin:0 0 4px">${esc(organizer.name)}</p>
  <h1 style="font-size:24px;margin:0 0 6px">You're going to ${esc(event.title)}</h1>
  <p style="margin:0 0 18px;font-size:16px"><strong>${esc(when)}</strong><br>${esc(event.venue_name)}${event.address ? ", " + esc(event.address) : ""}${event.city ? ", " + esc(event.city) : ""}</p>
  <p><a href="${link}" style="display:inline-block;background:#c2410c;color:#fff;padding:14px 22px;border-radius:10px;text-decoration:none;font-weight:700">View your ${tickets.length} ticket${tickets.length === 1 ? "" : "s"}</a></p>
  <p style="font-size:14px;color:#56637a">Show the QR code on your phone at the gate. No need to print.</p>
  <table style="width:100%;border-top:1px solid #dbe2ee;margin-top:18px;font-size:15px;border-collapse:collapse">${rows}${extra}
  <tr><td style="padding:10px 0;border-top:1px solid #dbe2ee"><strong>Total paid</strong></td><td style="padding:10px 0;border-top:1px solid #dbe2ee;text-align:right"><strong>${money(order.total_cents)}</strong></td></tr></table>
  <p style="font-size:13px;color:#56637a">Order ${order.ref}. Questions about the event? Contact ${esc(organizer.name)}${organizer.contact_email ? ` at ${esc(organizer.contact_email)}` : ""}.</p>
  <p style="font-size:12px;color:#56637a">Tickets by Ticketbarn.ca</p></div>`;
  await sendEmail(order.buyer_email, `Your tickets for ${event.title} (${order.ref})`, html);
}
