import Link from "next/link";
import { FeeCalculator } from "@/components/fee-calculator";
import { Crumbs } from "@/components/content-bits";
import { pageMeta } from "@/lib/content/meta";

export const metadata = pageMeta(
  "Pricing: $1 per Ticket, Free Events Free",
  "Ticketbarn charges a flat $1 per paid ticket for light shows and holiday events. No percentage, no monthly plan, free events are free and Stripe pays weekly.",
  "/pricing",
);

const FAQ: [string, string][] = [
  ["What does Ticketbarn charge?", "One dollar (CAD) for every paid ticket sold through the platform. A $10 ticket and a $200 ticket both cost $1."],
  ["What other fees are there?", "Card processing, which goes to Stripe, not to us: 2.9% + 30 cents per order. That is the whole list. No set-up fee, no monthly fee, no payout fee, no charge for scanning."],
  ["How do I get paid?", "You connect your own Stripe account. Our $1 per ticket and the card processing come off automatically at the time of sale, and Stripe pays the rest to your bank every Wednesday for the previous week's cleared sales. Ticketbarn never holds your ticket money."],
  ["Who pays the fees?", "You choose per event. Pass them to the buyer as a clearly labelled service fee, or absorb them so the advertised price is the checkout price."],
  ["Are free events really free?", "Yes. A $0 ticket has no Ticketbarn fee and no processing fee, for you or your guests."],
  ["How do refunds work?", "You can refund any order from your dashboard. The buyer gets their full amount back and Ticketbarn returns its $1. The card processor does not return its processing cost, so that comes off your next payout. You set your own refund policy and it is shown on your event page."],
  ["Do you charge HST?", "If you are registered for HST you can switch it on for your event and it is added at checkout. You are responsible for remitting what you collect."],
];

export default function PricingPage() {
  const jsonLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return (
    <div className="wrap py-8">
      <Crumbs trail={[["Pricing", "/pricing"]]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="eyebrow mt-4">Pricing</p>
      <h1 className="text-4xl sm:text-6xl font-extrabold mt-2 max-w-3xl">$1 a ticket. That is the price list.</h1>
      <p className="mt-4 text-lg text-ink-soft max-w-2xl">No percentage of your sales and no monthly plan. Card processing is passed through at cost. Free events are free.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[["$1.00", "per paid ticket", "Flat, whatever the ticket price."], ["$0", "for free tickets", "No fees for you or your guests."], ["2.9% + 30¢", "card processing", "Per order, paid to Stripe at cost."]].map(([big, small, note]) => (
          <div key={small} className="card p-6">
            <p className="font-display text-4xl font-extrabold text-accent">{big}</p>
            <p className="font-bold mt-1">{small}</p>
            <p className="text-sm text-muted mt-1">{note}</p>
          </div>
        ))}
      </div>

      <h2 className="text-3xl font-bold mt-14 mb-5">Fee calculator</h2>
      <FeeCalculator />

      <h2 className="text-3xl font-bold mt-14">Questions about fees</h2>
      <div className="mt-5 grid gap-3 max-w-3xl">
        {FAQ.map(([q, a]) => (
          <details key={q} className="card p-5 group">
            <summary className="font-bold cursor-pointer list-none flex justify-between gap-4 min-h-[28px]">{q}<span className="text-accent group-open:rotate-45 transition-transform text-xl leading-none">+</span></summary>
            <p className="mt-3 text-ink-soft">{a}</p>
          </details>
        ))}
      </div>
      <div className="mt-12">
        <Link href="/signup" className="btn">Create your event</Link>
      </div>
    </div>
  );
}
