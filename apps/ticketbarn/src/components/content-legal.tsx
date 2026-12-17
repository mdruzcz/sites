import Link from "next/link";
import { Crumbs } from "./content-bits";
import { LEGAL } from "@/lib/content/legal";

const OTHERS: [string, string][] = [
  ["Privacy policy", "/privacy"],
  ["Terms of use", "/terms"],
  ["Organizer terms", "/organizer-terms"],
  ["Refund policy", "/refund-policy"],
  ["Accessibility", "/accessibility"],
];

/** Shared shell for the legal pages: breadcrumb, title, date, draft note, plain summary, long-form body. */
export function LegalPage(props: { title: string; path: string; summary: string[]; children: React.ReactNode }) {
  return (
    <div className="wrap py-8 max-w-3xl">
      <Crumbs trail={[[props.title, props.path]]} />
      <p className="eyebrow mt-4">Legal</p>
      <h1 className="text-4xl sm:text-5xl font-extrabold mt-2">{props.title}</h1>
      <p className="mt-3 text-sm text-muted">Last updated {LEGAL.lastUpdated}</p>

      {LEGAL.draftForReview && (
        <p role="note" className="mt-5 rounded-xl border-2 border-dashed border-gold bg-gold/10 p-4 text-sm">
          <strong>Draft for legal review.</strong> This page describes how Ticketbarn is built to work. It has not yet been reviewed by a lawyer and may change before launch.
        </p>
      )}

      <section aria-labelledby="plain-summary" className="card p-5 sm:p-6 mt-6 bg-accent-soft border-transparent">
        <h2 id="plain-summary" className="text-lg font-bold">Plain summary</h2>
        <ul className="mt-3 grid gap-2">
          {props.summary.map((s) => (
            <li key={s} className="flex gap-2.5"><span className="text-accent font-bold" aria-hidden="true">✓</span><span className="text-ink-soft">{s}</span></li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted">The summary is here to help. The full text below is what applies.</p>
      </section>

      <div className="mt-8 text-ink-soft text-[1.02rem] [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-ink [&_h2]:mt-10 [&_h2]:mb-3 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-ink [&_h3]:mt-6 [&_h3]:mb-2 [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_li]:mb-1.5 [&_a]:underline [&_a]:font-semibold [&_a]:text-accent">
        {props.children}
      </div>

      <nav aria-label="Other policies" className="mt-12 border-t border-line pt-6">
        <p className="font-bold">Other policies</p>
        <ul className="mt-2 flex flex-wrap gap-x-5">
          {OTHERS.filter(([, p]) => p !== props.path).map(([label, p]) => (
            <li key={p}><Link href={p} className="inline-block py-3 underline font-semibold text-accent">{label}</Link></li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

/** "Contact us" block shared by the legal pages. Leaves the address out until one is set. */
export function LegalContact({ email = LEGAL.contactEmail }: { email?: string }) {
  return (
    <>
      <p>
        Email <a href={`mailto:${email}`}>{email}</a> or use the <Link href="/contact">contact form</Link>.
        {LEGAL.address ? <> You can also write to {LEGAL.legalEntity || LEGAL.brand}, {LEGAL.address}.</> : null}
      </p>
    </>
  );
}
