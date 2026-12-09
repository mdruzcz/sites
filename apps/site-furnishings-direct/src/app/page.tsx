import Link from "next/link";
import { CategoryTile, Check, CtaBand, FaqList, Photo, ProductGrid, SectionHead, SettingTile } from "@/components/ui";
import { allFaqs, bestSellers, categories, categoryImages, collections, locations, products, productsTagged, resources, settings, settingImage } from "@/lib/content";
import { faqLd, itemListLd, JsonLd } from "@/lib/jsonld";
import { site } from "@/lib/site";

export const revalidate = 3600;

const TRUST = [
  { value: "20", label: "Best sellers, not a 500-page catalogue" },
  { value: "50-year", label: "Manufacturer guarantee on most recycled plastic" },
  { value: "1 day", label: "Delivered quotes, freight included" },
  { value: "Canada-wide", label: "Shipping to every province and territory" },
];

export default function Home() {
  const featured = bestSellers(8);
  const deals = collections.filter((c) => c.slug !== "best-sellers");
  return (
    <>
      {/* Hero: headline beside a lifestyle photo. */}
      <section className="bg-[var(--soft)]">
        <div className="wrap grid items-center gap-10 py-10 md:py-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <div>
            <p className="eyebrow">Commercial site furnishings</p>
            <h1 className="display h1 mt-4">
              Outdoor furniture built for public spaces.
              <span className="accent mt-3 text-[0.62em]">Benches, tables, receptacles and bike racks.</span>
            </h1>
            <p className="lede mt-6 max-w-xl">
              The 20 best-selling site furnishings for parks, schools, campuses and commercial properties, in recycled plastic, steel and thermoplastic-coated steel. Build a quote list and we&rsquo;ll send delivered pricing within {site.responseTime}.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products" className="btn btn-accent">
                Shop by category
              </Link>
              <Link href="/quote" className="btn btn-outline">
                Start your project
              </Link>
            </div>
            <ul className="mt-8 grid gap-2 text-[0.9rem] sm:grid-cols-2">
              {["Authorized Barco Products dealer", "Ships anywhere in Canada", "Accessible table options", "Volume pricing on larger orders"].map((t) => (
                <li key={t} className="flex gap-2">
                  <Check /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-5 gap-3">
            <Photo img={settingImage("parks-recreation")} alt="Recycled plastic park benches and a recycling station beside a playground path" sizes="(min-width: 1024px) 34vw, 60vw" priority className="col-span-3 aspect-[4/5]" />
            <div className="col-span-2 grid gap-3">
              <Photo img={categoryImages("picnic-tables").hero} alt="Recycled plastic picnic table on a paved park patio" sizes="(min-width: 1024px) 22vw, 40vw" priority className="aspect-auto h-full min-h-[120px]" />
              <Photo img={categoryImages("bike-racks").hero} alt="Black wave bike rack beside tennis courts" sizes="(min-width: 1024px) 22vw, 40vw" priority className="aspect-auto h-full min-h-[120px]" />
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="shop-by-category">
        <div className="wrap">
          <SectionHead eyebrow="Shop by category" title="Jump straight to what you need" text="Our four most-ordered categories, each with spec sheets, colour options and portable, surface or in-ground mounting." />
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((c) => (
              <CategoryTile key={c.slug} c={c} />
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-[var(--soft)]" id="shop-by-setting">
        <div className="wrap">
          <SectionHead eyebrow="Shop by setting" title="Furnishings for where you work" text="See the products that suit your kind of site, picked from the catalogue." />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {settings.map((s) => (
              <SettingTile key={s.slug} s={s} />
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="featured">
        <div className="wrap">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <SectionHead center={false} eyebrow="Featured products" title="Best sellers" text={`The top two from each category. Browse all ${products.length} in the catalogue.`} />
            <Link href="/featured/best-sellers" className="text-link shrink-0">
              All best sellers →
            </Link>
          </div>
          <div className="mt-10">
            <ProductGrid items={featured} />
          </div>
        </div>
      </section>

      <section className="on-dark" id="deals">
        <div className="wrap py-14 md:py-20">
          <div className="max-w-2xl">
            <p className="eyebrow !text-[#f0a796]">Deals</p>
            <h2 className="display h2 mt-3">Ways to save on your order</h2>
            <p className="lede mt-4">No coupon codes. Just the lowest-cost options in the range, stocked items that ship sooner and better pricing as the order grows.</p>
          </div>
          <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {deals.map((c) => (
              <li key={c.slug}>
                <Link href={`/featured/${c.slug}`} className="group flex h-full flex-col border border-white/15 p-6 transition-colors hover:border-white/50 hover:bg-white/5">
                  <span className="font-[family-name:var(--font-serif)] text-[1.5rem] italic text-[#f0a796]">{productsTagged(c.tag).length}</span>
                  <span className="mt-1 text-[0.72rem] uppercase tracking-[0.14em] text-white/60">products</span>
                  <h3 className="h3 mt-4 text-[1.15rem]">{c.name}</h3>
                  <p className="muted mt-2 flex-1 text-[0.92rem]">{c.blurb}</p>
                  <span className="mt-5 text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-white group-hover:text-[#f0a796]">Shop {c.name.toLowerCase()} →</span>
                </Link>
              </li>
            ))}
            <li>
              <Link href="/quote" className="group flex h-full flex-col bg-[var(--accent)] p-6 transition-colors hover:bg-[var(--accent-ink)]">
                <span className="font-[family-name:var(--font-serif)] text-[1.5rem] italic text-white">5+</span>
                <span className="mt-1 text-[0.72rem] uppercase tracking-[0.14em] text-white/75">units</span>
                <h3 className="h3 mt-4 text-[1.15rem]">Volume pricing</h3>
                <p className="mt-2 flex-1 text-[0.92rem] text-white/85">Furnishing a whole park, school or property? Send the full list and we&rsquo;ll quote quantity pricing and combined freight.</p>
                <span className="mt-5 text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-white">Request a volume quote →</span>
              </Link>
            </li>
          </ul>
        </div>
      </section>

      <section className="border-b border-[var(--line)]">
        <div className="wrap py-12">
          <p className="eyebrow text-center">Results you can count on</p>
          <ul className="mt-8 grid grid-cols-2 gap-8 text-center lg:grid-cols-4">
            {TRUST.map((t) => (
              <li key={t.value}>
                <p className="display text-[1.9rem]">{t.value}</p>
                <p className="mx-auto mt-2 max-w-[14rem] text-[0.88rem] text-[var(--muted)]">{t.label}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" id="resource-center">
        <div className="wrap">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <SectionHead center={false} eyebrow="Resource center" title="Guides to get the spec right" text="Selection guides for each category, plus shipping, warranty and material information." />
            <Link href="/resources" className="text-link shrink-0">
              Visit the resource center →
            </Link>
          </div>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {resources.map((r) => (
              <li key={r.slug}>
                <Link href={`/resources/${r.slug}`} className="group block h-full">
                  <Photo img={categoryImages(r.category).hero} alt={`${r.title} cover photo`} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="aspect-[3/2]" />
                  <p className="eyebrow mt-4 !text-[0.66rem]">{r.kind}</p>
                  <h3 className="h3 mt-1 group-hover:text-[var(--accent-ink)]">{r.title}</h3>
                  <p className="mt-1.5 text-[0.88rem] text-[var(--muted)]">{r.summary}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-[var(--soft)]">
        <div className="wrap grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
          <div>
            <p className="eyebrow">Questions</p>
            <h2 className="display h2 mt-3">Frequently asked</h2>
            <p className="lede mt-5">Ordering, delivery and materials. More answers on the FAQ page.</p>
            <Link href="/faq" className="text-link mt-4">
              All questions →
            </Link>
            <p className="eyebrow mt-12">Delivery areas</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {locations.map((l) => (
                <li key={l.slug}>
                  <Link href={`/locations/${l.slug}`} className="inline-flex min-h-[44px] items-center border border-[#cfcdd3] bg-white px-4 text-[0.88rem] hover:border-[var(--ink)]">
                    {l.city}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <FaqList items={allFaqs.slice(0, 6)} />
        </div>
      </section>

      <CtaBand />
      <JsonLd data={itemListLd(featured)} />
      <JsonLd data={faqLd(allFaqs.slice(0, 6))} />
    </>
  );
}
