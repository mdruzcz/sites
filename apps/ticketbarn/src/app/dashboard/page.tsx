import type { Metadata } from "next";
import Link from "next/link";
import { requireOrganizer } from "@/lib/auth";
import { dashboardEvents } from "@/lib/organizer";
import { money } from "@/lib/fees";
import { connectState } from "@/lib/connect";
import { fmtDateTime } from "@/lib/util";
import { logoutAction } from "../login/actions";

export const metadata: Metadata = { title: "Organizer dashboard", robots: { index: false } };
export const dynamic = "force-dynamic";

const CHIP: Record<string, string> = { published: "bg-ok/10 text-ok", draft: "bg-warn/10 text-warn", archived: "bg-line text-muted" };
const STATUS: Record<string, string> = { published: "On sale", draft: "Draft", archived: "Archived" };

export default async function DashboardPage() {
  const org = await requireOrganizer();
  const events = await dashboardEvents(org.id);
  const stripeState = connectState(org);
  return (
    <div className="wrap py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Organizer dashboard</p>
          <h1 className="mt-1 text-3xl font-extrabold">{org.name}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/dashboard/events/new" className="btn">Create event</Link>
          <Link href="/dashboard/team" className="btn btn-ghost">Team</Link>
          <Link href="/dashboard/payouts" className="btn btn-ghost">Payouts</Link>
          <Link href="/dashboard/settings" className="btn btn-ghost">Settings</Link>
          {org.is_admin && <Link href="/admin" className="btn btn-ghost">Admin</Link>}
          <form action={logoutAction}>
            <button className="btn btn-ghost" type="submit">Sign out</button>
          </form>
        </div>
      </div>

      {stripeState !== "ready" && org.payout_mode !== "weekly" && (
        <div className={`card mt-6 flex flex-wrap items-center justify-between gap-3 p-4 !border-transparent ${stripeState === "payouts_paused" ? "bg-warn/10" : "bg-accent-soft"}`}>
          <div>
            <p className="font-bold">
              {stripeState === "none" ? "Connect Stripe to sell paid tickets" : stripeState === "onboarding" ? "Finish setting up with Stripe" : "Stripe has paused your payouts"}
            </p>
            <p className="text-sm text-ink-soft">
              {stripeState === "payouts_paused"
                ? "Buyers can still pay you, but Stripe needs more information before it sends money to your bank."
                : "Ticket money goes into your own Stripe account and Stripe pays your bank every Wednesday. Free events can go on sale now."}
            </p>
          </div>
          <Link href="/dashboard/settings#get-paid" className="btn">{stripeState === "none" ? "Connect Stripe" : stripeState === "onboarding" ? "Finish setup" : "See what Stripe needs"}</Link>
        </div>
      )}

      {events.length === 0 ? (
        <div className="card mt-8 p-8 text-center">
          <h2 className="text-xl font-bold">No events yet</h2>
          <p className="mt-2 text-muted">Set up your first event in a few minutes. Nothing goes on sale until you publish it.</p>
          <Link href="/dashboard/events/new" className="btn mt-5">Create your first event</Link>
        </div>
      ) : (
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {events.map((e) => (
            <li key={e.id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-xl font-bold">{e.title}</h2>
                <span className={`chip shrink-0 ${CHIP[e.status] ?? ""}`}>{STATUS[e.status] ?? e.status}</span>
              </div>
              <p className="mt-1 text-sm text-muted">{e.next_at ? `Next: ${fmtDateTime(e.next_at, e.timezone)}` : "No upcoming dates"}</p>
              <dl className="mt-4 grid grid-cols-3 gap-2 text-sm">
                <div><dt className="text-muted">Tickets sold</dt><dd className="text-lg font-bold">{e.sold}</dd></div>
                <div><dt className="text-muted">Gross sales</dt><dd className="text-lg font-bold">{money(e.gross)}</dd></div>
                <div><dt className="text-muted">Your payout</dt><dd className="text-lg font-bold">{money(e.payout)}</dd></div>
              </dl>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={`/dashboard/events/${e.id}`} className="btn !min-h-[44px] !py-2">Manage</Link>
                <Link href={`/e/${e.slug}`} className="btn btn-ghost !min-h-[44px] !py-2">{e.status === "published" ? "View public page" : "Preview page"}</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
