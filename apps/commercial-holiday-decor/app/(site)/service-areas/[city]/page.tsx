import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Photo } from "@/components/Photo";
import { QuoteForm } from "@/components/QuoteForm";
import { serviceAreas, getArea, products, services, industries } from "@/lib/content";
import { site } from "@/lib/site";
import { pageMeta } from "@/lib/meta";

export const revalidate = 3600;

export function generateStaticParams() {
  return serviceAreas.map((a) => ({ city: a.slug }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city } = await params;
  const a = getArea(city);
  if (!a) return { title: "Not found" };
  const title = `Commercial Christmas Decor in ${a.name}, Ontario`;
  const description = `Commercial Christmas trees, wreaths, lobby decor and displays for ${a.name} businesses. Designed, installed, serviced and taken down by one insured contractor.`;
  return pageMeta({ title, description, path: `/service-areas/${a.slug}` });
}

export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const { city } = await params;
  const area = getArea(city);
  if (!area) notFound();

  const nearby = serviceAreas.filter((a) => a.slug !== area.slug).slice(0, 6);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Commercial Christmas decor and installation",
    provider: { "@id": `${site.url}/#business` },
    areaServed: { "@type": "City", name: area.name, address: { "@type": "PostalAddress", addressRegion: "ON", addressCountry: "CA" } },
    description: `Commercial Christmas decor, installation, maintenance and takedown for businesses in ${area.name}, Ontario.`
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <PageHero
        photo="own-downtown-trees"
        photoAlt={`Street trees wrapped in warm-white Christmas lights outside a commercial building, the kind of work we install in ${area.name}, Ontario`}
        eyebrow="Service area"
        title={`Commercial holiday decor in ${area.name}`}
        intro={area.blurb}
        crumbs={[{ name: "Service areas", href: "/service-areas" }, { name: area.name, href: `/service-areas/${area.slug}` }]}
      />

      <section className="bg-[var(--color-bg)]">
        <div className="shell section">
          <div className="grid gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
            <div className="reveal">
              <h2 className="font-display h2-fluid">
                What we do for {area.name} properties
              </h2>
              <p className="lead mt-6 leading-relaxed text-[var(--color-text-soft)]">
                We handle the whole season for commercial and municipal clients in {area.name}: the site
                walk, the drawn plan, the decor itself, the install, the in-season call-outs and the January
                takedown. Everything is stored labelled by property, so the second season costs less and goes
                up faster than the first.
              </p>
              <p className="mt-5 text-[1.0625rem] leading-relaxed text-[var(--color-text-soft)]">
                Scale is what usually separates a commercial install from a residential one. On a {area.name}{" "}
                building front, a 4-foot wreath is the smallest size that still reads from the parking lot,
                and a 14-foot mega tree is the usual starting point for a courtyard or entrance.
              </p>

              <div className="mt-10 grid gap-5 sm:grid-cols-2">
                {products.map((p) => (
                  <Link key={p.slug} href={`/products/${p.slug}`} className="reveal-sm card p-6">
                    <h3 className="font-display text-lg">{p.name}</h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--color-text-soft)]">
                      {p.summary}
                    </p>
                  </Link>
                ))}
              </div>

              <h2 className="font-display h3-fluid mt-14">Who we work for in {area.name}</h2>
              <ul className="mt-6 flex flex-wrap gap-2.5">
                {industries.map((i) => (
                  <li key={i.slug}>
                    <Link
                      href={`/industries/${i.slug}`}
                      className="inline-flex min-h-11 items-center rounded-full border border-[var(--color-border)] bg-white px-4 text-sm font-medium text-[var(--color-text-soft)] transition hover:border-[var(--color-green)] hover:text-[var(--color-green-text)]"
                    >
                      {i.short}
                    </Link>
                  </li>
                ))}
              </ul>

              <h2 className="font-display h3-fluid mt-14">Included on every contract</h2>
              <ul className="mt-6 space-y-3">
                {services.map((s) => (
                  <li key={s.slug} className="flex items-start gap-2.5 text-sm text-[var(--color-text-soft)]">
                    <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--color-gold)]" />
                    <span>
                      <span className="font-semibold text-[var(--color-text)]">{s.name}</span> — {s.summary}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-12 flex flex-wrap gap-4">
                <Link href="/quote" className="btn-ember group">
                  {site.quote.cta}
                  <svg className="btn-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
                <a href={site.phoneHref} className="btn-secondary">Call {site.phone}</a>
              </div>
            </div>

            <div className="reveal space-y-6 lg:sticky lg:top-32 lg:self-start">
              <Photo name="own-plaza-tree" alt={`Decorated commercial Christmas tree at a retail plaza, by Commercial Holiday Decor serving ${area.name}`} ratio="aspect-[4/3]" sizes="(max-width: 1024px) 100vw, 460px" rounded="rounded-[var(--radius-xl)]" />
              <Photo name="own-lobby-gold" alt={`Decorated corporate lobby Christmas tree with gold ribbon, by Commercial Holiday Decor serving ${area.name}`} ratio="aspect-[4/3]" sizes="(max-width: 1024px) 100vw, 460px" rounded="rounded-[var(--radius-xl)]" />
            </div>
          </div>
        </div>
      </section>

      {/* Nearby */}
      <section className="bg-[var(--color-bg-warm)]">
        <div className="shell section">
          <h2 className="reveal font-display h2-fluid">We also cover</h2>
          <ul className="mt-8 flex flex-wrap gap-2.5">
            {nearby.map((a) => (
              <li key={a.slug}>
                <Link
                  href={`/service-areas/${a.slug}`}
                  className="inline-flex min-h-11 items-center rounded-full border border-[var(--color-border)] bg-white px-4 text-sm text-[var(--color-text-soft)] transition hover:border-[var(--color-green)] hover:text-[var(--color-green)]"
                >
                  {a.name}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/service-areas"
                className="inline-flex min-h-11 items-center rounded-full border border-[var(--color-green)] bg-[var(--color-green-soft)] px-4 text-sm font-semibold text-[var(--color-green-dark)]"
              >
                All service areas →
              </Link>
            </li>
          </ul>
        </div>
      </section>

      {/* Quote */}
      <section className="bg-[var(--color-ink-deep)]">
        <div className="shell section">
          <div className="grid gap-14 lg:grid-cols-[1fr_1fr] lg:gap-20">
            <div>
              <p className="eyebrow text-[var(--color-gold-bright)]">{site.quote.promise}</p>
              <h2 className="font-display h2-fluid mt-5 text-white">
                Get a quote for your {area.name} property.
              </h2>
              <p className="lead mt-6 max-w-md leading-relaxed text-white/70">{site.quote.detail}</p>
            </div>
            <div className="rounded-3xl bg-white p-7 md:p-10">
              <QuoteForm source={`service-areas/${area.slug}`} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
