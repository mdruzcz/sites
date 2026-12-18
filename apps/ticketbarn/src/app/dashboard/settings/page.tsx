import type { Metadata } from "next";
import Link from "next/link";
import { requireOrganizer } from "@/lib/auth";
import { connectState } from "@/lib/connect";
import { paymentMode } from "@/lib/site";
import { fmtDate } from "@/lib/util";
import { ActionForm } from "@/components/dashboard/action-form";
import { saveProfileAction, savePayoutAction } from "./actions";

export const metadata: Metadata = { title: "Settings", robots: { index: false } };
export const dynamic = "force-dynamic";

const NOTICE: Record<string, { tone: string; text: string }> = {
  back: { tone: "bg-accent-soft", text: "Welcome back from Stripe. Your account status is below." },
  error: { tone: "bg-warn/10 text-warn", text: "We could not reach Stripe just now. Please try again in a minute." },
  "not-ready": { tone: "bg-warn/10 text-warn", text: "Your Stripe dashboard opens once you have finished setting up with Stripe." },
  "test-dashboard": { tone: "bg-accent-soft", text: "Test mode: on the live site this button opens your own Stripe Express dashboard, where you see payouts, change your bank account and download tax forms." },
};

function Steps() {
  return (
    <ol className="mt-3 grid list-decimal gap-1 pl-5 text-sm text-ink-soft">
      <li>Click the button and Stripe opens its own secure sign-up page.</li>
      <li>Tell Stripe who you are and which bank account to pay. Ticketbarn never sees or stores your bank details.</li>
      <li>You come back here, and paid tickets can go on sale. Stripe pays your bank every Wednesday.</li>
    </ol>
  );
}

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ stripe?: string }> }) {
  const org = await requireOrganizer();
  const notice = NOTICE[(await searchParams).stripe ?? ""];
  const fallback = org.payout_mode === "weekly";
  const state = connectState(org);
  const test = paymentMode() === "test";
  return (
    <div className="wrap max-w-3xl py-8">
      <Link href="/dashboard" className="inline-block py-2 text-sm font-semibold text-accent">&larr; All events</Link>
      <p className="eyebrow mt-2">Settings</p>
      <h1 className="mt-1 text-3xl font-extrabold">{org.name}</h1>

      <section id="get-paid" className="card mt-6 scroll-mt-24 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">Get paid</h2>
            <p className="mt-1 text-sm text-ink-soft">
              {fallback ? "Ticketbarn staff have set your account up to be paid by hand." : "Ticketbarn pays organizers through Stripe Connect. Ticket money goes into your own Stripe account and Stripe pays your bank every Wednesday."}
            </p>
          </div>
          {!fallback && (
            <span className={`chip shrink-0 ${state === "ready" ? "bg-ok/10 text-ok" : "bg-warn/10 text-warn"}`}>
              {state === "ready" ? "Connected" : state === "payouts_paused" ? "Payouts paused" : state === "onboarding" ? "Setup not finished" : "Not connected"}
            </span>
          )}
        </div>

        {notice && <p className={`mt-4 rounded-xl p-3 text-sm font-semibold ${notice.tone}`}>{notice.text}</p>}

        {fallback ? (
          <>
            <p className="mt-4 text-sm text-ink-soft">Ticketbarn collects your online sales and sends your share every Wednesday for the week before, with a statement that lists every sale and refund.</p>
            <div className="mt-4">
              <ActionForm action={savePayoutAction} submit="Save payout email">
                <div>
                  <label className="label" htmlFor="payout_email">Payout email (for Interac e-Transfer and statements)</label>
                  <input className="field" id="payout_email" name="payout_email" type="email" inputMode="email" autoComplete="email" defaultValue={org.payout_email ?? ""} placeholder="accounts@yourevent.ca" />
                  <p className="mt-1 text-xs text-muted">We never ask for bank account or card numbers on this page. If a transfer needs more than an email address, we will contact you directly.</p>
                </div>
              </ActionForm>
            </div>
          </>
        ) : paymentMode() === "off" ? (
          <p className="mt-4 rounded-xl bg-warn/10 p-3 text-sm text-ink-soft">
            Card payments on Ticketbarn open soon. When they do, you connect your Stripe account here and paid tickets go on sale. Free events can go on sale now.
          </p>
        ) : state === "none" ? (
          <>
            <Steps />
            <form action="/api/stripe/connect/start" method="post" className="mt-4">
              <button className="btn" type="submit">Connect with Stripe</button>
            </form>
            <p className="mt-2 text-xs text-muted">Free events can go on sale without this. Paid tickets need a connected account.</p>
          </>
        ) : state === "onboarding" ? (
          <>
            <p className="mt-4 text-sm text-ink-soft">You started setting up with Stripe but it is not finished yet. Paid tickets go on sale as soon as Stripe has what it needs.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <form action="/api/stripe/connect/start" method="post"><button className="btn" type="submit">Finish setting up with Stripe</button></form>
              <a href="/api/stripe/connect/return" className="btn btn-ghost">Check again</a>
            </div>
          </>
        ) : (
          <>
            {state === "payouts_paused" && (
              <p className="mt-4 rounded-xl bg-warn/10 p-3 text-sm font-semibold text-warn">Buyers can still pay you, but Stripe has paused payouts to your bank until it gets more information. Open your Stripe dashboard to see what it needs.</p>
            )}
            <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-muted">Stripe account</dt><dd className="font-mono text-xs leading-5">{org.stripe_account_id}</dd>
              <dt className="text-muted">Payouts</dt><dd>Every Wednesday, by Stripe, to the bank account you gave Stripe</dd>
              {org.stripe_connected_at && (<><dt className="text-muted">Connected</dt><dd>{fmtDate(org.stripe_connected_at, "America/Toronto")}</dd></>)}
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <form action="/api/stripe/connect/dashboard" method="post"><button className="btn" type="submit">Open your Stripe dashboard</button></form>
              <Link href="/dashboard/payouts" className="btn btn-ghost">Weekly statements</Link>
            </div>
            <p className="mt-2 text-xs text-muted">Change your bank account, see each deposit and download tax forms in your Stripe dashboard.</p>
          </>
        )}
        {test && !fallback && <p className="mt-4 text-xs text-muted">Test mode: connecting is simulated here and nothing is sent to Stripe.</p>}
      </section>

      <section className="card mt-6 p-5">
        <h2 className="mb-4 text-lg font-bold">Organizer profile</h2>
        <ActionForm action={saveProfileAction} submit="Save profile">
          <div>
            <label className="label" htmlFor="name">Name buyers see</label>
            <input className="field" id="name" name="name" required minLength={2} maxLength={120} defaultValue={org.name} autoComplete="organization" />
          </div>
          <div>
            <label className="label" htmlFor="bio">About you <span className="font-normal text-muted">(optional)</span></label>
            <textarea className="field min-h-[110px]" id="bio" name="bio" maxLength={1500} defaultValue={org.bio} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="contact_email">Contact email for buyers</label>
              <input className="field" id="contact_email" name="contact_email" type="email" inputMode="email" autoComplete="email" defaultValue={org.contact_email ?? ""} />
            </div>
            <div>
              <label className="label" htmlFor="contact_phone">Contact phone</label>
              <input className="field" id="contact_phone" name="contact_phone" type="tel" inputMode="tel" autoComplete="tel" defaultValue={org.contact_phone ?? ""} />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="website">Website <span className="font-normal text-muted">(optional)</span></label>
            <input className="field" id="website" name="website" inputMode="url" autoComplete="url" placeholder="yourevent.ca" defaultValue={org.website ?? ""} />
          </div>
          <p className="text-sm text-muted">Sign-in email: {org.email}</p>
        </ActionForm>
      </section>
    </div>
  );
}
