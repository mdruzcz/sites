import { PageHero } from "./page-hero";
import { Rich } from "./ui";

export type LegalSection = { heading: string; body: string[]; bullets?: string[] };

export function LegalPage({ title, path, updated, intro, sections }: { title: string; path: string; updated: string; intro: string; sections: LegalSection[] }) {
  return (
    <>
      <PageHero eyebrow={`Last updated ${updated}`} title={title} intro={intro} crumb={{ name: title, path }} />
      <section className="section">
        <div className="wrap wrap-narrow grid gap-10">
          {sections.map((s) => (
            <section key={s.heading} className="prose">
              <h2 className="h2 mb-3 !text-[1.5rem]">{s.heading}</h2>
              {s.body.map((p, i) => (
                <p key={i} className="text-[var(--muted)]">
                  <Rich text={p} />
                </p>
              ))}
              {s.bullets && (
                <ul>
                  {s.bullets.map((b) => (
                    <li key={b} className="text-[var(--muted)]">
                      <Rich text={b} />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </section>
    </>
  );
}
