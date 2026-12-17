import "server-only";
import Stripe from "stripe";
import { siteUrl } from "./site";
import type { OrderView } from "./store";

/**
 * Stripe Checkout with Connect destination charges.
 *
 * Organizers on Stripe Connect (payout_mode "direct", the default):
 *  - the charge is made on behalf of the organizer's own Express account (on_behalf_of),
 *    so the organizer is the seller of record and the money settles to their Stripe balance;
 *  - Stripe moves the full amount to that account and takes application_fee_amount back
 *    for Ticketbarn ($1 per paid ticket + the card processing Stripe bills the platform);
 *  - Stripe pays the organizer's bank every Wednesday. Ticketbarn never holds the money.
 *
 * Organizers on the staff-only fallback (payout_mode "weekly") are charged to the platform
 * account and paid by hand from the weekly statement.
 *
 * NOT yet exercised against a real Stripe account: local testing uses the simulated
 * "test" provider in /api/orders/[ref]/pay.
 */
export function stripe(): Stripe {
  return new Stripe(process.env.STRIPE_SECRET_KEY!);
}

export async function createStripeCheckout(v: OrderView): Promise<string> {
  const { order, event, organizer } = v;
  const base = siteUrl();
  const direct = organizer.payout_mode !== "weekly";
  const connected = direct ? organizer.stripe_account_id : null;
  if (direct && (!connected || !organizer.stripe_charges_enabled)) throw new Error("Organizer has not finished connecting Stripe.");
  const meta = { ticketbarn_order: order.id, ticketbarn_ref: order.ref };
  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    customer_email: order.buyer_email,
    client_reference_id: order.id,
    metadata: meta,
    expires_at: Math.max(Math.floor(Date.now() / 1000) + 31 * 60, Math.floor(new Date(order.expires_at).getTime() / 1000)),
    line_items: [{ quantity: 1, price_data: { currency: "cad", unit_amount: order.total_cents, product_data: { name: `${event.title} (order ${order.ref})` } } }],
    payment_intent_data: connected
      ? {
          application_fee_amount: order.platform_fee_cents + order.processing_fee_cents,
          on_behalf_of: connected,
          transfer_data: { destination: connected },
          metadata: meta,
        }
      : { metadata: meta },
    success_url: `${base}/order/${order.ref}?t=${order.access_token}&paid=1`,
    cancel_url: `${base}/checkout/${order.ref}?t=${order.access_token}`,
  });
  return session.url!;
}
