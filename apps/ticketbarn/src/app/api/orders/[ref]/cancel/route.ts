import { NextResponse } from "next/server";
import { cancelPending } from "@/lib/store";

export async function POST(req: Request, { params }: { params: Promise<{ ref: string }> }) {
  const body = await req.json().catch(() => ({}));
  await cancelPending((await params).ref, String(body.token || ""));
  return NextResponse.json({ ok: true });
}
