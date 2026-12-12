import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import { getCities, getFaqGroups, getOccasions, getPhoto, getPhotos, getTestimonials } from "@/lib/content";
import { JsonLd, faqSchema, localBusinessSchema } from "@/lib/jsonld";
import { Icon } from "@/components/Icons";
import { SectionHeading, FeatureGrid, FaqList, CityChips, IconTile } from "@/components/ui";
import { AiPreviewButton } from "@/components/AiPreviewProvider";
import { AiPreviewForm } from "@/components/AiPreviewForm";
import { SceneSwitcher, type Scene } from "@/components/SceneSwitcher";
import { cad, estimateFor, rangeText } from "@/lib/estimate";
import { ProcessTimeline, Testimonials, ClosingForm, SplitFeature } from "@/components/sections";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Permanent Outdoor LED Lighting in Ontario | Celebrate Lighting",
  description:
    "Permanent roofline LED lighting and seasonal C9 Christmas lights across Southwestern Ontario. Free on-site demo and free AI preview of your home. Woodstock, London, Kitchener-Waterloo, Guelph, Brantford.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Permanent Outdoor LED Lighting in Ontario | Celebrate Lighting",
    description: "See permanent lighting lit up on your own home before you pay. Free on-site demo, free AI preview, lifetime warranty.",
    url: site.url,
    images: [{ url: "/images/gallery/rainbow-permanent-roofline-lights-two-storey-stone-and-siding-home.jpg", alt: "Permanent roofline lighting on an Ontario home" }],
  },
  twitter: { card: "summary_large_image", title: "Permanent Outdoor LED Lighting in Ontario | Celebrate Lighting", description: "Free on-site demo and free AI preview of your home. Lifetime warranty." },
};

const homeFaqs = [
  { question: "What is permanent outdoor lighting?", answer: "A colour-matched aluminum track with individually controlled LEDs, fitted into your soffit and fascia once and left up year-round. You control colours, scenes and schedules from an app. Warm white on a normal night, holiday colours when you want them, with nothing to hang or take down." },
  { question: "How much does permanent lighting cost in Ontario?", answer: `Roofline footage drives the price. As a starting point, 50 ft of roofline runs about ${rangeText(estimateFor(50))} installed, 100 ft about ${rangeText(estimateFor(100))} and 200 ft about ${rangeText(estimateFor(200))}, with peaks and storeys also playing a part. Use the instant estimator on this page for your footage; you get an itemized quote at your free on-site demo before you commit to anything.` },
  { question: "What happens at the free on-site demo?", answer: site.demo.detail },
  { question: "What is the free AI home preview?", answer: `${site.aiPreview.detail} It arrives by email ${site.aiPreview.turnaround}.` },
  { question: "Do you still install traditional Christmas lights?", answer: "Yes. Our seasonal C9 service installs classic big-bulb Christmas lights in October and November, services them through the season and takes them down in January. You can rent the lights or buy them. Book before September 30 for the best dates and pricing." },
  { question: "Where do you install?", answer: `We're based in Woodstock and serve Southwestern Ontario within about 90 minutes, including ${site.serviceAreas.slice(1, 9).join(", ")} and the towns in between.` },
];

