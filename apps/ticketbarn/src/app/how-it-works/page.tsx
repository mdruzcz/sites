import Image from "next/image";
import Link from "next/link";
import { Crumbs, CtaBand, FaqList, JsonLd, faqJsonLd } from "@/components/content-bits";
import { computeTotals, money } from "@/lib/fees";
import { pageMeta } from "@/lib/content/meta";
import { siteUrl } from "@/lib/site";
import photo from "@/assets/photos/blenheim-crowd-purple.jpg";

export const revalidate = 3600;
export const metadata = pageMeta(
  "How Ticketbarn Works",
  "How Ticketbarn works: set up your light show or holiday event, sell timed tickets, scan QR codes at the gate and get paid weekly by Stripe, for $1 a ticket.",
  "/how-it-works",
  photo.src,
);

const ORGANIZER_STEPS: [string, string][] = [
  ["Create your event", "Sign up with your organization name and email. Add a title, venue, description and a photo of your lights. Your event starts as a draft, so nothing is public until you publish."],
  ["Add dates, times and tickets", "Add each date and entry time with its own capacity. Create your ticket types: timed entry, season passes, family packs and add-ons. Set limits, early-bird windows, promo codes, and any questions or waiver you need at checkout."],
  ["Connect Stripe and set fees", "Connect your own Stripe account so Stripe can pay you. Then decide whether the $1 per ticket and card processing are added to the buyer's total or absorbed. Free events can go on sale before Stripe is set up."],
  ["Share it", "Publish, then share your event page. Create a tracking link for each poster, newsletter and social post, embed the ticket picker on your own website, or print the QR poster for the shop counter."],
  ["Scan at the gate and get paid", "Send the door link to your gate staff, who scan from their own phones. Sell to walk-ups in box office mode. Stripe pays your share to your bank every Wednesday, and your dashboard has a statement for each week."],
];

const MONEY_FLOW: [string, string][] = [
  ["You connect Stripe", "Set up a Stripe account in a few minutes and accept Stripe's Connected Account Agreement. Stripe checks your identity and bank details, not us."],
  ["A guest pays", "Stripe processes the card. Ticketbarn's $1 per paid ticket and the processing cost come off automatically at the moment of sale."],
  ["Stripe pays you weekly", "Every Wednesday, Stripe sends your share of the previous week's cleared sales to your bank. Ticketbarn never holds your ticket money."],
  ["You get a statement", "Your dashboard shows each week's sales, refunds and fees, order by order, with a CSV file for your bookkeeper."],
];

const BUYER_STEPS: [string, string][] = [
  ["Pick a date and a time", "Open the event page, choose a date on the calendar, then an entry time. You can see how many places are left."],
  ["Choose tickets and pay", "Add your tickets and any add-ons. They are held for 10 minutes while you check out. The full total, with any fee and tax, is shown before you pay."],
  ["Get your QR tickets by email", "Your tickets arrive by email and open in your browser. There is no account to create and no app to install."],
  ["Show your phone at the gate", "Staff scan the QR code and you are in. Plans changed? Move your booking to another time yourself, up to 2 hours before entry."],
];

