import Link from "next/link";
import Image from "next/image";
import { Photo } from "@/components/Photo";
import { QuoteForm } from "@/components/QuoteForm";
import { VideoLoop } from "@/components/VideoLoop";
import { JsonLd } from "@/components/JsonLd";
import { photo } from "@/lib/photos";
import { industries, products, services, serviceAreas, faqs } from "@/lib/content";
import { site } from "@/lib/site";

export const revalidate = 3600;

const reelVideo = {
  "@context": "https://schema.org",
  "@type": "VideoObject",
  name: "Commercial Holiday Decor — installation highlight reel",
  description:
    "Real commercial Christmas tree and holiday decor installs by Commercial Holiday Decor across Southwestern Ontario — corporate lobbies, office interiors and building entrances.",
  thumbnailUrl: [`${site.url}/images/video/reel-poster.webp`],
  uploadDate: "2026-01-05",
  contentUrl: `${site.url}/videos/reel.mp4`,
  duration: "PT25S",
  publisher: { "@type": "Organization", name: site.name, url: site.url }
};

const TRUST: { title: string; text: string; icon: string }[] = [
  { title: "One contractor", text: "Decor, install, service and takedown on one invoice", icon: "M9 12l2 2 4-4M12 3l7 3v5c0 5-3.5 8.5-7 10-3.500-1.500-7-5-7-10V6l7-3z" },
  { title: "Built commercial", text: "Steel frames and commercial LED, not retail product", icon: "M12 2l2.4 7.2H22l-6 4.5 2.300 7.300L12 16.500 5.700 21l2.300-7.300-6-4.500h7.600L12 2z" },
  { title: "Insured crews", text: "Liability and WSIB certificates before work starts", icon: "M16 11V7a4 4 0 0 0-8 0v4M5 11h14v10H5V11z" },
  { title: "Stored off-season", text: "Labelled by property, so year two installs faster", icon: "M3 9l9-6 9 6v11H3V9zm6 11v-6h6v6" }
];

const STEPS = [
  ["01", "We walk the property", "Someone stands on your site, checks sightlines from the road, finds the power and measures the frontage."],
  ["02", "You get a drawn plan", "A layout showing what goes where, plus a line-item quote covering decor, install, service and takedown."],
  ["03", "We install and maintain", "Insured crews between September and late November, then we look after it all season."],
  ["04", "We take it down", "January removal, inspection and repair, then labelled storage until next year."]
];

const WHY = [
  ["Built commercial, not retail", "Steel frames and commercial-grade LED that survive an exposed season, not big-box product that fails by mid-December."],
  ["One contractor, one invoice", "Design, supply, install, in-season service, January takedown and storage. No coordinating three vendors."],
  ["Insured & WSIB covered", "Liability and WSIB certificates on request for your vendor file, the paperwork municipalities and property managers need."],
  ["Procurement-ready", "Purchase orders, tender documentation and net terms for BIAs, municipalities and property-management portfolios."]
];

/** Bento spans for the eight sector tiles on desktop (4 columns). */
const TILE_SPAN: Record<number, string> = {
  0: "col-span-2 lg:row-span-2",
  5: "lg:col-span-2",
  7: "col-span-2 lg:col-span-1"
};

