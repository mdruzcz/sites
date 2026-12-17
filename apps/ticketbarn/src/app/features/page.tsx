import Image from "next/image";
import Link from "next/link";
import { Crumbs, CtaBand, JsonLd } from "@/components/content-bits";
import { pageMeta } from "@/lib/content/meta";
import { siteUrl } from "@/lib/site";
import hero from "@/assets/photos/blenheim-crowd-mega-trees.jpg";
import gate from "@/assets/photos/blenheim-tunnel-crowd.jpg";

export const revalidate = 3600;
export const metadata = pageMeta(
  "Ticketing Features for Light Shows and Trails",
  "Every Ticketbarn feature: timed entry, season passes, add-ons, weather cancellations, waitlists, phone gate scanning and weekly Stripe payouts with statements.",
  "/features",
  hero.src,
);

type Group = { id: string; eyebrow: string; title: string; intro: string; items: [string, string][] };

const GROUPS: Group[] = [
  {
    id: "sell", eyebrow: "Sell", title: "A checkout people finish",
    intro: "Guests choose a date, then a time, then their tickets. The price they see first is the price they pay.",
    items: [
      ["Date and entry-time picker", "A calendar shows which dates are open. Each entry time shows how many places are left, updated live."],
      ["10-minute basket hold", "Tickets are held while the buyer checks out, so a busy time slot cannot be oversold."],
      ["Timed entry and season passes", "Sell tickets for a set entry time, passes that are good for the whole season, or both on one event."],
      ["Add-ons and family packs", "Offer parking, hot chocolate, skate rental or a photo with Santa alongside admission. One family pack ticket can admit several people on a single scan."],
      ["Early-bird sale windows", "Give any ticket type its own on-sale and off-sale times, so early pricing ends by itself."],
      ["Per-order and per-slot limits", "Cap how many tickets one order can hold and how many of each type a time slot can sell."],
      ["Promo codes", "Percentage or dollar discounts with optional limits and expiry dates."],
      ["Your own checkout questions", "Ask for a postal code, a vehicle size or how they heard about you. Add a waiver that buyers tick to accept."],
      ["Fees shown up front", "Pass the fees to the buyer as a labelled service fee, or absorb them. Optional 13% HST is shown as its own line."],
      ["Cover photo and gallery", "Lead with a full-width photo and add a gallery so guests can see what they are booking."],
    ],
  },
  {
    id: "manage", eyebrow: "Manage", title: "Run the season from one dashboard",
    intro: "Everything that happens after the sale, without a support ticket.",
    items: [
      ["Sales and orders", "See tickets sold, revenue and check-ins for each event, sales by ticket type and day by day, and open any order to view its tickets."],
      ["Refunds", "Refund an order in a couple of clicks, with a reason for your records. The tickets stop scanning straight away."],
      ["Cancel a night", "Weather turned? Cancel a date or one time slot. Its orders are refunded and every ticket holder is emailed your message."],
      ["Email all ticket holders", "Send a notice to everyone booked for an event, a date or a time, such as parking changes or a rain plan."],
      ["Self-serve date changes", "Guests move their own booking to another available time up to 2 hours before entry. No emails back and forth."],
      ["Waitlist with automatic email", "When a sold-out time gets places back, everyone waiting for it is emailed."],
      ["Attendee export", "Download your attendee list as a CSV file, with answers to your questions and each guest's marketing choice."],
      ["Tracking links", "Give each poster, newsletter and social post its own link and see visits and sales for each one."],
      ["Embeddable widget", "Put the ticket picker on your own website with one line of code."],
      ["Printable QR poster", "Print a letter-size poster with a QR code that opens your event page."],
    ],
  },
  {
    id: "gate", eyebrow: "At the gate", title: "Any phone is a scanner",
    intro: "No rented hardware and no app. Your volunteers already have what they need in their pockets.",
    items: [
      ["Staff sign-ins or a shared link", "Give each gate volunteer their own sign-in, or send one scanning link. Every scan is recorded under who made it."],
      ["Keeps scanning without signal", "Each phone saves today's ticket list. Out in a field with no signal, it keeps checking tickets and syncs when the signal comes back."],
      ["Clear results", "A big, plain result for every scan: valid, already used, wrong day, or not found."],
      ["Works without the camera", "Type the short code printed under the QR, or search for the guest by name."],
      ["Mobile QR tickets", "Tickets arrive by email and open in the browser. Guests can also print them."],
      ["Find my tickets", "A guest who has lost the email can have their ticket links sent again in seconds."],
      ["Send a ticket to a friend", "Buyers can pass an unused ticket to someone else by email, so groups can arrive separately."],
      ["Box office mode", "Sell at the door for cash, on your own card terminal, or let the guest pay on their phone from a QR code. Box office staff see only their own shift and a cash close-out sheet."],
    ],
  },
  {
    id: "paid", eyebrow: "Get paid", title: "Paid by Stripe every Wednesday",
    intro: "Ticket money goes from the buyer, through Stripe, to your bank. Ticketbarn never holds it, and you always know what was sold, refunded and charged.",
    items: [
      ["Flat $1 per paid ticket", "The same dollar on a $10 ticket and a $100 ticket. Free tickets are free."],
      ["Processing at cost", "Card processing is 2.9% plus 30 cents per order, passed through with no markup."],
      ["Stripe Connect payouts", "Connect your own Stripe account once. Stripe pays your share to your bank every Wednesday for the previous week's cleared sales."],
      ["Weekly statements", "Each week gets a statement in your dashboard with sales, tax collected, refunds and fees itemized, and the amount Stripe paid out."],
      ["Order-by-order detail", "Open a week to see every sale and refund behind the totals, and download it as a CSV file."],
      ["Refunds itemized", "Refunds show as their own lines, so the statement always matches what happened."],
      ["Door sales kept separate", "Cash and terminal sales you took yourself are reported, and kept apart from your Stripe payouts."],
    ],
  },
];

