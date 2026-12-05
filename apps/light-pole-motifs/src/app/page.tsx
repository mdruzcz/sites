import Link from "next/link";
import { InfoStrip } from "@/components/chrome";
import { Arrow, CardGrid, Eyebrow, FaqSection, Headline, Photo, TextLink } from "@/components/ui";
import { allFaqs, childrenOf, faqGroups } from "@/lib/content";
import { faqLd, itemListLd, JsonLd } from "@/lib/jsonld";
import { site } from "@/lib/site";

export const revalidate = 3600;

export default function Home() {
  const h = site.home;
  const showcase = childrenOf(h.showcase.hub);
  const showcase2 = h.showcase2 ? childrenOf(h.showcase2.hub) : [];
  const places = childrenOf(h.locations.hub);
  // One question from each group first, then the rest, so the home FAQ covers every topic.
  const firsts = faqGroups.map((g) => g.items[0]).filter(Boolean);
  const faqs = [...firsts, ...allFaqs.filter((f) => !firsts.includes(f))].slice(0, h.faq.count);

  return (
    <>
      {/* Hero */}
      <section className="bg-[var(--page-2)]">
        <div className="wrap grid items-center gap-10 py-12 md:py-16 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-16 lg:py-20">
          <div>
            <Eyebrow>{h.hero.eyebrow}</Eyebrow>
            <Headline as="h1" size="h1" title={h.hero.title} accent={h.hero.accent} className="mt-6" />
            <p className="lede mt-6 max-w-xl">{h.hero.lede}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
              <Link href={h.hero.primary.href} className="btn btn-gold">
                {h.hero.primary.label} <Arrow />
              </Link>
              <TextLink href={h.hero.secondary.href} down>
                {h.hero.secondary.label}
              </TextLink>
            </div>
            <p className="mt-6 text-[0.85rem] text-[var(--muted)]">{h.hero.note}</p>
          </div>
          <figure>
            <Photo k={h.hero.photo} priority className="frame aspect-[4/5] w-full lg:aspect-[5/6]" sizes="(min-width: 1024px) 40vw, 100vw" position="center 40%" />
            <figcaption className="mt-3 text-[0.78rem] text-[var(--muted)]">{h.hero.caption}</figcaption>
          </figure>
        </div>
      </section>

      {/* Dark band */}
      <section className="on-dark">
        <div className="wrap flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between md:py-12">
          <div>
            <h2 className="display text-[2rem] md:text-[2.4rem]">
              {h.band.title} <span className="accent !inline font-normal">{h.band.accent}</span>
            </h2>
            <p className="muted mt-2 max-w-xl text-[0.95rem]">{h.band.text}</p>
          </div>
          <Link href={h.band.link.href} className="btn btn-outline-light shrink-0 self-start md:self-auto">
            {h.band.link.label} <Arrow />
          </Link>
        </div>
      </section>

      {/* Catalogue / services */}
      <section className="section">
        <div className="wrap">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              {h.showcase.eyebrow && <Eyebrow rule={false}>{h.showcase.eyebrow}</Eyebrow>}
              <Headline title={h.showcase.title} accent={h.showcase.accent} className="mt-4" />
            </div>
          </div>
          <div className="mt-10">
            <CardGrid items={showcase} cols={showcase.length % 3 === 0 ? 3 : 4} />
          </div>
          <div className="mt-6 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <p className="text-[0.8rem] text-[var(--muted)]">{h.showcase.note}</p>
            <TextLink href={h.showcase.link.href}>{h.showcase.link.label}</TextLink>
          </div>
          <JsonLd data={itemListLd(showcase)} />
        </div>
      </section>

      <InfoStrip {...h.strip} />

      {/* Numbered steps */}
      <section className="section">
        <div className="wrap">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              {h.steps.eyebrow && <Eyebrow rule={false}>{h.steps.eyebrow}</Eyebrow>}
              <Headline title={h.steps.title} accent={h.steps.accent} className="mt-4" />
              {h.steps.text && <p className="lede mt-5">{h.steps.text}</p>}
            </div>
            <TextLink href={h.steps.link.href}>{h.steps.link.label}</TextLink>
          </div>
          <ol className={`mt-12 grid gap-x-10 gap-y-10 md:grid-cols-2 ${h.steps.items.length % 4 === 0 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
            {h.steps.items.map((s, i) => (
              <li key={s.title} className="rule-top pt-6">
                <p className="numeral">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="h3 mt-4">
                  {s.href ? (
                    <Link href={s.href} className="hover:text-[var(--link)]">
                      {s.title}
                    </Link>
                  ) : (
                    s.title
                  )}
                </h3>
                <p className="mt-2.5 text-[0.98rem] text-[var(--muted)]">{s.body}</p>
              </li>
            ))}
          </ol>

          {/* Callout */}
          <div className="mt-14 border-l-4 border-[var(--gold-ink)] bg-[var(--page-2)] px-6 py-7 md:px-9">
            <p className="h3">{h.callout.title}</p>
            <dl className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {h.callout.items.map((it) => (
                <div key={it.value}>
                  <dt className="display text-[1.6rem]">{it.value}</dt>
                  <dd className="mt-1.5 text-[0.9rem] text-[var(--muted)]">{it.label}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-[0.85rem] text-[var(--muted)]">{h.callout.note}</p>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
            <Link href={site.cta.href} className="btn btn-gold">
              {site.cta.label} <Arrow />
            </Link>
            <TextLink href="/faq">Read the FAQ</TextLink>
          </div>
        </div>
      </section>

      {/* Split: photo + text */}
      <section className="section bg-[var(--page-2)]">
        <div className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
          <Photo k={h.split.photo} alt={h.split.photoAlt} className="frame aspect-[4/3] w-full" sizes="(min-width: 1024px) 45vw, 100vw" />
          <div>
            {h.split.eyebrow && <Eyebrow rule={false}>{h.split.eyebrow}</Eyebrow>}
            <Headline title={h.split.title} accent={h.split.accent} className="mt-4" />
            {h.split.paragraphs.map((p) => (
              <p key={p} className="mt-5 text-[var(--muted)]">
                {p}
              </p>
            ))}
            <div className="mt-6 flex flex-wrap gap-x-7">
              {h.split.links.map((l) => (
                <TextLink key={l.href} href={l.href}>
                  {l.label}
                </TextLink>
              ))}
            </div>
          </div>
        </div>
      </section>

      {h.showcase2 && showcase2.length > 0 && (
        <section className="section">
          <div className="wrap">
            {h.showcase2.eyebrow && <Eyebrow rule={false}>{h.showcase2.eyebrow}</Eyebrow>}
            <Headline title={h.showcase2.title} accent={h.showcase2.accent} className="mt-4" />
            {h.showcase2.text && <p className="lede mt-5 max-w-2xl">{h.showcase2.text}</p>}
            <div className="mt-10">
              <CardGrid items={showcase2} cols={3} />
            </div>
            <div className="mt-6">
              <TextLink href={h.showcase2.link.href}>{h.showcase2.link.label}</TextLink>
            </div>
          </div>
        </section>
      )}

      {/* Locations */}
      {places.length > 0 && (
        <section className="section on-dark">
          <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
            <div>
              {h.locations.eyebrow && <p className="eyebrow">{h.locations.eyebrow}</p>}
              <Headline title={h.locations.title} accent={h.locations.accent} className="mt-4" />
              {h.locations.text && <p className="muted mt-5 max-w-md">{h.locations.text}</p>}
            </div>
            <ul className="grid content-start gap-x-8 sm:grid-cols-2">
              {places.map((p) => (
                <li key={p.path} className="border-b border-[color-mix(in_srgb,var(--on-dark)_18%,transparent)]">
                  <Link href={p.path} className="flex min-h-[60px] items-center justify-between gap-4 text-[1.05rem] hover:text-[var(--gold-on-dark)]">
                    {p.city?.name ?? p.navLabel}
                    <Arrow />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <FaqSection eyebrow={h.faq.eyebrow} title={h.faq.title} accent={h.faq.accent} text={h.faq.text} items={faqs} link={{ label: "Visit the full FAQ", href: "/faq" }} />
      <JsonLd data={faqLd(faqs)} />
    </>
  );
}