export default function HomePage() {
  // One real house, four scenes shot from the same spot (see SceneSwitcher).
  const scenes: Scene[] = [
    { label: "Every night", sub: "Warm white", swatch: "linear-gradient(135deg, #ffe2b0, #f2b35c)", photo: getPhoto("warm-white-permanent-roofline-lights-brick-home-garage-gable") },
    { label: "Holidays", sub: "Rainbow", swatch: "conic-gradient(#ef4444, #f97316, #f2b705, #22c55e, #14b3a2, #3b82f6, #8b5cf6, #ec4899, #ef4444)", photo: getPhoto("rainbow-permanent-roofline-lights-brick-home-garage-gable") },
    { label: "Party", sub: "Purple & teal", swatch: "linear-gradient(135deg, #8b5cf6, #14b3a2)", photo: getPhoto("purple-and-teal-permanent-roofline-lights-brick-home-garage-gable") },
    { label: "Crisp", sub: "Cool white", swatch: "linear-gradient(135deg, #ffffff, #cfe1ff)", photo: getPhoto("cool-white-permanent-roofline-lights-brick-home-garage-gable") },
  ];
  // Real testimonials from src/content/testimonials.json only: featured ones
  // up top, the rest further down. Both sections hide when empty.
  const allReviews = getTestimonials();
  const topReviews = allReviews.filter((t) => t.featured).slice(0, 3);
  const moreReviews = allReviews.filter((t) => !topReviews.includes(t)).slice(0, 4);
  const cities = getCities();
  const occasions = getOccasions();
  const photos = getPhotos();
  const teaser = [
    getPhoto("cool-white-permanent-roofline-lights-stone-home-wraparound-porch"),
    getPhoto("red-green-white-permanent-roofline-lights-stone-home-steep-gables"),
    getPhoto("white-permanent-roofline-lights-modern-flat-roof-home"),
    getPhoto("rainbow-gradient-permanent-roofline-lights-dark-siding-bungalow"),
    getPhoto("warm-white-permanent-roofline-lights-brick-home-garage-gable"),
  ];
  const lineCards = [
    { title: "Permanent Lighting", href: "/permanent-lighting", photo: getPhoto("warm-white-permanent-roofline-lights-two-storey-home-covered-porch"), body: "Colour-matched LED track installed in your soffit once. 16 million colours, app control, lifetime warranty.", bullets: ["Roofline, peaks & gables", "Warm white every day, colour for every holiday", "Free on-site demo first"] },
    { title: "Seasonal C9 Christmas Lights", href: "/seasonal-lighting", photo: getPhoto("red-white-green-permanent-christmas-roofline-lights-blue-two-storey"), body: "The classic big-bulb look, custom-fit to your roofline, hung in the fall and removed in January.", bullets: ["Install, service, takedown", "Rent the lights or buy them", "Early-bird pricing before Sept 30"], gold: true },
    { title: "Commercial Lighting", href: "/commercial", photo: getPhoto("purple-and-teal-permanent-roofline-lights-commercial-building"), body: "Storefronts, plazas, churches and municipal buildings. Brand colours year-round, civic colours on demand.", bullets: ["Insured, WSIB covered", "Off-hours installation", "Written specs for tender"] },
  ];
  const faqForSchema = [...homeFaqs, ...getFaqGroups().flatMap((g) => g.items).slice(0, 6)];

  return (
    <>
      <JsonLd data={[localBusinessSchema(getTestimonials()), faqSchema(faqForSchema)]} />

      {/* ---------- Hero: same house, every scene ---------- */}
      <section className="relative overflow-hidden" style={{ background: "linear-gradient(180deg, var(--surface) 0%, #fff 100%)" }}>
        <div className="party-strip h-1" aria-hidden="true" />
        <div className="wrap relative py-10 md:py-16 lg:py-20 grid lg:grid-cols-2 gap-8 lg:gap-14 items-center">
          <div className="max-w-xl">
            <span className="pill pill-party mb-4"><Icon.Sparkle width={14} height={14} /> Your house, every celebration</span>
            <h1 className="font-display text-[2.35rem] sm:text-5xl lg:text-[3.4rem] leading-[1.05] text-ink text-balance">
              Permanent roofline lighting for <span className="party-text">every celebration</span> on your calendar.
            </h1>
            <p className="mt-4 text-lg text-body leading-relaxed">
              Halloween, Christmas, Canada Day, game nights and birthdays, then warm white every other night of the year. One colour-matched track hidden in your soffit, every scene from your phone.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <a href="#instant-price" className="btn btn-primary btn-lg"><Icon.Ruler width={18} height={18} /> Get my instant price</a>
              <AiPreviewButton className="btn btn-outline btn-lg">See my house lit up, free</AiPreviewButton>
            </div>
            <p className="mt-3 text-sm text-[var(--muted-2)]">
              Prefer to see it for real? <Link href="/contact" className="font-bold text-[var(--accent-ink)] underline underline-offset-2">{site.demo.cta}</Link> and we light up a sample on your house.
            </p>
            <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-2 text-sm font-semibold text-body">
              {[
                [<Icon.Shield key="s" width={16} height={16} />, "Lifetime warranty"],
                [<Icon.Snow key="w" width={16} height={16} />, "Rated to −40°C"],
                [<Icon.Palette key="p" width={16} height={16} />, "16M+ colours"],
                [<Icon.Pin key="l" width={16} height={16} />, "Woodstock based"],
              ].map(([icon, label]) => (
                <li key={String(label)} className="flex items-center gap-2"><span className="text-[var(--accent-ink)]">{icon}</span>{label}</li>
              ))}
            </ul>
          </div>
          <SceneSwitcher scenes={scenes} />
        </div>
      </section>

      {/* ---------- Real reviews, right under the hero ---------- */}
      {topReviews.length > 0 && (
        <section aria-labelledby="home-reviews" className="py-8 md:py-10 border-b" style={{ background: "#fff", borderColor: "var(--border)" }}>
          <div className="wrap">
            <div className="flex items-end justify-between gap-4 mb-4">
              <h2 id="home-reviews" className="font-bold text-ink text-lg md:text-xl">From homeowners we’ve lit up</h2>
              <Link href="/reviews" className="shrink-0 inline-flex items-center gap-1 text-sm font-bold text-[var(--accent-ink)] min-h-[44px]">All reviews <Icon.Arrow width={14} height={14} /></Link>
            </div>
            <div className="review-rail">
              {topReviews.map((t) => (
                <figure key={t.author + t.location} className="card card-static p-5 flex flex-col">
                  <div className="flex gap-0.5 text-[var(--gold-ink)] mb-2" role="img" aria-label={`${t.rating} out of 5 stars`}>
                    {Array.from({ length: t.rating }).map((_, i) => <Icon.Star key={i} width={15} height={15} />)}
                  </div>
                  <blockquote className="text-body leading-relaxed text-[0.93rem] flex-1">“{t.quote}”</blockquote>
                  <figcaption className="mt-3 text-sm"><span className="font-bold text-ink">{t.author}</span> <span className="text-[var(--muted)]">· {t.location}</span></figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- Price + picture ---------- */}
      <section id="instant-price" className="section scroll-mt-24 lg:scroll-mt-36" style={{ background: "var(--surface)" }}>
        <div className="wrap grid lg:grid-cols-[0.9fr_1.1fr] lg:grid-rows-[auto_1fr] gap-x-14 gap-y-8 items-start">
          <div>
            <span className="pill mb-4"><Icon.Ruler width={14} height={14} /> Instant price + free AI preview</span>
            <h2 className="font-display text-3xl md:text-[2.4rem] leading-[1.1] text-ink text-balance">Your price in seconds. Your own house, lit up, by email.</h2>
            <p className="mt-4 text-[var(--muted-2)] leading-relaxed">
              Slide to your roofline length for an installed price range. Add a photo of your home and we’ll email back an AI preview of it lit up {site.aiPreview.turnaround}. All we need is your name and a phone number or email.
            </p>
          </div>
          <div className="card-light p-5 sm:p-7 lg:col-start-2 lg:row-start-1 lg:row-span-2">
            <AiPreviewForm formId="home_price" lead="price" />
          </div>
          <div>
            <ol className="space-y-3">
              {[
                ["Slide to your footage", "Roughly the length of eaves and peaks you want lit. A best guess is fine."],
                ["Add a photo (optional)", "Front of the house from the street. We send it back lit up in the colours you pick."],
                ["See it for real", "At the free on-site demo we measure, confirm the exact price and light a live sample on your house."],
              ].map(([t, b], i) => (
                <li key={t} className="flex gap-4">
                  <span className="timeline-dot !w-9 !h-9 text-sm shrink-0 !shadow-none">{i + 1}</span>
                  <div><p className="font-bold text-ink">{t}</p><p className="text-sm text-[var(--muted-2)]">{b}</p></div>
                </li>
              ))}
            </ol>
            <div className="mt-6 card card-static overflow-hidden">
              <table className="w-full text-sm">
                <caption className="text-left px-4 pt-3 pb-1 text-xs font-bold uppercase tracking-[0.12em] text-[var(--muted-2)]">Typical installed ranges (CAD)</caption>
                <tbody>
                  {site.pricing.tiers.map((t) => (
                    <tr key={t.ft} className="border-t" style={{ borderColor: "var(--border)" }}>
                      <th scope="row" className="text-left font-semibold text-ink px-4 py-2">{t.ft} ft of roofline</th>
                      <td className="text-right font-bold text-ink px-4 py-2">{cad(t.low)}–{cad(t.high)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="px-4 pb-3 pt-1 text-xs text-[var(--muted-2)]">Longer rooflines add about {cad(site.pricing.perFtAbove)}/ft. {site.pricing.note}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Trust bar ---------- */}
      <section className="border-y" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="wrap py-8 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:divide-x lg:divide-[var(--border)]">
          {[
            { icon: <Icon.Home />, title: "Free on-site demo", body: "A live sample lit on your actual house before you decide." },
            { icon: <Icon.Snow />, title: "Ontario winter rated", body: "IP67 sealed and cold-rated to −40°C. Built for lake-effect snow." },
            { icon: <Icon.App />, title: "App controlled", body: "16M+ colours, scenes, schedules and zones from your phone." },
            { icon: <Icon.Shield />, title: "Lifetime warranty", body: "Parts, hardware and workmanship, in writing." },
          ].map((t) => (
            <div key={t.title} className="flex flex-col items-center text-center px-2">
              <IconTile className="mb-3">{t.icon}</IconTile>
              <h3 className="font-bold text-ink">{t.title}</h3>
              <p className="mt-1 text-xs md:text-sm text-[var(--muted)] leading-snug">{t.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Services ---------- */}
      <section className="section" style={{ background: "var(--bg)" }}>
        <div className="wrap">
          <SectionHeading eyebrow="Our services" title="Lighting Solutions" sub="Permanent for every night of the year, seasonal for the classic Christmas look, commercial for your business." />
          <div className="grid md:grid-cols-3 gap-5">
            {lineCards.map((c) => (
              <Link key={c.href} href={c.href} className="card card-lift overflow-hidden flex flex-col group">
                <div className="relative aspect-[4/3]">
                  <Image src={c.photo.src} alt={c.photo.alt} fill sizes="(max-width: 768px) 100vw, 33vw" placeholder="blur" blurDataURL={c.photo.blurDataURL} className="object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="font-bold text-xl text-ink">{c.title}</h3>
                  <p className="mt-2 text-sm text-[var(--muted)] leading-relaxed">{c.body}</p>
                  <ul className="mt-4 space-y-1.5 text-sm text-body">
                    {c.bullets.map((b) => (
                      <li key={b} className="flex items-center gap-2"><Icon.Check width={14} height={14} className={c.gold ? "text-[var(--gold-ink)]" : "text-[var(--accent-ink)]"} /> {b}</li>
                    ))}
                  </ul>
                  <span className={`mt-5 inline-flex items-center gap-1 text-sm font-bold ${c.gold ? "text-[var(--gold-ink)]" : "text-[var(--accent-ink)]"}`}>Learn more <Icon.Arrow width={16} height={16} /></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Why us ---------- */}
      <section className="section" style={{ background: "var(--surface)" }}>
        <div className="wrap">
          <SectionHeading eyebrow="Why Celebrate Lighting" title="Your Local Lighting Partner" sub="Premium product, careful installation, and a team in Woodstock you can actually reach." />
          <FeatureGrid
            items={[
              { icon: <Icon.Eye />, title: "Try before you buy", body: "The free on-site demo is the whole point. You see your own home lit up, at night, before you spend anything." },
              { icon: <Icon.Pin />, title: "Local, Oxford County based", body: "Our crews know the homes from London to Guelph, and the weather they have to survive." },
              { icon: <Icon.Ruler />, title: "End-to-end service", body: "Measure, colour-match, install, app setup and training. One team from start to finish." },
              { icon: <Icon.Shield />, title: "Guaranteed for life", body: "LED modules, mounting hardware and our workmanship, covered for as long as you own the home." },
            ]}
          />
        </div>
      </section>

      {/* ---------- Process ---------- */}
      <ProcessTimeline
        steps={[
          { title: "Free consultation", desc: "Call or send the form. We ring back within 24 hours and set a time, evenings included." },
          { title: "On-site demo", desc: "We measure your rooflines, colour-match your soffit and mount a live sample. You see it lit on your house.", highlight: "The free part" },
          { title: "Itemized quote", desc: "A clear, written price before we leave. No pressure to sign on the spot." },
          { title: "Installation", desc: "Usually one to two days. Concealed cable routing, no roof penetration, clean finish." },
          { title: "App setup & support", desc: "We configure scenes and schedules, walk you through the app, and back it all for life." },
        ]}
      />

      {/* ---------- Soffit split ---------- */}
      <SplitFeature
        eyebrow="Discreet by day. Brilliant by night."
        title={<>Installed in Your Soffit. <span className="text-[var(--accent-ink)]">Built to Disappear.</span></>}
        body="We take a physical colour sample of your soffit and fascia and match the aluminum track to it, so the housing sits inside the trim line. Most visitors never notice it until the lights come on. Everything is IP67 sealed, UV-rated and cold-rated to −40°C, and nothing is screwed through your shingles."
        bullets={[
          { icon: <Icon.Eye width={18} height={18} />, label: "Virtually invisible by day" },
          { icon: <Icon.Palette width={18} height={18} />, label: "16M+ colours & patterns" },
          { icon: <Icon.App width={18} height={18} />, label: "App controlled" },
          { icon: <Icon.Snow width={18} height={18} />, label: "Weatherproof to −40°C" },
        ]}
        photoNeedle="daytime-colour-matched-permanent-light-track-in-white-soffit"
        cta={{ label: "How permanent lighting works", href: "/permanent-lighting" }}
      />

      {/* ---------- Gallery teaser ---------- */}
      <section className="section" style={{ background: "var(--surface)" }}>
        <div className="wrap grid lg:grid-cols-[0.8fr_1.6fr] gap-10 items-center">
          <div>
            <h2 className="font-display text-3xl md:text-[2.6rem] leading-[1.05] text-ink">Beautiful Homes.<br />Happy Clients.</h2>
            <p className="mt-4 text-[var(--muted)] leading-relaxed">Browse permanent roofline installations in every colour, from everyday warm white to full holiday scenes. {photos.length} photos and counting.</p>
            <Link href="/gallery" className="btn btn-primary mt-6">View gallery <Icon.Arrow width={16} height={16} /></Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {teaser.map((p, i) => (
              <Link key={p.src} href="/gallery" className={`relative aspect-[4/3] rounded-2xl overflow-hidden border border-[var(--border)] group ${i === 0 ? "md:col-span-2 md:row-span-2 md:aspect-auto" : ""}`}>
                <Image src={p.src} alt={p.alt} fill sizes="(max-width: 768px) 50vw, 33vw" placeholder="blur" blurDataURL={p.blurDataURL} className="object-cover transition-transform duration-500 group-hover:scale-105" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {moreReviews.length > 0 && <Testimonials items={moreReviews} />}

      {/* ---------- Occasions ---------- */}
      <section className="section" style={{ background: "var(--bg)" }}>
        <div className="wrap">
          <SectionHeading eyebrow="One system, every occasion" title="Lights for Every Holiday, Game and Party" sub="Pre-built scenes for the whole calendar. Change the entire house in about five seconds." />
          <div className="flex flex-wrap justify-center gap-2">
            {occasions.map((o) => (
              <Link key={o.slug} href={`/occasions/${o.slug}`} className="chip">{o.name}</Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Service area ---------- */}
      <section className="section" style={{ background: "var(--surface)" }}>
        <div className="wrap grid lg:grid-cols-[1fr_1.3fr] gap-10 items-center">
          <div>
            <span className="pill mb-4">Where we work</span>
            <h2 className="font-display text-3xl md:text-[2.4rem] leading-[1.1] text-ink">Proudly Serving Southwestern Ontario</h2>
            <p className="mt-4 text-[var(--muted)] leading-relaxed">Based at {site.addressLine}, we install permanent and seasonal lighting across Oxford County and the surrounding region, within roughly 90 minutes of home.</p>
            <Link href="/service-areas" className="btn btn-outline mt-6">All service areas <Icon.Arrow width={16} height={16} /></Link>
          </div>
          <CityChips cities={cities} basePath="/service-areas" />
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="section" style={{ background: "var(--bg)" }}>
        <div className="wrap max-w-4xl">
          <SectionHeading eyebrow="Got questions?" title="Frequently Asked Questions" />
          <FaqList items={homeFaqs} name="home-faq" />
          <div className="text-center mt-8"><Link href="/faq" className="btn btn-outline btn-sm">All 40 questions answered <Icon.Arrow width={14} height={14} /></Link></div>
        </div>
      </section>

      <ClosingForm />
    </>
  );
}
