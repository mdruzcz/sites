import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, CtaBand, Headline, ProductGrid } from "@/components/ui";
import { collections, productsTagged } from "@/lib/content";
import { breadcrumbLd, JsonLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = pageMeta({
  title: "Featured Products & Deals",
  description: "Featured site furnishings and deals: best sellers, value picks, quick-ship items and recycled plastic products, plus volume pricing on larger orders across Canada.",
  path: "/featured",
});

const crumbs = [{ name: "Featured & Deals", path: "/featured" }];

export default function FeaturedPage() {
  return (
    <>
      <section className="bg-[var(--soft)]">
        <div className="wrap pt-2">
          <Breadcrumbs items={crumbs} />
        </div>
        <div className="wrap pb-12 pt-4">
          <Headline as="h1" size="h1" title="Featured products and deals" accent="Best sellers, value picks and quick ship." />
          <nav aria-label="Collections" className="mt-8 flex flex-wrap gap-2">
            {collections.map((c) => (
              <a key={c.slug} href={`#${c.slug}`} className="inline-flex min-h-[44px] items-center border border-[var(--ink)] bg-white px-4 text-[0.78rem] font-semibold uppercase tracking-[0.1em] hover:bg-[var(--ink)] hover:text-white">
                {c.name} ({productsTagged(c.tag).length})
              </a>
            ))}
          </nav>
        </div>
      </section>
      {collections.map((c) => (
        <section key={c.slug} id={c.slug} className="section scroll-mt-28 border-b border-[var(--line)]">
          <div className="wrap">
            <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 className="display h2">{c.name}</h2>
                <p className="lede mt-2 max-w-2xl">{c.blurb}</p>
              </div>
              <Link href={`/featured/${c.slug}`} className="text-link shrink-0">
                See all {productsTagged(c.tag).length} →
              </Link>
            </div>
            <ProductGrid items={productsTagged(c.tag).slice(0, 4)} />
          </div>
        </section>
      ))}
      <section className="section">
        <div className="wrap max-w-3xl">
          <h2 className="display h2">Volume pricing</h2>
          <p className="lede mt-4">Orders of five or more of one product usually qualify for quantity pricing, and combining products on one shipment lowers the freight per item. Send us the whole list and we&rsquo;ll price it together.</p>
          <Link href="/quote" className="btn btn-accent mt-6">
            Request a volume quote
          </Link>
        </div>
      </section>
      <CtaBand />
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
