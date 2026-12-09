import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, CtaBand, Headline, Photo } from "@/components/ui";
import { categoryImages, resources } from "@/lib/content";
import { breadcrumbLd, JsonLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = pageMeta({
  title: "Site Furnishings Resource Center",
  description: "Site furnishings resource center: selection guides for park benches, picnic tables, trash receptacles and bike racks, plus shipping, warranty and material information.",
  path: "/resources",
});

const crumbs = [{ name: "Resource Center", path: "/resources" }];
const MORE = [
  { title: "Frequently asked questions", text: "Ordering, delivery, materials and product questions.", href: "/faq" },
  { title: "Shipping and warranty", text: "How freight to Canada works, what to do on delivery day and how guarantees are handled.", href: "/resources/shipping-and-warranty" },
  { title: "Materials", text: "Recycled plastic, thermoplastic-coated steel and powder-coated steel compared.", href: "/about#materials" },
  { title: "Delivery areas", text: "Where we ship and what to expect in your city.", href: "/locations" },
];

export default function ResourcesPage() {
  return (
    <>
      <section className="bg-[var(--soft)]">
        <div className="wrap pt-2">
          <Breadcrumbs items={crumbs} />
        </div>
        <div className="wrap pb-12 pt-4">
          <Headline as="h1" size="h1" title="Resource center" accent="Guides to get the spec right." />
          <p className="lede mt-6 max-w-2xl">Plain-language selection guides for each category, with side-by-side comparison tables, plus the practical details on shipping and warranty.</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2 className="display h2">Selection guides</h2>
          <ul className="mt-10 grid gap-8 sm:grid-cols-2">
            {resources.map((r) => (
              <li key={r.slug}>
                <Link href={`/resources/${r.slug}`} className="group grid gap-5 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:items-center">
                  <Photo img={categoryImages(r.category).hero} alt={`${r.title} cover photo`} sizes="(min-width: 640px) 20vw, 100vw" className="aspect-[3/2]" />
                  <span>
                    <span className="eyebrow !text-[0.66rem]">{r.kind}</span>
                    <span className="h3 mt-1 block group-hover:text-[var(--accent-ink)]">{r.title}</span>
                    <span className="mt-1.5 block text-[0.9rem] text-[var(--muted)]">{r.summary}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="section bg-[var(--soft)]">
        <div className="wrap">
          <h2 className="display h2">Policies and answers</h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MORE.map((m) => (
              <li key={m.href}>
                <Link href={m.href} className="group flex h-full flex-col bg-white p-6 hover:shadow-[0_10px_30px_-18px_rgba(0,0,0,0.35)]">
                  <span className="h3 group-hover:text-[var(--accent-ink)]">{m.title}</span>
                  <span className="mt-2 flex-1 text-[0.9rem] text-[var(--muted)]">{m.text}</span>
                  <span className="mt-4 text-[var(--accent)]" aria-hidden>
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <CtaBand />
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