function Arrow() {
  return (
    <svg className="btn-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function HomePage() {
  const hero = photo("own-plaza-tree");
  const topFaqs = faqs.slice(0, 4);

  return (
    <>
      <JsonLd data={reelVideo} />

      {/* ---------------------------------------------------------------- Hero */}
      <section className="relative isolate flex min-h-[min(100svh,58rem)] items-end overflow-hidden bg-[var(--color-ink-deep)]">
        <Image
          src={hero.src}
          alt="Large decorated commercial Christmas tree with red ornaments and warm-white lights in a retail plaza at night"
          fill
          priority
          quality={74}
          sizes="100vw"
          placeholder="blur"
          blurDataURL={hero.blurDataURL}
          className="-z-10 object-cover object-[50%_40%]"
        />
        <div aria-hidden className="hero-scrim -z-10" />

        <div className="shell pb-10 pt-44 md:pb-14">
          <div className="grid items-end gap-10 lg:grid-cols-[1.25fr_1fr]">
            <div>
              <p className="eyebrow eyebrow-star text-[var(--color-gold-bright)]">
                Commercial &amp; municipal · Southwestern Ontario
              </p>
              <h1 className="font-display display mt-5 text-white">
                Commercial Christmas decor, installed and looked after.
              </h1>
              <p className="lead mt-6 max-w-xl text-white/85">
                Trees, wreaths, lobby decor, pole motifs and Santa sets for malls, retailers, offices,
                government buildings and downtowns. Designed for your property, installed by insured crews,
                serviced all season and taken down in January.
              </p>
              <p className="mt-5 text-xs text-white/60">Shown: decorated commercial tree at a retail plaza.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/quote" className="btn-ember group min-w-[15rem] !py-4 !text-base">
                  {site.quote.ctaLong}
                  <Arrow />
                </Link>
                <a href={site.phoneHref} className="btn-ghost-light !py-4">Call {site.phone}</a>
              </div>
            </div>

            {/* Sector shortcuts — the fastest way to the page written for the visitor. */}
            <div className="hidden sm:block lg:justify-self-end">
              <p className="eyebrow text-white/70">We decorate for</p>
              <ul className="mt-3 flex flex-wrap gap-2 lg:max-w-md lg:justify-start">
                {industries.map((i) => (
                  <li key={i.slug}>
                    <Link href={`/industries/${i.slug}`} className="chip">{i.short}</Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Trust row */}
      <section className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <ul className="shell grid grid-cols-2 gap-x-6 gap-y-8 py-9 md:grid-cols-4 md:py-11">
          {TRUST.map((t) => (
            <li key={t.title} className="flex items-start gap-3.5">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--color-green-soft)] text-[var(--color-green-text)]">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d={t.icon} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span>
                <span className="block text-sm font-bold">{t.title}</span>
                <span className="mt-1 block text-xs leading-relaxed text-[var(--color-muted)]">{t.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* ----------------------------------------------------------- Industries */}
      <section className="bg-[var(--color-bg)]">
        <div className="shell section">
          <div className="reveal flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="eyebrow eyebrow-rule text-[var(--color-gold-text)]">Who we work for</p>
              <h2 className="font-display h2-fluid mt-6">Pick your kind of property.</h2>
              <p className="lead mt-5 text-[var(--color-text-soft)]">
                A mall, a lobby, a government counter and a main street all have different rules. Each page
                covers what we install there, how we work around your hours and what the paperwork looks like.
              </p>
            </div>
            <Link href="/industries" className="btn-secondary">All industries</Link>
          </div>

          <ul className="mt-12 grid auto-rows-[13rem] grid-cols-2 gap-3 md:auto-rows-[15rem] md:gap-4 lg:grid-cols-4">
            {industries.map((ind, i) => {
              const p = photo(ind.tilePhoto);
              return (
                <li key={ind.slug} className={`reveal-sm ${TILE_SPAN[i] ?? ""}`}>
                  <Link href={`/industries/${ind.slug}`} className="tile group h-full">
                    <Image
                      src={p.src}
                      alt={`${p.alt} — holiday decor for ${ind.short.toLowerCase()}`}
                      fill
                      sizes={i === 0 ? "(max-width: 1024px) 100vw, 600px" : "(max-width: 1024px) 50vw, 300px"}
                      placeholder="blur"
                      blurDataURL={p.blurDataURL}
                      className="-z-10 object-cover"
                    />
                    <span aria-hidden className="photo-scrim-soft -z-10" />
                    <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 md:p-5">
                      <span className={`font-display text-white ${i === 0 ? "text-xl md:text-3xl" : "text-base md:text-lg"}`}>
                        {ind.name}
                      </span>
                      <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-[var(--color-ink)] transition group-hover:bg-[var(--color-ember)] group-hover:text-white">
                        <Arrow />
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------------------- Products */}
      <section className="bg-[var(--color-bg-tint)]">
        <div className="shell section">
          <div className="reveal flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="eyebrow eyebrow-rule text-[var(--color-gold-text)]">What we build</p>
              <h2 className="font-display h2-fluid mt-6">Ten product lines, one contractor.</h2>
              <p className="lead mt-5 text-[var(--color-text-soft)]">
                Everything is sized on site. A wreath that works on a house disappears on a building front,
                and a tree that suits a lobby looks lost in a civic square, so we measure before we quote.
              </p>
            </div>
            <Link href="/products" className="btn-secondary">Full catalogue</Link>
          </div>

          <ul className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-5">
            {products.map((p) => (
              <li key={p.slug} className="reveal-sm">
                <Link href={`/products/${p.slug}`} className="card group flex h-full flex-col overflow-hidden">
                  <Photo
                    name={p.scenePhoto}
                    ratio="aspect-[4/3]"
                    sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 230px"
                    className="[&_img]:transition [&_img]:duration-700 group-hover:[&_img]:scale-105"
                  />
                  <span className="flex flex-1 flex-col p-4">
                    <span className="font-display text-[0.95rem] leading-snug">{p.name}</span>
                    <span className="mt-1.5 text-xs leading-relaxed text-[var(--color-muted)]">{p.eyebrow}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* --------------------------------------------------------- Video showcase */}
      <section className="bg-[var(--color-surface)]">
        <div className="shell section">
          <div className="grid items-center gap-12 lg:grid-cols-[1fr_auto] lg:gap-20">
            <div className="reveal order-2 lg:order-1">
              <p className="eyebrow eyebrow-rule text-[var(--color-gold-text)]">On real properties</p>
              <h2 className="font-display h2-fluid mt-6">See our own installs, not a catalogue.</h2>
              <p className="lead mt-6 text-[var(--color-text-soft)]">
                Corporate lobbies, office interiors and building entrances we decorated across Southwestern
                Ontario. The real trees, the real ribbon work, the real install.
              </p>
              <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                {[
                  "Commercial trees to 100 ft",
                  "Custom ribbon & ornament work",
                  "Installed by insured crews",
                  "Serviced & stored off-season"
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2.5 text-sm text-[var(--color-text-soft)]">
                    <svg className="mt-0.5 size-4 shrink-0 text-[var(--color-green-text)]" viewBox="0 0 24 24" fill="none" aria-hidden>
                      <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {t}
                  </li>
                ))}
              </ul>
              <div className="mt-10 flex flex-wrap gap-4">
                <Link href="/quote" className="btn-ember group">
                  {site.quote.ctaLong}
                  <Arrow />
                </Link>
                <Link href="/gallery" className="btn-secondary">See the gallery</Link>
              </div>
            </div>

            <div className="reveal order-1 mx-auto w-full max-w-[320px] lg:order-2">
              <div className="rounded-[2rem] border border-[var(--color-border)] bg-[var(--color-ink-deep)] p-2.5 shadow-[var(--shadow-xl)]">
                <VideoLoop
                  src="/videos/reel.mp4"
                  poster="/images/video/reel-poster.webp"
                  className="aspect-[9/16] w-full rounded-[1.5rem] object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------------- Process */}
      <section className="bg-[var(--color-ink-deep)]">
        <div className="shell section">
          <div className="reveal max-w-2xl">
            <p className="eyebrow eyebrow-rule text-[var(--color-gold-bright)]">How it works</p>
            <h2 className="font-display h2-fluid mt-6 text-white">From site walk to January takedown.</h2>
          </div>
          <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([n, t, d]) => (
              <li key={n} className="reveal-sm rounded-[var(--radius-lg)] border border-white/10 bg-white/[0.05] p-7">
                <span className="font-display text-3xl text-[var(--color-gold-bright)]">{n}</span>
                <h3 className="font-display mt-4 text-lg text-white">{t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/70">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* -------------------------------------------------------- Why commercial */}
      <section className="bg-[var(--color-bg)]">
        <div className="shell section">
          <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-20">
            <div className="reveal">
              <Photo
                name="own-install-atrium"
                alt="Commercial Holiday Decor installer decorating a large Christmas tree in a marble office tower atrium"
                ratio="aspect-[4/5]"
                sizes="(max-width: 1024px) 100vw, 480px"
                rounded="rounded-[var(--radius-xl)]"
              />
            </div>
            <div className="reveal">
              <p className="eyebrow eyebrow-rule text-[var(--color-gold-text)]">Why us</p>
              <h2 className="font-display h2-fluid mt-6">Built for commercial &amp; municipal properties.</h2>
              <p className="lead mt-6 text-[var(--color-text-soft)]">
                We do not do houses. Everything is engineered, insured and scheduled for properties where the
                decor has to survive weather, meet insurance requirements and go up without disrupting trading.
              </p>
              <dl className="mt-9 grid gap-x-8 gap-y-7 sm:grid-cols-2">
                {WHY.map(([t, d]) => (
                  <div key={t}>
                    <dt className="flex items-start gap-2.5 font-display text-lg">
                      <svg className="mt-1 size-4 shrink-0 text-[var(--color-green-text)]" viewBox="0 0 24 24" fill="none" aria-hidden>
                        <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      {t}
                    </dt>
                    <dd className="mt-2 pl-[1.625rem] text-sm leading-relaxed text-[var(--color-text-soft)]">{d}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- Services */}
      <section className="bg-[var(--color-surface)]">
        <div className="shell section">
          <div className="grid gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-20">
            <div className="reveal">
              <p className="eyebrow eyebrow-rule text-[var(--color-gold-text)]">What is included</p>
              <h2 className="font-display h2-fluid mt-6">One contract, the whole season.</h2>
              <dl className="mt-10 space-y-7">
                {services.map((s) => (
                  <div key={s.slug} className="border-l-2 border-[var(--color-gold)] pl-5">
                    <dt className="font-display text-lg">{s.name}</dt>
                    <dd className="mt-2 text-sm leading-relaxed text-[var(--color-text-soft)]">{s.summary}</dd>
                  </div>
                ))}
              </dl>
              <Link href="/installation" className="btn-secondary mt-10">More on installation</Link>
            </div>
            <div className="reveal">
              <Photo
                name="own-cone-trees"
                ratio="aspect-[4/3]"
                sizes="(max-width: 1024px) 100vw, 520px"
                rounded="rounded-[var(--radius-xl)]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- Service areas */}
      <section className="bg-[var(--color-bg-tint)]">
        <div className="shell section">
          <div className="grid gap-10 lg:grid-cols-[1.3fr_0.7fr] lg:gap-16">
            <div className="reveal">
              <p className="eyebrow eyebrow-rule text-[var(--color-gold-text)]">Where we work</p>
              <h2 className="font-display h2-fluid mt-6">Across Southwestern Ontario.</h2>
              <p className="lead mt-6 max-w-2xl text-[var(--color-text-soft)]">
                Crews run out of our Thamesford shop, between London and Woodstock, and cover the region from
                Windsor to Guelph. If you are just outside the list, ask. We usually can.
              </p>
              <ul className="mt-9 flex flex-wrap gap-2.5">
                {serviceAreas.map((a) => (
                  <li key={a.slug}>
                    <Link
                      href={`/service-areas/${a.slug}`}
                      className="inline-flex min-h-11 items-center rounded-full border border-[var(--color-border)] bg-white px-4 text-sm font-medium text-[var(--color-text-soft)] transition hover:border-[var(--color-green)] hover:text-[var(--color-green-text)]"
                    >
                      {a.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <address className="reveal panel self-start p-7 not-italic">
              <p className="eyebrow text-[var(--color-muted)]">Shop &amp; office</p>
              <p className="font-display mt-3 text-xl">{site.address.street}</p>
              <p className="mt-1 text-[var(--color-text-soft)]">
                {site.address.city}, {site.address.region} {site.address.postalCode}
              </p>
              <p className="mt-5 text-sm text-[var(--color-text-soft)]">{site.hours}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href={site.phoneHref} className="btn-primary">Call {site.phone}</a>
                <a href={site.mapLink} target="_blank" rel="noopener noreferrer" className="btn-secondary">Directions</a>
              </div>
            </address>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- FAQ teaser */}
      <section className="bg-[var(--color-bg)]">
        <div className="shell section">
          <div className="reveal max-w-2xl">
            <p className="eyebrow eyebrow-rule text-[var(--color-gold-text)]">Good to know</p>
            <h2 className="font-display h2-fluid mt-6">Questions we get asked first.</h2>
          </div>
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {topFaqs.map((f) => (
              <div key={f.q} className="reveal-sm panel p-7">
                <h3 className="font-display text-lg">{f.q}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-soft)]">{f.a}</p>
              </div>
            ))}
          </div>
          <Link href="/faq" className="btn-secondary mt-10">Read all FAQs</Link>
        </div>
      </section>

      {/* ----------------------------------------------------------------- Quote */}
      <section id="quote" className="bg-[var(--color-ink-deep)]">
        <div className="shell section">
          <div className="grid gap-14 lg:grid-cols-[1fr_1fr] lg:gap-20">
            <div>
              <p className="eyebrow eyebrow-star text-[var(--color-gold-bright)]">{site.quote.promise}</p>
              <h2 className="font-display h2-fluid mt-5 text-white">Tell us about the property.</h2>
              <p className="lead mt-6 max-w-md text-white/75">{site.quote.detail}</p>
              <div className="mt-10 space-y-3 text-sm text-white/60">
                <p>Book by {site.season.bookingOpens} for a same-season install.</p>
                <p>
                  Prefer to talk?{" "}
                  <a href={site.phoneHref} className="font-semibold text-[var(--color-gold-bright)] hover:underline">
                    {site.phone}
                  </a>
                </p>
              </div>
            </div>
            <div className="rounded-[var(--radius-xl)] bg-white p-7 shadow-[var(--shadow-xl)] md:p-10">
              <QuoteForm source="home" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
