import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Crumbs, CtaBand, FaqList, JsonLd, faqJsonLd } from "@/components/content-bits";
import { FeeExample } from "@/components/content-fee-example";
import { pageMeta } from "@/lib/content/meta";
import { USE_CASES, getUseCase } from "@/lib/content/use-cases";
import { siteUrl } from "@/lib/site";
import showBlueTrees from "@/assets/photos/show-blue-mega-trees.jpg";
import crowdCandy from "@/assets/photos/crowd-candy-stripe-trees.jpg";
import showSnow from "@/assets/photos/show-multicolour-snow.jpg";
import crowdPurple from "@/assets/photos/crowd-purple.jpg";
import aerialTunnel from "@/assets/photos/blenheim-aerial-tunnel.jpg";
import aerialPark from "@/assets/photos/blenheim-aerial-park.jpg";
import tunnelGold from "@/assets/photos/blenheim-tunnel-gold.jpg";
import tunnelCrowd from "@/assets/photos/blenheim-tunnel-crowd.jpg";
import tunnelFamilies from "@/assets/photos/blenheim-tunnel-families.jpg";
import goldArch from "@/assets/photos/blenheim-gold-arch.jpg";
import crowdMegaTrees from "@/assets/photos/blenheim-crowd-mega-trees.jpg";
import crowdPark from "@/assets/photos/blenheim-crowd-park.jpg";
import crowdPurpleB from "@/assets/photos/blenheim-crowd-purple.jpg";
import fountainB from "@/assets/photos/blenheim-fountain.jpg";
import greenTree from "@/assets/photos/blenheim-green-tree.jpg";
import snowflakeTree from "@/assets/photos/blenheim-snowflake-tree.jpg";
import litCar from "@/assets/photos/blenheim-lit-car.jpg";
import showWarm from "@/assets/photos/show-warm-white.jpg";

export const revalidate = 3600;
export const dynamicParams = false;

type Photo = { src: StaticImageData; alt: string; caption?: string };

/**
 * Real photos from the Blenheim Festival of Lights and Ontario Light Shows. They show the kind of
 * event each page is about, not Ticketbarn customers.
 */
const HERO: Record<string, Photo> = {
  "light-shows-and-holiday-trails": { src: aerialTunnel, alt: "Aerial view of visitors walking a gold tunnel of lights at the Blenheim Festival of Lights in Blenheim, Ontario" },
  "festivals-of-lights-and-downtown-events": { src: crowdMegaTrees, alt: "Crowd gathered around lit mega trees in the town park at the Blenheim Festival of Lights in Blenheim, Ontario" },
  "holiday-markets-and-night-markets": { src: fountainB, alt: "Visitors around a lit fountain and holiday displays at the Blenheim Festival of Lights in Blenheim, Ontario" },
  "tree-lightings-and-parades-of-lights": { src: snowflakeTree, alt: "Green mega tree with lit snowflakes and wreaths at the Blenheim Festival of Lights in Blenheim, Ontario" },
  "winter-carnivals-and-outdoor-skating": { src: aerialPark, alt: "Aerial view of a snowy park lit in green and blue with families exploring at the Blenheim Festival of Lights in Blenheim, Ontario" },
};

