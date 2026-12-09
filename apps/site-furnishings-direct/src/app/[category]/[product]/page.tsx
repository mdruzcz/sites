import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/gallery";
import { AddToQuote } from "@/components/quote-buttons";
import { Badges, Breadcrumbs, Check, CtaBand, FaqList, ProductGrid } from "@/components/ui";
import { getCategory, getProduct, money, productImages, productPath, products, productsIn, settings } from "@/lib/content";
import { breadcrumbLd, JsonLd, productLd } from "@/lib/jsonld";
import { fitDescription, pageMeta } from "@/lib/seo";
import { phoneHref, site } from "@/lib/site";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((p) => ({ category: p.category, product: p.slug }));
}

/** Keeps "Title | Site Furnishings Direct" within 60 characters. */
function metaTitle(name: string) {
  if (name.length <= 34) return name;
  return name.replace(" Picnic Table", " Table").replace("Recycled Plastic", "Recycled");
}

export async function generateMetadata({ params }: { params: Promise<{ category: string; product: string }> }): Promise<Metadata> {
  const { category, product } = await params;
  const p = getProduct(category, product);
  if (!p) return {};
  return pageMeta({
    title: metaTitle(p.name),
    description: fitDescription(`${p.name} (${p.sku}): ${p.short} From ${money(p.priceFrom)} CAD plus freight, from an authorized Barco dealer.`),
    path: productPath(p),
  });
}

const H = "mt-10 text-[0.8rem] font-semibold uppercase tracking-[0.16em] text-[var(--ink)]";

export default async function ProductPage({ params }: { params: Promise<{ category: string; product: string }> }) {
  const { category, product } = await params;
  const p = getProduct(category, product);
  const c = getCategory(category);
  if (!p || !c) notFound();

  const crumbs = [
    { name: "Shop by Category", path: "/products" },
    { name: c.name, path: `/${c.slug}` },
    { name: p.name, path: productPath(p) },
  ];
  const related = productsIn(c.slug).filter((x) => x.sku !== p.sku).slice(0, 4);
  const usedIn = settings.filter((s) => s.products.includes(p.slug));
  const specs = (
    [
      ["Model", p.sku],
      ["Materials", p.material],
      [c.slug === "benches" ? "Style" : "Capacity", p.capacity],
      ["Weight", p.weight],
      ["Mounting", p.mounting.join(", ")],
      ["Colours", p.colours.join(", ")],
      ["Guarantee", p.guarantee],
    ] as [string, string | null][]
  ).filter((r): r is [string, string] => Boolean(r[1]));

  return (
    <>
      <div className="wrap pt-2">
        <Breadcrumbs items={crumbs} />
      </div>
      <section className="wrap grid gap-10 pb-16 pt-4 lg:grid-cols-2 lg:gap-16">
        <div>
          <div className="lg:sticky lg:top-32">
            <Gallery images={productImages(p.slug)} name={p.name} />
          </div>
        </div>
        <div>
          <p className="eyebrow">{c.name}</p>
          <h1 className="display mt-3 text-[clamp(1.8rem,4vw,2.6rem)]">{p.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <p className="text-[0.8rem] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">Model {p.sku}</p>
            <Badges p={p} max={3} />
          </div>
          <p className="lede mt-5">{p.short}</p>
          <ul className="mt-6 space-y-2 text-[0.95rem]">
            {p.features.map((f) => (
              <li key={f} className="flex gap-2.5">
                <Check /> {f}
              </li>
            ))}
          </ul>
          <div className="mt-8 border-y border-[var(--line)] py-6">
            <p className="text-[var(--ink)]">
              <span className="text-[0.9rem] text-[var(--muted)]">From</span> <strong className="text-[1.7rem] font-semibold leading-none">{money(p.priceFrom)}</strong> <span className="text-[0.85rem] text-[var(--muted)]">CAD each</span>
            </p>
            <p className="mb-4 mt-1.5 text-[0.85rem] text-[var(--muted)]">Starting price for the smallest size, before tax. Freight is quoted to your site, and your quote confirms the price for your size, colour and quantity within {site.responseTime}.</p>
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

          <h2 className={H}>Specifications</h2>
          <dl className="mt-3 divide-y divide-[var(--line)] border-y border-[var(--line)] text-[0.92rem]">
            {specs.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-4 py-3">
                <dt className="font-semibold text-[var(--ink)]">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>

          {p.sizes.length > 0 && (
            <>
              <h2 className={H}>Sizes</h2>
              <ul className="mt-3 divide-y divide-[var(--line)] border-y border-[var(--line)] text-[0.92rem]">
                {p.sizes.map((s) => (
                  <li key={s} className="py-2.5">
                    {s}
                  </li>
                ))}
              </ul>
            </>
          )}
          {p.options.length > 0 && (
            <>
              <h2 className={H}>Options</h2>
              <ul className="mt-3 space-y-1.5 text-[0.92rem]">
                {p.options.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
            </>
          )}
          <p className="mt-4 text-[0.8rem] text-[var(--muted)]">Dimensions and weights are the manufacturer&rsquo;s published figures. The spec sheet sent with your quote is the reference for construction and tenders.</p>

          <h2 className={H}>Description</h2>
          <div className="prose-sfd mt-3">
            {p.description.map((d) => (
              <p key={d}>{d}</p>
            ))}
          </div>

          <h2 className={H}>Best for</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {p.bestFor.map((b) => (
              <li key={b} className="border border-[var(--line)] px-3 py-1.5 text-[0.85rem]">
                {b}
              </li>
            ))}
          </ul>
          {usedIn.length > 0 && (
            <p className="mt-5 text-[0.9rem] text-[var(--muted)]">
              Shop this setting:{" "}
              {usedIn.map((s, i) => (
                <span key={s.slug}>
                  {i > 0 && ", "}
                  <Link href={`/settings/${s.slug}`} className="font-medium text-[var(--ink)] underline underline-offset-4">
                    {s.name}
                  </Link>
                </span>
              ))}
            </p>
          )}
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
