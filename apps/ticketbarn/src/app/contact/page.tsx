import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { Crumbs, JsonLd } from "@/components/content-bits";
import { LEGAL } from "@/lib/content/legal";
import { pageMeta } from "@/lib/content/meta";
import { siteUrl } from "@/lib/site";

export const revalidate = 3600;
export const metadata = pageMeta(
  "Contact Ticketbarn",
  "Contact Ticketbarn about selling tickets for a light show or holiday event, Stripe payouts or a ticket order. A person replies within one business day.",
  "/contact",
);

export default function ContactPage() {
  const base = siteUrl();
  return (
    <div className="wrap py-8">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ContactPage", name: "Contact Ticketbarn", url: `${base}/contact`, mainEntity: { "@type": "Organization", name: "Ticketbarn", url: base, email: LEGAL.contactEmail, areaServed: "CA" } }} />
      <Crumbs trail={[["Contact", "/contact"]]} />
      <p className="eyebrow mt-4">Contact</p>
      <h1 className="text-4xl sm:text-6xl font-extrabold mt-2 max-w-3xl">Talk to a person.</h1>
      <p className="mt-4 text-lg text-ink-soft max-w-2xl">
        Thinking about selling tickets, or stuck on something? Send us a message. We reply within one business day.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.3fr_1fr] items-start">
        <ContactForm />

        <div className="grid gap-4">
          <section className="card p-5 bg-accent-soft border-transparent">
            <h2 className="text-lg font-bold">Bought a ticket?</h2>
            <p className="mt-2 text-ink-soft">
              The quickest answers come from the event organizer. They decide refunds, weather calls and what happens on the night. Their contact details are on the event page and at the bottom of your ticket email.
            </p>
            <ul className="mt-3 grid gap-1">
              <li><Link href="/find-tickets" className="inline-block py-2.5 font-semibold text-accent underline">Lost your tickets? Find them here</Link></li>
              <li><Link href="/refund-policy" className="inline-block py-2.5 font-semibold text-accent underline">How refunds and date changes work</Link></li>
              <li><Link href="/help" className="inline-block py-2.5 font-semibold text-accent underline">Help centre</Link></li>
            </ul>
          </section>

          <section className="card p-5">
            <h2 className="text-lg font-bold">Selling tickets?</h2>
            <p className="mt-2 text-ink-soft">
              You can create a draft event and set everything up before anything is public. If you would like to talk it through first, choose &quot;Selling tickets&quot; in the form and tell us about your event.
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              <Link href="/signup" className="btn">Create your event</Link>
              <Link href="/how-it-works" className="btn btn-ghost">How it works</Link>
            </div>
          </section>

          <section className="card p-5">
            <h2 className="text-lg font-bold">Prefer email?</h2>
            <p className="mt-2 text-ink-soft">
              General questions: <a className="font-semibold text-accent underline" href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a>
            </p>
            <p className="mt-1 text-ink-soft">
              Privacy requests: <a className="font-semibold text-accent underline" href={`mailto:${LEGAL.privacyEmail}`}>{LEGAL.privacyEmail}</a>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
