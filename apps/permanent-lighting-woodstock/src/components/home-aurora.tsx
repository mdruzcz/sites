import Link from "next/link";
import { allFaqs, childrenOf, photo } from "@/lib/content";
import { money, PRICE_ROWS } from "@/lib/pricing";
import { phoneDisplay, phoneHref, site } from "@/lib/site";
import { PhotoSwitch } from "./photo-switch";
import { QuoteForm } from "./quote-form";
import { CtaBand, FaqList, Icon, Pic, Seal, SectionHead, StoreButtons } from "./ui";

/** London home page: full-bleed dusk hero under the floating nav, bento grid, dark throughout. */
export function HomeAurora() {
  const services = childrenOf("/services");
  const cities = childrenOf("/service-areas");
  const guides = childrenOf("/resources").slice(0, 3);
  const sw = (key: string, label: string, note: string, swatch: string) => {
    const p = photo(key);
    return { label, note, swatch, src: p.src, alt: p.alt, blur: p.blur };
  };

  return (
    <>
      {/* ---------- hero ---------- */}
      <section className="relative isolate flex min-h-[92svh] items-end overflow-hidden">
        <Pic k="hero-magenta-gable" sizes="100vw" priority className="-z-20" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(7,11,26,0.55)_0%,rgba(7,11,26,0.15)_32%,rgba(7,11,26,0.82)_72%,#070b1a_100%)]" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(7,11,26,0.82)_0%,rgba(7,11,26,0.62)_38%,rgba(7,11,26,0.12)_72%,rgba(7,11,26,0)_100%)]" />
        <div className="wrap pb-10 pt-40 md:pb-14">
          <p className="eyebrow mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/40 px-4 py-2">
            <Icon name="shield" size={15} /> {site.system.brand} Certified Contractor · {site.cityLong}
          </p>
          <h1 className="display max-w-4xl">
            Permanent lighting in London, installed by a <em>certified contractor.</em>
          </h1>
          <p className="lede mt-5 max-w-2xl text-white/85">
            A slim, colour-matched LED track goes under your roofline once. After that, every colour, every holiday and every evening is a tap on your phone. Most London homes are finished in a day.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/contact" className="btn btn-primary">
              Get a free quote <Icon name="arrow" size={18} />
            </Link>
            <Link href="/pricing" className="btn btn-ghost bg-black/30">
              See typical prices
            </Link>
          </div>

          <ul className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              ["16 million", "colours, plus a true warm white"],
              ["1 day", "is all most installs take"],
              ["5 years", "parts warranty, 1 year workmanship"],
              ["50,000 hrs", "rated LED life, built for -40 C"],
            ].map(([big, small]) => (
              <li key={big} className="rounded-[18px] border border-white/15 bg-[rgba(9,13,32,0.72)] p-4">
                <p className="text-[1.45rem] font-bold leading-none tracking-tight text-[var(--accent)]" style={{ fontFamily: "var(--font-head)" }}>
                  {big}
                </p>
                <p className="mt-1.5 text-sm text-[var(--muted)]">{small}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- certified ---------- */}
      <section className="section relative overflow-hidden">
        <span className="glow" style={{ background: "var(--accent-2)", width: 480, height: 480, right: "-12%", top: "-10%" }} />
        <div className="wrap relative grid items-center gap-10 lg:grid-cols-[auto_1fr] lg:gap-16">
          <div className="flex justify-center">
            <Seal size={210} />
          </div>
          <div>
            <p className="eyebrow mb-3">What certified means</p>
            <h2 className="h2 max-w-2xl">
              Trained on the {site.system.brand} system, supplied direct, and <em>backed by its warranty.</em>
            </h2>
            <p className="lede mt-4 max-w-2xl">
              Permanent lighting is only as good as the install. A certified contractor is trained by {site.system.brand}, uses its genuine track, LEDs and controllers, and registers your warranty with the company that makes the system.
            </p>
            <ul className="mt-7 grid gap-3 sm:grid-cols-2">
              {[
                "Completed the Forever Lights installer training program",
                "Genuine track, LEDs, controllers and power supplies",
                "Colour-matched track, even spacing, sealed connections",
                "Warranty registered with and backed by Forever Lights",
              ].map((t) => (
                <li key={t} className="card flex items-start gap-3 p-4 text-[0.98rem]">
                  <Icon name="check" className="mt-0.5 flex-none text-[var(--accent)]" />
                  {t}
                </li>
              ))}
            </ul>
            <Link href="/certified-contractor" className="text-link mt-6 inline-flex min-h-[44px] items-center gap-2">
              What a certified install includes <Icon name="arrow" size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- services bento ---------- */}
      <section className="section section-alt">
        <div className="wrap">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHead eyebrow="What we install" title={<>One track system. <em>Six ways</em> to use it.</>} intro="Rooflines are where most people start. The same track runs along decks, pergolas, fences and storefronts." />
            <Link href="/services" className="btn btn-ghost btn-sm flex-none">
              All services
            </Link>
          </div>
          <ul className="mt-10 grid gap-4 md:grid-cols-6">
            {services.map((s, i) => (
              <li key={s.path} className={i === 0 ? "md:col-span-4 md:row-span-2" : i === 1 ? "md:col-span-2" : i === 2 ? "md:col-span-2" : "md:col-span-2"}>
                <Link href={s.path} className={`card card-link group relative flex h-full flex-col justify-end overflow-hidden ${i === 0 ? "min-h-[340px] md:min-h-[520px]" : "min-h-[250px]"}`}>
                  <Pic k={s.photo} sizes={i === 0 ? "(min-width: 768px) 66vw, 100vw" : "(min-width: 768px) 33vw, 100vw"} className="transition-transform duration-700 group-hover:scale-[1.04]" />
                  <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,11,26,0)_25%,rgba(7,11,26,0.92)_88%)]" />
                  <span className="relative p-5">
                    <span className="h3 flex items-center gap-2">
                      {s.navLabel} <Icon name="arrow" size={17} className="text-[var(--accent)]" />
                    </span>
                    <span className="mt-1.5 block text-[0.93rem] text-[var(--muted)]">{s.summary}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- one home, any colour ---------- */}
      <section className="section">
        <div className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <PhotoSwitch
            sizes="(min-width: 1024px) 50vw, 100vw"
            aspect="4 / 5"
            options={[sw("pink-bungalow", "Pink", "Same house, set to pink", "#ff4fb4"), sw("rainbow-bungalow", "Rainbow scene", "Same house, rainbow scene", "linear-gradient(90deg,#ff4d4d,#ffd24d,#4dff88,#4db8ff,#b44dff)")]}
          />
          <div>
            <SectionHead eyebrow="Same house, different night" title={<>Green and gold on game night. <em>Warm white on a Tuesday.</em></>} />
            <p className="lede mt-4">
              These two photos are one house on two evenings. Nothing was rehung. The colour, the brightness and the pattern are all set in the app, and they can change on a schedule you set once.
            </p>
            <ul className="mt-7 grid gap-3">
              {[
                ["#1f9d55", "#f2c230", "Knights nights", "Green and gold along the whole roofline before puck drop."],
                ["#e63946", "#ffffff", "Canada Day and Christmas", "Red and white in July, red and green or warm white in December."],
                ["#7b3fd4", "#ff8c1a", "Halloween", "Purple and orange, with a slow fade if you want it eerie."],
                ["#ffd9a0", "#ffe9c7", "Every other evening", "A soft warm white that comes on at sunset and goes off at bedtime."],
              ].map(([a, b, title, text]) => (
                <li key={title} className="flex items-start gap-4">
                  <span aria-hidden className="mt-1 flex flex-none">
                    <span className="h-6 w-6 rounded-full" style={{ background: a, boxShadow: `0 0 14px ${a}` }} />
                    <span className="-ml-2 h-6 w-6 rounded-full" style={{ background: b, boxShadow: `0 0 14px ${b}` }} />
                  </span>
                  <span>
                    <strong className="block">{title}</strong>
                    <span className="text-[var(--muted)]">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------- app ---------- */}
      <section className="on-dark section relative overflow-hidden">
        <span className="glow" style={{ background: "var(--accent)", width: 520, height: 520, left: "-14%", bottom: "-30%" }} />
        <div className="wrap relative grid items-center gap-12 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <SectionHead eyebrow={`The ${site.system.app} app`} title={<>Your roofline, <em>in your pocket.</em></>} intro={`The system runs from the ${site.system.app} app, free for iPhone and Android. We set it up on your phone before we leave and show you the four things you will actually use.`} />
            <ul className="mt-7 grid gap-4 sm:grid-cols-2">
              {[
                ["palette", "Colour and brightness", "Pick any colour or a true warm white, then dim it to suit the street."],
                ["layers", "Scene presets", "Built-in scenes for holidays and moods. One tap and the whole house changes."],
                ["clock", "Schedules", "On at sunset, off at 11. Set it once and stop thinking about it."],
                ["music", "Music sync", "Lights that move with the playlist for parties on the deck."],
              ].map(([icon, title, text]) => (
                <li key={title} className="flex gap-3">
                  <span className="grid h-11 w-11 flex-none place-items-center rounded-2xl bg-[var(--card)] text-[var(--accent)]">
                    <Icon name={icon} />
                  </span>
                  <span>
                    <strong className="block">{title}</strong>
                    <span className="text-[0.93rem] text-[var(--muted)]">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
            <StoreButtons className="mt-8" />
            <Link href="/app" className="text-link mt-4 inline-flex min-h-[44px] items-center gap-2">
              How the app works <Icon name="arrow" size={16} />
            </Link>
          </div>
          <ul className="-mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-4 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0">
            {["app-controller", "app-scenes", "app-schedules", "app-music"].map((k, i) => (
              <li key={k} className={`w-[46%] flex-none snap-start sm:w-[30%] lg:w-auto ${i % 2 ? "lg:translate-y-8" : ""}`}>
                <div className="overflow-hidden rounded-[20px] border border-white/15">
                  <Pic k={k} fill={false} sizes="(min-width: 1024px) 14vw, 46vw" className="h-auto w-full" />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- daytime ---------- */}
      <section className="section">
        <div className="wrap">
          <SectionHead center eyebrow="In daylight" title={<>Switched off, <em>it disappears.</em></>} intro="The track is matched to the colour of your soffit or fascia and tucked under the roofline. From the sidewalk you see the house, not the hardware." />
          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              ["daytime-track-hidden", "From the street", "A finished install at midday. The track runs along every roofline in this photo."],
              ["led-pucks-closeup", "Up close", "LED points sit in the track, evenly spaced, aimed down the wall."],
              ["track-colours-product", "Matched to your trim", "Track comes in colours to suit white, black, brown and beige soffits."],
            ].map(([k, title, text]) => (
              <li key={k} className="card overflow-hidden">
                <div className="relative aspect-[4/3]">
                  <Pic k={k} sizes="(min-width: 768px) 33vw, 100vw" />
                </div>
                <div className="p-5">
                  <h3 className="h3">{title}</h3>
                  <p className="mt-2 text-[0.95rem] text-[var(--muted)]">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- process ---------- */}
      <section className="section section-alt">
        <div className="wrap">
          <SectionHead eyebrow="How it goes" title={<>From first message to lights on, <em>in four steps.</em></>} />
          <ol className="mt-10 grid gap-4 md:grid-cols-4">
            {[
              ["ruler", "Quote", `Send the form or call. We measure on site, or from satellite imagery for a first number, and reply within ${site.responseTime}.`],
              ["palette", "Plan", "We agree which rooflines to light, match the track colour to your trim and book a day."],
              ["home", "Install", "The crew fits the track, LEDs and controller and plugs into an existing outdoor GFCI outlet. Usually one day."],
              ["wifi", "Handover", "We connect the app on your phone, set your first schedule and register the warranty."],
            ].map(([icon, title, text], i) => (
              <li key={title} className="card relative p-6">
                <span className="absolute right-5 top-4 text-[2.6rem] font-bold leading-none text-white/10" style={{ fontFamily: "var(--font-head)" }} aria-hidden>
                  {i + 1}
                </span>
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--accent)] text-[var(--on-accent)]">
                  <Icon name={icon} size={22} />
                </span>
                <h3 className="h3 mt-5">{title}</h3>
                <p className="mt-2 text-[0.95rem] text-[var(--muted)]">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- pricing ---------- */}
      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div>
            <SectionHead eyebrow="Pricing" title={<>Priced by the foot. <em>Quoted to the dollar.</em></>} intro="The price depends on how many feet of roofline you light. The rate per foot drops as the run gets longer. These are typical installed prices before tax." />
            <p className="mt-5 text-[var(--muted)]">
              Financing is available: <strong className="text-[var(--ink)]">{site.system.financing}</strong>.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/pricing" className="btn btn-primary">
                How pricing works
              </Link>
              <Link href="/resources/permanent-lighting-cost-london-ontario" className="btn btn-ghost">
                London cost guide
              </Link>
            </div>
          </div>
          <div className="card overflow-x-auto p-2 md:p-4">
            <table className="data-table">
              <caption className="sr-only">Typical installed prices for permanent lighting in London, Ontario</caption>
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
                    <td className="font-semibold text-[var(--accent)]">
                      {money(r.low)} to {money(r.high)}
                    </td>
                    <td className="hidden text-[var(--muted)] sm:table-cell">{r.fits}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ---------- areas ---------- */}
      <section className="section section-alt">
        <div className="wrap">
          <SectionHead eyebrow="Where we work" title={<>Across London, <em>and the towns around it.</em></>} intro="We install in every part of the city and travel to the communities within about half an hour of it." />
          <ul className="mt-8 flex flex-wrap gap-2.5">
            {site.neighbourhoods.map((n) => (
              <li key={n} className="rounded-full border border-[var(--line)] px-4 py-2 text-sm font-medium text-[var(--muted)]">
                {n}
              </li>
            ))}
          </ul>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {cities.map((c) => (
              <li key={c.path}>
                <Link href={c.path} className="card card-link h-full p-5">
                  <span className="h3 block">{c.city?.name ?? c.navLabel}</span>
                  <span className="mt-1 block text-sm text-[var(--muted)]">{c.city?.drive}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- guides ---------- */}
      <section className="section">
        <div className="wrap">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHead eyebrow="Before you buy" title={<>Read this first. <em>Then call anyone you like.</em></>} />
            <Link href="/resources" className="btn btn-ghost btn-sm flex-none">
              All resources
            </Link>
          </div>
          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {guides.map((g) => (
              <li key={g.path}>
                <Link href={g.path} className="card card-link group h-full overflow-hidden">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Pic k={g.photo} sizes="(min-width: 768px) 33vw, 100vw" className="transition-transform duration-700 group-hover:scale-[1.04]" />
                  </div>
                  <div className="p-5">
                    <h3 className="h3">{g.h1}</h3>
                    <p className="mt-2 text-[0.95rem] text-[var(--muted)]">{g.summary}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- faq + form ---------- */}
      <section className="section section-alt" id="quote">
        <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHead eyebrow="Common questions" title="What London homeowners ask us" />
            <div className="mt-8">
              <FaqList items={allFaqs.slice(0, 6)} />
            </div>
            <Link href="/faq" className="text-link mt-6 inline-flex min-h-[44px] items-center gap-2">
              All questions and answers <Icon name="arrow" size={16} />
            </Link>
          </div>
          <div>
            <SectionHead eyebrow="Free quote" title="Tell us about the house" intro={`We reply within ${site.responseTime}. No obligation, no pressure.`} />
            <div className="mt-8">
              <QuoteForm interests={site.interests} responseTime={site.responseTime} phone={phoneDisplay} phoneHref={phoneHref} city={site.city} formId="home" tone="dark" />
            </div>
          </div>
        </div>
      </section>

      <CtaBand title="See your own roofline lit up." />
    </>
  );
}
