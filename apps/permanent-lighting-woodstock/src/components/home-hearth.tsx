import Link from "next/link";
import { allFaqs, childrenOf, photo } from "@/lib/content";
import { money, PRICE_ROWS } from "@/lib/pricing";
import { phoneDisplay, phoneHref, site } from "@/lib/site";
import { PhotoSwitch } from "./photo-switch";
import { QuoteForm } from "./quote-form";
import { CtaBand, FaqList, Icon, Pic, Seal, StoreButtons } from "./ui";

/** Woodstock home page: light editorial layout, quote form in the hero, alternating rows. */
export function HomeHearth() {
  const services = childrenOf("/services");
  const cities = childrenOf("/service-areas");
  const guides = childrenOf("/resources");
  const sw = (key: string, label: string, note: string, swatch: string) => {
    const p = photo(key);
    return { label, note, swatch, src: p.src, alt: p.alt, blur: p.blur };
  };

  return (
    <>
      {/* ---------- hero: copy left, quote form right ---------- */}
      <section className="relative overflow-hidden border-b border-[var(--line)]">
        <div className="wrap grid gap-10 py-10 md:py-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14 lg:py-20">
          <div>
            <p className="eyebrow mb-4">Woodstock · Ingersoll · Tillsonburg · Oxford County</p>
            <h1 className="display">
              Permanent lighting for Woodstock homes, <em>put up once and left up.</em>
            </h1>
            <p className="lede mt-5 max-w-xl">
              We are the {site.system.brand} Certified Contractor and installer for Woodstock and Oxford County. One tidy track under the eaves gives you Christmas lights, a warm white glow on ordinary evenings, and no more ladders.
            </p>
            <ul className="mt-6 grid gap-2.5 text-[1.02rem]">
              {["Fitted by a trained, certified installer, usually in one day", "Hard to spot in daylight: the track is matched to your trim", "5-year parts warranty, backed by Forever Lights"].map((t) => (
                <li key={t} className="flex items-start gap-3">
                  <Icon name="check" className="mt-1 flex-none text-[var(--accent)]" />
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {phoneHref && (
                <a href={phoneHref} className="btn btn-ghost">
                  <Icon name="phone" size={18} /> Call {phoneDisplay}
                </a>
              )}
              <Link href="/gallery" className="btn btn-ghost">
                See photos
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-[1.4fr_1fr] gap-3">
              <div className="photo-frame aspect-[4/3]">
                <Pic k="hero-warm-white-twilight" sizes="(min-width: 1024px) 34vw, 60vw" priority />
              </div>
              <div className="photo-frame aspect-auto">
                <Pic k="farmhouse-gable-dusk" sizes="(min-width: 1024px) 22vw, 40vw" priority />
              </div>
            </div>
          </div>
          <div className="lg:pt-2">
            <div className="lg:sticky lg:top-28">
              <div className="mb-4 flex items-center gap-4">
                <Seal size={76} className="flex-none" />
                <div>
                  <p className="h3">Get a free quote</p>
                  <p className="text-sm text-[var(--muted)]">We measure, you get a firm number. Reply within {site.responseTime}.</p>
                </div>
              </div>
              <QuoteForm interests={site.interests} responseTime={site.responseTime} phone={phoneDisplay} phoneHref={phoneHref} city={site.city} variant="compact" formId="hero" />
            </div>
          </div>
        </div>
      </section>

      {/* ---------- facts rail ---------- */}
      <section className="section-alt border-b border-[var(--line)]">
        <dl className="wrap grid grid-cols-2 divide-[var(--line)] md:grid-cols-4 md:divide-x">
          {[
            ["One day", "Typical install on a house"],
            ["-40 C", "Rated for an Ontario winter"],
            ["0.3 W", "Drawn by each LED point"],
            ["5 + 1 years", "Parts and workmanship warranty"],
          ].map(([big, small]) => (
            <div key={big} className="px-2 py-6 md:px-6 md:py-8">
              <dt className="text-[1.7rem] font-semibold leading-none text-[var(--link)]" style={{ fontFamily: "var(--font-head)" }}>
                {big}
              </dt>
              <dd className="mt-2 text-sm text-[var(--muted)]">{small}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ---------- day and dusk ---------- */}
      <section className="section">
        <div className="wrap grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <p className="eyebrow mb-3">The same farmhouse, twice</p>
            <h2 className="h2">
              By day you would not know it was there. <em>At dusk you cannot miss it.</em>
            </h2>
            <p className="lede mt-4">
              Tap the buttons under the photo. Both pictures are the same house on a job of ours: once in the afternoon with the lights off, once as they come on in the evening.
            </p>
            <p className="mt-4 text-[var(--muted)]">
              The track is a slim aluminum channel in a colour chosen to match the trim. It sits under the eave, the LED points face down the wall, and nothing hangs, sags or needs taking down in January.
            </p>
            <Link href="/services/permanent-lighting-installation" className="text-link mt-6 inline-flex min-h-[44px] items-center gap-2">
              How roofline lighting is installed <Icon name="arrow" size={16} />
            </Link>
          </div>
          <PhotoSwitch
            sizes="(min-width: 1024px) 55vw, 100vw"
            aspect="16 / 10"
            options={[sw("farmhouse-daytime", "Afternoon", "Afternoon, lights off", "#9ec3e6"), sw("farmhouse-gable-dusk", "Dusk", "Dusk, lights on", "#ffd9a0"), sw("farmhouse-dormer-dusk", "Garage side", "The garage dormer at dusk", "#ffe9c7")]}
          />
        </div>
      </section>

      {/* ---------- services: alternating rows ---------- */}
      <section className="section section-alt border-y border-[var(--line)]">
        <div className="wrap">
          <div className="max-w-2xl">
            <p className="eyebrow mb-3">What we install</p>
            <h2 className="h2">
              Houses first. <em>Then porches, shops and storefronts.</em>
            </h2>
          </div>
          <ol className="mt-12 grid gap-12 md:gap-16">
            {services.map((s, i) => (
              <li key={s.path} className="grid items-center gap-6 md:grid-cols-2 md:gap-12">
                <Link href={s.path} className={`photo-frame block aspect-[16/10] ${i % 2 ? "md:order-2" : ""}`} tabIndex={-1} aria-hidden>
                  <Pic k={s.photo} sizes="(min-width: 768px) 50vw, 100vw" alt="" />
                </Link>
                <div>
                  <p className="text-[2.4rem] font-semibold leading-none text-[var(--accent)] opacity-60" style={{ fontFamily: "var(--font-head)" }} aria-hidden>
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <h3 className="h2 mt-2 !text-[1.7rem]">{s.navLabel}</h3>
                  <p className="mt-3 text-[var(--muted)]">{s.intro}</p>
                  <Link href={s.path} className="text-link mt-4 inline-flex min-h-[44px] items-center gap-2">
                    More about {s.navLabel.toLowerCase()} <Icon name="arrow" size={16} />
                  </Link>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- certified ---------- */}
      <section className="on-dark section">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div>
            <Seal size={120} />
            <h2 className="h2 mt-6">
              A certified installer is the difference between lights that look built in <em>and lights that look added on.</em>
            </h2>
            <p className="lede mt-4">
              {site.system.brand} trains and certifies the people who fit its system. In Woodstock and across Oxford County, that is us.
            </p>
            <Link href="/certified-contractor" className="btn btn-primary mt-7">
              What certified means
            </Link>
          </div>
          <ul className="grid content-center gap-0 divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {[
              ["Trained by the maker", "We completed the Forever Lights installer training program before fitting a single home."],
              ["Genuine parts, supplied direct", "Track, LEDs, controllers and power supplies all come from Forever Lights."],
              ["Fitted to the standard", "Colour-matched track, even spacing, sealed connections, and power fed so the far end is as bright as the near end."],
              ["A warranty with weight behind it", "Your 5-year parts warranty is registered with, and backed by, Forever Lights."],
            ].map(([title, text]) => (
              <li key={title} className="flex gap-4 py-5">
                <Icon name="check" className="mt-1 flex-none text-[var(--accent-on-dark)]" />
                <span>
                  <strong className="block text-[1.08rem]">{title}</strong>
                  <span className="text-[var(--muted)]">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- through the year ---------- */}
      <section className="section">
        <div className="wrap">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow mb-3">Through the year</p>
            <h2 className="h2">
              Bought for Christmas. <em>Used the other eleven months too.</em>
            </h2>
            <p className="lede mt-4">Most people call us about holiday lights. Six months later the setting they use most is a quiet warm white.</p>
          </div>
          <ul className="mt-10 grid gap-px overflow-hidden rounded-[var(--radius)] border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2 lg:grid-cols-3">
            {[
              [["#c1121f", "#2d6a4f"], "December", "Red and green, or all warm white with the peaks picked out in red."],
              [["#e63946", "#ffffff"], "Canada Day", "Red and white along the eaves for the long weekend."],
              [["#f77f00", "#6a3fb5"], "Halloween", "Orange and purple, with a slow flicker for the trick-or-treaters."],
              [["#e09f3e", "#9e2a2b"], "Thanksgiving", "Amber and deep red while the leaves are down."],
              [["#3a86ff", "#ffbe0b"], "Birthdays and game days", "Their favourite colour, or the team's, for one night."],
              [["#ffd9a0", "#fff1d6"], "Every other evening", "Soft warm white from sunset to bedtime, on a schedule."],
            ].map(([colours, title, text]) => (
              <li key={title as string} className="bg-[var(--page-2)] p-6">
                <span aria-hidden className="flex gap-1.5">
                  {(colours as string[]).map((c) => (
                    <span key={c} className="h-3 w-10 rounded-full border border-black/10" style={{ background: c }} />
                  ))}
                </span>
                <h3 className="h3 mt-4">{title}</h3>
                <p className="mt-1.5 text-[0.95rem] text-[var(--muted)]">{text}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-center">
            <Link href="/resources/colour-ideas-and-holiday-calendar" className="text-link inline-flex min-h-[44px] items-center gap-2">
              A month-by-month colour calendar <Icon name="arrow" size={16} />
            </Link>
          </p>
        </div>
      </section>

      {/* ---------- app ---------- */}
      <section className="section section-alt border-y border-[var(--line)]">
        <div className="wrap grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="mx-auto grid max-w-md grid-cols-2 gap-4">
            {["app-controller", "app-schedules"].map((k, i) => (
              <div key={k} className={`overflow-hidden rounded-[22px] border border-[var(--line)] shadow-[0_30px_60px_-36px_rgba(28,39,33,0.6)] ${i ? "translate-y-8" : ""}`}>
                <Pic k={k} fill={false} sizes="(min-width: 1024px) 18vw, 44vw" className="h-auto w-full" />
              </div>
            ))}
          </div>
          <div>
            <p className="eyebrow mb-3">The {site.system.app} app</p>
            <h2 className="h2">
              You only need four buttons. <em>We show you which ones.</em>
            </h2>
            <p className="lede mt-4">
              The lights run from the {site.system.app} app on your phone. It is free on iPhone and Android. Before we leave we put it on your phone, set a schedule and make sure you are comfortable with it.
            </p>
            <dl className="mt-7 grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {[
                ["On and off", "One switch for the whole house."],
                ["Colour", "Any colour, or a true warm white."],
                ["Brightness", "Turn it down for a soft evening glow."],
                ["Schedule", "On at sunset, off at bedtime, every day."],
              ].map(([t, d]) => (
                <div key={t} className="border-l-2 border-[var(--accent)] pl-4">
                  <dt className="font-bold">{t}</dt>
                  <dd className="text-[var(--muted)]">{d}</dd>
                </div>
              ))}
            </dl>
            <StoreButtons className="mt-8" />
            <Link href="/app" className="text-link mt-4 inline-flex min-h-[44px] items-center gap-2">
              The app, explained plainly <Icon name="arrow" size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- pricing ---------- */}
      <section className="section">
        <div className="wrap wrap-narrow">
          <div className="text-center">
            <p className="eyebrow mb-3">What it costs</p>
            <h2 className="h2">
              Straight numbers, <em>before you ever call.</em>
            </h2>
            <p className="lede mt-4">Price goes by the foot of roofline we light, and the rate per foot comes down as the run gets longer. Typical installed prices, before tax:</p>
          </div>
          <div className="mt-8 overflow-x-auto rounded-[var(--radius)] border border-[var(--line)] bg-[var(--page-2)]">
            <table className="data-table">
              <caption className="sr-only">Typical installed prices for permanent lighting in Woodstock, Ontario</caption>
              <thead>
                <tr>
                  <th scope="col">Lit length</th>
                  <th scope="col">Typical installed price</th>
                  <th scope="col" className="hidden sm:table-cell">Usually covers</th>
                </tr>
              </thead>
              <tbody>
                {PRICE_ROWS.map((r) => (
                  <tr key={r.feet}>
                    <th scope="row">{r.feet} ft</th>
                    <td className="font-semibold text-[var(--link)]">
                      {money(r.low)} to {money(r.high)}
                    </td>
                    <td className="hidden text-[var(--muted)] sm:table-cell">{r.fits}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-5 text-center text-[var(--muted)]">
            Financing: {site.system.financing}.{" "}
            <Link href="/pricing" className="text-link">
              How we price a job
            </Link>
          </p>
        </div>
      </section>

      {/* ---------- towns ---------- */}
      <section className="section section-alt border-y border-[var(--line)]">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          <div>
            <p className="eyebrow mb-3">Where we go</p>
            <h2 className="h2">
              Woodstock, <em>and every concession road around it.</em>
            </h2>
            <p className="lede mt-4">In town, in the villages and out on the farm. If you are in Oxford County, you are in our area.</p>
            <div className="photo-frame mt-8 aspect-[16/10]">
              <Pic k="green-country-home" sizes="(min-width: 1024px) 40vw, 100vw" />
            </div>
          </div>
          <ul className="grid content-start gap-0 divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {cities.map((c) => (
              <li key={c.path}>
                <Link href={c.path} className="group flex min-h-[72px] items-center justify-between gap-4 py-4">
                  <span>
                    <span className="h3 block group-hover:text-[var(--link)]">Permanent lighting in {c.city?.name ?? c.navLabel}</span>
                    <span className="text-sm text-[var(--muted)]">{c.city?.drive}</span>
                  </span>
                  <Icon name="arrow" className="flex-none text-[var(--link)]" />
                </Link>
              </li>
            ))}
            <li className="py-4 text-[var(--muted)]">
              Also {site.neighbourhoods.slice(5).join(", ")} and the townships in between.{" "}
              <Link href="/service-areas" className="text-link">
                Full service area
              </Link>
            </li>
          </ul>
        </div>
      </section>

      {/* ---------- guides ---------- */}
      <section className="section">
        <div className="wrap">
          <div className="max-w-2xl">
            <p className="eyebrow mb-3">Worth a read</p>
            <h2 className="h2">
              Plain guides, <em>written for this county.</em>
            </h2>
          </div>
          <ul className="mt-8 grid gap-x-10 md:grid-cols-2">
            {guides.map((g) => (
              <li key={g.path} className="border-t border-[var(--line)]">
                <Link href={g.path} className="group flex items-start justify-between gap-4 py-5">
                  <span>
                    <span className="h3 block group-hover:text-[var(--link)]">{g.h1}</span>
                    <span className="mt-1 block text-[0.95rem] text-[var(--muted)]">{g.summary}</span>
                  </span>
                  <Icon name="arrow" className="mt-1 flex-none text-[var(--link)]" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- faq ---------- */}
      <section className="section section-alt border-t border-[var(--line)]">
        <div className="wrap wrap-narrow">
          <div className="text-center">
            <p className="eyebrow mb-3">Common questions</p>
            <h2 className="h2">Asked at the end of most driveways</h2>
          </div>
          <div className="mt-8">
            <FaqList items={allFaqs.slice(0, 7)} openFirst />
          </div>
          <p className="mt-6 text-center">
            <Link href="/faq" className="text-link inline-flex min-h-[44px] items-center gap-2">
              Every question we get asked <Icon name="arrow" size={16} />
            </Link>
          </p>
        </div>
      </section>

      <CtaBand title="Want a price for your place?" />
    </>
  );
}
