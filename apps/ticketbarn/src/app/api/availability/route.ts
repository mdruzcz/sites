import { NextResponse } from "next/server";
import { getSessions, getTicketTypes, typeRemaining } from "@/lib/store";

const UUID = /^[0-9a-f-]{36}$/i;

export async function GET(req: Request) {
  const url = new URL(req.url);
  const eventId = url.searchParams.get("event") || "";
  const sessionId = url.searchParams.get("session");
  if (!UUID.test(eventId) || (sessionId && !UUID.test(sessionId))) return NextResponse.json({ error: "Bad request." }, { status: 400 });
  const types = await getTicketTypes(eventId);
  const sessions = await getSessions(eventId);
  return NextResponse.json(
    { types: await typeRemaining(eventId, sessionId, types), sessions: Object.fromEntries(sessions.map((s) => [s.id, s.remaining])) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
