import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { q1 } from "@/lib/db";
import { money } from "@/lib/fees";
import { balancesOf, dayLabel, organizerWeeks } from "@/lib/ledger";
import { UUID, dashboardEvents } from "@/lib/organizer";
import { fmtDateTime } from "@/lib/util";
import { connectState } from "@/lib/connect";
import { ActionButton } from "@/components/dashboard/action-form";
import { PayoutStatus } from "@/components/dashboard/payout-status";
import { MarkSentForm } from "@/components/dashboard/admin-mark-sent-form";
import { markSentAction, setPayoutModeAction } from "../../actions";
import { requireAdmin } from "../../guard";

export const metadata: Metadata = { title: "Organizer", robots: { index: false } };
export const dynamic = "force-dynamic";

interface Row {
  id: string; name: string; email: string; slug: string; payout_mode: "weekly" | "direct"; payout_email: string | null; contact_email: string | null; contact_phone: string | null; website: string | null; created_at: Date;
  stripe_account_id: string | null; stripe_charges_enabled: boolean; stripe_payouts_enabled: boolean; stripe_details_submitted: boolean; stripe_connected_at: Date | null;
}
const STRIPE_LABEL = { ready: "Connected, charges and payouts on", payouts_paused: "Connected, but Stripe has paused payouts", onboarding: "Started, setup not finished", none: "Not connected" } as const;

export default async function AdminOrganizerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireAdmin();
  const org = UUID.test(id) ? await q1<Row>("select id, name, email, slug, payout_mode, payout_email, contact_email, contact_phone, website, created_at, stripe_account_id, stripe_charges_enabled, stripe_payouts_enabled, stripe_details_submitted, stripe_connected_at from ticketbarn_organizers where id = $1", [id]) : null;
  if (!org) notFound();
  const [events, weeks] = [await dashboardEvents(org.id), await organizerWeeks(org)];
  const b = balancesOf(weeks);
  const direct = org.payout_mode === "direct";
  const stripeState = connectState(org);
  return (
    <div className="wrap py-8">
      <Link href="/admin" className="inline-block py-2 text-sm font-semibold text-accent">&larr; Platform admin</Link>
      <h1 className="mt-2 text-3xl font-extrabold">{org.name}</h1>
      <p className="text-sm text-muted">Signs in as {org.email}. Joined {fmtDateTime(org.created_at, "America/Toronto")}.</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="card p-5"><p className="text-sm text-muted">This week so far</p><p className="font-display text-3xl font-extrabold">{money(b.open)}</p></div>
        <div className="card p-5"><p className="text-sm text-muted">{direct ? "Stripe pays next Wednesday" : "Owed by Ticketbarn"}</p><p className={`font-display text-3xl font-extrabold ${b.unpaid < 0 ? "text-accent" : ""}`}>{money(b.unpaid)}</p></div>
        <div className="card p-5"><p className="text-sm text-muted">{direct ? "Paid out by Stripe (from statements)" : "Paid by hand to date"}</p><p className="font-display text-3xl font-extrabold text-ok">{money(b.paid)}</p></div>
      </div>

      <section className="card mt-6 p-5">
        <h2 className="text-lg font-bold">How this organizer is paid</h2>
        <p className="mt-1 text-sm text-ink-soft">
          {direct
            ? "Stripe Connect. Their sales settle to their own Stripe account and Stripe pays their bank every Wednesday. Ticketbarn keeps only its fee and sends nothing."
            : "Ticketbarn pays by hand (fallback): card sales come to the Ticketbarn Stripe account and staff send the net every Wednesday for the week before."}
        </p>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          <dt className="text-muted">Stripe account</dt><dd className="break-all">{org.stripe_account_id ?? "none"}</dd>
          <dt className="text-muted">Stripe status</dt><dd className={stripeState === "ready" ? "font-semibold text-ok" : "font-semibold text-warn"}>{STRIPE_LABEL[stripeState]}</dd>
          <dt className="text-muted">Connected</dt><dd>{org.stripe_connected_at ? fmtDateTime(org.stripe_connected_at, "America/Toronto") : "not yet"}</dd>
          {!direct && (<><dt className="text-muted">Payout email</dt><dd>{org.payout_email ? <strong>{org.payout_email}</strong> : <span className="font-semibold text-warn">none on file</span>}</dd></>)}
        </dl>
        <div className="mt-3">
          <ActionButton action={setPayoutModeAction} fields={{ organizer_id: org.id, mode: direct ? "weekly" : "direct" }} label={direct ? "Switch to: Ticketbarn pays by hand (fallback)" : "Switch back to Stripe Connect"} confirm={direct ? "Card money will come to Ticketbarn and staff must send it by hand. Sure?" : "Their next sales will go to their Stripe account. Sure?"} />
        </div>
        <p className="mt-2 text-xs text-muted">Contact: {[org.contact_email, org.contact_phone, org.website].filter(Boolean).join(", ") || "nothing on file"}</p>
      </section>

      <h2 className="mt-8 text-xl font-bold">Weekly statements</h2>
      <ul className="mt-3 grid gap-2">
        {weeks.map((w) => (
          <li key={w.start} className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-semibold">{dayLabel(w.start)} to {dayLabel(w.end, true)}</p>
              <p className="text-sm text-muted">Sales {money(w.sales)}, refunds {money(-(w.refunds + w.refund_costs))}{w.status === "paid" && w.payout ? `. Sent ${money(w.payout.net_cents)} by ${w.payout.method}${w.payout.reference ? `, ref ${w.payout.reference}` : ""}` : ""}{w.status === "scheduled" && w.due !== w.net ? `. ${money(w.due)} to send after carried balances` : ""}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className={`font-display text-xl font-extrabold tabular-nums ${w.net < 0 ? "text-accent" : ""}`}>{money(w.net)}</span>
              <PayoutStatus week={w} />
              <Link href={`/admin/organizers/${org.id}/${w.start}`} className="btn btn-ghost !min-h-[44px] !py-2 text-sm">Statement</Link>
              {w.status === "scheduled" && <MarkSentForm action={markSentAction} organizerId={org.id} start={w.start} amount={money(w.due)} />}
            </div>
          </li>
        ))}
      </ul>

      <h2 className="mt-8 text-xl font-bold">Events</h2>
      {events.length === 0 ? (
        <p className="mt-2 text-muted">No events yet.</p>
      ) : (
        <div className="card mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead><tr className="text-left text-muted"><th className="px-4 py-3 font-semibold">Event</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-4 py-3 text-right font-semibold">Tickets</th><th className="px-4 py-3 text-right font-semibold">Gross</th><th className="px-4 py-3 text-right font-semibold">Their share</th></tr></thead>
            <tbody>
              {events.map((e) => (
                <tr key={e.id} className="border-t border-line">
                  <td className="px-4 py-1"><Link href={`/e/${e.slug}`} className="inline-flex min-h-[44px] items-center font-semibold text-accent underline">{e.title}</Link></td>
                  <td className="px-4 py-3">{e.status === "published" ? "On sale" : e.status === "draft" ? "Draft" : "Archived"}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{e.sold}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{money(e.gross)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{money(e.payout)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
