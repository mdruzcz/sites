import Link from "next/link";
import { Crumbs, FaqList, JsonLd, faqJsonLd } from "@/components/content-bits";
import { BUYER_HELP, ORGANIZER_HELP } from "@/lib/content/help";
import { pageMeta } from "@/lib/content/meta";

export const revalidate = 3600;
export const metadata = pageMeta(
  "Help Centre for Buyers and Organizers",
  "Answers for ticket buyers and event organizers on Ticketbarn: finding tickets, changing dates, refunds, fees, payouts, gate scanning and selling at the door.",
  "/help",
);

export default function HelpPage() {
  return (
    <div className="wrap py-8">
      <JsonLd data={faqJsonLd([...BUYER_HELP, ...ORGANIZER_HELP])} />
      <Crumbs trail={[["Help centre", "/help"]]} />
      <p className="eyebrow mt-4">Help centre</p>
      <h1 className="text-4xl sm:text-6xl font-extrabold mt-2 max-w-3xl">How can we help?</h1>
      <p className="mt-4 text-lg text-ink-soft max-w-2xl">
        Quick answers for people who bought a ticket and for people who sell them.
      </p>

      <nav aria-label="Help sections" className="mt-6 flex flex-wrap gap-3">
        <a href="#buyers" className="btn btn-ghost">I bought a ticket</a>
        <a href="#organizers" className="btn btn-ghost">I sell tickets</a>
        <Link href="/find-tickets" className="btn">Find my tickets</Link>
      </nav>

      <div className="mt-10 grid gap-12 lg:grid-cols-2 items-start">
        <section id="buyers" aria-labelledby="buyers-h" className="scroll-mt-24">
          <h2 id="buyers-h" className="text-3xl font-bold">For ticket buyers</h2>
          <p className="mt-2 text-ink-soft">For anything about the event itself, such as parking, weather or refunds, the organizer is the best person to ask. Their details are on your ticket email.</p>
          <div className="mt-5"><FaqList items={BUYER_HELP} /></div>
          <p className="mt-4 text-sm">
            <Link href="/refund-policy" className="inline-block py-2 font-semibold text-accent underline">Read the refund policy</Link>
          </p>
        </section>

        <section id="organizers" aria-labelledby="organizers-h" className="scroll-mt-24">
          <h2 id="organizers-h" className="text-3xl font-bold">For organizers</h2>
          <p className="mt-2 text-ink-soft">Setting up, getting paid and running the gate.</p>
          <div className="mt-5"><FaqList items={ORGANIZER_HELP} /></div>
          <p className="mt-4 text-sm flex flex-wrap gap-x-5">
            <Link href="/how-it-works" className="inline-block py-2 font-semibold text-accent underline">How it works</Link>
            <Link href="/pricing" className="inline-block py-2 font-semibold text-accent underline">Pricing</Link>
            <Link href="/organizer-terms" className="inline-block py-2 font-semibold text-accent underline">Organizer terms</Link>
          </p>
        </section>
      </div>

      <section className="mt-14 card p-6 sm:p-8 text-center">
        <h2 className="text-2xl font-bold">Still stuck?</h2>
        <p className="mt-2 text-ink-soft">Send us a message and a person will reply within one business day.</p>
        <Link href="/contact" className="btn mt-4">Contact us</Link>
      </section>
    </div>
  );
}