const GALLERY: Record<string, Photo[]> = {
  "light-shows-and-holiday-trails": [
    { src: tunnelCrowd, alt: "Families in winter coats inside a gold tunnel of lights at the Blenheim Festival of Lights in Blenheim, Ontario" },
    { src: showBlueTrees, alt: "Two mega trees lit in blue in front of a park pavilion at a music-synced Christmas light show by Ontario Light Shows in Ontario" },
    { src: goldArch, alt: "Gold arch of lights over a walking path at the Blenheim Festival of Lights in Blenheim, Ontario" },
    { src: crowdCandy, alt: "Families watching candy-stripe mega trees at a Christmas light show by Ontario Light Shows in Ontario" },
    { src: showSnow, alt: "Two multicoloured mega trees on fresh snow at a winter light show by Ontario Light Shows in Ontario" },
  ],
  "festivals-of-lights-and-downtown-events": [
    { src: crowdPurpleB, alt: "Crowd under purple and orange lit trees on opening night at the Blenheim Festival of Lights in Blenheim, Ontario" },
    { src: crowdPark, alt: "Families walking through the lit town park at the Blenheim Festival of Lights in Blenheim, Ontario" },
    { src: greenTree, alt: "A tall green mega tree glowing above the crowd at the Blenheim Festival of Lights in Blenheim, Ontario" },
    { src: tunnelGold, alt: "A gold net tunnel of lights in the town park at the Blenheim Festival of Lights in Blenheim, Ontario" },
    { src: crowdPurple, alt: "A crowd lit in purple during a music-synced Christmas light show by Ontario Light Shows in Ontario" },
  ],
  "tree-lightings-and-parades-of-lights": [
    { src: litCar, alt: "Classic car covered in green lights driving in a parade of lights in Blenheim, Ontario" },
    { src: crowdMegaTrees, alt: "Crowd gathered for the lighting of mega trees at the Blenheim Festival of Lights in Blenheim, Ontario" },
    { src: tunnelFamilies, alt: "Families walking through a tunnel of lights after the tree lighting at the Blenheim Festival of Lights in Blenheim, Ontario" },
    { src: showWarm, alt: "Two mega trees lit in warm white in front of a park pavilion at a Christmas light show by Ontario Light Shows in Ontario" },
    { src: crowdPark, alt: "Townspeople gathered in the lit park at the Blenheim Festival of Lights in Blenheim, Ontario" },
  ],
};

