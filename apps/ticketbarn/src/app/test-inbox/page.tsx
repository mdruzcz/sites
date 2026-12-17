import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { q, q1 } from "@/lib/db";
import { isDemoServer, isThisComputer } from "@/lib/buyer";
import { currentOrganizer } from "@/lib/auth";
import { fmtDateTime } from "@/lib/util";

export const metadata: Metadata = { title: "Test inbox", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const TZ = "America/Toronto";

/**
 * Local testing only. Every email the app would send is saved in ticketbarn_emails;
 * without RESEND_API_KEY nothing leaves this computer, so this page is the inbox.
 * Open on this computer and the office network. On a demo server (TICKETBARN_DEMO=1) only Ticketbarn staff
 * can read it, because testers may use their real email addresses there. Everywhere else it 404s.
 */
async function canRead(): Promise<boolean> {
  if (await isThisComputer()) return true;
  return isDemoServer() && !!(await currentOrganizer())?.is_admin;
}

export default async function TestInboxPage({ searchParams }: { searchParams: Promise<{ id?: string; to?: string }> }) {
  if (!(await canRead())) notFound();
  const { id, to } = await searchParams;
  const filter = (to || "").trim().toLowerCase();

  if (id && /^[0-9a-f-]{36}$/i.test(id)) {
    const m = await q1<{ to_email: string; subject: string; html: string; sent: boolean; created_at: string }>("select to_email, subject, html, sent, created_at from ticketbarn_emails where id = $1", [id]);
    if (!m) notFound();
    return (
      <div className="wrap max-w-3xl py-10">
        <Link href={filter ? `/test-inbox?to=${encodeURIComponent(filter)}` : "/test-inbox"} className="inline-block py-2 font-semibold text-accent underline">Back to the test inbox</Link>
        <h1 className="mt-2 text-2xl font-extrabold">{m.subject}</h1>
        <p className="text-sm text-muted">To {m.to_email} · {fmtDateTime(m.created_at, TZ)} · {m.sent ? "also sent by Resend" : "not sent, saved here only"}</p>
        {/* The email's own links point at this site, so they open in the full window. */}
        <iframe title={`Email: ${m.subject}`} srcDoc={`<base target="_top">${m.html}`} sandbox="allow-top-navigation-by-user-activation allow-popups" className="mt-4 h-[70vh] w-full rounded-xl border border-line bg-white" />
      </div>
    );
  }

  const rows = await q<{ id: string; to_email: string; subject: string; created_at: string }>(
    filter
      ? "select id, to_email, subject, created_at from ticketbarn_emails where lower(to_email) = $1 order by created_at desc limit 200"
      : "select id, to_email, subject, created_at from ticketbarn_emails order by created_at desc limit 200",
    filter ? [filter] : [],
  );
  return (
    <div className="wrap max-w-4xl py-10">
      <p className="eyebrow">Testing only</p>
      <h1 className="mt-1 text-3xl font-extrabold">Test inbox</h1>
      <p className="mt-2 text-ink-soft">Every email Ticketbarn would have sent: order confirmations, find-my-tickets links, account confirmations, organizer messages. Newest first.</p>
      <form className="mt-5 flex flex-wrap gap-2" action="/test-inbox">
        <label className="sr-only" htmlFor="to">Show emails to</label>
        <input id="to" name="to" type="email" className="field max-w-sm" placeholder="Filter by address, e.g. buyer@ticketbarn.ca" defaultValue={filter} />
        <button className="btn btn-ghost">Filter</button>
        {filter && <Link href="/test-inbox" className="btn btn-ghost">Show all</Link>}
      </form>
      {rows.length === 0 ? (
        <p className="card mt-6 p-6 text-ink-soft">No emails yet. Buy a ticket, use Find my tickets, or make a buyer account, then come back.</p>
      ) : (
        <ul className="mt-6 divide-y divide-line rounded-xl border border-line bg-white">
          {rows.map((r) => (
            <li key={r.id}>
              <Link href={`/test-inbox?id=${r.id}${filter ? `&to=${encodeURIComponent(filter)}` : ""}`} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3 hover:bg-accent-soft">
                <span className="font-semibold">{r.subject}</span>
                <span className="text-sm text-muted">{r.to_email} · {fmtDateTime(r.created_at, TZ)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
