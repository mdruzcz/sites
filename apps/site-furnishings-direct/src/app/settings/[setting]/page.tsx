import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, Check, CtaBand, Headline, Photo, ProductGrid } from "@/components/ui";
import { getSetting, productBySlug, settingImage, settings, type Product } from "@/lib/content";
import { breadcrumbLd, itemListLd, JsonLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return settings.map((s) => ({ setting: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ setting: string }> }): Promise<Metadata> {
  const s = getSetting((await params).setting);
  if (!s) return {};
  return pageMeta({ title: s.metaTitle, description: s.metaDescription, path: `/settings/${s.slug}` });
}

export default async function SettingPage({ params }: { params: Promise<{ setting: string }> }) {
  const s = getSetting((await params).setting);
  if (!s) notFound();
  const list = s.products.map(productBySlug).filter((p): p is Product => Boolean(p));
  const crumbs = [
    { name: "Shop by Setting", path: "/settings" },
    { name: s.name, path: `/settings/${s.slug}` },
  ];
  const others = settings.filter((x) => x.slug !== s.slug);

  return (
    <>
      <section className="bg-[var(--soft)]">
        <div className="wrap pt-2">
          <Breadcrumbs items={crumbs} />
        </div>
        <div className="wrap grid items-center gap-8 pb-12 pt-4 lg:grid-cols-2 lg:gap-14">
          <div>
            <Headline as="h1" size="h1" title={s.name} accent="Site furnishings for this setting." />
            <p className="lede mt-6">{s.intro}</p>
            <ul className="mt-6 grid gap-2 text-[0.95rem] sm:grid-cols-2">
              {s.points.map((t) => (
                <li key={t} className="flex gap-2">
                  <Check /> {t}
                </li>
              ))}
            </ul>
            <Link href="/quote" className="btn btn-accent mt-8">
              Start your project
            </Link>
          </div>
          <Photo img={settingImage(s.slug)} alt={`Site furnishings installed at ${s.name.toLowerCase()}`} sizes="(min-width: 1024px) 46vw, 100vw" priority className="aspect-[4/3]" />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 className="display h2">Popular for {s.name.toLowerCase()}</h2>
          <p className="lede mt-3 max-w-2xl">Add anything here to your quote list and we&rsquo;ll price it delivered to your site.</p>
          <div className="mt-10">
            <ProductGrid items={list} />
          </div>
        </div>
      </section>

      <section className="section bg-[var(--soft)]">
        <div className="wrap">
          <h2 className="display text-[1.5rem]">Other settings</h2>
          <ul className="mt-5 flex flex-wrap gap-2">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`/settings/${o.slug}`} className="inline-flex min-h-[44px] items-center border border-[#cfcdd3] bg-white px-4 text-[0.88rem] hover:border-[var(--ink)]">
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
