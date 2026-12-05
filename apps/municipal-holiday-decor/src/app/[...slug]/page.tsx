import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand } from "@/components/chrome";
import { MotifArt } from "@/components/motif-art";
import { Arrow, Breadcrumbs, CardGrid, Eyebrow, FaqSection, Headline, Photo, Rich, TextLink } from "@/components/ui";
import { articles, articlesAt, childrenOf, getArticle } from "@/lib/content";
import { articleLd, breadcrumbLd, faqLd, itemListLd, JsonLd, serviceLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";
import type { Article } from "@/lib/types";

export const revalidate = 3600;
export const dynamicParams = false;

/** Shown on guide pages and in Article schema. */
const PUBLISHED = "2026-12-04";

type Params = { slug: string[] };

export function generateStaticParams(): Params[] {
  return articles.map((a) => ({ slug: a.path.split("/").filter(Boolean) }));
}

const pathOf = (slug: string[]) => `/${slug.join("/")}`;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const a = getArticle(pathOf((await params).slug));
  if (!a) return {};
  return pageMeta({ title: a.title, description: a.metaDescription, path: a.path, type: a.kind === "guide" ? "article" : "website" });
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function crumbs(a: Article) {
  const hub = a.hub ? getArticle(a.hub) : undefined;
  return [...(hub ? [{ name: hub.navLabel, path: hub.path }] : []), { name: a.navLabel, path: a.path }];
}

export default async function ArticlePage({ params }: { params: Promise<Params> }) {
  const a = getArticle(pathOf((await params).slug));
  if (!a) notFound();

  const children = a.kind === "hub" ? childrenOf(a.path) : [];
  const siblings = a.kind === "city" && a.hub ? childrenOf(a.hub).filter((c) => c.path !== a.path) : [];
  const related = articlesAt(a.related).slice(0, 4);
  const showToc = a.sections.length >= 4;
  const trail = crumbs(a);

  return (
    <>
      {/* Hero */}
      <section className="bg-[var(--page-2)]">
        <div className="wrap pt-2">
          <Breadcrumbs items={trail} />
        </div>
        <div className="wrap grid items-center gap-10 pb-14 pt-6 md:pb-16 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-16">
          <div>
            <Eyebrow>{a.eyebrow}</Eyebrow>
            <Headline as="h1" size="h1" title={a.h1} accent={a.h1Accent} className="mt-6" />
            <p className="lede mt-6 max-w-xl">{a.intro}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
              <Link href={site.cta.href} className="btn btn-gold">
                {site.cta.label} <Arrow />
              </Link>
              {children.length > 0 ? (
                <TextLink href="#listing" down>
                  See all {children.length}
                </TextLink>
              ) : (
                showToc && (
                  <TextLink href={`#${slugify(a.sections[0].heading)}`} down>
                    Read the details
                  </TextLink>
                )
              )}
            </div>
          </div>
          {a.kind === "motif" && a.illustration ? (
            <div className="frame grid aspect-[5/4] place-items-center bg-[var(--card)] text-[var(--gold-ink)]">
              <MotifArt icon={a.illustration} title={`${a.navLabel} line drawing on a pole bracket`} className="h-[86%] w-auto" />
            </div>
          ) : (
            <Photo k={a.photo} priority className="frame aspect-[5/4] w-full" sizes="(min-width: 1024px) 40vw, 100vw" />
          )}
        </div>
      </section>

      {/* Short answer + facts */}
      <section className="pt-12 md:pt-16">
        <div className="wrap grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
          <div className="border-l-4 border-[var(--gold-ink)] bg-[var(--page-2)] px-6 py-6 md:px-8">
            <p className="eyebrow !text-[0.68rem] text-[var(--link)]">The short answer</p>
            <p className="mt-3 text-[1.08rem] leading-relaxed">{a.answer}</p>
          </div>
          {a.facts && a.facts.length > 0 && (
            <dl className="self-start border-t border-[var(--line)]">
              {a.facts.map((f) => (
                <div key={f.label} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 border-b border-[var(--line)] py-3 text-[0.92rem]">
                  <dt className="font-[family-name:var(--font-ui)] text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      {/* Hub listing */}
      {children.length > 0 && (
        <section id="listing" className="scroll-mt-24 pt-14 md:pt-20">
          <div className="wrap">
            <CardGrid items={children} cols={children.length % 3 === 0 || children.length < 4 ? 3 : 4} />
            {a.kind === "hub" && children.some((c) => c.illustration) && (
              <p className="mt-5 text-[0.8rem] text-[var(--muted)]">Drawings show each design family. Your spec package shows the exact piece, size and rating.</p>
            )}
          </div>
          <JsonLd data={itemListLd(children)} />
        </section>
      )}

      {/* Body */}
      <section className="section">
        <div className={`wrap grid gap-12 ${showToc ? "lg:grid-cols-[minmax(0,3fr)_minmax(0,8fr)] lg:gap-16" : ""}`}>
          {showToc && (
            <nav aria-label="On this page" className="hidden lg:block">
              <div className="sticky top-28">
                <p className="eyebrow !text-[0.68rem]">On this page</p>
                <ol className="mt-4 space-y-1 border-l border-[var(--line)]">
                  {a.sections.map((s) => (
                    <li key={s.heading}>
                      <a href={`#${slugify(s.heading)}`} className="-ml-px block border-l border-transparent py-1.5 pl-4 text-[0.88rem] leading-snug text-[var(--muted)] hover:border-[var(--gold-ink)] hover:text-[var(--ink)]">
                        {s.heading}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            </nav>
          )}
          <div className="max-w-[44rem]">
            {a.sections.map((s, i) => (
              <div key={s.heading} id={slugify(s.heading)} className={`scroll-mt-28 ${i > 0 ? "mt-14" : ""}`}>
                <h2 className="display text-[1.75rem] md:text-[2rem]">{s.heading}</h2>
                <div className="prose-lpm mt-5">
                  {s.body.map((p) => (
                    <p key={p}>
                      <Rich text={p} />
                    </p>
                  ))}
                  {s.bullets && s.bullets.length > 0 && (
                    <ul>
                      {s.bullets.map((b) => (
                        <li key={b}>
                          <Rich text={b} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                {/* A second photo partway down long pages keeps the read from feeling like a wall of text. */}
                {i === 1 && a.kind !== "hub" && a.kind === "motif" && (
                  <Photo k={a.photo} className="frame mt-10 aspect-[16/10] w-full" sizes="(min-width: 1024px) 45rem, 100vw" />
                )}
              </div>
            ))}

            {a.checklist && (
              <div className="on-dark mt-14 px-6 py-8 md:px-9">
                <p className="h3">{a.checklist.title}</p>
                <ul className="mt-5 grid gap-3">
                  {a.checklist.items.map((it) => (
                    <li key={it} className="flex gap-3 text-[0.98rem]">
                      <span aria-hidden className="mt-[0.15em] text-[var(--gold-on-dark)]">
                        ✓
                      </span>
                      <span>{it}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {siblings.length > 0 && (
              <div className="mt-14">
                <p className="eyebrow !text-[0.68rem]">Other places we serve</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {siblings.map((c) => (
                    <li key={c.path}>
                      <Link href={c.path} className="inline-flex min-h-[44px] items-center border border-[var(--line)] bg-[var(--page-2)] px-4 text-[0.9rem] hover:border-[var(--gold)]">
                        {c.city?.name ?? c.navLabel}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {a.kind === "guide" && <p className="mt-12 text-[0.8rem] text-[var(--muted)]">Published December 2026 by {site.name}.</p>}
          </div>
        </div>
      </section>

      {a.faqs.length > 0 && <FaqSection eyebrow="Questions" title="Good questions." accent="Straight answers." items={a.faqs} link={{ label: "All questions", href: "/faq" }} />}

      {related.length > 0 && (
        <section className="section">
          <div className="wrap">
            <Eyebrow rule={false}>Keep reading</Eyebrow>
            <Headline title="Related pages." accent="Worth a look next." className="mt-4" />
            <div className="mt-10">
              <CardGrid items={related} cols={related.length === 4 ? 4 : 3} />
            </div>
          </div>
        </section>
      )}

      <CtaBand />

      <JsonLd data={breadcrumbLd(trail)} />
      {a.faqs.length > 0 && <JsonLd data={faqLd(a.faqs)} />}
      {(a.kind === "motif" || a.kind === "city" || (a.kind === "article" && a.hub)) && <JsonLd data={serviceLd(a)} />}
      {(a.kind === "guide" || (a.kind === "article" && !a.hub)) && <JsonLd data={articleLd(a, PUBLISHED)} />}
    </>
  );
}
