import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Photo } from "@/components/Photo";
import { QuoteForm } from "@/components/QuoteForm";
import { photo } from "@/lib/photos";
import { industries, getIndustry } from "@/lib/content";
import { site } from "@/lib/site";
import { pageMeta } from "@/lib/meta";

/**
 * Ad landing pages — one per sector, at /lp/<sector>.
 *
 * Built for paid traffic: the headline matches the ad, the form is on the first
 * screen, and there is no navigation to wander off into. They are noindex with a
 * canonical to the full sector page, so they never compete with it in search.
 */
export const revalidate = 3600;

export function generateStaticParams() {
  return industries.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const ind = getIndustry(slug);
  if (!ind) return { title: "Not found" };
  return pageMeta({
    title: `${ind.lp.headline} | ${site.shortName}`,
    description: ind.lp.sub,
    path: `/lp/${ind.slug}`,
    canonicalPath: `/industries/${ind.slug}`,
    image: photo(ind.heroPhoto),
    noindex: true
  });
}

const STEPS = [
  ["Send the property", "Two minutes on the form, or call us."],
  ["We walk the site", "Measurements, power, access and photos."],
  ["You get one number", "A drawn plan and a line-item quote."],
  ["We do the rest", "Install, in-season service, January takedown."]
];

function Check({ className = "text-[var(--color-gold-bright)]" }: { className?: string }) {
  return (
    <svg className={`mt-0.5 size-5 shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default async function LandingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ind = getIndustry(slug);
  if (!ind) notFound();

  const hero = photo(ind.heroPhoto);
  const source = `lp/${ind.slug}`;

  return (
    <>
      {/* Hero with the form on the first screen */}
      <section className="relative isolate overflow-hidden bg-[var(--color-ink-deep)]">
        <Image
          src={hero.src}
          alt={hero.alt}
          fill
          priority
          quality={70}
          sizes="100vw"
          placeholder="blur"
          blurDataURL={hero.blurDataURL}
          className="-z-10 object-cover"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[rgba(8,12,9,0.78)] lg:bg-gradient-to-r lg:from-[rgba(8,12,9,0.92)] lg:via-[rgba(8,12,9,0.72)] lg:to-[rgba(8,12,9,0.55)]" />

        <div className="shell grid gap-10 pb-14 pt-28 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:pb-20 lg:pt-32">
          <div>
            <p className="eyebrow eyebrow-star text-[var(--color-gold-bright)]">{ind.eyebrow}</p>
            <h1 className="font-display h1-fluid mt-4 text-white">{ind.lp.headline}</h1>
            <p className="lead mt-5 max-w-xl text-white/85">{ind.lp.sub}</p>
            {/* On phones the bullets repeat in the trust strip, so the form comes sooner. */}
            <ul className="mt-7 hidden space-y-3 sm:block">
              {ind.lp.bullets.map((b) => (
                <li key={b} className="flex items-start gap-3 text-[0.95rem] font-medium text-white">
                  <Check />
                  {b}
                </li>
              ))}
            </ul>
            <p className="mt-8 hidden text-sm text-white/70 lg:block">
              Prefer to talk? Call{" "}
              <a href={site.phoneHref} className="font-semibold text-[var(--color-gold-bright)] hover:underline">
                {site.phone}
              </a>
              . {site.hours}.
            </p>
          </div>

          <div id="quote" className="rounded-[var(--radius-xl)] bg-white p-6 shadow-[var(--shadow-xl)] md:p-8">
            <h2 className="font-display text-xl">Get a quote for your property</h2>
            <p className="mt-1.5 text-sm text-[var(--color-text-soft)]">
              No obligation. We reply within {site.responseTime}.
            </p>
            <div className="mt-6">
              <QuoteForm compact source={source} defaultPropertyType={ind.propertyType} submitLabel="Get My Quote" />
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <ul className="shell grid grid-cols-2 gap-x-6 gap-y-4 py-7 text-sm font-semibold md:grid-cols-4">
          {["Commercial & municipal only", "Insured & WSIB covered", "In-season service included", "January takedown & storage"].map((t) => (
            <li key={t} className="flex items-start gap-2.5">
              <Check className="text-[var(--color-green-text)]" />
              {t}
            </li>
          ))}
        </ul>
      </section>

      {/* Priorities */}
      <section className="bg-[var(--color-bg)]">
        <div className="shell section">
          <h2 className="font-display h2-fluid max-w-2xl">{ind.prioritiesHeading}</h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ind.priorities.map((p) => (
              <li key={p.title} className="panel p-6">
                <h3 className="font-display text-lg">{p.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-text-soft)]">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Photos + scope */}
      <section className="bg-[var(--color-ink-deep)]">
        <div className="shell section">
          <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16">
            <ul className="grid grid-cols-2 gap-3">
              {ind.gallery.slice(0, 4).map((key) => (
                <li key={key}>
                  <Photo name={key} ratio="aspect-[4/3]" sizes="(max-width: 1024px) 50vw, 320px" rounded="rounded-[var(--radius-lg)]" />
                </li>
              ))}
            </ul>
            <div>
              <p className="eyebrow eyebrow-rule text-[var(--color-gold-bright)]">Our own installs</p>
              <h2 className="font-display h2-fluid mt-6 text-white">What we install for {ind.short.toLowerCase()}.</h2>
              <ul className="mt-8 space-y-4">
                {ind.scope.map((s) => (
                  <li key={s.name} className="flex items-start gap-3 text-white/80">
                    <Check />
                    <span>
                      <span className="font-semibold text-white">{s.name}.</span>{" "}
                      <span className="text-sm leading-relaxed">{s.text}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <a href="#quote" className="btn-ember mt-9">Get My Quote</a>
            </div>
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="bg-[var(--color-bg-tint)]">
        <div className="shell section">
          <h2 className="font-display h2-fluid">How it works.</h2>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="panel p-6">
                <span className="grid size-9 place-items-center rounded-full bg-[var(--color-green)] text-sm font-bold text-white">{i + 1}</span>
                <h3 className="font-display mt-4 text-lg">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-soft)]">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-[var(--color-bg)]">
        <div className="shell section">
          <h2 className="font-display h2-fluid">Common questions.</h2>
          <div className="mt-9 grid gap-4 md:grid-cols-2">
            {ind.faqs.map((f) => (
              <div key={f.q} className="panel p-6">
                <h3 className="font-display text-lg">{f.q}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-text-soft)]">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-[var(--color-green)]">
        <div className="shell flex flex-col items-center justify-between gap-6 py-14 text-center md:flex-row md:text-left">
          <div>
            <h2 className="font-display h3-fluid text-white">Ready for a number on your property?</h2>
            <p className="mt-2 text-sm text-white/80">
              Booking opens in {site.season.bookingOpens}. Installs run {site.season.installWindow}.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <a href="#quote" className="btn-ember">Get My Quote</a>
            <a href={site.phoneHref} className="btn-ghost-light">Call {site.phone}</a>
          </div>
        </div>
      </section>
    </>
  );
}
