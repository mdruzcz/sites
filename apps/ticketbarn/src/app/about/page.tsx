import Image from "next/image";
import Link from "next/link";
import { Crumbs, CtaBand, JsonLd } from "@/components/content-bits";
import { pageMeta } from "@/lib/content/meta";
import { site, siteUrl } from "@/lib/site";
import crowd from "@/assets/photos/blenheim-crowd-park.jpg";

export const revalidate = 3600;
export const metadata = pageMeta(
  "About Ticketbarn",
  "Ticketbarn is Ontario-built ticketing for light shows, light trails and holiday events, with a flat fee of $1 per paid ticket, Stripe payouts and no contracts.",
  "/about",
  crowd.src,
);

const BELIEFS: [string, string][] = [
  ["A fee you can say out loud", "One dollar for each paid ticket, whatever the price. Free tickets are free. Card processing is passed through at cost and shown as its own number. No tiers, no set-up fee, no monthly plan."],
  ["The buyer sees the real price", "The fee sits beside each ticket price from the first screen, and the full total is shown before anyone types a card number. Nothing new appears on the last step."],
  ["Your money never sits with us", "Ticket money goes from the buyer, through Stripe, to your bank. Our $1 comes off automatically at the time of sale, so there is nothing for us to hold back."],
  ["Your guests are your guests", "Your attendee list belongs to you and you can export it at any time. We do not email your buyers about other people's events."],
  ["The gate should not need an app", "A volunteer opens one link on their own phone and starts scanning. No downloads, no accounts, no rented scanners."],
  ["Plain words", "Policies, fees and statements are written so that a treasurer, a volunteer and a grandparent buying four tickets can all follow them."],
];

export default function AboutPage() {
  const base = siteUrl();
  return (
    <div className="wrap py-8">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "AboutPage", name: "About Ticketbarn", url: `${base}/about`, about: { "@type": "Organization", name: site.name, url: base, description: site.description, areaServed: "CA" } }} />
      <Crumbs trail={[["About", "/about"]]} />
      <p className="eyebrow mt-4">About</p>
      <h1 className="text-4xl sm:text-6xl font-extrabold mt-2 max-w-3xl">Ticketing for nights out under the lights.</h1>
      <p className="mt-4 text-lg text-ink-soft max-w-2xl">
        Ticketbarn is a ticketing service built in Ontario for local, mostly outdoor events: light shows, light trails and tunnels, festivals of lights, tree lightings, parades of lights, holiday markets and winter carnivals.
      </p>

      <div className="mt-8 relative aspect-[16/9] sm:aspect-[21/9] rounded-3xl overflow-hidden">
        <Image src={crowd} alt="Families walking through the lit town park at the Blenheim Festival of Lights in Blenheim, Ontario" fill priority placeholder="blur" sizes="(max-width: 1200px) 100vw, 1152px" className="object-cover" />
      </div>
      <p className="mt-2 text-sm text-muted">The Blenheim Festival of Lights in Blenheim, Ontario.</p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <section>
          <h2 className="text-3xl font-bold">Why it exists</h2>
          <p className="mt-3 text-ink-soft">
            Most ticketing fees are a percentage of the ticket price plus a fixed amount. That works out for the ticketing company, because the fee grows whenever the price does. It works out less well for a light show selling a $60 carload pass, or a festival selling a $40 family bundle, where the work of issuing a QR code is exactly the same as for a $10 ticket.
          </p>
          <p className="mt-3 text-ink-soft">
            Seasonal events also have their own problems. They happen outside, in the dark and the cold. Everyone wants the same Saturday in December. One night of freezing rain can mean hundreds of refunds. Ticketbarn is built around those problems first. Ticketbarn charges the same dollar on every paid ticket. That is the whole pricing model. Organizers can add it to the buyer&apos;s total as a small service fee, or absorb it and keep the advertised price clean.
          </p>
          <h2 className="text-3xl font-bold mt-8">What it does</h2>
          <p className="mt-3 text-ink-soft">
            You build an event page with dates, entry times and ticket types. Guests pick a date and a time, see how many places are left, and pay on their phone. Their tickets arrive by email as QR codes. On the night, your staff scan them with any phone. Stripe pays your share to your bank every Wednesday, and your dashboard shows a statement of sales, refunds and fees, line by line.
          </p>
          <p className="mt-3 text-ink-soft">
            Along the way there are the things real events need: a waitlist when a night sells out, a way for guests to move their own booking when plans change, one button to cancel a night for weather and refund everyone, and a box office screen for people who turn up at the door.
          </p>
          <p className="mt-4">
            <Link href="/features" className="font-semibold text-accent underline">See every feature</Link>
          </p>
        </section>

        <section>
          <h2 className="text-3xl font-bold">What we believe</h2>
          <ul className="mt-4 grid gap-3">
            {BELIEFS.map(([t, d]) => (
              <li key={t} className="card p-5">
                <h3 className="font-bold text-lg">{t}</h3>
                <p className="mt-1 text-ink-soft">{d}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-12 card p-6 sm:p-8">
        <h2 className="text-2xl font-bold">Where we are</h2>
        <p className="mt-2 text-ink-soft max-w-2xl">
          Ticketbarn is built and run in Ontario, Canada. Prices are in Canadian dollars and the site is written in Canadian English. If you have a question, a person answers it.
        </p>
        <Link href="/contact" className="btn btn-ghost mt-4">Contact us</Link>
      </section>

      <CtaBand title="See it with your own event." text="Create a draft event, add your dates and ticket types, and publish when you are ready. Nothing is public until you do." />
    </div>
  );
}
