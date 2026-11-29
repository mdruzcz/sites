import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Photo } from "@/components/Photo";
import { QuoteForm } from "@/components/QuoteForm";
import { JsonLd } from "@/components/JsonLd";
import { photo } from "@/lib/photos";
import { industries, getIndustry, getProduct, services, serviceAreas } from "@/lib/content";
import { industryLd, faqLd } from "@/lib/seo";
import { site } from "@/lib/site";
import { pageMeta } from "@/lib/meta";

export const revalidate = 3600;

export function generateStaticParams() {
  return industries.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const ind = getIndustry(slug);
  if (!ind) return { title: "Not found" };
  return pageMeta({
    title: ind.metaTitle,
    description: ind.metaDescription,
    path: `/industries/${ind.slug}`,
    image: photo(ind.heroPhoto)
  });
}

function Check() {
  return (
    <svg className="mt-0.5 size-4 shrink-0 text-[var(--color-green-text)]" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default async function IndustryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ind = getIndustry(slug);
  if (!ind) notFound();

  const others = industries.filter((i) => i.slug !== ind.slug);
  const short = ind.short.toLowerCase();

  return (
    <>
      <JsonLd data={industryLd(ind)} />
      <JsonLd data={faqLd(ind.faqs)} />

      <PageHero
        size="tall"
        photo={ind.heroPhoto}
        eyebrow={ind.eyebrow}
        title={ind.h1}
        intro={ind.intro}
        crumbs={[
          { name: "Industries", href: "/industries" },
          { name: ind.short, href: `/industries/${ind.slug}` }
        ]}
      >
        <a href="#quote" className="btn-ember group">
          {site.quote.ctaLong}
          <svg className="btn-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
        <a href={site.phoneHref} className="btn-ghost-light">Call {site.phone}</a>
      </PageHero>

      {/* Who this page is for + trust */}
      <section className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="shell flex flex-col gap-4 py-6 text-sm md:flex-row md:items-center md:justify-between">
          <p className="text-[var(--color-text-soft)]">
            <span className="font-semibold text-[var(--color-text)]">Written for:</span> {ind.audience.toLowerCase()}.
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-[var(--color-text-soft)]">
            <li className="flex items-center gap-2"><Check />Insured &amp; WSIB covered</li>
            <li className="flex items-center gap-2"><Check />Install, service &amp; takedown</li>
            <li className="flex items-center gap-2"><Check />Off-season storage</li>
          </ul>
        </div>
      </section>

      {/* Priorities */}
      <section className="bg-[var(--color-bg)]">
        <div className="shell section">
          <div className="reveal max-w-2xl">
            <p className="eyebrow eyebrow-rule text-[var(--color-gold-text)]">What matters here</p>
            <h2 className="font-display h2-fluid mt-6">{ind.prioritiesHeading}</h2>
          </div>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ind.priorities.map((p, i) => (
              <li key={p.title} className="reveal-sm panel p-7">
                <span className="font-display text-2xl text-[var(--color-gold-text)]">0{i + 1}</span>
                <h3 className="font-display mt-3 text-lg">{p.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-soft)]">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Scope */}
      <section className="bg-[var(--color-surface)]">
        <div className="shell section">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
            <div className="reveal lg:sticky lg:top-24 lg:self-start">
              <p className="eyebrow eyebrow-rule text-[var(--color-gold-text)]">What we install</p>
              <h2 className="font-display h2-fluid mt-6">Typical scope for {short}.</h2>
              <p className="lead mt-6 text-[var(--color-text-soft)]">
                Every property is measured before it is quoted, so this is a starting list, not a package.
                You can take one line or all of them.
              </p>
              <Photo
                name={ind.gallery[0]}
                ratio="aspect-[4/3]"
                sizes="(max-width: 1024px) 100vw, 440px"
                rounded="rounded-[var(--radius-xl)]"
                className="mt-9"
              />
            </div>
            <ul className="reveal space-y-4">
              {ind.scope.map((s) => {
                const product = getProduct(s.product);
                return (
                  <li key={s.name} className="panel p-6 md:p-7">
                    <h3 className="font-display text-lg">{s.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-soft)]">{s.text}</p>
                    {product && (
                      <Link
                        href={`/products/${product.slug}`}
                        className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--color-ember-text)] hover:underline"
                      >
                        {product.name} <span aria-hidden>→</span>
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="bg-[var(--color-ink-deep)]">
        <div className="shell section">
          <div className="reveal flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="eyebrow eyebrow-rule text-[var(--color-gold-bright)]">Our own installs</p>
              <h2 className="font-display h2-fluid mt-6 text-white">Work like yours.</h2>
            </div>
            <Link href="/gallery" className="btn-ghost-light">Full gallery</Link>
          </div>
          <ul className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
            {ind.gallery.map((key) => (
              <li key={key} className="reveal-sm">
                <Photo
                  name={key}
                  ratio="aspect-[4/3]"
                  sizes="(max-width: 768px) 50vw, 380px"
                  rounded="rounded-[var(--radius-lg)]"
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* How we work */}
      <section className="bg-[var(--color-bg-tint)]">
        <div className="shell section">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
            <div className="reveal">
              <p className="eyebrow eyebrow-rule text-[var(--color-gold-text)]">How we work on site</p>
              <h2 className="font-display h2-fluid mt-6">From first visit to January.</h2>
              <ol className="mt-9 space-y-5">
                {ind.logistics.map((step, i) => (
                  <li key={step} className="flex items-start gap-4">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--color-green)] text-sm font-bold text-white">
                      {i + 1}
                    </span>
                    <span className="pt-1.5 text-[0.95rem] leading-relaxed text-[var(--color-text-soft)]">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="reveal">
              <p className="eyebrow eyebrow-rule text-[var(--color-gold-text)]">On every contract</p>
              <h2 className="font-display h2-fluid mt-6">One number covers all of it.</h2>
              <dl className="mt-9 space-y-6">
                {services.map((s) => (
                  <div key={s.slug} className="border-l-2 border-[var(--color-gold)] pl-5">
                    <dt className="font-display text-lg">{s.name}</dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-[var(--color-text-soft)]">{s.summary}</dd>
                  </div>
                ))}
              </dl>
              <Link href="/installation" className="btn-secondary mt-9">More on installation</Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-[var(--color-bg)]">
        <div className="shell section">
          <div className="reveal max-w-2xl">
            <p className="eyebrow eyebrow-rule text-[var(--color-gold-text)]">Questions from {short}</p>
            <h2 className="font-display h2-fluid mt-6">Asked before the first site walk.</h2>
          </div>
          <div className="mt-10 grid gap-3 lg:max-w-4xl">
            {ind.faqs.map((f) => (
              <details key={f.q} className="reveal-sm panel group px-6 py-1 md:px-7">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-display text-lg [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--color-green-soft)] text-[var(--color-green-text)] transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="pb-6 text-sm leading-relaxed text-[var(--color-text-soft)]">{f.a}</p>
              </details>
            ))}
          </div>
          <Link href="/faq" className="btn-secondary mt-9">All FAQs</Link>
        </div>
      </section>

      {/* Quote */}
      <section id="quote" className="bg-[var(--color-ink-deep)]">
        <div className="shell section">
          <div className="grid gap-14 lg:grid-cols-[1fr_1fr] lg:gap-20">
            <div>
              <p className="eyebrow eyebrow-star text-[var(--color-gold-bright)]">{site.quote.promise}</p>
              <h2 className="font-display h2-fluid mt-5 text-white">Get a quote for your property.</h2>
              <p className="lead mt-6 max-w-md text-white/75">{site.quote.detail}</p>
              <ul className="mt-8 space-y-3 text-sm text-white/75">
                {ind.lp.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <svg className="mt-0.5 size-4 shrink-0 text-[var(--color-gold-bright)]" viewBox="0 0 24 24" fill="none" aria-hidden>
                      <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {b}
                  </li>
                ))}
              </ul>
              <p className="mt-9 text-sm text-white/60">
                Prefer to talk?{" "}
                <a href={site.phoneHref} className="font-semibold text-[var(--color-gold-bright)] hover:underline">
                  {site.phone}
                </a>
              </p>
            </div>
            <div className="rounded-[var(--radius-xl)] bg-white p-7 shadow-[var(--shadow-xl)] md:p-10">
              <QuoteForm source={`industries/${ind.slug}`} defaultPropertyType={ind.propertyType} />
            </div>
          </div>
        </div>
      </section>

      {/* Other sectors + areas */}
      <section className="bg-[var(--color-bg-warm)]">
        <div className="shell section">
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <h2 className="font-display h3-fluid">Other industries we decorate</h2>
              <ul className="mt-6 flex flex-wrap gap-2.5">
                {others.map((o) => (
                  <li key={o.slug}>
                    <Link
                      href={`/industries/${o.slug}`}
                      className="inline-flex min-h-11 items-center rounded-full border border-[var(--color-border)] bg-white px-4 text-sm font-medium text-[var(--color-text-soft)] transition hover:border-[var(--color-green)] hover:text-[var(--color-green-text)]"
                    >
                      {o.short}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-display h3-fluid">Where we work</h2>
              <ul className="mt-6 flex flex-wrap gap-2.5">
                {serviceAreas.map((a) => (
                  <li key={a.slug}>
                    <Link
                      href={`/service-areas/${a.slug}`}
                      className="inline-flex min-h-11 items-center rounded-full border border-[var(--color-border)] bg-white px-4 text-sm font-medium text-[var(--color-text-soft)] transition hover:border-[var(--color-green)] hover:text-[var(--color-green-text)]"
                    >
                      {a.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
