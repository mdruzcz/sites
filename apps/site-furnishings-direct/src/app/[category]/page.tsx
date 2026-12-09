import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, CtaBand, FaqList, Headline, ProductGrid } from "@/components/ui";
import { categories, getCategory, productsIn } from "@/lib/content";
import { breadcrumbLd, faqLd, itemListLd, JsonLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const c = getCategory((await params).category);
  if (!c) return {};
  return pageMeta({ title: c.metaTitle, description: c.metaDescription, path: `/${c.slug}` });
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const c = getCategory((await params).category);
  if (!c) notFound();
  const list = productsIn(c.slug);
  const crumbs = [
    { name: "Products", path: "/products" },
    { name: c.name, path: `/${c.slug}` },
  ];
  const others = categories.filter((x) => x.slug !== c.slug);

  return (
    <>
      <section className="bg-[var(--soft)]">
        <div className="wrap pt-2">
          <Breadcrumbs items={crumbs} />
        </div>
        <div className="wrap grid gap-6 pb-12 pt-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
          <Headline as="h1" size="h1" title={c.h1} accent={c.accent} />
          <p className="lede">{c.intro}</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="mb-8 text-[0.9rem] text-[var(--muted)]">
            {list.length} products · ranked by how often they are requested · prices quoted with delivery
          </p>
          <ProductGrid items={list} badgeFirst />
        </div>
      </section>

      <section className="section bg-[var(--soft)]">
        <div className="wrap grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
          <div>
            <p className="eyebrow">Buying guide</p>
            <h2 className="display h2 mt-3">How to choose {c.name.toLowerCase()}</h2>
            <div className="mt-8 space-y-8">
              {c.guide.map((g) => (
                <div key={g.heading}>
                  <h3 className="h3 text-[1.15rem]">{g.heading}</h3>
                  <p className="mt-2">{g.body}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h2 className="display text-[1.5rem]">{c.name} FAQ</h2>
            <div className="mt-6">
              <FaqList items={c.faqs} />
            </div>
            <p className="mt-10 text-[0.9rem] font-semibold uppercase tracking-[0.12em] text-[var(--ink)]">Also shop</p>
            <ul className="mt-2">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={`/${o.slug}`} className="text-link">
                    {o.title} →
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <CtaBand />
      <JsonLd data={breadcrumbLd(crumbs)} />
      <JsonLd data={itemListLd(list)} />
      <JsonLd data={faqLd(c.faqs)} />
    </>
  );
}
