import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, CtaBand, Headline, ProductGrid } from "@/components/ui";
import { collections, getCollection, productsTagged } from "@/lib/content";
import { breadcrumbLd, itemListLd, JsonLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return collections.map((c) => ({ collection: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ collection: string }> }): Promise<Metadata> {
  const c = getCollection((await params).collection);
  if (!c) return {};
  return pageMeta({ title: `${c.name} Site Furnishings`, description: c.metaDescription, path: `/featured/${c.slug}` });
}

export default async function CollectionPage({ params }: { params: Promise<{ collection: string }> }) {
  const c = getCollection((await params).collection);
  if (!c) notFound();
  const list = productsTagged(c.tag);
  const crumbs = [
    { name: "Featured & Deals", path: "/featured" },
    { name: c.name, path: `/featured/${c.slug}` },
  ];
  return (
    <>
      <section className="bg-[var(--soft)]">
        <div className="wrap pt-2">
          <Breadcrumbs items={crumbs} />
        </div>
        <div className="wrap pb-12 pt-4">
          <Headline as="h1" size="h1" title={c.name} accent={c.blurb} />
          <p className="lede mt-6 max-w-2xl">{c.intro}</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <p className="mb-8 text-[0.9rem] text-[var(--muted)]">{list.length} products · prices in Canadian dollars, freight quoted to your site</p>
          <ProductGrid items={list} />
          <ul className="mt-14 flex flex-wrap gap-2">
            {collections
              .filter((x) => x.slug !== c.slug)
              .map((o) => (
                <li key={o.slug}>
                  <Link href={`/featured/${o.slug}`} className="inline-flex min-h-[44px] items-center border border-[#cfcdd3] px-4 text-[0.88rem] hover:border-[var(--ink)]">
                    {o.name}
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </section>
      <CtaBand />
      <JsonLd data={breadcrumbLd(crumbs)} />
      <JsonLd data={itemListLd(list)} />
    </>
  );
}
