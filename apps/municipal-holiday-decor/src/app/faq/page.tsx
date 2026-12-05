import type { Metadata } from "next";
import { CtaBand } from "@/components/chrome";
import { Breadcrumbs, Eyebrow, FaqList, Headline } from "@/components/ui";
import { allFaqs, faqGroups } from "@/lib/content";
import { breadcrumbLd, faqLd, JsonLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

const f = site.faqPage;
export const metadata: Metadata = pageMeta({ title: f.title, description: f.metaDescription, path: "/faq" });
export const revalidate = 3600;

export default function FaqPage() {
  return (
    <>
      <section className="bg-[var(--page-2)]">
        <div className="wrap pt-2">
          <Breadcrumbs items={[{ name: "FAQ", path: "/faq" }]} />
        </div>
        <div className="wrap pb-14 pt-6">
          <Eyebrow>{f.eyebrow}</Eyebrow>
          <Headline as="h1" size="h1" title={f.h1} accent={f.h1Accent} className="mt-6" />
          <p className="lede mt-6 max-w-2xl">{f.intro}</p>
          <nav aria-label="FAQ topics" className="mt-8 flex flex-wrap gap-2">
            {faqGroups.map((g, i) => (
              <a key={g.group} href={`#group-${i}`} className="inline-flex min-h-[44px] items-center border border-[var(--line)] px-4 text-[0.9rem] hover:border-[var(--gold)]">
                {g.group}
              </a>
            ))}
          </nav>
        </div>
      </section>
      <section className="section">
        <div className="wrap space-y-16">
          {faqGroups.map((g, i) => (
            <div key={g.group} id={`group-${i}`} className="grid scroll-mt-28 gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
              <div>
                <p className="numeral">{String(i + 1).padStart(2, "0")}</p>
                <h2 className="display mt-3 text-[1.8rem]">{g.group}</h2>
              </div>
              <FaqList items={g.items} />
            </div>
          ))}
        </div>
      </section>
      <CtaBand title="Still have a question?" accent="Ask us directly." />
      <JsonLd data={faqLd(allFaqs)} />
      <JsonLd data={breadcrumbLd([{ name: "FAQ", path: "/faq" }])} />
    </>
  );
}
