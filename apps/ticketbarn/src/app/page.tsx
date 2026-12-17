import Link from "next/link";
import { listEvents } from "@/lib/store";
import { EventCard } from "@/components/event-card";
import Image from "next/image";
import heroPhoto from "@/assets/photos/blenheim-aerial-tunnel.jpg";
import tunnelPhoto from "@/assets/photos/blenheim-tunnel-families.jpg";
import trailPhoto from "@/assets/photos/blenheim-gold-arch.jpg";
import festivalPhoto from "@/assets/photos/blenheim-crowd-mega-trees.jpg";
import treePhoto from "@/assets/photos/blenheim-snowflake-tree.jpg";
import paradePhoto from "@/assets/photos/blenheim-lit-car.jpg";
import showPhoto from "@/assets/photos/show-rainbow-trees.jpg";
import type { StaticImageData } from "next/image";
import { COMPETITORS, money } from "@/lib/fees";
import { site, siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

const FEATURES: [string, string][] = [
  ["Timed entry that is easy to pick", "Buyers tap a day on a calendar, then a time. No scrolling through 95 cards to find Saturday at 6."],
  ["The price is the price", "Fees are shown beside every ticket before checkout, with one tap to see where each cent goes."],
  ["Season passes and add-ons", "Sell passes, family packs, hot chocolate, parking or a photo with Santa in the same basket."],
  ["Move it yourself", "Guests can move their tickets to another night on their own, up to your cut-off. Fewer emails for you."],
  ["Scan at the gate with any phone", "Send your door staff one link. No app to install, no logins to hand out."],
  ["Your brand out front", "Your name is on the page, the tickets and the emails. Your buyer list is yours to export any time."],
  ["Free events are free", "No charge to you or your guests for $0 tickets. Ever."],
  ["Promo codes and early birds", "Discount codes by percent or dollar, plus ticket prices that switch on and off by date on their own."],
  ["Waitlists that fill themselves", "Sold-out times collect a waitlist. When someone moves or cancels, the people waiting get an email right away."],
  ["A plan for bad weather", "Email every ticket holder for a night in one step, or cancel the night and refund everyone automatically."],
  ["Sell at the door too", "Take cash or tap at the gate and hand out comps from the same screen, so your head count stays right."],
  ["Paid every Wednesday by Stripe", "Your share goes straight from Stripe to your bank each week, with a statement of sales, refunds and fees to the cent."],
];

const MADE_FOR: { title: string; text: string; href: string; photo: StaticImageData; alt: string }[] = [
  { title: "Light shows", text: "Music-synced shows with timed entry and car or walk-through passes.", href: "/for/light-shows-and-holiday-trails", photo: festivalPhoto, alt: "Crowd watching lit mega trees at the Blenheim Festival of Lights in Blenheim, Ontario" },
  { title: "Light trails and tunnels", text: "Entry windows every 15 minutes so the path never jams.", href: "/for/light-shows-and-holiday-trails", photo: trailPhoto, alt: "Gold arch of lights over a walking path at the Blenheim Festival of Lights in Blenheim, Ontario" },
  { title: "Festivals of lights", text: "Downtown weekends with free entry, paid extras and sponsor nights.", href: "/for/festivals-of-lights-and-downtown-events", photo: treePhoto, alt: "Green mega tree with lit snowflakes at the Blenheim Festival of Lights in Blenheim, Ontario" },
  { title: "Tree lightings and parades", text: "Free RSVPs, reserved viewing, float entries and volunteer spots.", href: "/for/tree-lightings-and-parades-of-lights", photo: paradePhoto, alt: "Classic car covered in green lights in a parade of lights in Blenheim, Ontario" },
  { title: "Markets and winter nights", text: "Holiday markets, night markets, carnivals and skating under the lights.", href: "/for/holiday-markets-and-night-markets", photo: tunnelPhoto, alt: "Families inside a glowing tunnel of lights at a holiday event in Blenheim, Ontario" },
];

const MONEY_STEPS: [string, string][] = [
  ["A guest buys a ticket", "They see the ticket price and the fees before they pay. Nothing is added at the last step."],
  ["Stripe takes the payment", "Our $1 and the card processing cost come off at the moment of sale. Ticketbarn never holds your ticket money."],
  ["Stripe pays you every Wednesday", "Last week's cleared sales land in your bank, with a statement in your dashboard showing every order, refund and fee."],
];

export default async function Home() {
  const events = (await listEvents()).filter((e) => e.next_at).slice(0, 3);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "SoftwareApplication", name: site.name, applicationCategory: "BusinessApplication", operatingSystem: "Web",
    url: siteUrl(), description: site.description, areaServed: { "@type": "Country", name: "Canada" },
    offers: { "@type": "Offer", price: "1.00", priceCurrency: "CAD", description: "Per paid ticket. Free tickets are free." },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="night-band relative overflow-hidden">
        <Image src={heroPhoto} alt="Aerial view of families walking through a gold tunnel of lights at the Blenheim Festival of Lights in Blenheim, Ontario" fill priority placeholder="blur" sizes="100vw" className="object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-r from-night via-night/85 to-night/30" aria-hidden="true" />
        <div className="wrap relative pt-14 pb-16 sm:pt-20 sm:pb-24 grid gap-10 lg:grid-cols-[1.15fr_1fr] items-center">
          <div>
            <p className="eyebrow eyebrow-gold">Tickets for nights out under the lights</p>
            <h1 className="text-5xl sm:text-6xl font-extrabold mt-3 text-white">Light up the night. <span className="text-gold">$1 a ticket.</span></h1>
            <p className="mt-5 text-lg text-white/85 max-w-xl">
              Ticketing for light shows, light trails, festivals of lights and holiday events in your town. One flat dollar per ticket, no percentage of your sales, no monthly plan.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/signup" className="btn btn-gold">Create your event</Link>
              <Link href="/e/blenheim-christmas-light-show" className="btn !bg-white/10 hover:!bg-white/20 !text-white border border-white/30">See a live example</Link>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-1 text-sm font-semibold text-white/85">
              <li>✓ Free events are free</li>
              <li>✓ Paid weekly by Stripe</li>
              <li>✓ Timed entry and weather tools</li>
            </ul>
          </div>
          <div className="relative">
            <div className="card overflow-hidden shadow-2xl rotate-1 !border-white/10">
              <div className="relative aspect-[16/10]">
                <Image src={showPhoto} alt="Crowd watching rainbow-lit mega trees at a music-synced Christmas light show by Ontario Light Shows in Blenheim, Ontario" fill placeholder="blur" sizes="(max-width: 1024px) 100vw, 520px" className="object-cover" />
              </div>
              <div className="p-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-accent">Saturday, 6:30 PM entry</p>
                  <p className="font-display text-2xl font-bold">Light trail walk</p>
                  <p className="text-sm text-muted">2 Adults, 2 Children</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted">You keep</p>
                  <p className="font-display text-3xl font-extrabold text-ok">$36.00</p>
                  <p className="text-xs text-muted">of $36.00 in tickets</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap py-14">
        <p className="eyebrow">Made for the season</p>
        <h2 className="text-3xl sm:text-4xl font-bold mt-2 max-w-2xl">Local events, mostly outside, mostly after dark.</h2>
        <p className="mt-3 text-ink-soft max-w-2xl">Timed entry for the walk-through, passes for the whole season, and a plan for the night the wind picks up.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {MADE_FOR.map((m) => (
            <Link key={m.title} href={m.href} className="group card overflow-hidden flex flex-col">
              <span className="relative block aspect-[4/3] overflow-hidden">
                <Image src={m.photo} alt={m.alt} fill placeholder="blur" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 220px" className="object-cover group-hover:scale-105 transition-transform duration-500" />
              </span>
              <span className="p-4">
                <span className="block font-bold group-hover:text-accent">{m.title}</span>
                <span className="block mt-1 text-sm text-ink-soft">{m.text}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-white border-y border-line py-14">
        <div className="wrap">
          <p className="eyebrow">What a $25 ticket costs you elsewhere</p>
          <h2 className="text-3xl sm:text-4xl font-bold mt-2 max-w-2xl">The platform fee, side by side.</h2>
          <div className="mt-8 grid gap-3">
            {COMPETITORS.map((c) => {
              const fee = c.fee(2500);
              return (
                <div key={c.name} className="grid grid-cols-[minmax(0,11rem)_1fr_auto] sm:grid-cols-[14rem_1fr_auto] items-center gap-3 text-sm">
                  <span className={c.name === "Ticketbarn" ? "font-extrabold text-accent" : "font-semibold"}>{c.name}</span>
                  <span className="h-4 rounded-full bg-page overflow-hidden">
                    <span className={`block h-full rounded-full ${c.name === "Ticketbarn" ? "bg-accent" : "bg-ink-soft/40"}`} style={{ width: `${Math.min(100, (fee / 350) * 100)}%` }} />
                  </span>
                  <span className="font-bold tabular-nums">{money(fee)}</span>
                </div>
              );
            })}
          </div>
          <p className="mt-5 text-sm text-muted">
            Published platform fees in CAD, before card processing, as listed by each company. Brown Paper Tickets&apos; figure includes processing.{" "}
            <Link href="/pricing" className="underline font-semibold text-accent">Try your own ticket price</Link>
          </p>
        </div>
      </section>

      <section className="wrap py-16">
        <p className="eyebrow">Everything included</p>
        <h2 className="text-3xl sm:text-4xl font-bold mt-2">Built for light shows, trails and holiday nights.</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(([t, d]) => (
            <div key={t} className="card p-5">
              <h3 className="text-lg font-bold">{t}</h3>
              <p className="mt-2 text-sm text-ink-soft">{d}</p>
            </div>
          ))}
        </div>
        <p className="mt-6"><Link href="/features" className="font-semibold text-accent underline py-2">See every feature</Link></p>
      </section>

      <section className="bg-white border-y border-line py-14">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.1fr] items-center">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
            <Image src={tunnelPhoto} alt="Families walking through a gold tunnel of lights at the Blenheim Festival of Lights in Blenheim, Ontario" fill placeholder="blur" sizes="(max-width: 1024px) 100vw, 520px" className="object-cover" />
          </div>
          <div>
            <p className="eyebrow">Where the money goes</p>
            <h2 className="text-3xl sm:text-4xl font-bold mt-2">Your money goes to your bank, not ours.</h2>
            <ol className="mt-6 grid gap-4">
              {MONEY_STEPS.map(([t, d], i) => (
                <li key={t} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent font-display text-lg font-extrabold text-white">{i + 1}</span>
                  <span><span className="block font-bold">{t}</span><span className="text-sm text-ink-soft">{d}</span></span>
                </li>
              ))}
            </ol>
            <p className="mt-6"><Link href="/how-it-works" className="font-semibold text-accent underline py-2">How Ticketbarn works</Link></p>
          </div>
        </div>
      </section>

      {events.length > 0 && (
        <section className="wrap pt-14 pb-6">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-3xl font-bold">On sale now</h2>
            <Link href="/events" className="font-semibold text-accent underline py-2">All events</Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((e) => <EventCard key={e.id} e={e} />)}
          </div>
        </section>
      )}

      <section className="wrap mt-14">
        <div className="rounded-3xl night-band p-8 sm:p-12 grid gap-6 lg:grid-cols-[1.4fr_1fr] items-center">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold">Have tickets on sale before the lights go up.</h2>
            <p className="mt-3 text-white/85 max-w-lg">Add your nights, set your entry times and prices, connect Stripe and share your link. You only pay when you sell a ticket.</p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link href="/signup" className="btn btn-gold">Create your event</Link>
            <Link href="/pricing" className="btn !bg-white/10 hover:!bg-white/20">See pricing</Link>
          </div>
        </div>
      </section>
    </>
  );
}
