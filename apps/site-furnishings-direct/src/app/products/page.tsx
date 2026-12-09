import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, CtaBand, Headline, ProductGrid } from "@/components/ui";
import { categories, products, productsIn } from "@/lib/content";
import { breadcrumbLd, itemListLd, JsonLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = pageMeta({
  title: "All Site Furnishings Products",
  description:
    "Browse all 20 commercial site furnishings: park benches, picnic tables, outdoor trash receptacles and bike racks, with photos, specs and delivered quotes across Canada.",
  path: "/products",
});

export default function ProductsPage() {
  return (
    <>
      <section className="bg-[var(--soft)]">
        <div className="wrap pt-2">
          <Breadcrumbs items={[{ name: "Shop by Category", path: "/products" }]} />
        </div>
        <div className="wrap pb-12 pt-4">
          <Headline as="h1" size="h1" title="Shop by category" accent={`${products.length} best sellers in four categories.`} />
          <nav aria-label="Categories" className="mt-8 flex flex-wrap gap-2">
            {categories.map((c) => (
              <a key={c.slug} href={`#${c.slug}`} className="inline-flex min-h-[44px] items-center border border-[var(--ink)] bg-white px-4 text-[0.78rem] font-semibold uppercase tracking-[0.1em] hover:bg-[var(--ink)] hover:text-white">
                {c.name} ({productsIn(c.slug).length})
              </a>
            ))}
          </nav>
        </div>
      </section>
      {categories.map((c) => (
        <section key={c.slug} id={c.slug} className="section scroll-mt-28 border-b border-[var(--line)]">
          <div className="wrap">
            <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 className="display h2">{c.title}</h2>
                <p className="lede mt-2 max-w-2xl">{c.card}</p>
              </div>
              <Link href={`/${c.slug}`} className="text-link shrink-0">
                {c.name} buying guide →
              </Link>
            </div>
            <ProductGrid items={productsIn(c.slug)} />
          </div>
        </section>
      ))}
      <CtaBand />
      <JsonLd data={breadcrumbLd([{ name: "Shop by Category", path: "/products" }])} />
      <JsonLd data={itemListLd(products)} />
    </>
  );
}
