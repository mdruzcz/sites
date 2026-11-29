import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { JsonLd } from "@/components/JsonLd";
import { photo } from "@/lib/photos";
import { industries } from "@/lib/content";
import { site } from "@/lib/site";
import { pageMeta } from "@/lib/meta";

export const revalidate = 3600;

const TITLE = "Commercial Christmas Decor by Industry | Ontario";
const DESCRIPTION =
  "Holiday decor programs for shopping malls, retailers, office buildings, government offices, embassies, municipalities, hotels and property managers in Ontario.";

export const metadata: Metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: "/industries" });

export default function IndustriesPage() {
  const listLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Industries served by Commercial Holiday Decor",
    itemListElement: industries.map((i, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: i.name,
      url: `${site.url}/industries/${i.slug}`
    }))
  };

  return (
    <>
      <JsonLd data={listLd} />
      <PageHero
        photo="own-downtown-trees"
        eyebrow="Industries"
        title="Holiday decor for the kind of property you run."
        intro="Commercial and municipal only. Pick your sector to see what we install there, how we work around your hours and what the paperwork looks like."
        crumbs={[{ name: "Industries", href: "/industries" }]}
      />

      <section className="bg-[var(--color-bg)]">
        <div className="shell section">
          <ul className="grid gap-5 md:grid-cols-2">
            {industries.map((ind) => {
              const p = photo(ind.tilePhoto);
              return (
                <li key={ind.slug} className="reveal-sm">
                  <Link href={`/industries/${ind.slug}`} className="card group grid h-full overflow-hidden sm:grid-cols-[11rem_1fr]">
                    <span className="relative block min-h-44 overflow-hidden">
                      <Image
                        src={p.src}
                        alt={p.alt}
                        fill
                        sizes="(max-width: 640px) 100vw, 176px"
                        placeholder="blur"
                        blurDataURL={p.blurDataURL}
                        className="object-cover transition duration-700 group-hover:scale-105"
                      />
                    </span>
                    <span className="flex flex-col p-6">
                      <span className="font-display text-xl">{ind.name}</span>
                      <span className="mt-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-muted)]">
                        For {ind.audience.toLowerCase()}
                      </span>
                      <span className="mt-3 line-clamp-3 text-sm leading-relaxed text-[var(--color-text-soft)]">{ind.intro}</span>
                      <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-[var(--color-ember-text)]">
                        See the {ind.short.toLowerCase()} page <span aria-hidden className="btn-arrow">→</span>
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="panel mt-14 flex flex-col items-start justify-between gap-6 p-8 md:flex-row md:items-center">
            <div>
              <h2 className="font-display h3-fluid">Not on the list?</h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--color-text-soft)]">
                Dealerships, campuses, hospitals, places of worship and industrial sites all get the same
                service: a site walk, a drawn plan and one line-item quote. We do not decorate houses.
              </p>
            </div>
            <Link href="/quote" className="btn-ember shrink-0">{site.quote.ctaLong}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
