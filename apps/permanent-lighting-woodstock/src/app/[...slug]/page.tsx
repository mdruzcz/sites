import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { QuoteForm } from "@/components/quote-form";
import { Crumbs, CtaBand, FaqList, Icon, LinkCards, Pic, Rich, Seal, StoreButtons } from "@/components/ui";
import { articles, childrenOf, getArticle, photo } from "@/lib/content";
import { articleLd, breadcrumbLd, faqLd, howToLd, itemListLd, JsonLd, serviceLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";
import { phoneDisplay, phoneHref, site } from "@/lib/site";
import type { Article } from "@/lib/types";

export const revalidate = 3600;
export const dynamicParams = false;

type Params = { slug: string[] };

export function generateStaticParams(): Params[] {
  return articles.map((a) => ({ slug: a.path.split("/").filter(Boolean) }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const a = getArticle(`/${slug.join("/")}`);
  if (!a) return {};
  return pageMeta({ title: a.title, description: a.metaDescription, path: a.path, type: a.kind === "guide" ? "article" : "website" });
}

function crumbsFor(a: Article) {
  const hub = a.hub ? getArticle(a.hub) : undefined;
  return [...(hub ? [{ name: hub.navLabel, path: hub.path }] : []), { name: a.navLabel, path: a.path }];
}

/* ---------- blocks shared by both layouts ---------- */

function ShortAnswer({ a }: { a: Article }) {
  const hearth = site.layout === "hearth";
  return (
    <aside aria-label="The short answer" className={hearth ? "border-l-4 border-[var(--accent)] bg-[var(--page-2)] p-6 md:p-7" : "card relative overflow-hidden p-6 md:p-7"}>
      {!hearth && <span className="absolute inset-y-0 left-0 w-1.5 bg-[linear-gradient(180deg,var(--accent),var(--accent-2))]" />}
      <p className="eyebrow mb-2">The short answer</p>
      <p className={hearth ? "text-[1.2rem] leading-relaxed" : "text-[1.12rem] leading-relaxed"} style={hearth ? { fontFamily: "var(--font-head)" } : undefined}>
        {a.answer}
      </p>
    </aside>
  );
}

function Facts({ a }: { a: Article }) {
  if (!a.facts?.length) return null;
  if (site.layout === "hearth") {
    return (
      <dl className="grid border-y border-[var(--line)] sm:grid-cols-2">
        {a.facts.map((f) => (
          <div key={f.label} className="flex items-baseline justify-between gap-4 border-b border-[var(--line)] py-3 last:border-b-0 sm:odd:pr-6 sm:even:border-l sm:even:pl-6">
            <dt className="text-sm text-[var(--muted)]">{f.label}</dt>
            <dd className="text-right font-bold">{f.value}</dd>
          </div>
        ))}
      </dl>
    );
  }
  return (
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-3">
      {a.facts.map((f) => (
        <div key={f.label} className="card p-4">
          <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">{f.label}</dt>
          <dd className="mt-1.5 text-[1.05rem] font-bold leading-snug text-[var(--accent)]">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Sections({ a }: { a: Article }) {
  const hearth = site.layout === "hearth";
  return (
    <div className={hearth ? "grid gap-12" : "grid gap-10"}>
      {a.sections.map((s, i) => (
        <section key={s.heading} className={hearth ? "" : "grid gap-4 md:grid-cols-[3.2rem_1fr]"}>
          {!hearth && (
            <p className="text-[1.6rem] font-bold leading-none text-[var(--accent)] opacity-70" style={{ fontFamily: "var(--font-head)" }} aria-hidden>
              {String(i + 1).padStart(2, "0")}
            </p>
          )}
          <div className="prose">
            <h2 className={`h2 mb-4 ${hearth ? "!text-[1.8rem]" : "!text-[1.6rem]"}`}>{s.heading}</h2>
            {s.body.map((p, j) => (
              <p key={j} className="text-[var(--muted)]">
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
          </div>
        </section>
      ))}
    </div>
  );
}

function Steps({ a }: { a: Article }) {
  if (!a.steps?.length) return null;
  const hearth = site.layout === "hearth";
  return (
    <section aria-labelledby="steps-heading">
      <h2 id="steps-heading" className={`h2 mb-6 ${hearth ? "!text-[1.8rem]" : "!text-[1.6rem]"}`}>
        Step by step
      </h2>
      <ol className={hearth ? "grid gap-0 border-l-2 border-[var(--line)]" : "grid gap-3 sm:grid-cols-2"}>
        {a.steps.map((s, i) =>
          hearth ? (
            <li key={s.title} className="relative pb-7 pl-8 last:pb-0">
              <span className="absolute -left-[1.05rem] top-0 grid h-8 w-8 place-items-center rounded-full bg-[var(--accent)] text-sm font-bold text-[var(--on-accent)]">{i + 1}</span>
              <h3 className="h3">{s.title}</h3>
              <p className="mt-1.5 text-[var(--muted)]">{s.text}</p>
            </li>
          ) : (
            <li key={s.title} className="card p-5">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[var(--accent)] text-sm font-bold text-[var(--on-accent)]">{i + 1}</span>
              <h3 className="h3 mt-4">{s.title}</h3>
              <p className="mt-1.5 text-[0.95rem] text-[var(--muted)]">{s.text}</p>
            </li>
          ),
        )}
      </ol>
    </section>
  );
}

function DataTable({ a }: { a: Article }) {
  if (!a.table) return null;
  const t = a.table;
  return (
    <section>
      <div className={site.layout === "hearth" ? "overflow-x-auto rounded-[var(--radius)] border border-[var(--line)] bg-[var(--page-2)] p-2 md:p-4" : "card overflow-x-auto p-2 md:p-4"}>
        <table className="data-table">
          <caption className="px-4 pt-3">{t.caption}</caption>
          <thead>
            <tr>
              {t.columns.map((c) => (
                <th key={c} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {t.rows.map((r, i) => (
              <tr key={i}>
                {r.map((cell, j) =>
                  j === 0 ? (
                    <th key={j} scope="row">
                      {cell}
                    </th>
                  ) : (
                    <td key={j} className="text-[var(--muted)]">
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {t.note && <p className="mt-3 text-sm text-[var(--muted)]">{t.note}</p>}
    </section>
  );
}

function Checklist({ a }: { a: Article }) {
  if (!a.checklist) return null;
  return (
    <section className={site.layout === "hearth" ? "on-dark rounded-[var(--radius)] p-6 md:p-8" : "card p-6 md:p-8"}>
      <h2 className="h3 !text-[1.4rem]">{a.checklist.title}</h2>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {a.checklist.items.map((it) => (
          <li key={it} className="flex items-start gap-3 text-[0.98rem]">
            <Icon name="check" className="mt-0.5 flex-none text-[var(--link)]" />
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function AppScreens() {
  const screens = ["app-controller", "app-scenes", "app-schedules", "app-music"];
  return (
    <section aria-label={`${site.system.app} app screens`}>
      <ul className="-mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0">
        {screens.map((k) => (
          <li key={k} className="w-[58%] flex-none snap-start sm:w-[36%] md:w-auto">
            <figure>
              <div className="overflow-hidden rounded-[20px] border border-[var(--line)]">
                <Pic k={k} fill={false} sizes="(min-width: 768px) 18vw, 58vw" className="h-auto w-full" />
              </div>
              <figcaption className="mt-2 text-center text-sm text-[var(--muted)]">{photo(k).caption}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <StoreButtons className="mt-6" />
    </section>
  );
}

function CityFacts({ a }: { a: Article }) {
  if (!a.city) return null;
  return (
    <section className={site.layout === "hearth" ? "border-y border-[var(--line)] py-6" : "card p-6"}>
      <p className="eyebrow mb-2">
        {a.city.name}, {a.city.region}
      </p>
      <p className="text-[var(--muted)]">
        {a.city.name} is {a.city.drive}. Site visits and installs there are booked the same way as in {site.city}.
      </p>
      {a.city.neighbourhoods.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {a.city.neighbourhoods.map((n) => (
            <li key={n} className="rounded-full border border-[var(--line)] px-3.5 py-1.5 text-sm">
              {n}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Children({ a }: { a: Article }) {
  const kids = childrenOf(a.path);
  if (!kids.length) return null;
  const hearth = site.layout === "hearth";
  return (
    <section aria-label={a.navLabel}>
      <ul className={hearth ? "grid gap-5 md:grid-cols-2" : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"}>
        {kids.map((k) => (
          <li key={k.path}>
            {hearth ? (
              <Link href={k.path} className="group grid h-full grid-cols-[38%_1fr] overflow-hidden rounded-[var(--radius)] border border-[var(--line)] bg-[var(--page-2)]">
                <span className="relative min-h-[150px]">
                  <Pic k={k.photo} sizes="(min-width: 768px) 20vw, 38vw" alt="" />
                </span>
                <span className="p-5">
                  <span className="h3 block group-hover:text-[var(--link)]">{k.kind === "city" ? k.city?.name : k.navLabel}</span>
                  <span className="mt-2 block text-[0.93rem] text-[var(--muted)]">{k.summary}</span>
                </span>
              </Link>
            ) : (
              <Link href={k.path} className="card card-link group flex h-full flex-col overflow-hidden">
                <span className="relative block aspect-[16/10] overflow-hidden">
                  <Pic k={k.photo} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" alt="" className="transition-transform duration-700 group-hover:scale-[1.04]" />
                </span>
                <span className="block p-5">
                  <span className="h3 flex items-center justify-between gap-3">
                    {k.kind === "city" ? k.city?.name : k.navLabel} <Icon name="arrow" size={17} className="flex-none text-[var(--accent)]" />
                  </span>
                  <span className="mt-2 block text-[0.93rem] text-[var(--muted)]">{k.summary}</span>
                </span>
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Body({ a }: { a: Article }) {
  return (
    <div className="grid gap-12">
      <ShortAnswer a={a} />
      {a.path === "/app" && <AppScreens />}
      {a.path === "/certified-contractor" && (
        <div className="flex flex-col items-center gap-5 sm:flex-row">
          <Seal size={120} className="flex-none" />
          <p className="text-[var(--muted)]">
            {site.name} is the{" "}
            <a href={site.system.url} target="_blank" rel="noopener noreferrer" className="text-link">
              {site.system.brand}
            </a>{" "}
            Certified Contractor and installer for {site.cityLong} and {site.county}.
          </p>
        </div>
      )}
      <Facts a={a} />
      {a.kind === "hub" && <Children a={a} />}
      {a.kind === "city" && <CityFacts a={a} />}
      <Sections a={a} />
      <DataTable a={a} />
      <Steps a={a} />
      <Checklist a={a} />
      {a.faqs.length > 0 && (
        <section aria-labelledby="faq-heading">
          <h2 id="faq-heading" className={`h2 mb-5 ${site.layout === "hearth" ? "!text-[1.8rem]" : "!text-[1.6rem]"}`}>
            Questions about {a.kind === "city" ? `permanent lighting in ${a.city?.name}` : a.navLabel.toLowerCase()}
          </h2>
          <FaqList items={a.faqs} />
        </section>
      )}
    </div>
  );
}

function Related({ a }: { a: Article }) {
  return (
    <section className="section section-alt border-t border-[var(--line)]">
      <div className="wrap">
        <p className="eyebrow mb-3">Keep reading</p>
        <h2 className="h2 mb-8">Related pages</h2>
        <LinkCards paths={a.related} />
      </div>
    </section>
  );
}

/* ---------- London: photo hero, content with a sticky quote form beside it ---------- */
function ArticleAurora({ a }: { a: Article }) {
  return (
    <>
      <section className="relative isolate flex min-h-[64svh] items-end overflow-hidden">
        <Pic k={a.photo} sizes="100vw" priority className="-z-20" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(7,11,26,0.6)_0%,rgba(7,11,26,0.25)_35%,rgba(7,11,26,0.88)_78%,#070b1a_100%)]" />
        <div className="wrap pb-10 pt-36">
          <Crumbs items={crumbsFor(a)} />
          <p className="eyebrow mb-3 mt-4">{a.eyebrow}</p>
          <h1 className="display max-w-4xl !text-[clamp(2rem,5vw,3.5rem)]">{a.h1}</h1>
          <p className="lede mt-4 max-w-2xl text-white/85">{a.intro}</p>
        </div>
      </section>
      <section className="section !pt-10">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_370px] lg:gap-14">
          <Body a={a} />
          <aside className="lg:pt-1">
            <div className="lg:sticky lg:top-28">
              <p className="h3 mb-1">Get a free quote</p>
              <p className="mb-4 text-sm text-[var(--muted)]">We reply within {site.responseTime}.</p>
              <QuoteForm interests={site.interests} responseTime={site.responseTime} phone={phoneDisplay} phoneHref={phoneHref} city={a.city?.name ?? site.city} variant="compact" formId="aside" tone="dark" />
              <div className="mt-5 flex items-center gap-4">
                <Seal size={64} className="flex-none" />
                <p className="text-sm text-[var(--muted)]">
                  {site.system.brand} Certified Contractor and installer in {site.cityLong}.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

/* ---------- Woodstock: split hero, one reading column, form at the foot ---------- */
function ArticleHearth({ a }: { a: Article }) {
  return (
    <>
      <section className="border-b border-[var(--line)] bg-[var(--page-2)]">
        <div className="wrap grid items-center gap-8 py-8 md:py-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
          <div>
            <Crumbs items={crumbsFor(a)} />
            <p className="eyebrow mb-3 mt-3">{a.eyebrow}</p>
            <h1 className="display !text-[clamp(2rem,4.6vw,3.3rem)]">{a.h1}</h1>
            <p className="lede mt-4">{a.intro}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/contact" className="btn btn-primary">
                Get a free quote
              </Link>
              {phoneHref && (
                <a href={phoneHref} className="btn btn-ghost">
                  <Icon name="phone" size={18} /> {phoneDisplay}
                </a>
              )}
            </div>
          </div>
          <div className="photo-frame aspect-[4/3]">
            <Pic k={a.photo} sizes="(min-width: 1024px) 45vw, 100vw" priority />
          </div>
        </div>
      </section>
      <section className="section">
        <div className={`wrap ${a.kind === "hub" ? "" : "wrap-narrow"}`}>
          <Body a={a} />
        </div>
      </section>
      <section className="section section-alt border-t border-[var(--line)]">
        <div className="wrap grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <Seal size={96} />
            <h2 className="h2 mt-5">
              Ask for a price. <em>It costs nothing to know.</em>
            </h2>
            <p className="lede mt-4">
              Send the form and we will be in touch within {site.responseTime} to arrange a look at {a.city ? `your place in ${a.city.name}` : "your place"}. You get a firm number and no pressure.
            </p>
          </div>
          <QuoteForm interests={site.interests} responseTime={site.responseTime} phone={phoneDisplay} phoneHref={phoneHref} city={a.city?.name ?? site.city} variant="compact" formId="foot" />
        </div>
      </section>
    </>
  );
}

export default async function ArticlePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const a = getArticle(`/${slug.join("/")}`);
  if (!a) notFound();

  return (
    <>
      {site.layout === "aurora" ? <ArticleAurora a={a} /> : <ArticleHearth a={a} />}
      <Related a={a} />
      <CtaBand />
      <JsonLd data={breadcrumbLd(crumbsFor(a))} />
      {(a.kind === "service" || a.kind === "city") && <JsonLd data={serviceLd(a)} />}
      {(a.kind === "guide" || a.kind === "page") && <JsonLd data={articleLd(a, photo(a.photo).src)} />}
      {a.kind === "hub" && <JsonLd data={itemListLd(childrenOf(a.path))} />}
      {a.steps && a.steps.length > 0 && <JsonLd data={howToLd(a)} />}
      {a.faqs.length > 0 && <JsonLd data={faqLd(a.faqs)} />}
    </>
  );
}
