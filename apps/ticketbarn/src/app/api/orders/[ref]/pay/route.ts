import { NextResponse } from "next/server";
import { q } from "@/lib/db";
import { completeOrder, getOrder, setBuyer } from "@/lib/store";
import { sendOrderConfirmation } from "@/lib/email";
import { createStripeCheckout } from "@/lib/payments";
import { canSellPaid } from "@/lib/connect";
import { PAYMENTS_OFF_MESSAGE, paymentMode } from "@/lib/site";
import { isEmail, randomCode } from "@/lib/util";

export async function POST(req: Request, { params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const body = await req.json().catch(() => ({}));
  const token = String(body.token || "");
  const name = String(body.name || "").trim().slice(0, 120);
  const email = String(body.email || "").trim().slice(0, 200);
  const phone = String(body.phone || "").trim().slice(0, 40);
  if (name.length < 2) return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  if (!isEmail(email)) return NextResponse.json({ error: "Please enter a valid email. Your tickets are sent there." }, { status: 400 });

  const view = await getOrder(ref, token);
  if (!view) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  const done = `/order/${view.order.ref}?t=${view.order.access_token}`;
  if (view.order.status === "paid") return NextResponse.json({ redirect: done });
  if (view.order.status !== "pending" || new Date(view.order.expires_at) < new Date()) return NextResponse.json({ error: "Your 10 minutes ran out and the tickets were released. Please start again.", expired: true }, { status: 410 });

  // Organizer's own checkout questions and waiver.
  const answers: Record<string, string> = {};
  const given = body.answers && typeof body.answers === "object" ? (body.answers as Record<string, unknown>) : {};
  for (const qn of view.event.questions ?? []) {
    const v = qn.type === "checkbox" ? (given[qn.id] === true || given[qn.id] === "yes" ? "yes" : "") : String(given[qn.id] ?? "").trim().slice(0, 500);
    if (qn.type === "select" && v && !qn.options.includes(v)) return NextResponse.json({ error: `Please choose an answer for: ${qn.label}` }, { status: 400 });
    if (qn.required && !v) return NextResponse.json({ error: `Please answer: ${qn.label}` }, { status: 400 });
    if (v) answers[qn.id] = v;
  }
  if (view.event.waiver_text && !body.waiver) return NextResponse.json({ error: "Please tick the box to accept the terms for this event." }, { status: 400 });
  // Live server without Stripe yet: never complete a paid order with the simulated card form.
  if (view.order.total_cents > 0 && paymentMode() === "off") {
    return NextResponse.json({ error: PAYMENTS_OFF_MESSAGE }, { status: 409 });
  }
  // Card money goes straight to the organizer's Stripe account, so it has to be connected first.
  if (view.order.total_cents > 0 && !canSellPaid(view.organizer)) {
    return NextResponse.json({ error: "This organizer has not finished setting up card payments yet, so paid tickets cannot be bought online right now. Please contact the organizer." }, { status: 409 });
  }

  await setBuyer(view.order.id, { name, email, phone, optIn: !!body.optIn, answers, waiver: !!body.waiver });

  let provider: string;
  if (view.order.total_cents === 0) provider = "free";
  else if (paymentMode() === "stripe") {
    // Stripe Checkout sessions live at least 30 minutes, so keep the hold for as long.
    await q("update ticketbarn_orders set expires_at = now() + interval '35 minutes' where id = $1", [view.order.id]);
    const fresh = (await getOrder(ref, token))!;
    return NextResponse.json({ redirect: await createStripeCheckout(fresh) });
  } else if (paymentMode() === "test") provider = "test";
  else return NextResponse.json({ error: PAYMENTS_OFF_MESSAGE }, { status: 409 });

  const result = await completeOrder(view.order.id, provider, `${provider}_${randomCode(10)}`);
  if (!result) return NextResponse.json({ error: "This order can no longer be completed." }, { status: 409 });
  if (result.fresh) await sendOrderConfirmation((await getOrder(ref, token))!);
  return NextResponse.json({ redirect: done });
}