export function generateStaticParams() {
  return USE_CASES.map((u) => ({ slug: u.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const u = getUseCase(slug);
  if (!u) return {};
  return pageMeta(u.title, u.description, `/for/${u.slug}`, HERO[u.slug]?.src.src);
}

export default async function UseCasePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const u = getUseCase(slug);
  if (!u) notFound();
  const base = siteUrl();
  const hero = HERO[u.slug];
  const gallery = GALLERY[u.slug] ?? [];
  const others = USE_CASES.filter((x) => x.slug !== u.slug);

  const service = {
    "@context": "https://schema.org", "@type": "Service", name: u.h1, serviceType: "Event ticketing", description: u.description, url: `${base}/for/${u.slug}`,
    provider: { "@type": "Organization", name: "Ticketbarn", url: base }, areaServed: { "@type": "Country", name: "Canada" },
    offers: { "@type": "Offer", price: "1.00", priceCurrency: "CAD", description: "Per paid ticket. Free tickets are free. Card processing is passed through at cost." },
  };

  return (
    <div>
      <JsonLd data={service} />
      <JsonLd data={faqJsonLd(u.faqs)} />

      <section className="relative isolate overflow-hidden bg-night text-white">
        {hero && <Image src={hero.src} alt={hero.alt} fill priority placeholder="blur" sizes="100vw" className="object-cover -z-10 opacity-50" />}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/65 to-night/30" aria-hidden="true" />
        <div className="wrap py-14 sm:py-24">
          <p className="eyebrow !text-gold">Who it&apos;s for</p>
          <h1 className="text-4xl sm:text-6xl font-extrabold mt-2 max-w-3xl">{u.h1}</h1>
          <p className="mt-4 text-lg text-white/85 max-w-2xl">{u.card}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/signup" className="btn btn-gold">Create your event</Link>
            <Link href="/pricing" className="btn !bg-white/10 hover:!bg-white/20">See pricing</Link>
          </div>
        </div>
      </section>

      <div className="wrap py-8">
        <Crumbs trail={[["Who it's for", "/for"], [u.nav, `/for/${u.slug}`]]} />

        <section className="mt-6 max-w-3xl">
          {u.intro.map((p) => <p key={p} className="text-lg text-ink-soft mb-4">{p}</p>)}
        </section>

        <section aria-labelledby="problems-h" className="mt-12">
          <p className="eyebrow">The hard parts</p>
          <h2 id="problems-h" className="text-3xl sm:text-4xl font-bold mt-1">{u.problemsTitle}</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {u.problems.map(([t, d]) => (
              <li key={t} className="card p-5">
                <h3 className="font-bold text-lg">{t}</h3>
                <p className="mt-1 text-ink-soft">{d}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="solutions-h" className="mt-14">
          <p className="eyebrow">What you get</p>
          <h2 id="solutions-h" className="text-3xl sm:text-4xl font-bold mt-1">{u.solutionsTitle}</h2>
          <ul className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
            {u.solutions.map(([t, d]) => (
              <li key={t} className="flex gap-3">
                <span aria-hidden="true" className="mt-0.5 text-accent font-bold text-lg">✓</span>
                <div>
                  <h3 className="font-bold">{t}</h3>
                  <p className="mt-1 text-ink-soft">{d}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-6"><Link href="/features" className="inline-block py-2 font-semibold text-accent underline">See every feature</Link></p>
        </section>

        {gallery.length > 0 && (
          <section aria-labelledby="gallery-h" className="mt-14">
            <h2 id="gallery-h" className="text-2xl font-bold">The kind of night this is built for</h2>
            <ul className="mt-5 grid gap-3 grid-cols-2 lg:grid-cols-6">
              {gallery.map((g, i) => (
                <li key={g.alt} className={`relative overflow-hidden rounded-2xl ${i < 2 ? "aspect-[4/3] lg:col-span-3 lg:aspect-[16/9]" : i === 4 ? "col-span-2 aspect-[16/9] lg:col-span-2 lg:aspect-[4/3]" : "aspect-[4/3] lg:col-span-2"}`}>
                  <Image src={g.src} alt={g.alt} fill placeholder="blur" sizes="(max-width: 1024px) 50vw, 576px" className="object-cover" />
                </li>
              ))}
            </ul>
            <p className="mt-2 text-sm text-muted">Real light shows and festivals in Ontario, including the Blenheim Festival of Lights. These photos show the kind of event, not a Ticketbarn customer.</p>
          </section>
        )}

        <section aria-labelledby="example-h" className="mt-14 grid gap-6 lg:grid-cols-[1fr_1.1fr] items-start">
          <div>
            <p className="eyebrow">The fee</p>
            <h2 id="example-h" className="text-3xl font-bold mt-1">{u.example.heading}</h2>
            <p className="mt-3 text-ink-soft">{u.example.setup}</p>
            <p className="mt-3 text-ink-soft">{u.example.note}</p>
            <p className="mt-3 text-sm text-muted">
              Ticketbarn charges $1 for each paid ticket. Card processing is 2.9% plus 30 cents per order, passed through at cost. Free tickets cost nothing.
            </p>
            <Link href="/pricing" className="btn btn-ghost mt-4">Try your own numbers</Link>
          </div>
          <FeeExample lines={u.example.lines} feeMode={u.example.feeMode} taxBp={u.example.taxBp} />
        </section>

        {u.limits && (
          <section aria-labelledby="limits-h" className="mt-12 card p-6 bg-accent-soft border-transparent max-w-3xl">
            <h2 id="limits-h" className="text-xl font-bold">{u.limits.heading}</h2>
            <p className="mt-2 text-ink-soft">{u.limits.text}</p>
          </section>
        )}

        <section aria-labelledby="faq-h" className="mt-14 max-w-3xl">
          <h2 id="faq-h" className="text-3xl font-bold mb-5">Questions organizers ask</h2>
          <FaqList items={u.faqs} />
        </section>

        <CtaBand title={u.cta[0]} text={u.cta[1]} />

        <nav aria-label="Other kinds of events" className="mt-12">
          <h2 className="text-xl font-bold">Ticketbarn for other events</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`/for/${o.slug}`} className="card p-4 block h-full hover:shadow-lg transition-shadow">
                  <span className="font-bold text-accent">{o.nav}</span>
                  <span className="block mt-1 text-sm text-ink-soft">{o.card}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
