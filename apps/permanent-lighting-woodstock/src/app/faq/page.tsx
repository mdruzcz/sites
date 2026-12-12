import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { CtaBand, FaqList } from "@/components/ui";
import { allFaqs, faqGroups } from "@/lib/content";
import { breadcrumbLd, faqLd, JsonLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = pageMeta({
  title: "Permanent Lighting FAQ",
  description: `Answers about permanent LED lighting in ${site.cityLong}: cost, installation, winter, the app and warranty, from the ${site.system.brand} Certified Contractor.`,
  path: "/faq",
});

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function FaqPage() {
  return (
    <>
      <PageHero
        eyebrow="Common questions"
        title={<>Permanent lighting questions, <em>answered plainly.</em></>}
        intro={`What people in ${site.city} ask before they book, and what we tell them.`}
        crumb={{ name: "FAQ", path: "/faq" }}
      />
      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-[240px_1fr] lg:gap-16">
          <nav aria-label="FAQ sections" className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow mb-3">On this page</p>
            <ul className="flex flex-wrap gap-2 lg:block">
              {faqGroups.map((g) => (
                <li key={g.group}>
                  <a href={`#${slug(g.group)}`} className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--line)] px-4 text-sm font-semibold hover:border-[var(--accent)] lg:rounded-none lg:border-0 lg:px-0">
                    {g.group}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="grid gap-12">
            {faqGroups.map((g) => (
              <section key={g.group} id={slug(g.group)} aria-labelledby={`${slug(g.group)}-h`}>
                <h2 id={`${slug(g.group)}-h`} className="h2 mb-5 !text-[1.7rem]">
                  {g.group}
                </h2>
                <FaqList items={g.items} />
              </section>
            ))}
            <p className="text-[var(--muted)]">
              Did not find it? <Link href="/contact" className="text-link">Ask us directly</Link>, or read the <Link href="/resources" className="text-link">guides</Link>.
            </p>
          </div>
        </div>
      </section>
      <CtaBand />
      <JsonLd data={breadcrumbLd([{ name: "FAQ", path: "/faq" }])} />
      <JsonLd data={faqLd(allFaqs)} />
    </>
  );
}
