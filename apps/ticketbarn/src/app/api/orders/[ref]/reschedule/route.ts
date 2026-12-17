import { NextResponse } from "next/server";
import { getOrder, rescheduleOrder } from "@/lib/store";
import { sendOrderConfirmation } from "@/lib/email";
import { notifyWaitlist } from "@/lib/waitlist";

export async function POST(req: Request, { params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const body = await req.json().catch(() => ({}));
  const token = String(body.token || "");
  const before = await getOrder(ref, token);
  const r = await rescheduleOrder(ref, token, String(body.sessionId || ""));
  if (!r.ok) return NextResponse.json({ error: r.error }, { status: 400 });
  const view = await getOrder(ref, token);
  if (view) await sendOrderConfirmation(view);
  // The old time slot just gained room: tell anyone waiting for it.
  if (before?.order.session_id) await notifyWaitlist(before.order.session_id).catch(() => {});
  return NextResponse.json({ ok: true });
}
