import "server-only";
import { q, q1 } from "./db";
import { sendEmail } from "./email";
import { siteUrl } from "./site";
import { esc, fmtDate, fmtTime } from "./util";

export async function joinWaitlist(eventId: string, sessionId: string, name: string, email: string, qty: number): Promise<void> {
  const dupe = await q1("select id from ticketbarn_waitlist where session_id = $1 and lower(email) = $2 and notified_at is null", [sessionId, email.toLowerCase()]);
  if (dupe) return;
  await q("insert into ticketbarn_waitlist (event_id, session_id, name, email, qty) values ($1,$2,$3,$4,$5)", [eventId, sessionId, name, email.toLowerCase(), qty]);
}

/** Places opened up at a time slot (refund, move, cancelled basket): email everyone still waiting for it, once. */
export async function notifyWaitlist(sessionId: string): Promise<number> {
  const waiting = await q<{ id: string; email: string; name: string; title: string; slug: string; starts_at: Date; timezone: string }>(
    `select w.id, w.email, w.name, e.title, e.slug, s.starts_at, e.timezone from ticketbarn_waitlist w
     join ticketbarn_sessions s on s.id = w.session_id join ticketbarn_events e on e.id = w.event_id
     where w.session_id = $1 and w.notified_at is null and s.status = 'open' and s.starts_at > now()`,
    [sessionId],
  );
  for (const w of waiting) {
    const when = `${fmtDate(w.starts_at, w.timezone)} at ${fmtTime(w.starts_at, w.timezone)}`;
    await sendEmail(w.email, `Places just opened up: ${w.title}`,
      `<div style="font-family:system-ui,Arial,sans-serif;max-width:560px;color:#231a15"><h1 style="font-size:22px">Places just opened up</h1>
       <p>${w.name ? esc(w.name) + ", you" : "You"} asked us to tell you if room opened for <strong>${esc(w.title)}</strong> on <strong>${esc(when)}</strong>. It has.</p>
       <p><a href="${siteUrl()}/e/${w.slug}" style="display:inline-block;background:#c2410c;color:#fff;padding:14px 22px;border-radius:10px;text-decoration:none;font-weight:700">Get tickets</a></p>
       <p style="font-size:13px;color:#7a6a5f">First come, first served. Everyone on the waiting list got this email.</p></div>`);
    await q("update ticketbarn_waitlist set notified_at = now() where id = $1", [w.id]);
  }
  return waiting.length;
}
