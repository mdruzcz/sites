import { NextResponse } from "next/server";
import { transferTicket } from "@/lib/store";
import { sendEmail } from "@/lib/email";
import { allow, clientIp } from "@/lib/rate";
import { siteUrl } from "@/lib/site";
import { esc, isEmail } from "@/lib/util";

export async function POST(req: Request, { params }: { params: Promise<{ code: string }> }) {
  if (!allow("transfer:" + clientIp(req), 20, 10 * 60 * 1000)) return NextResponse.json({ error: "Too many tries. Please wait a few minutes." }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  const name = String(body.name || "").trim().slice(0, 120);
  const email = String(body.email || "").trim().slice(0, 200);
  if (name.length < 2) return NextResponse.json({ error: "Please enter their name." }, { status: 400 });
  if (!isEmail(email)) return NextResponse.json({ error: "Please enter a valid email for them." }, { status: 400 });
  const r = await transferTicket((await params).code, String(body.token || ""), name, email);
  if (!r.ok) return NextResponse.json({ error: r.error }, { status: 400 });
  const link = `${siteUrl()}/t/${r.code}`;
  await sendEmail(email, `${r.from} sent you a ticket to ${r.event.title}`,
    `<div style="font-family:system-ui,Arial,sans-serif;max-width:560px;color:#231a15"><h1 style="font-size:22px">${esc(name)}, you have a ticket</h1>
     <p>${esc(r.from)} sent you a ticket to <strong>${esc(r.event.title)}</strong> at ${esc(r.event.venue_name)}${r.event.city ? ", " + esc(r.event.city) : ""}.</p>
     <p><a href="${link}" style="display:inline-block;background:#c2410c;color:#fff;padding:14px 22px;border-radius:10px;text-decoration:none;font-weight:700">Open your ticket</a></p>
     <p style="font-size:13px;color:#7a6a5f">Show the QR code on your phone at the gate. Tickets by Ticketbarn.ca</p></div>`);
  return NextResponse.json({ ok: true, code: r.code });
}