export default function HowItWorksPage() {
  const base = siteUrl();
  const pass = computeTotals([{ priceCents: 2000, qty: 2 }], { feeMode: "pass", taxBp: 0 });
  const absorb = computeTotals([{ priceCents: 2000, qty: 2 }], { feeMode: "absorb", taxBp: 0 });

  const faq: [string, string][] = [
    ["How long does it take to set up an event?", "A simple event with one date and one ticket type takes a few minutes. A season with many dates and entry times takes longer, because each time slot gets its own capacity."],
    ["Do my staff need to install anything?", "No. Gate staff open one link in the browser on their own phones. Buyers open their tickets from an email. Nobody needs an app."],
    ["What if a night sells out?", "Buyers can join the waitlist for that time. If places open up, everyone waiting for that time is emailed automatically."],
    ["What if I have to cancel a night?", "Cancel the date or time slot from your Messages tab. Its orders are refunded and each ticket holder is emailed your message."],
    ["When do I get paid?", "Every Wednesday. Stripe pays your share of the previous week's cleared sales straight to your bank account. Ticketbarn never holds your ticket money."],
    ["What does a refund cost me?", "The buyer gets their full amount back and Ticketbarn returns its $1. The card processor does not return its processing cost, so that amount comes off your next payout."],
  ];

  const howTo = {
    "@context": "https://schema.org", "@type": "HowTo", name: "How to sell event tickets with Ticketbarn", url: `${base}/how-it-works`,
    step: ORGANIZER_STEPS.map(([name, text], i) => ({ "@type": "HowToStep", position: i + 1, name, text })),
  };

  return (
    <div className="wrap py-8">
      <JsonLd data={howTo} />
      <JsonLd data={faqJsonLd(faq)} />
      <Crumbs trail={[["How it works", "/how-it-works"]]} />
      <p className="eyebrow mt-4">How it works</p>
      <h1 className="text-4xl sm:text-6xl font-extrabold mt-2 max-w-3xl">From the first light to the last scan.</h1>
      <p className="mt-4 text-lg text-ink-soft max-w-2xl">
        Five steps for the organizer. Four for the guest. One dollar a ticket.
      </p>

      <section aria-labelledby="org-steps" className="mt-12">
        <p className="eyebrow">For organizers</p>
        <h2 id="org-steps" className="text-3xl sm:text-4xl font-bold mt-1">Sell tickets in five steps</h2>
        <ol className="mt-6 grid gap-4 lg:grid-cols-5">
          {ORGANIZER_STEPS.map(([t, d], i) => (
            <li key={t} className="card p-5">
              <span aria-hidden="true" className="font-display text-4xl font-extrabold text-accent">{i + 1}</span>
              <h3 className="font-bold text-lg mt-1">{t}</h3>
              <p className="mt-2 text-ink-soft text-[0.95rem]">{d}</p>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/signup" className="btn">Create your event</Link>
          <Link href="/features" className="btn btn-ghost">See every feature</Link>
        </div>
      </section>

      <figure className="mt-14">
        <div className="relative aspect-[16/9] sm:aspect-[21/9] rounded-3xl overflow-hidden">
          <Image src={photo} alt="A crowd under purple and orange lit trees at the Blenheim Festival of Lights in Blenheim, Ontario" fill placeholder="blur" sizes="(max-width: 1200px) 100vw, 1152px" className="object-cover" />
        </div>
        <figcaption className="mt-2 text-sm text-muted">Entry times spread a crowd across the evening. Blenheim Festival of Lights.</figcaption>
      </figure>

      <section aria-labelledby="buyer-steps" className="mt-14">
        <p className="eyebrow">For ticket buyers</p>
        <h2 id="buyer-steps" className="text-3xl sm:text-4xl font-bold mt-1">Book in four steps</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BUYER_STEPS.map(([t, d], i) => (
            <li key={t} className="card p-5">
              <span aria-hidden="true" className="font-display text-4xl font-extrabold text-accent">{i + 1}</span>
              <h3 className="font-bold text-lg mt-1">{t}</h3>
              <p className="mt-2 text-ink-soft text-[0.95rem]">{d}</p>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/events" className="btn btn-ghost">Browse events</Link>
          <Link href="/find-tickets" className="btn btn-ghost">Find my tickets</Link>
        </div>
      </section>

      <section aria-labelledby="money-h" className="mt-14">
        <p className="eyebrow">Where the money goes</p>
        <h2 id="money-h" className="text-3xl sm:text-4xl font-bold mt-1">Paid by Stripe, every Wednesday</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MONEY_FLOW.map(([t, d], i) => (
            <li key={t} className="card p-5">
              <span aria-hidden="true" className="font-display text-4xl font-extrabold text-accent">{i + 1}</span>
              <h3 className="font-bold text-lg mt-1">{t}</h3>
              <p className="mt-2 text-ink-soft text-[0.95rem]">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="fees-h" className="mt-14 card p-6 sm:p-8">
        <p className="eyebrow">The fee</p>
        <h2 id="fees-h" className="text-3xl font-bold mt-1">What it costs, with real numbers</h2>
        <p className="mt-3 text-ink-soft max-w-3xl">
          Ticketbarn charges $1 for each paid ticket. Card processing is 2.9% plus 30 cents per order and goes to the payment processor. Free tickets cost nothing. Here is one order of two $20.00 tickets, both ways.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-line p-5">
            <h3 className="font-bold text-lg">Fees passed to the buyer</h3>
            <dl className="mt-3 grid grid-cols-[1fr_auto] gap-y-1.5 text-ink-soft">
              <dt>Two tickets</dt><dd className="text-right tabular-nums">{money(pass.subtotalCents)}</dd>
              <dt>Service fee</dt><dd className="text-right tabular-nums">{money(pass.buyerFeeCents)}</dd>
              <dt className="font-bold text-ink">Buyer pays</dt><dd className="text-right tabular-nums font-bold text-ink">{money(pass.totalCents)}</dd>
              <dt className="font-bold text-ink">You receive</dt><dd className="text-right tabular-nums font-bold text-ok">{money(pass.payoutCents)}</dd>
            </dl>
          </div>
          <div className="rounded-2xl border border-line p-5">
            <h3 className="font-bold text-lg">Fees absorbed by you</h3>
            <dl className="mt-3 grid grid-cols-[1fr_auto] gap-y-1.5 text-ink-soft">
              <dt>Two tickets</dt><dd className="text-right tabular-nums">{money(absorb.subtotalCents)}</dd>
              <dt>Ticketbarn fee and processing</dt><dd className="text-right tabular-nums">{money(-(absorb.platformFeeCents + absorb.processingFeeCents))}</dd>
              <dt className="font-bold text-ink">Buyer pays</dt><dd className="text-right tabular-nums font-bold text-ink">{money(absorb.totalCents)}</dd>
              <dt className="font-bold text-ink">You receive</dt><dd className="text-right tabular-nums font-bold text-ok">{money(absorb.payoutCents)}</dd>
            </dl>
          </div>
        </div>
        <Link href="/pricing" className="btn btn-ghost mt-5">Open the fee calculator</Link>
      </section>

      <section aria-labelledby="hiw-faq" className="mt-14 max-w-3xl">
        <h2 id="hiw-faq" className="text-3xl font-bold mb-5">Common questions</h2>
        <FaqList items={faq} />
        <p className="mt-4"><Link href="/help" className="inline-block py-2 font-semibold text-accent underline">More answers in the help centre</Link></p>
      </section>

      <CtaBand title="Ready when you are." text="Create a draft event, add your dates and tickets, and publish when you are happy with it." />
    </div>
  );
}
