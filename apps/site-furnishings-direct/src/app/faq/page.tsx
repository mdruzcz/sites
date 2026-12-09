import type { Metadata } from "next";
import { Breadcrumbs, CtaBand, FaqList, Headline } from "@/components/ui";
import { allFaqs, categories, faqGroups } from "@/lib/content";
import { breadcrumbLd, faqLd, JsonLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Site Furnishings FAQ",
  description:
    "Answers about ordering commercial site furnishings: quotes, delivery across Canada, anchoring, materials, care and warranty for benches, tables, receptacles and bike racks.",
  path: "/faq",
});

export default function FaqPage() {
  const groups = [...faqGroups, ...categories.map((c) => ({ group: c.title, items: c.faqs }))];
  return (
    <>
      <section className="bg-[var(--soft)]">
        <div className="wrap pt-2">
          <Breadcrumbs items={[{ name: "FAQ", path: "/faq" }]} />
        </div>
        <div className="wrap pb-12 pt-4">
          <Headline as="h1" size="h1" title="Frequently asked questions" accent="Ordering, delivery, materials and products." />
        </div>
      </section>
      <section className="section">
        <div className="wrap max-w-4xl space-y-14">
          {groups.map((g) => (
            <div key={g.group}>
              <h2 className="display mb-4 text-[1.4rem]">{g.group}</h2>
              <FaqList items={g.items} />
            </div>
          ))}
        </div>
      </section>
      <CtaBand />
      <JsonLd data={breadcrumbLd([{ name: "FAQ", path: "/faq" }])} />
      <JsonLd data={faqLd(allFaqs)} />
    </>
  );
}
