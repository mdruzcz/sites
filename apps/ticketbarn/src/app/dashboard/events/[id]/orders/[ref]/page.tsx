import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { q1 } from "@/lib/db";
import { ownedEvent } from "@/lib/organizer";
import { orderView } from "@/lib/store";
import { money } from "@/lib/fees";
import { fmtDateTime } from "@/lib/util";
import { ActionButton } from "@/components/dashboard/action-form";
import { refundOrderAction, resendEmailAction } from "../../../../actions";
import { isTicked } from "@/lib/comms";
import type { Order, Question } from "@/lib/types";

const CHANNEL: Record<string, string> = { online: "Online", door: "Door (box office)", comp: "Complimentary" };

export const metadata: Metadata = { title: "Order", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function OrderPage({ params }: { params: Promise<{ id: string; ref: string }> }) {
  const { id, ref } = await params;
  const { event } = await ownedEvent(id);
  const order = await q1<Order>("select * from ticketbarn_orders where ref = $1 and event_id = $2", [ref.toUpperCase(), event.id]);
  if (!order) notFound();
  const v = await orderView(order);
  const tz = event.timezone;
  const fields = { event_id: event.id, ref: order.ref };
  const link = order.source ? await q1<{ label: string }>("select label from ticketbarn_tracking_links where event_id = $1 and code = $2", [event.id, order.source]) : null;
  const questions: Question[] = Array.isArray(event.questions) ? event.questions : [];
  const stored: Record<string, unknown> = order.answers && typeof order.answers === "object" ? order.answers : {};
  // Questions in their checkout order first, then answers to questions that have since been removed.
  const answers: [string, string][] = [
    ...questions.filter((x) => x.id in stored).map((x): [string, string] => [x.label, x.type === "checkbox" ? (isTicked(stored[x.id]) ? "Yes" : "No") : String(stored[x.id] ?? "").trim() || "No answer"]),
    ...Object.keys(stored).filter((k) => !questions.some((x) => x.id === k)).map((k): [string, string] => [k, typeof stored[k] === "boolean" ? (stored[k] ? "Yes" : "No") : String(stored[k] ?? "").trim() || "No answer"]),
  ];
  const rows: [string, string][] = [
    ["Tickets", money(order.subtotal_cents)],
    ...(order.discount_cents ? [[`Discount${order.promo_code ? ` (${order.promo_code})` : ""}`, "-" + money(order.discount_cents)] as [string, string]] : []),
    ...(order.tax_cents ? [["HST", money(order.tax_cents)] as [string, string]] : []),
    ...(order.buyer_fee_cents ? [["Service fee paid by buyer", money(order.buyer_fee_cents)] as [string, string]] : []),
  ];
  return (
    <div className="grid max-w-3xl gap-5">
      <Link href={`/dashboard/events/${event.id}/orders`} className="inline-block py-2 text-sm font-semibold text-accent">&larr; All orders</Link>
      <section className="card p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold">Order {order.ref}</h2>
            <p className="text-sm text-muted">{order.paid_at ? `Paid ${fmtDateTime(order.paid_at, tz)}` : `Created ${fmtDateTime(order.created_at, tz)}`}{order.payment_provider ? ` by ${order.payment_provider === "test" ? "test payment" : order.payment_provider}` : ""}</p>
          </div>
          <span className={`chip ${order.status === "paid" ? "bg-ok/10 text-ok" : "bg-line text-muted"}`}>{order.status === "paid" ? "Paid" : order.status === "refunded" ? "Refunded" : order.status}</span>
        </div>
        <dl className="mt-4 grid gap-1 text-sm sm:grid-cols-2">
          <div><dt className="text-muted">Buyer</dt><dd className="font-semibold">{order.buyer_name}</dd></div>
          <div><dt className="text-muted">Email</dt><dd className="font-semibold break-all">{order.buyer_email}</dd></div>
          <div><dt className="text-muted">Phone</dt><dd className="font-semibold">{order.buyer_phone || "Not given"}</dd></div>
          <div><dt className="text-muted">For</dt><dd className="font-semibold">{v.session ? fmtDateTime(v.session.starts_at, tz) : "All season"}</dd></div>
        </dl>
      </section>

      <section className="card p-5">
        <h2 className="text-lg font-bold">How this order came in</h2>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          <div><dt className="text-muted">Sold through</dt><dd className="font-semibold">{CHANNEL[order.channel] ?? "Online"}</dd></div>
          <div><dt className="text-muted">Tracking link</dt><dd className="font-semibold break-all">{order.source ? (link?.label ? `${link.label} (${order.source})` : order.source) : "None. They came direct."}</dd></div>
          {event.waiver_text ? (
            <div><dt className="text-muted">Waiver</dt><dd className={`font-semibold ${order.waiver_accepted ? "text-ok" : "text-warn"}`}>{order.waiver_accepted ? "Agreed at checkout" : "Not agreed"}</dd></div>
          ) : null}
          {order.status === "refunded" && (
            <div><dt className="text-muted">Refund reason</dt><dd className="font-semibold break-words">{order.refund_reason || "No reason recorded"}</dd></div>
          )}
        </dl>
        {answers.length > 0 && (
          <>
            <h3 className="mt-5 font-bold">Checkout answers</h3>
            <dl className="mt-2 grid gap-3 text-sm">
              {answers.map(([label, value]) => (
                <div key={label}><dt className="text-muted">{label}</dt><dd className="font-semibold break-words whitespace-pre-line">{value}</dd></div>
              ))}
            </dl>
          </>
        )}
      </section>

      <section className="card p-5">
        <h2 className="text-lg font-bold">What they bought</h2>
        <table className="mt-2 w-full text-sm">
          <tbody>
            {v.items.map((i) => (
              <tr key={i.id} className="border-b border-line"><td className="py-2">{i.qty} × {i.name}</td><td className="py-2 text-right">{money(i.qty * i.unit_price_cents)}</td></tr>
            ))}
            {rows.slice(1).map(([l, a]) => (<tr key={l} className="border-b border-line"><td className="py-2 text-muted">{l}</td><td className="py-2 text-right">{a}</td></tr>))}
            <tr><td className="py-2 font-bold">Buyer paid</td><td className="py-2 text-right font-bold">{money(order.total_cents)}</td></tr>
          </tbody>
        </table>
        <dl className="mt-3 grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 rounded-xl bg-page p-4 text-sm">
          <dt className="text-muted">Ticketbarn fee</dt><dd className="text-right">{money(order.platform_fee_cents)}</dd>
          <dt className="text-muted">Card processing</dt><dd className="text-right">{money(order.processing_fee_cents)}</dd>
          <dt className="font-bold">Your payout</dt><dd className="text-right font-bold text-ok">{money(order.payout_cents)}</dd>
        </dl>
      </section>

      <section className="card p-5">
        <h2 className="text-lg font-bold">Tickets</h2>
        {v.tickets.length === 0 ? <p className="mt-2 text-sm text-muted">No tickets were issued for this order.</p> : (
          <ul className="mt-2">
            {v.tickets.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-2 last:border-b-0">
                <span>
                  <span className="font-semibold">{t.type_name}</span><code className="ml-2 text-sm text-muted">{t.code}</code>
                  {(t.holder_name || t.holder_email) && (
                    <span className="block break-all text-sm text-muted">Sent to {[t.holder_name, t.holder_email].filter(Boolean).join(", ")}</span>
                  )}
                </span>
                <span className={`text-sm font-semibold ${t.status === "void" ? "text-muted" : t.checkin_count ? "text-ok" : "text-ink-soft"}`}>
                  {t.status === "void" ? "Void" : t.checkin_count ? `Checked in${t.checkin_count > 1 ? ` ${t.checkin_count} times` : ""}${t.last_checkin_at ? `, ${fmtDateTime(t.last_checkin_at, tz)}` : ""}` : "Not checked in"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {order.status === "paid" && (
        <section className="card grid gap-4 p-5">
          <h2 className="text-lg font-bold">Actions</h2>
          <ActionButton action={resendEmailAction} fields={fields} label="Resend tickets email" busy="Sending..." />
          <div className="border-t border-line pt-4">
            <p className="mb-2 text-sm text-muted">A refund returns {money(order.total_cents)} to the buyer and cancels every ticket on this order. This cannot be undone.</p>
            <ActionButton action={refundOrderAction} fields={fields} label="Refund order" busy="Refunding..." confirm={`Refund ${money(order.total_cents)}?`} />
          </div>
        </section>
      )}
    </div>
  );
}