export default function FeaturesPage() {
  const base = siteUrl();
  const ld = {
    "@context": "https://schema.org", "@type": "ItemList", name: "Ticketbarn features",
    itemListElement: GROUPS.flatMap((g) => g.items).map(([name], i) => ({ "@type": "ListItem", position: i + 1, name })),
    url: `${base}/features`,
  };
  return (
    <div>
      <JsonLd data={ld} />
      <section className="relative isolate overflow-hidden bg-night text-white">
        <Image src={hero} alt="Crowd gathered around lit mega trees at the Blenheim Festival of Lights in Blenheim, Ontario" fill priority placeholder="blur" sizes="100vw" className="object-cover -z-10 opacity-55" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/60 to-night/30" aria-hidden="true" />
        <div className="wrap py-14 sm:py-24">
          <p className="eyebrow !text-gold">Features</p>
          <h1 className="text-4xl sm:text-6xl font-extrabold mt-2 max-w-3xl">Everything a busy night under the lights needs.</h1>
          <p className="mt-4 text-lg text-white/85 max-w-2xl">
            Sell timed tickets, run the gate from any phone, handle weather and refunds, and get paid by Stripe every week. All for $1 a ticket.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/signup" className="btn btn-gold">Create your event</Link>
            <Link href="/how-it-works" className="btn !bg-white/10 hover:!bg-white/20">How it works</Link>
          </div>
        </div>
      </section>

      <div className="wrap py-8">
        <Crumbs trail={[["Features", "/features"]]} />
        <nav aria-label="Feature groups" className="mt-2 flex flex-wrap gap-2">
          {GROUPS.map((g) => <a key={g.id} href={`#${g.id}`} className="btn btn-ghost">{g.eyebrow}</a>)}
        </nav>

        {GROUPS.map((g, gi) => (
          <section key={g.id} id={g.id} aria-labelledby={`${g.id}-h`} className="mt-14 scroll-mt-24">
            <p className="eyebrow">{g.eyebrow}</p>
            <h2 id={`${g.id}-h`} className="text-3xl sm:text-4xl font-bold mt-1">{g.title}</h2>
            <p className="mt-2 text-ink-soft max-w-2xl">{g.intro}</p>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map(([t, d]) => (
                <li key={t} className="card p-5">
                  <h3 className="font-bold text-lg">{t}</h3>
                  <p className="mt-1 text-ink-soft">{d}</p>
                </li>
              ))}
            </ul>
            {gi === 1 && (
              <figure className="mt-10">
                <div className="relative aspect-[16/9] sm:aspect-[21/9] rounded-3xl overflow-hidden">
                  <Image src={gate} alt="Visitors in winter coats walking through a gold tunnel of lights at the Blenheim Festival of Lights in Blenheim, Ontario" fill placeholder="blur" sizes="(max-width: 1200px) 100vw, 1152px" className="object-cover" />
                </div>
                <figcaption className="mt-2 text-sm text-muted">Entry times help keep a walk-through display like this comfortable all night. Blenheim Festival of Lights.</figcaption>
              </figure>
            )}
          </section>
        ))}

        <section className="mt-14 card p-6 sm:p-8 grid gap-4 sm:grid-cols-[1fr_auto] items-center">
          <div>
            <h2 className="text-2xl font-bold">Is this the right fit for your event?</h2>
            <p className="mt-2 text-ink-soft">See how organizers like you would set it up, with a worked fee example for each.</p>
          </div>
          <Link href="/for" className="btn btn-ghost">Who it&apos;s for</Link>
        </section>

        <CtaBand title="Set it up before you commit to anything." text="Create a draft event, add a date and a ticket type, and publish when you are ready. Nothing is public until you do, and setting up costs nothing." />
      </div>
    </div>
  );
}
