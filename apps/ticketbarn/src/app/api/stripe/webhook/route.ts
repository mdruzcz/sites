import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { q1 } from "@/lib/db";
import { completeOrder, orderView } from "@/lib/store";
import { sendOrderConfirmation } from "@/lib/email";
import { stripe } from "@/lib/payments";
import { markDisconnected, syncFromAccount } from "@/lib/connect";
import type { Order } from "@/lib/types";

/**
 * One endpoint for both Stripe webhooks:
 *  - the platform endpoint (STRIPE_WEBHOOK_SECRET): checkout.session.completed
 *  - the Connect endpoint (STRIPE_CONNECT_WEBHOOK_SECRET): account.updated, account.application.deauthorized
 * Not yet exercised against Stripe. Only acts on events that carry our own metadata or a known account.
 */
export async function POST(req: Request) {
  const secrets = [process.env.STRIPE_WEBHOOK_SECRET, process.env.STRIPE_CONNECT_WEBHOOK_SECRET].filter((s): s is string => !!s);
  const sig = req.headers.get("stripe-signature");
  if (!secrets.length || !sig) return NextResponse.json({ error: "Not configured." }, { status: 400 });
  const body = await req.text();
  let event: Stripe.Event | null = null;
  for (const secret of secrets) {
    try {
      event = stripe().webhooks.constructEvent(body, sig, secret);
      break;
    } catch {
      // try the next secret
    }
  }
  if (!event) return NextResponse.json({ error: "Bad signature." }, { status: 400 });

  if (event.type === "checkout.session.completed") {
    const s = event.data.object;
    const orderId = s.metadata?.ticketbarn_order;
    if (orderId && s.payment_status === "paid") {
      const result = await completeOrder(orderId, "stripe", String(s.payment_intent));
      if (result?.fresh) {
        const order = await q1<Order>("select * from ticketbarn_orders where id = $1", [orderId]);
        if (order) await sendOrderConfirmation(await orderView(order));
      }
    }
  } else if (event.type === "account.updated") {
    await syncFromAccount(event.data.object);
  } else if (event.type === "account.application.deauthorized" && event.account) {
    await markDisconnected(event.account);
  }
  return NextResponse.json({ received: true });
}
