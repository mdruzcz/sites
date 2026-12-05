import type { Metadata } from "next";
import { CtaBand } from "@/components/chrome";
import { Breadcrumbs, Eyebrow, Headline, Photo, Rich } from "@/components/ui";
import { breadcrumbLd, JsonLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

const a = site.about;
export const metadata: Metadata = pageMeta({ title: a.title, description: a.metaDescription, path: "/about" });

export default function AboutPage() {
  return (
    <>
      <section className="bg-[var(--page-2)]">
        <div className="wrap pt-2">
          <Breadcrumbs items={[{ name: "About", path: "/about" }]} />
        </div>
        <div className="wrap grid items-center gap-10 pb-16 pt-6 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-16">
          <div>
            <Eyebrow>{a.eyebrow}</Eyebrow>
            <Headline as="h1" size="h1" title={a.h1} accent={a.h1Accent} className="mt-6" />
            <p className="lede mt-6 max-w-xl">{a.intro}</p>
          </div>
          <Photo k={a.photo} priority className="frame aspect-[4/5] w-full" sizes="(min-width: 1024px) 40vw, 100vw" />
        </div>
      </section>
      <section className="section">
        <div className="wrap grid gap-12 md:grid-cols-3 md:gap-10">
          {a.sections.map((s, i) => (
            <div key={s.heading} className="rule-top pt-6">
              <p className="numeral">{String(i + 1).padStart(2, "0")}</p>
              <h2 className="h3 mt-4 !text-[1.35rem]">{s.heading}</h2>
              <div className="prose-lpm mt-4 text-[0.98rem]">
                {s.body.map((p) => (
                  <p key={p}>
                    <Rich text={p} />
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
      <CtaBand />
      <JsonLd data={breadcrumbLd([{ name: "About", path: "/about" }])} />
    </>
  );
}
