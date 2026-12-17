import type { Metadata } from "next";
import Link from "next/link";
import { ActionButton, ActionForm } from "@/components/dashboard/action-form";
import { TestLogins } from "@/components/test-logins";
import { buyerTickets, currentBuyer, isLocalTesting, splitTickets, type BuyerTicketRow } from "@/lib/buyer";
import { money } from "@/lib/fees";
import { fmtDate, fmtTime } from "@/lib/util";
import { buyerLoginAction, buyerLogoutAction, buyerSignupAction, resendConfirmAction } from "./actions";

export const metadata: Metadata = {
  title: "My Tickets",
  description: "Sign in to see every Ticketbarn ticket bought with your email: light shows, light trails and holiday nights out, with QR codes ready for the gate.",
  alternates: { canonical: "/my-tickets" },
  robots: { index: false },
};
export const dynamic = "force-dynamic";

function when(r: BuyerTicketRow): string {
  return r.starts_at ? `${fmtDate(r.starts_at, r.timezone)} at ${fmtTime(r.starts_at, r.timezone)}` : "Valid any day this season";
}

function TicketList({ rows }: { rows: BuyerTicketRow[] }) {
  return (
    <ul className="mt-4 grid gap-3">
      {rows.map((r) => (
        <li key={r.kind + r.ref} className="card flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="min-w-0">
            <p className="text-lg font-bold">{r.title}</p>
            <p className="text-sm text-ink-soft">{when(r)}</p>
            <p className="text-sm text-muted">
              {[r.venue, r.city].filter(Boolean).join(", ")} · {r.qty} ticket{r.qty === 1 ? "" : "s"}
              {r.kind === "gift" ? " · sent to you" : r.total_cents ? ` · ${money(r.total_cents)}` : " · free"}
              {r.status === "refunded" && <span className="font-semibold text-warn"> · refunded</span>}
            </p>
          </div>
          <Link href={r.link} className={r.status === "refunded" ? "btn btn-ghost" : "btn"}>{r.status === "refunded" ? "View order" : "Show tickets"}</Link>
        </li>
      ))}
    </ul>
  );
}

export default async function MyTicketsPage({ searchParams }: { searchParams: Promise<{ confirm?: string }> }) {
  const { confirm } = await searchParams;
  const [buyer, local] = await Promise.all([currentBuyer(), isLocalTesting()]);

  if (!buyer) {
    return (
      <div className="wrap max-w-3xl py-12">
        <p className="eyebrow">Ticket buyers</p>
        <h1 className="mt-1 text-4xl font-extrabold">My tickets</h1>
        <p className="mt-3 max-w-xl text-ink-soft">Sign in to see every ticket bought with your email in one place. No account? You never need one to buy: your tickets are always in your confirmation email too.</p>
        {confirm === "bad" && <p role="alert" className="mt-4 font-semibold text-accent">That confirmation link has expired or was already used. Sign in and we can send a new one.</p>}
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <section className="card p-6" aria-labelledby="signin-h">
            <h2 id="signin-h" className="text-xl font-bold">Sign in</h2>
            <ActionForm action={buyerLoginAction} submit="Sign in" busy="Signing in..." buttonClass="btn w-full" className="mt-4 grid gap-4">
              <div>
                <label className="label" htmlFor="bl-email">Email</label>
                <input className="field" id="bl-email" name="email" type="email" inputMode="email" autoComplete="email" required />
              </div>
              <div>
                <label className="label" htmlFor="bl-pw">Password</label>
                <input className="field" id="bl-pw" name="password" type="password" autoComplete="current-password" required />
              </div>
            </ActionForm>
          </section>
          <section className="card p-6" aria-labelledby="signup-h">
            <h2 id="signup-h" className="text-xl font-bold">Make an account</h2>
            <ActionForm action={buyerSignupAction} submit="Create account" busy="Processing..." buttonClass="btn btn-ghost w-full" className="mt-4 grid gap-4">
              <div>
                <label className="label" htmlFor="bs-name">Your name</label>
                <input className="field" id="bs-name" name="name" autoComplete="name" required />
              </div>
              <div>
                <label className="label" htmlFor="bs-email">Email you book with</label>
                <input className="field" id="bs-email" name="email" type="email" inputMode="email" autoComplete="email" required />
              </div>
              <div>
                <label className="label" htmlFor="bs-pw">Password (8 or more characters)</label>
                <input className="field" id="bs-pw" name="password" type="password" autoComplete="new-password" minLength={8} required />
              </div>
            </ActionForm>
          </section>
        </div>
        <p className="mt-6 text-sm">
          Just need your links again? <Link href="/find-tickets" className="inline-block py-2 font-semibold text-accent underline">Email me my tickets</Link>
        </p>
        {local && <TestLogins only="buyer" />}
      </div>
    );
  }

  const rows = buyer.email_verified_at ? await buyerTickets(buyer.email) : [];
  const { upcoming, past } = splitTickets(rows);

  return (
    <div className="wrap max-w-3xl py-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Signed in as {buyer.email}</p>
          <h1 className="mt-1 text-4xl font-extrabold">My tickets</h1>
        </div>
        <form action={buyerLogoutAction}><button className="btn btn-ghost">Sign out</button></form>
      </div>
      {confirm === "ok" && <p role="status" className="mt-4 font-semibold text-ok">Email confirmed. Here are your tickets.</p>}

      {!buyer.email_verified_at ? (
        <div className="card mt-8 p-6">
          <h2 className="text-xl font-bold">Confirm your email to see your tickets</h2>
          <p className="mt-2 text-ink-soft">We sent a link to <strong>{buyer.email}</strong>. Tap it and every ticket bought with that address will show up here. This keeps anyone else from seeing your tickets.</p>
          <div className="mt-4"><ActionButton action={resendConfirmAction} fields={{}} label="Send the link again" busy="Sending..." className="btn btn-ghost" /></div>
          {local && <p className="mt-4 text-sm">Testing on this computer? The email is in the <Link href="/test-inbox" className="inline-block py-2 font-semibold text-accent underline">test inbox</Link>.</p>}
        </div>
      ) : rows.length === 0 ? (
        <div className="card mt-8 p-6">
          <h2 className="text-xl font-bold">No tickets yet</h2>
          <p className="mt-2 text-ink-soft">Tickets bought with {buyer.email} will show up here.</p>
          <Link href="/events" className="btn mt-4">Find something to do</Link>
        </div>
      ) : (
        <>
          <section className="mt-8" aria-labelledby="up-h">
            <h2 id="up-h" className="text-2xl font-bold">Coming up</h2>
            {upcoming.length ? <TicketList rows={upcoming} /> : <p className="mt-3 text-ink-soft">Nothing coming up.</p>}
          </section>
          {past.length > 0 && (
            <section className="mt-10" aria-labelledby="past-h">
              <h2 id="past-h" className="text-2xl font-bold">Past and refunded</h2>
              <TicketList rows={past} />
            </section>
          )}
        </>
      )}
    </div>
  );
}
