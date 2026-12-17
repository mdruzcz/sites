import { money } from "@/lib/fees";
import { LEDGER_TZ, dayLabel, stripePaidOut, type Statement } from "@/lib/ledger";
import { fmtDateTime } from "@/lib/util";
import { PayoutStatus } from "./payout-status";
import { PrintButton } from "./payout-print-button";

const PROVIDER: Record<string, string> = { cash: "Cash at the door", terminal: "Card terminal at the door", comp: "Complimentary" };

/**
 * A printable statement for one organizer and one settlement week. For Stripe Connect organizers
 * (statement.direct) it is a sales statement: Stripe pays them, Ticketbarn sends nothing.
 * For the staff-only fallback it is a remittance statement.
 */
export function PayoutStatement({ orgName, payoutEmail, statement, csvHref, offline }: {
  orgName: string; payoutEmail: string | null; statement: Statement; csvHref: string;
  offline: { channel: string; provider: string; orders: number; tickets: number; cents: number }[];
}) {
  const { week: w, events, lines } = statement;
  const p = w.payout;
  const direct = statement.direct;
  return (
    <article className="card p-5 sm:p-8 print:border-0 print:p-0">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="eyebrow">{direct ? "Weekly sales statement" : "Remittance statement"}</p>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{orgName}</h1>
          <p className="mt-1 font-semibold">{dayLabel(w.start, true)} to {dayLabel(w.end, true)}</p>
          <p className="text-sm text-muted">Week runs Monday to Sunday, Eastern time. Issued by Ticketbarn{direct ? ". Your money is paid out by Stripe" : ""}.</p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <PayoutStatus week={w} />
          <div className="flex flex-wrap gap-2 print:hidden">
            <a className="btn btn-ghost" href={csvHref}>Download CSV</a>
            <PrintButton />
          </div>
        </div>
      </header>

      <section className="mt-5 grid gap-6 md:grid-cols-2">
        <div>
          <h2 className="text-lg font-bold">Summary</h2>
          <dl className="mt-3 grid grid-cols-[1fr_auto] gap-y-2 text-sm">
            <dt>Online sales, your share <span className="block text-xs text-muted">{w.orders} order{w.orders === 1 ? "" : "s"}, {w.tickets} ticket{w.tickets === 1 ? "" : "s"}</span></dt>
            <dd className="tabular-nums">{money(w.sales)}</dd>
            <dt>Refunds, your share handed back <span className="block text-xs text-muted">{w.refund_count} refund{w.refund_count === 1 ? "" : "s"}</span></dt>
            <dd className="tabular-nums">{w.refunds ? money(-w.refunds) : money(0)}</dd>
            <dt>Card processing on refunds <span className="block text-xs text-muted">The card processor keeps its fee when a sale is refunded. Ticketbarn waives its own $1.</span></dt>
            <dd className="tabular-nums">{w.refund_costs ? money(-w.refund_costs) : money(0)}</dd>
            <dt className="border-t border-line pt-2 text-base font-bold">{w.net < 0 ? (direct ? "Taken off your Stripe balance" : "Balance carried forward") : direct ? "Net for the week" : "Net remittance"}</dt>
            <dd className={`border-t border-line pt-2 text-base font-bold tabular-nums ${w.net < 0 ? "text-accent" : "text-ok"}`}>{money(w.net)}</dd>
            {(w.status === "scheduled" || w.status === "paid") && w.due !== w.net && (
              <>
                <dt>Balance carried forward from earlier weeks</dt>
                <dd className="tabular-nums">{money(w.due - w.net)}</dd>
                <dt className="text-base font-bold">{w.status === "paid" ? "Amount sent" : "Amount to be sent"}</dt>
                <dd className="text-base font-bold tabular-nums text-ok">{money(w.due)}</dd>
              </>
            )}
          </dl>
        </div>
        <div>
          <h2 className="text-lg font-bold">Payment</h2>
          {w.status === "paid" && p ? (
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-muted">Amount sent</dt><dd className="font-bold tabular-nums">{money(p.net_cents)}</dd>
              <dt className="text-muted">Sent on</dt><dd>{fmtDateTime(p.paid_at, LEDGER_TZ)}</dd>
              <dt className="text-muted">Method</dt><dd>{p.method || "Not recorded"}</dd>
              <dt className="text-muted">Reference</dt><dd className="break-all">{p.reference || "None"}</dd>
              {p.note && (<><dt className="text-muted">Note</dt><dd>{p.note}</dd></>)}
            </dl>
          ) : w.status === "direct" ? (
            <p className="mt-3 text-sm text-ink-soft">
              {w.net < 0
                ? "Refunds were larger than sales this week. Stripe takes the difference off your Stripe balance, so your next Wednesday payout is lower by this amount."
                : stripePaidOut(w)
                  ? `Stripe paid this week's money from your Stripe account to your bank in its Wednesday payout (${dayLabel(w.scheduled_for, true)}).`
                  : `Stripe pays this week's money from your Stripe account to your bank on Wednesday, ${dayLabel(w.scheduled_for, true)}.`}
              {" "}Ticketbarn never holds your money; it only keeps its fees. The exact deposit, and its arrival date at your bank, are in your Stripe dashboard.
            </p>
          ) : w.status === "open" ? (
            <p className="mt-3 text-sm text-ink-soft">This week is still open. The figures will keep changing until Sunday night. {direct ? "Stripe pays it out" : "Payment is scheduled for"} {dayLabel(w.scheduled_for, true)}.</p>
          ) : w.status === "carried" ? (
            <p className="mt-3 text-sm text-ink-soft">{w.net < 0 ? "Refunds were larger than sales this week, so there is no payment. The balance comes off your next remittance." : "Nothing is sent for this week because an earlier balance is still being carried forward. It all comes off your next remittance."}</p>
          ) : w.status === "settled" && p ? (
            <p className="mt-3 text-sm text-ink-soft">No payment was sent for this week. {p.note}</p>
          ) : w.status === "empty" ? (
            <p className="mt-3 text-sm text-ink-soft">No online sales or refunds this week, so there is nothing to pay.</p>
          ) : (
            <p className="mt-3 text-sm text-ink-soft">{money(w.due)} is scheduled for {dayLabel(w.scheduled_for, true)}{payoutEmail ? `, to ${payoutEmail}` : ""}. This statement updates to &quot;Paid&quot; with the reference once the payment has been sent.</p>
          )}
          <h3 className="mt-5 text-sm font-bold text-muted">For your books</h3>
          <dl className="mt-2 grid grid-cols-[1fr_auto] gap-y-1 text-sm">
            <dt>Charged to buyers</dt><dd className="tabular-nums">{money(w.gross)}</dd>
            <dt>HST you collected (included in your share)</dt><dd className="tabular-nums">{money(w.tax)}</dd>
            <dt>Promo discounts given</dt><dd className="tabular-nums">{money(w.discounts)}</dd>
            <dt>Ticketbarn fees ($1 per paid ticket)</dt><dd className="tabular-nums">{money(w.platform_fees)}</dd>
            <dt>Card processing</dt><dd className="tabular-nums">{money(w.processing)}</dd>
          </dl>
        </div>
      </section>

      {events.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-bold">By event</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead><tr className="text-left text-muted"><th className="py-2 font-semibold">Event</th><th className="py-2 text-right font-semibold">Orders</th><th className="py-2 text-right font-semibold">Tickets</th><th className="py-2 text-right font-semibold">Sales</th><th className="py-2 text-right font-semibold">Refunds</th><th className="py-2 text-right font-semibold">Net</th></tr></thead>
              <tbody>
                {events.map((e) => (
                  <tr key={e.event_id} className="border-t border-line">
                    <td className="py-2 pr-3 font-semibold">{e.event_title}</td>
                    <td className="py-2 text-right tabular-nums">{e.orders}</td>
                    <td className="py-2 text-right tabular-nums">{e.tickets}</td>
                    <td className="py-2 text-right tabular-nums">{money(e.sales)}</td>
                    <td className="py-2 text-right tabular-nums">{money(-(e.refunds + e.refund_costs))}</td>
                    <td className="py-2 text-right font-bold tabular-nums">{money(e.net)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="mt-8">
        <h2 className="text-lg font-bold">Every order</h2>
        {lines.length === 0 ? (
          <p className="mt-2 text-muted">No online sales or refunds in this week.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="text-left text-muted">
                  <th className="py-2 font-semibold">Order</th><th className="py-2 font-semibold">When</th><th className="py-2 font-semibold">Buyer</th><th className="py-2 font-semibold">Event</th>
                  <th className="py-2 text-right font-semibold">Charged</th><th className="py-2 text-right font-semibold">Fees</th><th className="py-2 text-right font-semibold">Net to you</th>
                </tr>
              </thead>
              <tbody>
                {lines.map((l) => (
                  <tr key={l.kind + l.ref} className={`border-t border-line ${l.kind === "refund" ? "text-accent" : ""}`}>
                    <td className="py-2 pr-3 font-mono text-xs">{l.ref}<span className="block font-sans text-[11px] font-bold uppercase">{l.kind === "refund" ? "Refund" : l.later_refunded ? "Sale, refunded later" : "Sale"}</span></td>
                    <td className="py-2 pr-3 whitespace-nowrap">{fmtDateTime(l.at, LEDGER_TZ)}</td>
                    <td className="py-2 pr-3">{l.buyer || "No name"}</td>
                    <td className="py-2 pr-3">{l.event_title}</td>
                    <td className="py-2 text-right tabular-nums">{money(l.total_cents)}</td>
                    <td className="py-2 text-right tabular-nums">{l.kind === "sale" ? money(l.platform_cents + l.processing_cents) : money(l.cost_cents)}</td>
                    <td className="py-2 text-right font-bold tabular-nums">{money(l.net_cents)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-ink"><td colSpan={6} className="py-2 font-bold">Net for the week</td><td className="py-2 text-right font-bold tabular-nums">{money(w.net)}</td></tr>
              </tfoot>
            </table>
          </div>
        )}
        <p className="mt-2 text-xs text-muted">Fees on a sale are the Ticketbarn fee plus card processing. On a refund line the fee column is the card processing the processor did not hand back.</p>
      </section>

      {offline.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-bold">Sold in person this week</h2>
          <p className="text-sm text-muted">For your records only. You collected this money yourself, so it is not part of {direct ? "your Stripe payouts" : "the remittance"}.</p>
          <ul className="mt-2 grid gap-1 text-sm">
            {offline.map((o) => (
              <li key={o.channel + o.provider} className="flex justify-between gap-3 border-t border-line py-2"><span>{PROVIDER[o.provider] ?? o.provider} ({o.tickets} ticket{o.tickets === 1 ? "" : "s"}, {o.orders} sale{o.orders === 1 ? "" : "s"})</span><span className="tabular-nums">{money(o.cents)}</span></li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
