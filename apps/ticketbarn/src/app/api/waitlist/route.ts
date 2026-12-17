import { NextResponse } from "next/server";
import { q1 } from "@/lib/db";
import { joinWaitlist } from "@/lib/waitlist";
import { allow, clientIp } from "@/lib/rate";
import { isEmail } from "@/lib/util";

const UUID = /^[0-9a-f-]{36}$/i;

export async function POST(req: Request) {
  if (!allow("waitlist:" + clientIp(req), 10, 10 * 60 * 1000)) return NextResponse.json({ error: "Too many tries. Please wait a few minutes." }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  const sessionId = String(body.sessionId || "");
  const email = String(body.email || "").trim().slice(0, 200);
  if (!UUID.test(sessionId)) return NextResponse.json({ error: "Bad request." }, { status: 400 });
  if (!isEmail(email)) return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  const s = await q1<{ event_id: string }>("select s.event_id from ticketbarn_sessions s join ticketbarn_events e on e.id = s.event_id where s.id = $1 and s.status = 'open' and s.starts_at > now() and e.status = 'published'", [sessionId]);
  if (!s) return NextResponse.json({ error: "That time is no longer on sale." }, { status: 404 });
  await joinWaitlist(s.event_id, sessionId, String(body.name || "").trim().slice(0, 120), email, Math.min(20, Math.max(1, Math.floor(Number(body.qty) || 1))));
  return NextResponse.json({ ok: true });
}
