import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductArt } from "@/components/product-art";
import { AddToQuote } from "@/components/quote-buttons";
import { Breadcrumbs, Check, CtaBand, FaqList, ProductGrid } from "@/components/ui";
import { getCategory, getProduct, productPath, products, productsIn } from "@/lib/content";
import { breadcrumbLd, JsonLd, productLd } from "@/lib/jsonld";
import { fitDescription, pageMeta } from "@/lib/seo";
import { phoneHref, site } from "@/lib/site";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((p) => ({ category: p.category, product: p.slug }));
}

/** Keeps "Title | Site Furnishings Direct" within 60 characters. */
function metaTitle(name: string, sku: string) {
  if (name.length <= 32) return name;
  const short = name.replace(/ with Rain Lid$/, "").replace(/Recycled Plastic/, "Recycled").replace(/Perforated /, "").replace(/ and Ring/, " & Ring");
  return short.length <= 32 ? short : sku;
}

export async function generateMetadata({ params }: { params: Promise<{ category: string; product: string }> }): Promise<Metadata> {
  const { category, product } = await params;
  const p = getProduct(category, product);
  if (!p) return {};
  return pageMeta({
    title: metaTitle(p.name, p.sku),
    description: fitDescription(`${p.name} (${p.sku}): ${p.short} ${p.material}. Delivered quotes and spec sheets across Canada.`),
    path: productPath(p),
  });
}

export default async function ProductPage({ params }: { params: Promise<{ category: string; product: string }> }) {
  const { category, product } = await params;
  const p = getProduct(category, product);
  const c = getCategory(category);
  if (!p || !c) notFound();

  const crumbs = [
    { name: "Products", path: "/products" },
    { name: c.name, path: `/${c.slug}` },
    { name: p.name, path: productPath(p) },
  ];
  const related = productsIn(c.slug).filter((x) => x.sku !== p.sku).slice(0, 4);
  const specs: [string, string][] = [
    ["Model", p.sku],
    ["Materials", p.material],
    ["Dimensions", p.dimensions],
    ...(p.weight ? ([["Weight", p.weight]] as [string, string][]) : []),
    ...(p.seats ? ([["Seating", p.seats]] as [string, string][]) : []),
    ...(p.capacity ? ([["Capacity", p.capacity]] as [string, string][]) : []),
    ["Mounting", p.mounting.join(", ")],
    ["Options", p.options.join(", ")],
    ["Accessible", p.ada ? "Yes, wheelchair-accessible seating" : "Ask about accessible layouts"],
  ];

  return (
    <>
      <div className="wrap pt-2">
        <Breadcrumbs items={crumbs} />
      </div>
      <section className="wrap grid gap-10 pb-16 pt-4 lg:grid-cols-2 lg:gap-16">
        <div>
          <div className="sticky top-32 grid aspect-square place-items-center bg-[var(--soft)]">
            <ProductArt art={p.art} label={`${p.name}, ${c.single} drawing`} className="w-[88%]" />
            <p className="absolute bottom-3 left-4 text-[0.7rem] uppercase tracking-[0.14em] text-[var(--muted)]">Illustration</p>
          </div>
        </div>
        <div>
          <p className="eyebrow">{c.name}</p>
          <h1 className="display mt-3 text-[clamp(1.8rem,4vw,2.6rem)]">{p.name}</h1>
          <p className="mt-2 text-[0.8rem] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">Model {p.sku}</p>
          <p className="lede mt-5">{p.short}</p>
          <ul className="mt-6 space-y-2 text-[0.95rem]">
            {p.features.map((f) => (
              <li key={f} className="flex gap-2.5">
                <Check /> {f}
              </li>
            ))}
          </ul>
          <div className="mt-8 border-y border-[var(--line)] py-6">
            <p className="mb-3 text-[0.9rem]">
              <strong className="text-[var(--ink)]">Price on quote</strong> <span className="text-[var(--muted)]">· delivered pricing within {site.responseTime}</span>
            </p>
            <AddToQuote item={{ sku: p.sku, name: p.name, path: productPath(p) }} large />
            {phoneHref && (
              <p className="mt-4 text-[0.9rem] text-[var(--muted)]">
                Prefer to talk?{" "}
                <a href={phoneHref} className="font-semibold text-[var(--ink)] underline underline-offset-4">
                  Call {site.phone}
                </a>
              </p>
            )}
          </div>

          <h2 className="mt-10 text-[0.8rem] font-semibold uppercase tracking-[0.16em] text-[var(--ink)]">Specifications</h2>
          <dl className="mt-3 divide-y divide-[var(--line)] border-y border-[var(--line)] text-[0.92rem]">
            {specs.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[8.5rem_1fr] gap-4 py-3">
                <dt className="font-semibold text-[var(--ink)]">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-[0.8rem] text-[var(--muted)]">Dimensions are nominal. The spec sheet sent with your quote is the reference for construction and tenders.</p>

          <h2 className="mt-10 text-[0.8rem] font-semibold uppercase tracking-[0.16em] text-[var(--ink)]">Description</h2>
          <div className="prose-sfd mt-3">
            {p.description.map((d) => (
              <p key={d}>{d}</p>
            ))}
          </div>

          <h2 className="mt-10 text-[0.8rem] font-semibold uppercase tracking-[0.16em] text-[var(--ink)]">Best for</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {p.bestFor.map((b) => (
              <li key={b} className="border border-[var(--line)] px-3 py-1.5 text-[0.85rem]">
                {b}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-[var(--soft)]">
        <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div>
            <h2 className="display h2">{c.name} questions</h2>
            <p className="lede mt-4">Common questions about {c.name.toLowerCase()}, mounting and finishes.</p>
            <Link href={`/${c.slug}`} className="text-link mt-3">
              {c.name} buying guide →
            </Link>
          </div>
          <FaqList items={c.faqs} />
        </div>
      </section>

      {related.length > 0 && (
        <section className="section">
          <div className="wrap">
            <h2 className="display h2">More {c.name.toLowerCase()}</h2>
            <div className="mt-10">
              <ProductGrid items={related} />
            </div>
          </div>
        </section>
      )}

      <CtaBand />
      <JsonLd data={breadcrumbLd(crumbs)} />
      <JsonLd data={productLd(p, c)} />
    </>
  );
}
