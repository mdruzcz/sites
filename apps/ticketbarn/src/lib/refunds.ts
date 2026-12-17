import "server-only";
import { getDb } from "./db";
import { stripe } from "./payments";
import { notifyWaitlist } from "./waitlist";
import type { Order } from "./types";

/**
 * Refund a paid order in full, void its tickets, and tell anyone waiting for that time.
 * Card orders are refunded through Stripe first; door, comp, free and test orders are only marked.
 * Returns an error string when the card refund is refused (nothing is changed in that case).
 *
 * Money on a Stripe Connect (destination) charge, for an order of T with Ticketbarn fee F
 * and card processing P (application fee = F + P):
 *  1. refund T to the buyer and pull the transfer back from the organizer (reverse_transfer),
 *     keeping the application fee (refund_application_fee: false). Organizer is down F + P.
 *  2. send F back to the organizer: Ticketbarn waives its $1 per ticket on refunds.
 * So the organizer bears only the card processing Stripe does not return, which is what
 * their weekly statement shows. A charge with no transfer (staff fallback) is a plain refund.
 */
export async function refundOrder(order: Order, reason = ""): Promise<{ ok: true } | { ok: false; error: string }> {
  if (order.status !== "paid") return { ok: false, error: "Only a paid order can be refunded." };
  let feeBackTo: string | null = null;
  if (order.payment_provider === "stripe") {
    if (!order.payment_ref) return { ok: false, error: "This order has no card payment on file, so it cannot be refunded here." };
    try {
      const pi = await stripe().paymentIntents.retrieve(order.payment_ref);
      const dest = pi.transfer_data?.destination;
      feeBackTo = dest ? (typeof dest === "string" ? dest : dest.id) : null;
      await stripe().refunds.create(
        feeBackTo
          ? { payment_intent: order.payment_ref, reverse_transfer: true, refund_application_fee: false, metadata: { ticketbarn_order: order.id } }
          : { payment_intent: order.payment_ref, metadata: { ticketbarn_order: order.id } },
        { idempotencyKey: "refund-" + order.id },
      );
    } catch (e) {
      console.error("[refund] Stripe refused", e);
      return { ok: false, error: "The card refund did not go through, so nothing was changed. Please try again or check Stripe." };
    }
  }
  const db = await getDb();
  await db.tx(async (t) => {
    await t("update ticketbarn_orders set status = 'refunded', refunded_at = now(), refund_reason = $2 where id = $1 and status = 'paid'", [order.id, reason || null]);
    await t("update ticketbarn_tickets set status = 'void' where order_id = $1", [order.id]);
  });
  if (feeBackTo && order.platform_fee_cents > 0) {
    // The buyer already has their money back; a failure here only leaves Ticketbarn's $1 to hand back by hand.
    await stripe().transfers
      .create(
        { amount: order.platform_fee_cents, currency: "cad", destination: feeBackTo, description: `Ticketbarn fee waived on refunded order ${order.ref}`, metadata: { ticketbarn_order: order.id, kind: "fee_back" } },
        { idempotencyKey: "feeback-" + order.id },
      )
      .catch((e) => console.error(`[refund] fee-back transfer failed for order ${order.ref}: send ${order.platform_fee_cents} cents to ${feeBackTo} by hand`, e));
  }
  if (order.session_id) await notifyWaitlist(order.session_id).catch((e) => console.error("[waitlist] notify failed", e));
  return { ok: true };
}
