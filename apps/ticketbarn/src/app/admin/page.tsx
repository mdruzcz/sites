import type { Metadata } from "next";
import Link from "next/link";
import { q } from "@/lib/db";
import { money } from "@/lib/fees";
import { LEDGER_TZ, dayLabel, organizersOverview, platformTotals, remittancesDue, type PlatformTotals } from "@/lib/ledger";
import { fmtDateTime } from "@/lib/util";
import { connectState, type ConnectState } from "@/lib/connect";
import { MarkSentForm } from "@/components/dashboard/admin-mark-sent-form";
import { markSentAction } from "./actions";
import { requireAdmin } from "./guard";

export const metadata: Metadata = { title: "Ticketbarn admin", robots: { index: false } };
export const dynamic = "force-dynamic";

function Totals({ title, t }: { title: string; t: PlatformTotals }) {
  const cells: [string, string, string?][] = [
    ["Gross ticket sales", money(t.gross), "charged to buyers, all channels"],
    ["Ticketbarn fees earned", money(t.fees), "$1 per paid ticket"],
    ["Card processing", money(t.processing), "passed through at cost"],
    ["Orders", String(t.orders)],
    ["Tickets", String(t.tickets)],
    ["Refunds", `${t.refunds}`, `${money(t.refunded_cents)} handed back`],
  ];
  return (
    <section className="mt-6">
      <h2 className="text-lg font-bold">{title}</h2>
      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-6">
        {cells.map(([label, value, note]) => (
          <div key={label} className="card p-4">
            <p className="text-xs text-muted">{label}</p>
            <p className="font-display text-2xl font-extrabold">{value}</p>
            {note && <p className="text-[11px] text-muted">{note}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}

const STRIPE_LABEL: Record<ConnectState, string> = { ready: "Connected", payouts_paused: "Payouts paused", onboarding: "Setup not finished", none: "Not connected" };
const STRIPE_TONE: Record<ConnectState, string> = { ready: "bg-ok/10 text-ok", payouts_paused: "bg-warn/10 text-warn", onboarding: "bg-warn/10 text-warn", none: "bg-line text-muted" };

export default async function AdminPage() {
  await requireAdmin();
  const [all, recent, due, orgs, messages] = [
    await platformTotals(),
    await platformTotals(30),
    await remittancesDue(),
    await organizersOverview(),
    await q<{ id: string; name: string; email: string; topic: string; message: string; created_at: Date }>("select id, name, email, topic, message, created_at from ticketbarn_contact_messages order by created_at desc limit 50"),
  ];
  const owed = due.reduce((s, d) => s + d.week.due, 0);
  const onStripe = orgs.filter((o) => o.payout_mode === "direct");
  const counts = { ready: 0, payouts_paused: 0, onboarding: 0, none: 0 } as Record<ConnectState, number>;
  for (const o of onStripe) counts[connectState(o)] += 1;
  const attention = onStripe.filter((o) => connectState(o) !== "ready" && !o.is_admin);
  const fallbackCount = orgs.length - onStripe.length;
  return (
    <div className="wrap py-8">
      <Link href="/dashboard" className="inline-block py-2 text-sm font-semibold text-accent">&larr; Organizer dashboard</Link>
      <p className="eyebrow mt-2">Ticketbarn staff</p>
      <h1 className="mt-1 text-3xl font-extrabold">Platform admin</h1>

      <Totals title="Last 30 days" t={recent} />
      <Totals title="All time" t={all} />

      <section className="mt-10">
        <h2 className="text-xl font-bold">Stripe accounts</h2>
        <p className="mt-1 text-sm text-muted">Organizers are paid by Stripe Connect (Express), every Wednesday, straight from their own Stripe balance. Ticketbarn keeps only its application fee.</p>
        <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-5">
          {(["ready", "onboarding", "payouts_paused", "none"] as ConnectState[]).map((k) => (
            <div key={k} className="card p-4">
              <p className="text-xs text-muted">{STRIPE_LABEL[k]}</p>
              <p className="font-display text-2xl font-extrabold">{counts[k]}</p>
            </div>
          ))}
          <div className="card p-4">
            <p className="text-xs text-muted">Paid by hand (fallback)</p>
            <p className="font-display text-2xl font-extrabold">{fallbackCount}</p>
          </div>
        </div>
        {attention.length > 0 && (
          <ul className="mt-3 grid gap-2">
            {attention.map((o) => (
              <li key={o.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <Link href={`/admin/organizers/${o.id}`} className="inline-flex min-h-[44px] items-center font-semibold text-accent underline">{o.name}</Link>
                  <p className="text-sm text-muted">{o.email}{o.stripe_account_id ? `, ${o.stripe_account_id}` : ""}</p>
                </div>
                <span className={`chip ${STRIPE_TONE[connectState(o)]}`}>{STRIPE_LABEL[connectState(o)]}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-xl font-bold">Remittances due <span className="text-base font-semibold text-muted">(paid by hand)</span></h2>
          <p className="font-semibold">{due.length === 0 ? "Nothing owing" : `${money(owed)} owing across ${due.length} week${due.length === 1 ? "" : "s"}`}</p>
        </div>
        {due.length === 0 ? (
          <p className="card mt-3 p-5 text-muted">{fallbackCount === 0 ? "Every organizer is paid by Stripe, so Ticketbarn has nothing to send by hand." : "Every closed week has been sent. Weeks for organizers paid by hand appear here the Monday after they end."}</p>
        ) : (
          <ul className="mt-3 grid gap-3">
            {due.map((d) => (
              <li key={d.organizer.id + d.week.start} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-bold">{d.organizer.name}</p>
                  <p className="text-sm text-muted">{dayLabel(d.week.start)} to {dayLabel(d.week.end, true)}. Scheduled for {dayLabel(d.week.scheduled_for)}.</p>
                  <p className="text-sm">{d.organizer.payout_email ? <>Send to <strong>{d.organizer.payout_email}</strong></> : <span className="font-semibold text-warn">No payout email on file. Sign-in email: {d.organizer.email}</span>}</p>
                  <p className="text-xs text-muted">Sales {money(d.week.sales)}, refunds {money(-(d.week.refunds + d.week.refund_costs))}{d.week.due !== d.week.net ? `, carried forward ${money(d.week.due - d.week.net)}` : ""}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <p className="font-display text-2xl font-extrabold tabular-nums">{money(d.week.due)}</p>
                  <Link href={`/admin/organizers/${d.organizer.id}/${d.week.start}`} className="btn btn-ghost !min-h-[44px] !py-2 text-sm">Statement</Link>
                  <MarkSentForm action={markSentAction} organizerId={d.organizer.id} start={d.week.start} amount={money(d.week.due)} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold">Organizers</h2>
        <div className="card mt-3 overflow-x-auto">
          <table className="w-full min-w-[840px] text-sm">
            <thead>
              <tr className="text-left text-muted">
                <th className="px-4 py-3 font-semibold">Organizer</th><th className="px-4 py-3 text-right font-semibold">Events</th><th className="px-4 py-3 text-right font-semibold">Sales</th>
                <th className="px-4 py-3 text-right font-semibold">Fees earned</th><th className="px-4 py-3 text-right font-semibold">Owed by Ticketbarn</th><th className="px-4 py-3 font-semibold">Paid by</th><th className="px-4 py-3 font-semibold">Stripe</th>
              </tr>
            </thead>
            <tbody>
              {orgs.map((o) => (
                <tr key={o.id} className="border-t border-line">
                  <td className="px-4 py-1">
                    <Link href={`/admin/organizers/${o.id}`} className="inline-flex min-h-[44px] flex-col justify-center font-semibold text-accent underline">{o.name}</Link>
                    <span className="block pb-2 text-xs text-muted">{o.email}{o.is_admin ? " (staff)" : ""}</span>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{o.events}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{money(o.gross)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{money(o.fees)}</td>
                  <td className={`px-4 py-3 text-right font-bold tabular-nums ${o.unpaid < 0 ? "text-accent" : ""}`}>{money(o.unpaid)}</td>
                  <td className="px-4 py-3">{o.payout_mode === "direct" ? "Stripe, weekly" : "Ticketbarn, by hand"}</td>
                  <td className="px-4 py-3"><span className={`chip whitespace-nowrap ${STRIPE_TONE[connectState(o)]}`}>{STRIPE_LABEL[connectState(o)]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold">Contact form messages</h2>
        {messages.length === 0 ? (
          <p className="card mt-3 p-5 text-muted">No messages yet.</p>
        ) : (
          <ul className="mt-3 grid gap-2">
            {messages.map((m) => (
              <li key={m.id} className="card p-4">
                <p className="flex flex-wrap justify-between gap-2 text-sm"><span className="font-bold">{m.name} <a className="font-normal text-accent underline" href={`mailto:${m.email}`}>{m.email}</a></span><span className="text-muted">{fmtDateTime(m.created_at, LEDGER_TZ)}</span></p>
                {m.topic && <p className="chip mt-1">{m.topic}</p>}
                <p className="mt-2 whitespace-pre-wrap text-sm text-ink-soft">{m.message}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
