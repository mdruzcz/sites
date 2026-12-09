import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, CategoryTile, Check, CtaBand, Headline, ProductGrid } from "@/components/ui";
import { bestSellers, categories, getLocation, locations } from "@/lib/content";
import { breadcrumbLd, JsonLd, serviceLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return locations.map((l) => ({ city: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const l = getLocation((await params).city);
  if (!l) return {};
  return pageMeta({ title: l.metaTitle, description: l.metaDescription, path: `/locations/${l.slug}` });
}

export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const l = getLocation((await params).city);
  if (!l) notFound();
  const crumbs = [
    { name: "Delivery areas", path: "/locations" },
    { name: l.city, path: `/locations/${l.slug}` },
  ];
  return (
    <>
      <section className="bg-[var(--soft)]">
        <div className="wrap pt-2">
          <Breadcrumbs items={crumbs} />
        </div>
        <div className="wrap pb-12 pt-4">
          <p className="eyebrow">{l.city}, {l.region}</p>
          <Headline as="h1" size="h1" title={`Commercial site furnishings in ${l.city}`} accent="Benches, tables, receptacles and bike racks." className="mt-3" />
          <p className="lede mt-6 max-w-3xl">{l.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/quote" className="btn btn-accent">
              Get a {l.city} quote
            </Link>
            <Link href="/products" className="btn btn-outline">
              Browse products
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
          <div className="prose-sfd">
            <h2 className="!mt-0">Site furniture for {l.city} properties</h2>
            {l.local.map((t) => (
              <p key={t}>{t}</p>
            ))}
            <h2>Delivery to {l.city}</h2>
            <p>{l.delivery} Every quote states the freight cost and expected ship date before you order, and products arrive with anchors and installation instructions.</p>
          </div>
          <div className="bg-[var(--soft)] p-7">
            <h2 className="h3 text-[1.1rem]">Common {l.city} projects</h2>
            <ul className="mt-4 space-y-2.5">
              {l.uses.map((u) => (
                <li key={u} className="flex gap-2.5">
                  <Check /> {u}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section bg-[var(--soft)]">
        <div className="wrap">
          <h2 className="display h2">Shop by category</h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((c) => (
              <CategoryTile key={c.slug} c={c} />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 className="display h2">Popular in {l.city}</h2>
          <div className="mt-10">
            <ProductGrid items={bestSellers(4)} />
          </div>
          <p className="mt-12 text-[0.95rem] text-[var(--muted)]">
            Also delivering to{" "}
            {locations
              .filter((x) => x.slug !== l.slug)
              .map((x, i, arr) => (
                <span key={x.slug}>
                  <Link href={`/locations/${x.slug}`} className="text-[var(--ink)] underline underline-offset-4">
                    {x.city}
                  </Link>
                  {i < arr.length - 1 ? ", " : ""}
                </span>
              ))}{" "}
            and everywhere else in Canada.
          </p>
        </div>
      </section>

      <CtaBand />
      <JsonLd data={breadcrumbLd(crumbs)} />
      <JsonLd data={serviceLd(l)} />
    </>
  );
}
