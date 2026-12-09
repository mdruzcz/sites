import Link from "next/link";
import { ProductArt } from "@/components/product-art";
import { CategoryTile, Check, CtaBand, FaqList, ProductGrid, SectionHead } from "@/components/ui";
import { allFaqs, bestSellers, categories, locations, products } from "@/lib/content";
import { faqLd, itemListLd, JsonLd } from "@/lib/jsonld";
import { site } from "@/lib/site";

export const revalidate = 3600;

const WHY = [
  { title: "Galvanized, then powder coated", body: "Every steel frame is hot-dip galvanized under the paint, so chips do not turn into rust, even with road salt." },
  { title: "Recycled and low maintenance", body: "Recycled plastic and composite slats never need staining, never splinter and never rot." },
  { title: "Delivered pricing", body: "Your quote includes freight to your site anywhere in Canada, so the number you approve is the number you pay." },
  { title: "Spec sheets for every SKU", body: "Dimensions, materials, finishes and anchoring on one page, ready for a tender, a design review or a purchase order." },
];

export default function Home() {
  const featured = bestSellers(8);
  return (
    <>
      {/* Hero: a product line-up on a soft gallery background. */}
      <section className="bg-[var(--soft)]">
        <div className="wrap grid items-center gap-10 py-12 md:py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:py-20">
          <div>
            <p className="eyebrow">Commercial site furnishings</p>
            <h1 className="display h1 mt-4">
              Outdoor furniture built for public spaces.
              <span className="accent mt-3 text-[0.62em]">Benches, tables, receptacles and bike racks.</span>
            </h1>
            <p className="lede mt-6 max-w-xl">
              Our 20 best-selling site furnishings for parks, schools, campuses, streetscapes and commercial properties, in galvanized steel, recycled plastic and composite. Build a quote list and we&rsquo;ll send delivered pricing within {site.responseTime}.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products" className="btn btn-accent">
                Shop the catalogue
              </Link>
              <Link href="/quote" className="btn btn-outline">
                Start your project
              </Link>
            </div>
            <ul className="mt-8 grid gap-2 text-[0.9rem] sm:grid-cols-2">
              {["Ships anywhere in Canada", "Accessible table options", "Custom colours on project orders", "Quotes in one business day"].map((t) => (
                <li key={t} className="flex gap-2">
                  <Check /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {["bench-classic", "table-square", "bin-lid", "rack-uloop"].map((art, i) => (
              <div key={art} className={`grid aspect-[4/3] place-items-center bg-white ${i % 2 ? "translate-y-6" : ""}`}>
                <ProductArt art={art} label={categories[i].name} className="w-[85%]" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <SectionHead eyebrow="Shop by category" title="Our top four categories" text="The furnishings our customers order most, each with spec sheets, colour options and surface or in-ground mounting." />
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((c) => (
              <CategoryTile key={c.slug} c={c} />
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-[var(--soft)]">
        <div className="wrap">
          <SectionHead eyebrow="Best sellers" title="Most requested products" text={`The top two from each category. Browse all ${products.length} products in the full catalogue.`} />
          <div className="mt-12">
            <ProductGrid items={featured} onSoft />
          </div>
          <div className="mt-12 text-center">
            <Link href="/products" className="btn btn-outline">
              View all {products.length} products
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
          <div>
            <p className="eyebrow">Craftsmanship and durability</p>
            <h2 className="display h2 mt-3">
              Made for Canadian seasons.
              <span className="accent mt-2 text-[0.72em]">Specified for public use.</span>
            </h2>
            <p className="lede mt-5">
              Freeze-thaw, road salt, UV and constant use. Site furniture in Canada has a hard life, so every product we sell is chosen to last decades with nothing more than a wash.
            </p>
            <Link href="/about" className="text-link mt-4">
              About {site.name} →
            </Link>
          </div>
          <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {WHY.map((w, i) => (
              <li key={w.title} className="border-t-2 border-[var(--ink)] pt-5">
                <p className="font-[family-name:var(--font-serif)] text-[1.6rem] italic text-[var(--accent)]">0{i + 1}</p>
                <h3 className="h3 mt-2">{w.title}</h3>
                <p className="mt-2 text-[0.95rem] text-[var(--muted)]">{w.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-[var(--soft)]">
        <div className="wrap">
          <SectionHead eyebrow="How it works" title="From list to delivery in three steps" />
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              { t: "Build your list", b: "Add products to your quote list, set quantities and tell us colours and mounting. Or just send a site plan." },
              { t: "Get delivered pricing", b: `Within ${site.responseTime} we send a quote with freight to your site, lead time and spec sheets for every product.` },
              { t: "Receive and install", b: "Products arrive by tail-gate truck with anchors and instructions. Most contractors install them in an afternoon." },
            ].map((s, i) => (
              <li key={s.t} className="bg-white p-7">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-[var(--accent)] font-semibold text-white">{i + 1}</span>
                <h3 className="h3 mt-5">{s.t}</h3>
                <p className="mt-2 text-[0.95rem] text-[var(--muted)]">{s.b}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section">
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
                  <Link href={`/locations/${l.slug}`} className="inline-flex min-h-[44px] items-center border border-[var(--line)] px-4 text-[0.88rem] hover:border-[var(--ink)]">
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
