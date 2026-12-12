import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { ProductCard } from "@/components/product-card";
import { getCategories, listProducts } from "@/lib/catalog";
import type { PhotoKey } from "@/lib/photos";
import { SHELF_SPECS } from "@/lib/shelf-specs";
import { SITE_URL } from "@/lib/utils";

export const revalidate = 3600;

interface PageProps {
  params: Promise<{ slug: string }>;
}

interface CategoryCopy {
  photo: PhotoKey;
  title: string;
  metaTitle: string;
  description: string;
  intro: string;
  /** Two-column spec sheet shown above the grid. */
  specs: [string, string][];
  /** "Field notes" block under the grid. */
  moreTitle: string;
  more: string[];
  qa: { q: string; a: string }[];
  guide?: { label: string; href: string };
}

/*
 * Trade-desk copy for each shelf. Written for the installer choosing parts for
 * a job, not the homeowner browsing. Every figure here is from the product
 * data in this app (kits.json, the catalogue) or the supplier specs already
 * published on this site.
 */
const CATEGORY_COPY: Record<string, CategoryCopy> = {
  "diy-kits": {
    photo: "home-blue-night",
    title: "Kits by Run Length",
    metaTitle: "Track Lighting Kits by Run Length, 50 to 250 ft (Trade)",
    description: "Permanent LED track lighting kits counted out by run length, 50 to 250 ft: track, RGBW pucks, WLED controller, power and injection parts. Trade pricing for contractors.",
    intro: "Six run lengths, each counted out to the last jumper and screw. Order one per job.",
    specs: SHELF_SPECS["diy-kits"],
    moreTitle: "Field notes on kits",
    more: ["A kit removes the counting from a quote: one SKU per job, and nothing missing on the truck. Longer kits add supplies, injection tees and amplifiers in proportion, so a 250 ft run is wired the way a 100 ft run is, twice over."],
    qa: [],
    guide: { label: "Kit contents side by side", href: "/diy-kits" }
  },
  lights: {
    photo: "detail-pucks-closeup",
    title: "RGBW Pucks & Lights",
    metaTitle: "12V RGBW Puck Lights for Soffit Track (Contractor Supply)",
    description: "12V RGBW puck lights in strands of five for aluminum soffit track, IP68 and tested to −40 °C, plus soffit downlights. Stocked for contractors; trade pricing by account.",
    intro: "Five pucks to a strand, one strand to each 42-inch piece of track. Sold in 10-packs (two strands) for repairs and custom runs.",
    specs: SHELF_SPECS["lights"],
    moreTitle: "Field notes on pucks",
    more: [
      "Each puck carries red, green and blue diodes plus a separate warm white, so the same install runs holiday colours in December and a clean architectural white the rest of the year. That second use is what most homeowners end up paying for.",
      "Pucks are addressed one by one from the controller. That is what makes chases, split colours and per-zone scenes possible, and it is also why the data line needs an amplifier on long runs.",
      "Soffit downlights run from the same controller and suit entries, garage aprons and porches where the customer wants light on the ground rather than on the wall."
    ],
    qa: [
      { q: "How many pucks per foot of roofline?", a: "Five per 42-inch piece of track, which is roughly one and a half per foot. A 10-pack fills two pieces of track." },
      { q: "Is track included with the pucks?", a: "No. Pucks and track are separate SKUs so a service call or an extension is ordered exactly. Kits include both." }
    ],
    guide: { label: "Planning zones and segments", href: "/resources/planning-zones-and-segments-for-permanent-lighting" }
  },
  controllers: {
    photo: "home-blue-app-control",
    title: "WLED Controllers & Amplifiers",
    metaTitle: "12V WLED WiFi Controllers, 2 & 4 Channel (Trade Supply)",
    description: "2- and 4-channel 12V WiFi controllers running WLED, plus data amplifiers for long runs. No subscription, no store-branded app. Contractor pricing by trade account.",
    intro: "Open-source WLED on every controller, so the customer's app is not tied to a store.",
    specs: SHELF_SPECS["controllers"],
    moreTitle: "Field notes on controllers",
    more: [
      "The controller joins the homeowner's 2.4 GHz WiFi and is set up from the free WLED app on Android or iPhone. Schedules and scenes live on the controller itself, so a dusk-to-midnight routine survives an internet outage and nobody needs an account.",
      "A 2-channel unit covers most houses: one output runs each way from where the controller is mounted. Use a 4-channel unit when four separate runs meet at one point, such as a large home, a detached garage or a small commercial frontage.",
      "An amplifier is not a controller. It sits partway along a long run and regenerates the data signal so the pucks at the far end stay in step."
    ],
    qa: [
      { q: "Is there a subscription or account?", a: "No. WLED is free and talks to the controller over the local WiFi." },
      { q: "Can I hand the setup over to the homeowner?", a: "Yes. Set the scenes and schedules on install day, then show the homeowner the app; nothing is tied to your phone or ours." }
    ],
    guide: { label: "Wiring layouts: single run, T-branch and multi-zone", href: "/resources/wiring-layouts-single-run-t-branch-and-multi-zone" }
  },
  connectors: {
    photo: "soffit-lights-installed",
    title: "Jumpers, Tees & Injection",
    metaTitle: "12V Extension Jumpers, T-Connectors & Power Injection",
    description: "Sealed 12V extension jumpers in 1, 5, 10 and 20 ft, light and power-injection T-connectors and 20 ft injection cable for soffit track runs. Trade pricing for installers.",
    intro: "The parts that take a run around corners, over garage doors and back to power.",
    specs: SHELF_SPECS["connectors"],
    moreTitle: "Field notes on jumpers and tees",
    more: [
      "Rooflines break at corner boards, downspouts, recessed entries and garage doors. A jumper carries the run across the unlit gap: 1 ft at a corner, 5 or 10 ft over a door or entry, 20 ft to jump to another elevation or back to the controller.",
      "A light tee branches one controller output both ways from a mid-wall mounting point. A power-injection tee is different: it brings extra 12V into a long run so brightness holds to the end.",
      "Injection cable lets the extra supply live somewhere dry, inside a garage or utility room, with only the cable run out to the tee."
    ],
    qa: [
      { q: "Which jumper length?", a: "Measure the gap and take the next size up. Slack is easy to dress in the channel; a short jumper means a second trip." },
      { q: "When is injection needed?", a: "On long runs. Kits from 100 ft up already include it. For custom layouts, send us the run lengths and we mark the injection points." }
    ],
    guide: { label: "What is power injection?", href: "/resources/what-is-power-injection" }
  },
  "power-supplies": {
    photo: "soffit-lights-day",
    title: "12V Power Supplies",
    metaTitle: "12V LED Power Supplies 60 W to 300 W (Contractor Supply)",
    description: "12V constant-voltage LED power supplies in 60, 150, 200 and 300 W for WLED controllers and mid-run power injection on soffit track. Trade pricing by account.",
    intro: "Mains in, 12V out. One for the controller, more for injection on long runs.",
    specs: SHELF_SPECS["power-supplies"],
    moreTitle: "Field notes on power",
    more: [
      "The 150 W supply is the workhorse in every kit: standard plug, outdoor or garage GFCI receptacle, and enough for the controller and roughly 300 pucks. Longer kits ship two or three so power can enter the run at more than one point.",
      "The 60 W unit is purpose-built for injection with a sealed output connector. The 300 W covers the biggest runs and 4-channel controllers. The 200 W has a bare 12V lead for wiring inside the controller enclosure.",
      "Everything is 12V, so no supply can over-volt a puck. New receptacles, relocated receptacles or hard-wired supplies are electrical work for a licensed electrician."
    ],
    qa: [
      { q: "How many supplies does a run need?", a: "As a working rule, add a 60 W injection supply for about every 120 pucks on a long run. Kits already include what their length needs." },
      { q: "Can supplies live outdoors?", a: "The 60, 150 and 300 W units have waterproof cases. Check the listing for the unit you order, and always feed from a GFCI receptacle." }
    ],
    guide: { label: "Choosing a power supply: 60 W, 150 W or 300 W", href: "/resources/choosing-led-power-supply-60w-150w-300w" }
  },
  hardware: {
    photo: "detail-tracks",
    title: "Track & Fasteners",
    metaTitle: "Aluminum Soffit Lighting Track & Colour-Matched Screws (Trade)",
    description: "42-inch aluminum soffit track pre-drilled for five pucks, in black, white, wicker and brown, in 2-packs and white 40-packs, plus colour-matched screws. Trade pricing.",
    intro: "Extruded aluminum channel and the screws that hold it. Sold in pairs or 40-packs.",
    specs: SHELF_SPECS["hardware"],
    moreTitle: "Field notes on track",
    more: [
      "The track is what separates a permanent install from a string. It screws flat to the underside of the soffit, the cable lies inside the channel, and the aluminum draws heat off the diodes.",
      "Match the track to the soffit, not the fascia: it sits on the underside, so the soffit is what it has to disappear into. Screws come in the same four colours so heads vanish against the channel.",
      "For crews running several houses a season, the white 40-pack is about 140 feet of channel in one box."
    ],
    qa: [
      { q: "Which colour should I order?", a: "The soffit colour. Track sits on the underside of the eave, so it blends with the soffit, not the fascia or gutter." },
      { q: "Are pucks included?", a: "No. Track is the channel only. Pucks, jumpers and screws are separate, or all together in a kit." }
    ],
    guide: { label: "Mounting track on vinyl, aluminum and wood soffits", href: "/resources/mounting-track-on-vinyl-aluminum-and-wood-soffits" }
  }
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const cats = await getCategories();
  const cat = cats.find((c) => c.slug === slug);
  if (!cat) return { title: "Category not found" };
  const copy = CATEGORY_COPY[slug];
  const url = `${SITE_URL}/product-category/${slug}`;
  const title = copy?.metaTitle ?? cat.name;
  const description = copy?.description ?? cat.description ?? undefined;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title: `${title} | Illumi Track Lights`, description, url, images: [`/images/photos/${copy?.photo ?? "home-blue-night"}.webp`] },
    twitter: { card: "summary_large_image", title, description }
  };
}

