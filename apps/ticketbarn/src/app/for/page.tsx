import Image from "next/image";
import Link from "next/link";
import { Crumbs, CtaBand, JsonLd } from "@/components/content-bits";
import { pageMeta } from "@/lib/content/meta";
import { USE_CASES } from "@/lib/content/use-cases";
import { siteUrl } from "@/lib/site";
import photo from "@/assets/photos/blenheim-tunnel-crowd.jpg";

export const revalidate = 3600;
export const metadata = pageMeta(
  "Ticketing for Light Shows and Holiday Events",
  "See how Ticketbarn fits light shows, light trails, festivals of lights, holiday markets, parades and winter carnivals, with a worked fee example for each.",
  "/for",
  photo.src,
);

export default function ForIndexPage() {
  const base = siteUrl();
  return (
    <div className="wrap py-8">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: "Who Ticketbarn is for", itemListElement: USE_CASES.map((u, i) => ({ "@type": "ListItem", position: i + 1, name: u.h1, url: `${base}/for/${u.slug}` })) }} />
      <Crumbs trail={[["Who it's for", "/for"]]} />
      <p className="eyebrow mt-4">Who it&apos;s for</p>
      <h1 className="text-4xl sm:text-6xl font-extrabold mt-2 max-w-3xl">Built for the nights a town looks forward to.</h1>
      <p className="mt-4 text-lg text-ink-soft max-w-2xl">
        Ticketbarn is made for local, mostly outdoor events: light shows, light trails, festivals of lights and the holiday nights around them. They are often run by small teams and volunteers, where the ticket price matters and the gate crew changes every shift. Pick the one closest to yours.
      </p>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {USE_CASES.map((u) => (
          <li key={u.slug}>
            <Link href={`/for/${u.slug}`} className="card p-6 block h-full hover:shadow-lg transition-shadow">
              <h2 className="text-xl font-bold text-accent">{u.nav}</h2>
              <p className="mt-2 text-ink-soft">{u.card}</p>
              <span className="mt-4 inline-block font-semibold underline">Read more</span>
            </Link>
          </li>
        ))}
        <li>
          <div className="card p-6 h-full bg-accent-soft border-transparent">
            <h2 className="text-xl font-bold">Something else?</h2>
            <p className="mt-2 text-ink-soft">Halloween trails, haunted walks, fireworks nights and summer night markets work the same way. If you sell entry to a real event, it will probably fit.</p>
            <Link href="/contact" className="mt-3 inline-block py-2 font-semibold text-accent underline">Ask us</Link>
          </div>
        </li>
      </ul>

      <figure className="mt-12">
        <div className="relative aspect-[16/9] sm:aspect-[21/9] rounded-3xl overflow-hidden">
          <Image src={photo} alt="Families in winter coats walking through a gold tunnel of lights at the Blenheim Festival of Lights in Blenheim, Ontario" fill placeholder="blur" sizes="(max-width: 1200px) 100vw, 1152px" className="object-cover" />
        </div>
        <figcaption className="mt-2 text-sm text-muted">The Blenheim Festival of Lights in Blenheim, Ontario.</figcaption>
      </figure>

      <CtaBand title="One price for all of them." text="A flat $1 for each paid ticket, whatever kind of event you run. Free events are free." />
    </div>
  );
}
