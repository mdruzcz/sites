import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, CtaBand, Headline } from "@/components/ui";
import { locations } from "@/lib/content";
import { breadcrumbLd, JsonLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Delivery Areas",
  description:
    "Site Furnishings Direct delivers commercial benches, picnic tables, receptacles and bike racks across Canada, including Toronto, Ottawa, Hamilton, London and Kitchener.",
  path: "/locations",
});

export default function LocationsPage() {
  return (
    <>
      <section className="bg-[var(--soft)]">
        <div className="wrap pt-2">
          <Breadcrumbs items={[{ name: "Delivery areas", path: "/locations" }]} />
        </div>
        <div className="wrap pb-12 pt-4">
          <Headline as="h1" size="h1" title="Delivery areas" accent="Anywhere in Canada, quoted to your door." />
          <p className="lede mt-5 max-w-2xl">We ship by freight to every province and territory. These are the cities we deliver to most often.</p>
        </div>
      </section>
      <section className="section">
        <ul className="wrap grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {locations.map((l) => (
            <li key={l.slug}>
              <Link href={`/locations/${l.slug}`} className="group block h-full border border-[var(--line)] p-7 hover:border-[var(--ink)]">
                <p className="eyebrow">{l.region}</p>
                <h2 className="display mt-2 text-[1.5rem] group-hover:text-[var(--accent-ink)]">{l.city}</h2>
                <p className="mt-3 text-[0.92rem] text-[var(--muted)]">{l.metaDescription}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <CtaBand />
      <JsonLd data={breadcrumbLd([{ name: "Delivery areas", path: "/locations" }])} />
    </>
  );
}
