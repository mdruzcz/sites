import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, CtaBand, Headline, Photo, ProductGrid } from "@/components/ui";
import { categoryImages, getCategory, getResource, productPath, productsIn, resources } from "@/lib/content";
import { abs, breadcrumbLd, JsonLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return resources.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const r = getResource((await params).slug);
  if (!r) return {};
  return pageMeta({ title: r.metaTitle, description: r.metaDescription, path: `/resources/${r.slug}`, type: "article" });
}

export default async function ResourcePage({ params }: { params: Promise<{ slug: string }> }) {
  const r = getResource((await params).slug);
  const c = r && getCategory(r.category);
  if (!r || !c) notFound();
  const list = productsIn(c.slug);
  const crumbs = [
    { name: "Resource Center", path: "/resources" },
    { name: r.title, path: `/resources/${r.slug}` },
  ];
  return (
    <>
      <section className="bg-[var(--soft)]">
        <div className="wrap pt-2">
          <Breadcrumbs items={crumbs} />
        </div>
        <div className="wrap grid items-center gap-8 pb-12 pt-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div>
            <p className="eyebrow">{r.kind}</p>
            <Headline as="h1" size="h1" title={r.title} className="mt-3" />
            <p className="lede mt-6 max-w-2xl">{r.summary}</p>
          </div>
          <Photo img={categoryImages(c.slug).hero} alt={`${c.title} in a public space`} sizes="(min-width: 1024px) 40vw, 100vw" priority className="aspect-[3/2]" />
        </div>
      </section>

      <article className="section">
        <div className="wrap max-w-3xl space-y-10">
          {[...r.sections, ...c.guide].map((s) => (
            <section key={s.heading}>
              <h2 className="display text-[1.5rem]">{s.heading}</h2>
              <p className="mt-3">{s.body}</p>
            </section>
          ))}
        </div>
      </article>

      <section className="section bg-[var(--soft)]">
        <div className="wrap">
          <h2 className="display h2">Compare {c.name.toLowerCase()}</h2>
          <div className="mt-8 overflow-x-auto bg-white">
            <table className="w-full min-w-[760px] border-collapse text-left text-[0.88rem]">
              <thead>
                <tr className="border-b-2 border-[var(--ink)] text-[0.72rem] uppercase tracking-[0.12em] text-[var(--ink)]">
                  {["Product", "Materials", c.slug === "benches" ? "Style" : "Capacity", "Weight", "Mounting", "Guarantee"].map((h) => (
                    <th key={h} scope="col" className="px-4 py-3 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {list.map((p) => (
                  <tr key={p.sku} className="border-b border-[var(--line)] align-top">
                    <th scope="row" className="px-4 py-3 font-semibold">
                      <Link href={productPath(p)} className="text-[var(--ink)] underline decoration-[var(--accent)] underline-offset-4">
                        {p.name}
                      </Link>
                      <span className="block text-[0.75rem] font-normal text-[var(--muted)]">Model {p.sku}</span>
                    </th>
                    <td className="px-4 py-3">{p.material}</td>
                    <td className="px-4 py-3">{p.capacity ?? "See product page"}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{p.weight ?? "On spec sheet"}</td>
                    <td className="px-4 py-3">{p.mounting.join(", ") || "Portable"}</td>
                    <td className="px-4 py-3">{p.guarantee ? p.guarantee.replace(" manufacturer guarantee against breakage", "") : "Ask us"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 className="display h2">Shop {c.name.toLowerCase()}</h2>
          <div className="mt-10">
            <ProductGrid items={list.slice(0, 4)} />
          </div>
          <Link href={`/${c.slug}`} className="text-link mt-10">
            All {c.name.toLowerCase()} →
          </Link>
        </div>
      </section>

      <CtaBand />
      <JsonLd data={breadcrumbLd(crumbs)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: r.title,
          description: r.metaDescription,
          url: abs(`/resources/${r.slug}`),
          image: `${site.url}${categoryImages(c.slug).hero.src}`,
          author: { "@type": "Organization", name: site.name },
          publisher: { "@id": `${site.url}/#business` },
        }}
      />
    </>
  );
}
