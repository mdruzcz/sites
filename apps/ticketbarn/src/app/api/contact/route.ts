import { NextResponse } from "next/server";
import { q } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { allow, clientIp } from "@/lib/rate";
import { esc, isEmail } from "@/lib/util";

const TOPICS = ["Selling tickets", "Help with my tickets", "Billing and payouts", "Something else"];
const NOTIFY_TO = process.env.CONTACT_TO_EMAIL || "service@masterdecker.com";

function bad(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return bad("Please fill in the form and try again.");

  // Bots: a filled honeypot, or a form sent faster than a person can type. Pretend it worked.
  const started = Number(body.startedAt);
  const tooFast = !Number.isFinite(started) || Date.now() - started < 3000;
  if (String(body.company ?? "").trim() || tooFast) return NextResponse.json({ ok: true });

  if (!allow("contact:" + clientIp(req), 5, 10 * 60 * 1000)) {
    return bad("That is a lot of messages in a short time. Please wait a few minutes and try again.", 429);
  }

  const name = String(body.name ?? "").trim().slice(0, 120);
  const email = String(body.email ?? "").trim().slice(0, 200);
  const topic = TOPICS.includes(String(body.topic)) ? String(body.topic) : "Something else";
  const message = String(body.message ?? "").trim().slice(0, 4000);

  if (name.length < 2) return bad("Please enter your name.");
  if (!isEmail(email)) return bad("Please enter a valid email address so we can reply.");
  if (message.length < 10) return bad("Please tell us a little more so we can help.");

  // The email is the critical path; the saved row is the backup. Fail only when both fail.
  const saved = await q("insert into ticketbarn_contact_messages (name, email, topic, message) values ($1,$2,$3,$4)", [name, email, topic, message])
    .then(() => true)
    .catch((e) => { console.error("[contact] could not save message", e); return false; });

  const html = `
    <h2 style="font-family:sans-serif">New message from the Ticketbarn contact form</h2>
    <table style="font-family:sans-serif;font-size:15px;border-collapse:collapse">
      <tr><td style="padding:4px 12px 4px 0;color:#666">Name</td><td>${esc(name)}</td></tr>
      <tr><td style="padding:4px 12px 4px 0;color:#666">Email</td><td><a href="mailto:${esc(email)}">${esc(email)}</a></td></tr>
      <tr><td style="padding:4px 12px 4px 0;color:#666">Topic</td><td>${esc(topic)}</td></tr>
    </table>
    <p style="font-family:sans-serif;font-size:15px;white-space:pre-wrap">${esc(message)}</p>`;
  const sent = await sendEmail(NOTIFY_TO, `Quote Request from ${name} - Ticketbarn`, html).catch(() => false);

  if (!saved && !sent) return bad("We could not send your message. Please email hello@ticketbarn.ca instead.", 502);
  return NextResponse.json({ ok: true });
}
