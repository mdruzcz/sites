import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getOrder } from "@/lib/store";
import { CheckoutForm } from "@/components/checkout-form";
import { money } from "@/lib/fees";
import { fmtDate, fmtTime } from "@/lib/util";
import { PAYMENTS_OFF_MESSAGE, paymentMode } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Checkout", description: "Complete your ticket order securely on Ticketbarn.", robots: { index: false } };

export default async function CheckoutPage({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ t?: string }> }) {
  const { ref } = await params;
  const { t } = await searchParams;
  const view = t ? await getOrder(ref, t) : null;
  if (!view) notFound();
  const { order, items, event, session } = view;
  if (order.status === "paid") redirect(`/order/${order.ref}?t=${order.access_token}`);
  const back = `/e/${event.slug}`;
  const dead = order.status !== "pending";

  return (
    <div className="wrap py-8 max-w-5xl">
      <Link href={back} className="text-sm font-semibold text-accent underline inline-block py-2">← Back to {event.title}</Link>
      <h1 className="text-3xl sm:text-4xl font-extrabold mt-2">Checkout</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px] items-start">
        <div>
          {dead ? (
            <div className="card p-6 text-center">
              <h2 className="text-2xl font-bold">This basket is closed</h2>
              <p className="mt-2 text-ink-soft">Nothing was charged.</p>
              <Link href={back} className="btn mt-5">Choose tickets again</Link>
            </div>
          ) : order.total_cents > 0 && paymentMode() === "off" ? (
            <div className="card p-6 text-center">
              <h2 className="text-2xl font-bold">Card payments open soon</h2>
              <p className="mt-2 text-ink-soft">{PAYMENTS_OFF_MESSAGE} Nothing was charged.</p>
              <Link href={back} className="btn mt-5">Back to the event</Link>
            </div>
          ) : (
            <CheckoutForm
              orderRef={order.ref} token={order.access_token} expiresAt={new Date(order.expires_at).toISOString()} backHref={back} testMode={paymentMode() === "test"}
              initial={{ subtotalCents: order.subtotal_cents, discountCents: order.discount_cents, taxCents: order.tax_cents, buyerFeeCents: order.buyer_fee_cents, totalCents: order.total_cents, platformFeeCents: order.platform_fee_cents, processingFeeCents: order.processing_fee_cents, promoCode: order.promo_code }}
              questions={event.questions ?? []} waiver={event.waiver_text || ""}
            />
          )}
        </div>
        <aside className="card p-5 lg:sticky lg:top-20 order-first lg:order-none">
          <p className="eyebrow">Your order</p>
          <h2 className="text-xl font-bold mt-1">{event.title}</h2>
          <p className="font-semibold mt-1">{session ? `${fmtDate(session.starts_at, event.timezone)} at ${fmtTime(session.starts_at, event.timezone)}` : "Valid all season"}</p>
          <p className="text-sm text-muted">{event.venue_name}{event.city ? `, ${event.city}` : ""}</p>
          <ul className="mt-4 border-t border-line pt-3 grid gap-2 text-sm">
            {items.map((i) => (
              <li key={i.id} className="flex justify-between gap-3"><span>{i.qty} × {i.name}</span><span className="tabular-nums">{i.unit_price_cents === 0 ? "Free" : money(i.qty * i.unit_price_cents)}</span></li>
            ))}
          </ul>
          {event.refund_policy && <p className="mt-4 text-xs text-muted border-t border-line pt-3"><strong>Refunds and changes:</strong> {event.refund_policy}</p>}
        </aside>
      </div>
    </div>
  );
}
