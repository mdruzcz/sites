import type { Metadata } from "next";
import Link from "next/link";
import { requireOrganizer } from "@/lib/auth";
import { money } from "@/lib/fees";
import { balancesOf, dayLabel, organizerWeeks, scheduledFor } from "@/lib/ledger";
import { PayoutStatus } from "@/components/dashboard/payout-status";
import { connectState } from "@/lib/connect";

export const metadata: Metadata = { title: "Payouts", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function PayoutsPage() {
  const org = await requireOrganizer();
  const weeks = await organizerWeeks(org);
  const b = balancesOf(weeks);
  const direct = org.payout_mode === "direct";
  const current = weeks.find((w) => w.status === "open");
  const stripeState = connectState(org);
  return (
    <div className="wrap py-8">
      <Link href="/dashboard" className="inline-block py-2 text-sm font-semibold text-accent">&larr; All events</Link>
      <p className="eyebrow mt-2">Payouts</p>
      <h1 className="mt-1 text-3xl font-extrabold">{org.name}</h1>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="card p-5">
          <p className="text-sm text-muted">This week so far</p>
          <p className="font-display text-3xl font-extrabold">{money(b.open)}</p>
          <p className="text-xs text-muted">{current ? `${dayLabel(current.start)} to ${dayLabel(current.end)}` : ""}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-muted">{direct ? "Stripe pays next Wednesday" : "On its way to you"}</p>
          <p className={`font-display text-3xl font-extrabold ${b.unpaid < 0 ? "text-accent" : ""}`}>{money(b.unpaid)}</p>
          <p className="text-xs text-muted">{b.unpaid < 0 ? (direct ? "Comes off your next Stripe payout" : "Comes off your next remittance") : b.scheduledCount ? `${b.scheduledCount} closed week${b.scheduledCount === 1 ? "" : "s"} ${direct ? "not paid out yet" : "scheduled"}` : "Nothing outstanding"}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-muted">{direct ? "Paid out by Stripe" : "Paid to date"}</p>
          <p className="font-display text-3xl font-extrabold text-ok">{money(b.paid)}</p>
          <p className="text-xs text-muted">{direct ? "From your statements. Exact deposits are in your Stripe dashboard." : "Remittances marked as sent"}</p>
        </div>
      </div>

      <section className="card mt-6 bg-accent-soft p-5 !border-transparent">
        <h2 className="text-lg font-bold">How payouts work</h2>
        {direct ? (
          <ul className="mt-2 grid list-disc gap-1 pl-5 text-sm text-ink-soft">
            <li>You are paid through Stripe Connect. Buyers&apos; card payments go into your own Stripe account, never into Ticketbarn&apos;s.</li>
            <li>Stripe pays your bank every Wednesday. Each Monday to Sunday week shows up as a statement below, and Stripe pays it out the Wednesday after. This week&apos;s would go out {dayLabel(scheduledFor(current?.start ?? weeks[0].start), true)}. Your first payout can take a little longer while Stripe checks your account.</li>
            <li>Ticketbarn keeps $1 per paid ticket plus the card processing cost, taken out of each sale by Stripe. Everything else is yours.</li>
            <li>When you refund an order, the buyer gets their money back from your Stripe balance. Stripe keeps its card processing fee; Ticketbarn hands back its $1.</li>
            <li>Tickets you sell at the door or give away are not included. You already have that money.</li>
          </ul>
        ) : (
          <ul className="mt-2 grid list-disc gap-1 pl-5 text-sm text-ink-soft">
            <li>Each settlement week runs Monday to Sunday, Eastern time.</li>
            <li>We add up your share of every online order paid that week, then take off any refunds made that week.</li>
            <li>When an order is refunded, the card processor keeps its processing fee, so that fee comes off your remittance. Ticketbarn waives its own $1 on refunded tickets.</li>
            <li>The net amount is sent the Wednesday after the week ends{org.payout_email ? `, to ${org.payout_email}` : ""}. This week&apos;s would go out {dayLabel(scheduledFor(current?.start ?? weeks[0].start), true)}.</li>
            <li>If refunds are larger than sales in a week, nothing is sent and the balance carries forward. It comes off your next remittance, and the statement shows it.</li>
            <li>Tickets you sell at the door or give away are not included. You already have that money.</li>
          </ul>
        )}
        {direct ? (
          <p className="mt-3 text-sm">
            {stripeState === "ready" ? "Your Stripe account is connected." : stripeState === "payouts_paused" ? "Stripe has paused your payouts until it gets more information from you." : "Your Stripe account is not connected yet, so paid tickets cannot go on sale."}
            {" "}<Link href="/dashboard/settings#get-paid" className="font-semibold text-accent underline">{stripeState === "ready" ? "Manage in Settings" : "Go to Settings"}</Link>
          </p>
        ) : (
          <p className="mt-3 text-sm"><Link href="/dashboard/settings#get-paid" className="font-semibold text-accent underline">{org.payout_email ? "Change where payouts are sent" : "Tell us where to send your payouts"}</Link></p>
        )}
      </section>

      <h2 className="mt-8 text-xl font-bold">Weekly statements</h2>
      {direct && <p className="mt-1 text-sm text-muted">Every sale and refund, week by week, for your books.</p>}
      <div className="card mt-3 overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="text-left text-muted">
              <th className="px-4 py-3 font-semibold">Week</th><th className="px-4 py-3 text-right font-semibold">Sales</th><th className="px-4 py-3 text-right font-semibold">Refunds</th>
              <th className="px-4 py-3 text-right font-semibold">Net</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-4 py-3"><span className="sr-only">Open</span></th>
            </tr>
          </thead>
          <tbody>
            {weeks.map((w) => (
              <tr key={w.start} className="border-t border-line">
                <td className="px-4 py-3 font-semibold whitespace-nowrap">{dayLabel(w.start)} to {dayLabel(w.end, true)}</td>
                <td className="px-4 py-3 text-right tabular-nums">{money(w.sales)}</td>
                <td className="px-4 py-3 text-right tabular-nums">{money(-(w.refunds + w.refund_costs))}</td>
                <td className={`px-4 py-3 text-right font-bold tabular-nums ${w.net < 0 ? "text-accent" : ""}`}>{money(w.net)}</td>
                <td className="px-4 py-3"><PayoutStatus week={w} /></td>
                <td className="px-4 py-1 text-right"><Link href={`/dashboard/payouts/${w.start}`} className="inline-flex min-h-[44px] items-center font-semibold text-accent underline">Statement</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
