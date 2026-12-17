import { NextResponse } from "next/server";
import { createOrder } from "@/lib/store";
import { allow, clientIp } from "@/lib/rate";

export async function POST(req: Request) {
  if (!allow("hold:" + clientIp(req), 30, 10 * 60 * 1000)) return NextResponse.json({ error: "Too many baskets started. Please wait a few minutes." }, { status: 429 });
  const body = await req.json().catch(() => null);
  if (!body || typeof body.eventId !== "string" || !Array.isArray(body.lines)) return NextResponse.json({ error: "Bad request." }, { status: 400 });
  const lines = body.lines.filter((l: { typeId?: unknown; qty?: unknown }) => typeof l?.typeId === "string" && Number.isInteger(l?.qty)).slice(0, 30);
  const result = await createOrder({ eventId: body.eventId, sessionId: typeof body.sessionId === "string" ? body.sessionId : null, lines, source: typeof body.source === "string" ? body.source : null });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 409 });
  return NextResponse.json({ ref: result.order.ref, token: result.order.access_token });
}