export default async function CategoryPage({ params }: PageProps) {
  const { slug } = await params;
  const cats = await getCategories();
  const cat = cats.find((c) => c.slug === slug);
  if (!cat) notFound();
  const products = await listProducts({ categorySlug: slug });
  const copy = CATEGORY_COPY[slug];
  const title = copy?.title ?? cat.name;
  const url = `${SITE_URL}/product-category/${slug}`;

  const jsonLd: object[] = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: title,
      url,
      mainEntity: { "@type": "ItemList", itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${SITE_URL}/product/${p.slug}` })) }
    }
  ];
  if (copy?.qa.length) jsonLd.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: copy.qa.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero compact photo={copy?.photo ?? "home-blue-night"} eyebrow="Contractor supply" title={title} intro={copy?.intro ?? cat.description ?? undefined} crumbs={[{ label: "Components", href: "/shop" }, { label: title }]} />
      <div className="shell section">
        <nav aria-label="Other shelves" className="border-b border-[var(--color-border)] pb-4">
          <ul className="flex flex-wrap items-center gap-y-1 text-[0.95rem]">
            {cats.map((c, i) => (
              <li key={c.slug} className={i > 0 ? "ml-3 border-l border-[var(--color-border-strong)] pl-3" : ""}>
                {c.slug === slug ? (
                  <span aria-current="page" className="inline-flex min-h-[44px] items-center font-semibold text-[var(--color-ink)]">{CATEGORY_COPY[c.slug]?.title ?? c.name}</span>
                ) : (
                  <Link href={c.slug === "diy-kits" ? "/diy-kits" : `/product-category/${c.slug}`} className="inline-flex min-h-[44px] items-center text-[var(--color-text-soft)] hover:text-[var(--color-accent)] hover:underline">{CATEGORY_COPY[c.slug]?.title ?? c.name}</Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
        {copy && copy.specs.length > 0 && (
          <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-start">
            <table className="spec-table">
              <caption className="eyebrow pb-2 text-left text-[var(--color-gold-text)]">Spec sheet: {title}</caption>
              <tbody>
                {copy.specs.map(([k, v]) => (
                  <tr key={k}>
                    <th scope="row">{k}</th>
                    <td>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="border-l-4 border-[var(--color-gold)] bg-[var(--color-bg-warm)] p-5">
              <p className="font-display text-[1.3rem]">Buying for jobs?</p>
              <p className="mt-1 text-[0.95rem] text-[var(--color-text-soft)]">Prices below are retail list. Trade accounts get the contractor price list for this shelf and every other.</p>
              <Link href="/trade-account" className="btn-primary btn-sm mt-3">Get trade pricing</Link>
            </div>
          </div>
        )}
        <p className="mt-6 text-sm text-[var(--color-muted)]">{products.length} {products.length === 1 ? "product" : "products"}</p>
        <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 4} />
          ))}
        </div>
        {products.length === 0 && <p className="mt-8 text-[var(--color-muted)]">Nothing on this shelf yet. <Link href="/shop" className="text-link">See every component</Link>.</p>}

        {copy && (
          <section className="mx-auto mt-16 max-w-[70ch] border-t border-[var(--color-border-strong)] pt-9">
            <h2 className="font-display h3-fluid">{copy.moreTitle}</h2>
            <div className="mt-4 space-y-4 text-[var(--color-text-soft)]">
              {copy.more.map((p) => (
                <p key={p.slice(0, 40)}>{p}</p>
              ))}
            </div>
            {copy.qa.map((f) => (
              <div key={f.q} className="mt-5">
                <h3 className="font-semibold text-[var(--color-ink)]">{f.q}</h3>
                <p className="mt-1 text-[var(--color-text-soft)]">{f.a}</p>
              </div>
            ))}
            {copy.guide && (
              <p className="mt-6">
                <Link href={copy.guide.href} className="text-link inline-flex min-h-[44px] items-center">{copy.guide.label}</Link>
              </p>
            )}
          </section>
        )}
      </div>
    </>
  );
}
