import Link from "next/link";
import Image from "next/image";
import { Photo } from "@/components/photo";
import { TradeAccountForm } from "@/components/trade-account-form";
import { kitLightCount, kitTrackFeet, type Kit } from "@/lib/kits";
import { ARTICLES } from "@/lib/resources";
import { TRADE_CONTACT, telHref } from "@/lib/trade";
import { BRAND, formatCad } from "@/lib/utils";

/* ----------------------------------------------------------------------------
   Hero: the install photo, the trade offer set over it, a spec strip under it.
---------------------------------------------------------------------------- */
export function Hero() {
  return (
    <section className="on-dark relative isolate bg-[var(--color-ink-deep)] text-white">
      <Photo name="install-eder" ratio="h-[36rem] sm:h-[36rem] lg:h-[38rem]" sizes="100vw" priority scrim="strong" imgClassName="object-[50%_40%]" alt="Installer on a ladder mounting a lighting controller under a dark soffit lined with lit puck lights" />
      <div aria-hidden className="absolute inset-0 bg-[rgba(18,21,24,0.35)] md:bg-[rgba(18,21,24,0.15)]" />
      <div className="absolute inset-0 flex items-end">
        <div className="shell pb-8 md:pb-12">
          <p className="eyebrow inline-block bg-[var(--color-gold)] px-2 py-1 text-[var(--color-ink-deep)]">Trade supply · Permanent LED track lighting</p>
          <h1 className="font-display display mt-3 max-w-3xl text-white">Add permanent lighting to the jobs you already do.</h1>
          <p className="mt-3 max-w-2xl text-[1.0625rem] leading-relaxed text-white/90">
            Aluminum soffit track, 12V RGBW pucks, WiFi controllers and power, sold by the run length or by the part to roofers, eavestrough crews, electricians and lighting installers. Stocked in {BRAND.city}, Ontario and shipped free anywhere in Canada.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/trade-account" className="btn-primary">Get the trade price list</Link>
            <Link href="#kit-specs" className="btn-ghost-light">Kit spec table</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

const SPEC_CHIPS = ["12V Class 2 low voltage", "IP68 pucks, tested to −40 °C", "RGBW, individually addressable", "WLED controller, no subscription", "Track in 4 colours", "Kits for 50 to 250 ft runs"];

export function SpecStrip() {
  return (
    <section aria-label="System at a glance" className="border-b border-[var(--color-border)] bg-[var(--color-bg-warm)]">
      <ul className="shell flex flex-wrap gap-2 py-4">
        {SPEC_CHIPS.map((c) => (
          <li key={c} className="spec-chip">{c}</li>
        ))}
      </ul>
    </section>
  );
}

/* ----------------------------------------------------------------------------
   Who we supply: one line each on why it fits that trade.
---------------------------------------------------------------------------- */
const TRADES: { name: string; body: string }[] = [
  { name: "Roofers", body: "Your crew is already at the eave with ladders and staging. Track goes up under the soffit on the same visit, and it is a line item the homeowner did not expect you to offer." },
  { name: "Eavestrough, soffit & fascia", body: "New soffit is the best moment to fit track. It comes in black, white, wicker and brown, with screws to match, so it reads as trim by day." },
  { name: "Electricians", body: "The lighting side is 12V low voltage. Plug-in supplies feed from an outdoor GFCI receptacle, so the receptacle and the run are one tidy job." },
  { name: "Landscape lighting", body: "Same customer, same evening walk-through. The roofline runs from its own WiFi controller with schedules and sunset timers, alongside the garden lighting you already sell." },
  { name: "Holiday lighting companies", body: "Turn a yearly hang-and-take-down into an install that stays up. The customer still gets holiday colours, plus warm white the rest of the year." }
];

export function WhoWeSupply() {
  return (
    <section>
      <div className="shell section">
        <h2 className="font-display h2-fluid track-title is-left">Built for crews that are already on the roofline</h2>
        <p className="mt-4 max-w-2xl text-[var(--color-text-soft)]">
          We supply contractors who add permanent lighting to a service they already sell. You do the install and own the customer; we keep the parts on the shelf and help you size the job.
        </p>
        <ul className="mt-9 grid gap-px border border-[var(--color-border)] bg-[var(--color-border)] sm:grid-cols-2 lg:grid-cols-3">
          {TRADES.map((t) => (
            <li key={t.name} className="bg-white p-5 md:p-6">
              <h3 className="font-display text-[1.35rem]">{t.name}</h3>
              <p className="mt-2 text-[0.975rem] leading-relaxed text-[var(--color-text-soft)]">{t.body}</p>
            </li>
          ))}
          <li className="flex flex-col justify-between bg-[var(--color-ink)] p-5 text-white md:p-6">
            <p className="font-display text-[1.35rem] text-white">Another trade?</p>
            <p className="mt-2 text-[0.975rem] leading-relaxed text-white/85">Property managers, exterior renovators, sign installers: tell us what you do on the form and we will tell you whether the system suits your work.</p>
            <Link href="/trade-account" className="text-link mt-3 inline-flex min-h-[44px] items-center !text-[var(--color-accent-bright)]">Apply for an account</Link>
          </li>
        </ul>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------------------
   What a trade account gets you. Only things we actually do.
---------------------------------------------------------------------------- */
export function TradeReasons() {
  const items: [string, string][] = [
    ["Trade pricing by account", "Apply once and we send the trade price list for kits and every component. Pricing is set per account, so it is not published here."],
    ["Stock on the shelf", `Track, puck strands and controllers are kept in ${BRAND.city} through the season. Orders are packed within one to two business days.`],
    ["Ship to the job", "Shipping is free to any address in Canada, the job site included. Or collect from the counter by appointment."],
    ["Layouts and parts lists", "Send a roofline sketch, measurements or photos. We send back the parts list, with where the power injection and amplifiers go."],
    ["Your name on the job", "Controllers run open-source WLED with a free app, not a store-branded one, so the customer relationship stays with you."],
    ["One 12V system", "Every puck, controller, supply and jumper works with every other. Your crew learns it once and repeats it on every house."]
  ];
  return (
    <section className="border-y border-[var(--color-border)] bg-[var(--color-bg-warm)]">
      <div className="shell section">
        <h2 className="font-display h2-fluid track-title is-left">What a trade account gets you</h2>
        <dl className="mt-9 grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(([t, b]) => (
            <div key={t} className="border-t-2 border-[var(--color-ink)] pt-3">
              <dt className="font-display text-[1.3rem]">{t}</dt>
              <dd className="mt-1.5 text-[0.975rem] leading-relaxed text-[var(--color-text-soft)]">{b}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-9">
          <Link href="/trade-account" className="btn-primary">Apply for a trade account</Link>
        </p>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------------------
   Kit spec table: run length down the side, parts across. Retail list price
   shown because it is the public checkout price; trade is by account.
---------------------------------------------------------------------------- */
export function KitSpecTable({ kits }: { kits: Kit[] }) {
  const qty = (k: Kit, key: string) => k.bom[key] ?? 0;
  const jumpers = (k: Kit) => qty(k, "conn1") + qty(k, "conn5") + qty(k, "conn10") + qty(k, "conn20");
  return (
    <section id="kit-specs" className="scroll-mt-28">
      <div className="shell section">
        <h2 className="font-display h2-fluid track-title is-left">Kits by run length</h2>
        <p className="mt-4 max-w-2xl text-[var(--color-text-soft)]">
          Each kit is one run length, counted out to the part: track, pucks, a 2-channel controller, power, jumpers, tees and screws. From 100 ft up the kit includes power injection and data amplifiers, so the far end of the run matches the near end.
        </p>
        <div className="mt-8 overflow-x-auto border border-[var(--color-border)]">
          <table className="table-clean min-w-[46rem]">
            <caption className="sr-only">Parts in each track lighting kit, by run length</caption>
            <thead>
              <tr>
                <th scope="col">Run length</th>
                <th scope="col" className="text-right">Pucks</th>
                <th scope="col" className="text-right">Track supplied</th>
                <th scope="col" className="text-right">150 W supplies</th>
                <th scope="col" className="text-right">Injection tees</th>
                <th scope="col" className="text-right">Amplifiers</th>
                <th scope="col" className="text-right">Jumpers</th>
                <th scope="col" className="text-right">Retail list</th>
              </tr>
            </thead>
            <tbody>
              {kits.map((k) => (
                <tr key={k.slug}>
                  <th scope="row">
                    <Link href={`/product/${k.slug}`} className="font-bold text-[var(--color-ink)] underline decoration-[var(--color-gold)] decoration-2 underline-offset-4">{k.feet} ft kit</Link>
                  </th>
                  <td className="text-right">{kitLightCount(k)}</td>
                  <td className="text-right">{kitTrackFeet(k)} ft</td>
                  <td className="text-right">{qty(k, "powerSupply")}</td>
                  <td className="text-right">{qty(k, "powerT") || "–"}</td>
                  <td className="text-right">{qty(k, "amplifier") || "–"}</td>
                  <td className="text-right">{jumpers(k)}</td>
                  <td className="price text-right">{formatCad(k.price, 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-[var(--color-muted)]">
          Retail list prices in CAD, shipping included. Trade accounts get the trade price list. Every kit has one 2-channel WLED controller and colour-matched screws.
          <span className="md:hidden"> Slide the table sideways for every column.</span>
        </p>
        <p className="mt-6 flex flex-wrap gap-3">
          <Link href="/diy-kits" className="btn-secondary">Full part-by-part breakdown</Link>
          <Link href="/trade-account" className="btn-primary">Get trade pricing</Link>
        </p>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------------------
   Component shelf: eight tiles with the data a buyer checks first.
---------------------------------------------------------------------------- */
const PART_TILES: { name: string; spec: string; href: string; image: string; alt: string }[] = [
  { name: "RGBW pucks", spec: "12V · IP68 · strands of 5", href: "/product-category/lights", image: "/images/products/puck-lights.webp", alt: "12V RGBW puck light strand for permanent track lighting" },
  { name: "Aluminum track", spec: "42 in · 5 holes · 4 colours", href: "/product/aluminum-track-12v-led-lights-2-pack", image: "/images/products/aluminum-track.webp", alt: "Aluminum soffit track pre-drilled for five puck lights" },
  { name: "WLED controllers", spec: "2 or 4 channel · 2.4 GHz", href: "/product-category/controllers", image: "/images/products/controller-2ch.webp", alt: "2-channel 12V WiFi LED controller" },
  { name: "Power supplies", spec: "12V · 60 to 300 W", href: "/product-category/power-supplies", image: "/images/products/power-supply-150w.webp", alt: "12V 150 watt weatherproof LED power supply" },
  { name: "Jumpers", spec: "1, 5, 10 and 20 ft · sealed", href: "/product-category/connectors", image: "/images/products/connector-5ft.webp", alt: "5 ft extension connector cable for 12V puck lights" },
  { name: "Injection tees", spec: "Feed power mid-run", href: "/product/t-power-injection-connector-for-12-24v-led", image: "/images/products/t-power-injection.webp", alt: "Power injection T-connector for 12V LED track lighting" },
  { name: "Data amplifier", spec: "Signal boost on long runs", href: "/product/amplifier-for-12v-led-lights", image: "/images/products/amplifier.webp", alt: "Data signal amplifier for long 12V LED lighting runs" },
  { name: "Soffit screws", spec: "Colour-matched · box of 100", href: "/product-category/hardware", image: "/images/products/screws-white.webp", alt: "Box of 100 white colour-matched soffit screws" }
];

export function ComponentShelf() {
  return (
    <section className="border-t border-[var(--color-border)]">
      <div className="shell section">
        <h2 className="font-display h2-fluid track-title is-left">Every component, sold loose</h2>
        <p className="mt-4 max-w-2xl text-[var(--color-text-soft)]">
          For custom layouts, extensions and call-backs. Everything is 12V, so a strand from this season plugs into a controller from last season.
        </p>
        <ul className="mt-9 grid grid-cols-2 gap-px border border-[var(--color-border)] bg-[var(--color-border)] md:grid-cols-4">
          {PART_TILES.map((t) => (
            <li key={t.name} className="bg-white">
              <Link href={t.href} className="group block p-4">
                <span className="relative block aspect-square overflow-hidden bg-[var(--color-surface-2)]">
                  <Image src={t.image} alt={t.alt} fill sizes="(max-width: 768px) 50vw, 260px" className="object-contain p-5" />
                </span>
                <span className="font-display mt-3 block text-[1.15rem] group-hover:underline">{t.name}</span>
                <span className="mt-0.5 block text-[0.8rem] font-semibold tracking-[0.02em] text-[var(--color-muted)]">{t.spec}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-8">
          <Link href="/shop" className="btn-secondary">All components</Link>
        </p>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------------------
   Selling it: the before/after a contractor shows a homeowner.
---------------------------------------------------------------------------- */
export function SellItSection() {
  return (
    <section className="border-t border-[var(--color-border)]">
      <div className="shell section">
        <h2 className="font-display h2-fluid track-title is-left">The two photos that sell the job</h2>
        <div className="mt-9 grid gap-4 md:grid-cols-2">
          <figure>
            <Photo name="home-day-hidden" ratio="aspect-[16/10]" sizes="(max-width: 768px) 100vw, 560px" />
            <figcaption className="mt-2 text-sm text-[var(--color-text-soft)]"><strong className="text-[var(--color-text)]">Noon.</strong> Track colour-matched to the soffit. From the street it passes for trim.</figcaption>
          </figure>
          <figure>
            <Photo name="home-night-lit" ratio="aspect-[16/10]" sizes="(max-width: 768px) 100vw, 560px" />
            <figcaption className="mt-2 text-sm text-[var(--color-text-soft)]"><strong className="text-[var(--color-text)]">Dusk.</strong> Same house, every puck aimed down the wall, colours set from the homeowner&rsquo;s phone.</figcaption>
          </figure>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            ["Nothing on the fascia", "The cable sits inside the channel, so there is no exposed wire and nothing clipped to the gutter line."],
            ["Serviceable", "Pucks press into pre-drilled holes. A failed puck or strand is swapped from a ladder, not re-run."],
            ["One more line on the quote", "Homeowners already paying for a roof, eaves or soffit are the easiest people to show these photos to."]
          ].map(([t, b]) => (
            <div key={t}>
              <h3 className="font-display text-[1.2rem]">{t}</h3>
              <p className="mt-1 text-[0.95rem] leading-relaxed text-[var(--color-text-soft)]">{b}</p>
            </div>
          ))}
        </div>
        <p className="mt-6">
          <Link href="/gallery" className="text-link inline-flex min-h-[44px] items-center">More job photos</Link>
          <span className="mx-2 text-[var(--color-border-strong)]">|</span>
          <Link href="/how-it-works" className="text-link inline-flex min-h-[44px] items-center">System overview</Link>
        </p>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------------------
   Opening an account: three steps and the form, side by side.
---------------------------------------------------------------------------- */
export function OpenAccount() {
  const tel = telHref();
  const steps: [string, string][] = [
    ["Send the form", "Company, a contact and an email or phone. Trade, area and volume are optional."],
    ["Get the price list", "Within one business day a person at the trade desk replies with the trade price list and sets up your account."],
    ["Order for the job", "Place the order, then ship it straight to the site or collect it from the counter in Woodstock."]
  ];
  return (
    <section id="open-account" className="scroll-mt-28 on-dark bg-[var(--color-ink)] text-white">
      <div className="hazard" aria-hidden />
      <div className="shell section grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
        <div>
          <p className="eyebrow text-[var(--color-accent-bright)]">Trade account</p>
          <h2 className="font-display h2-fluid mt-2 text-white">Three fields to the trade price list.</h2>
          <ol className="mt-7 space-y-5">
            {steps.map(([t, b], i) => (
              <li key={t} className="flex gap-4">
                <span aria-hidden className="font-display grid size-10 shrink-0 place-items-center bg-[var(--color-gold)] text-[1.3rem] text-[var(--color-ink-deep)]">{i + 1}</span>
                <span>
                  <span className="block font-semibold text-white">{t}</span>
                  <span className="mt-0.5 block text-[0.95rem] leading-relaxed text-white/80">{b}</span>
                </span>
              </li>
            ))}
          </ol>
          {tel && (
            <p className="mt-7 text-white/85">
              Rather talk it through? <a href={tel} className="font-semibold text-[var(--color-accent-bright)] underline underline-offset-2">Call the trade desk at {TRADE_CONTACT.phone}</a>.
            </p>
          )}
        </div>
        <div className="text-[var(--color-text)]">
          <TradeAccountForm id="trade-form-home" />
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------------------
   Technical guides: the reading a crew lead does before the first job.
---------------------------------------------------------------------------- */
export function GuideList({ slugs }: { slugs: string[] }) {
  const picks = slugs.map((s) => ARTICLES.find((a) => a.slug === s)).filter((a): a is (typeof ARTICLES)[number] => !!a);
  return (
    <section className="border-t border-[var(--color-border)]">
      <div className="shell section">
        <h2 className="font-display h2-fluid track-title is-left">Technical reading for crew leads</h2>
        <p className="mt-4 max-w-2xl text-[var(--color-text-soft)]">Power, wiring and mounting, written down so the first install goes like the tenth.</p>
        <ul className="mt-9 grid gap-x-10 md:grid-cols-2">
          {picks.map((a) => (
            <li key={a.slug} className="border-t border-[var(--color-border)] py-4">
              <Link href={`/resources/${a.slug}`} className="group block">
                <span className="eyebrow text-[var(--color-gold-text)]">{a.category}</span>
                <span className="mt-1 block text-[1.1rem] font-semibold leading-snug text-[var(--color-ink)] group-hover:underline">{a.title}</span>
                <span className="mt-1 line-clamp-2 block text-sm text-[var(--color-text-soft)]">{a.excerpt}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-8">
          <Link href="/resources" className="btn-secondary">All install guides</Link>
        </p>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------------------
   Trade questions, short answers.
---------------------------------------------------------------------------- */
export function homeFaq(low: number, high: number): { q: string; a: string }[] {
  return [
    { q: "Who can open a trade account?", a: "Contractors who install for customers: roofers, eavestrough and soffit installers, electricians, landscape and holiday lighting companies, exterior renovators and property managers. Send the short form and a person at the trade desk replies within one business day." },
    { q: "Why isn't trade pricing on the website?", a: "Trade pricing is set per account, so it goes out with the trade price list after you apply. The prices you see on the site are retail list prices, which any customer pays at checkout." },
    { q: "What are the retail list prices for kits?", a: `Kits list from ${formatCad(low, 0)} for a 50 ft run to ${formatCad(high, 0)} for 250 ft, in Canadian dollars before tax, with shipping included. Each kit covers track, pucks, controller, power supplies, jumpers, tees and screws for that length.` },
    { q: "Can you ship straight to the job site?", a: "Yes. Shipping is free to any address in Canada, so the order can go to the site instead of your shop. Orders are packed within one to two business days. You can also collect from the counter in Woodstock, Ontario by appointment." },
    { q: "Do I need an electrician to install it?", a: "The lighting side is 12V Class 2 low voltage, and the 150 W supply plugs into an outdoor GFCI receptacle. Adding or moving a receptacle, or hard-wiring a supply, is electrical work and should be done by a licensed electrician." },
    { q: "How do you handle long runs?", a: "Kits from 100 ft up include power injection tees, injection cable and data amplifiers. For custom layouts, send a sketch with lengths and where the receptacles are, and we return the parts list with the injection points marked." },
    { q: "What happens when a part fails?", a: "Lights, controllers and power supplies carry a five-year parts warranty against defects. Send a photo and the order number and we replace the part. Pucks press out of the track, so a swap is a ladder job, not a re-run." },
    { q: "Does it hold up in a Canadian winter?", a: "The pucks and connectors are sealed to IP68 and the hardware is tested to −40 °C. The aluminum track sheds snow and ice." }
  ];
}

export function FaqList({ faq }: { faq: { q: string; a: string }[] }) {
  return (
    <section className="border-t border-[var(--color-border)] bg-[var(--color-bg-warm)]">
      <div className="shell section">
        <h2 className="font-display h2-fluid track-title is-left">Trade questions</h2>
        <div className="mt-9 max-w-3xl border-t-2 border-[var(--color-ink)]">
          {faq.map((f) => (
            <details key={f.q} className="group border-b border-[var(--color-border-strong)]">
              <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 py-3 text-[1.0625rem] font-semibold text-[var(--color-ink)]">
                {f.q}
                <span aria-hidden className="text-xl leading-none text-[var(--color-muted)] transition group-open:rotate-45">+</span>
              </summary>
              <p className="pb-5 pr-6 leading-relaxed text-[var(--color-text-soft)]">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-8">
          <Link href="/faq" className="text-link">More questions and answers</Link>
        </p>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------------------
   The counter: where stock lives and how pickup works.
---------------------------------------------------------------------------- */
export function CounterVisit() {
  return (
    <section>
      <div className="shell section grid gap-10 md:grid-cols-[1.2fr_1fr] md:items-start">
        <div>
          <p className="eyebrow text-[var(--color-gold-text)]">About Illumi</p>
          <h2 className="font-display h2-fluid mt-2">One product line, kept in stock.</h2>
          <div className="mt-4 space-y-4 text-[var(--color-text-soft)]">
            <p>
              We carry one system: 12V RGBW pucks in an aluminum channel under the eave, the controllers and power that run them, and every jumper and fastener in between. Keeping to one system is what lets us keep it on the shelf and answer technical questions properly.
            </p>
            <p>
              Sizing a job you have not done before? Send the lengths of each run or a few photos, and we will come back with the parts list and the injection points. If a smaller order covers it, that is what we will tell you.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/contact-us" className="btn-ink">Send us a layout</Link>
            <Link href="/about" className="btn-secondary">About the company</Link>
          </div>
        </div>
        <div className="border border-[var(--color-border)] border-t-[6px] border-t-[var(--color-ink)] p-6">
          <h3 className="eyebrow text-[var(--color-gold-text)]">Counter pickup</h3>
          <address className="font-display mt-2 text-[1.5rem] not-italic leading-snug">
            {BRAND.street}
            <br />
            {BRAND.city}, {BRAND.regionCode} {BRAND.postal}
          </address>
          <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-soft)]">
            By appointment. Choose pickup at checkout, wait for the email that says the order is ready, then come by. No charge.
          </p>
          <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            <a href={BRAND.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-link inline-flex min-h-[44px] items-center">Open in Google Maps</a>
            <Link href="/shipping-returns#pickup" className="text-link inline-flex min-h-[44px] items-center">Pickup details</Link>
          </p>
        </div>
      </div>
    </section>
  );
}

