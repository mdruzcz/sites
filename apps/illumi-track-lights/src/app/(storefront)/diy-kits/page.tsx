import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { Photo } from "@/components/photo";
import { PermanentLightsConfigurator } from "@/components/permanent-lights-configurator";
import { listProducts } from "@/lib/catalog";
import { kits as staticKits, kitColours, kitLightCount, kitTrackFeet, kitPerFoot, kitComponents, kitFromPrice, kitsWithLivePrices } from "@/lib/kits";
import { BRAND, SITE_URL, formatCad } from "@/lib/utils";

export const revalidate = 3600;

const URL = `${SITE_URL}/diy-kits`;
const DESCRIPTION = `Permanent LED track lighting kits by run length, 50 to 250 ft, for contractors: part-by-part bill of materials, power injection from 100 ft. Retail list from ${formatCad(kitFromPrice(staticKits), 0)}; trade pricing by account.`;

export const metadata: Metadata = {
  title: "Track Lighting Kits by Run Length, 50 to 250 ft",
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { title: "Track Lighting Kits by Run Length | Illumi Track Lights", description: DESCRIPTION, url: URL, images: ["/images/photos/home-blue-night.webp"] },
  twitter: { card: "summary_large_image", title: "Track Lighting Kits by Run Length, 50 to 250 ft", description: DESCRIPTION }
};

const FAQ: { q: string; a: string }[] = [
  { q: "How do I size a kit for a quote?", a: "Measure every edge the customer wants lit, total it, and quote the next kit up. If the total falls between two sizes, take the larger: leftover track and pucks cover returns, while coming up a few feet short means a second trip." },
  { q: "The house needs more than 250 ft. What then?", a: "Quote the 250 ft kit and add track, pucks and a supply from the components shelf, or send us the run lengths and we will build the parts list, injection points included." },
  { q: "What does the crew bring that is not in the box?", a: "Ladders or staging, a drill, and an outdoor GFCI receptacle within reach of where the run starts. If the receptacle is far from the run, add a longer jumper. New or relocated receptacles are electrical work for a licensed electrician." },
  { q: "Can the track colour change after ordering?", a: "The colour is the finish on the aluminum, so confirm it with the customer before ordering. Black, white, wicker and brown are all the same price." },
  { q: "Are these the trade prices?", a: "No. The prices on this page are retail list, with shipping in Canada included. Trade accounts get the contractor price list for every kit and component." }
];

export default async function KitsPage() {
  const products = await listProducts();
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const kits = kitsWithLivePrices(products);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Track lighting kits",
      itemListElement: kits.map((k, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/product/${k.slug}`, name: `Track Lighting Kit, ${k.feet} ft` }))
    },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }
  ];

  const options = kits.map((k) => {
    const variants = (bySlug.get(k.slug)?.ecom_variants ?? []).filter((v) => v.is_active);
    const variantIds: Record<string, string> = {};
    for (const v of variants as { id: string; attribute_value?: string | null; name?: string }[]) {
      const label = v.attribute_value ?? v.name ?? "";
      if (label) variantIds[label] = v.id;
    }
    const colors = kitColours.map((c) => c.label).filter((label) => variantIds[label]);
    return { slug: k.slug, footage: k.feet, price: k.price, colors, variantIds, lights: kitLightCount(k), trackFeet: kitTrackFeet(k), supplies: k.bom.powerSupply ?? 1, suits: k.suits };
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero
        compact
        photo="home-blue-night"
        eyebrow="Kits by run length"
        title="One SKU per job, counted to the last screw."
        intro="Six run lengths from 50 to 250 ft. Each kit carries the track, pucks, controller, power, jumpers, tees and screws for that run."
        crumbs={[{ label: "Kits by run length" }]}
      />

      <section>
        <div className="shell section">
          <h2 className="font-display h2-fluid track-title">Pick the run length</h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-[var(--color-text-soft)]">
            Total the lit edges and round up. Unusual roofline? <Link href="/contact-us" className="text-link">Send the run lengths or photos</Link> and we will size it, or <Link href="/trade-account" className="text-link">apply for trade pricing</Link> first.
          </p>
          <PermanentLightsConfigurator options={options} />
        </div>
      </section>

      <section className="border-t border-[var(--color-border)]">
        <div className="shell section">
          <h2 className="font-display h2-fluid track-title">Bill of materials, every kit</h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-[var(--color-text-soft)]">
            One system in six quantities. From 100 ft up, kits step to two or three supplies and add injection tees, injection cable and data amplifiers, so brightness and timing hold to the end of the run.
          </p>
          <div className="mt-8 overflow-x-auto border border-[var(--color-border)]">
            <table className="table-clean min-w-[52rem]">
              <caption className="sr-only">Contents and price of each track lighting kit</caption>
              <thead>
                <tr>
                  <th scope="col">In the box</th>
                  {kits.map((k) => (
                    <th key={k.slug} scope="col" className="text-center">
                      <Link href={`/product/${k.slug}`} className="underline underline-offset-2">{k.feet} ft</Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row" className="font-semibold">Retail list, shipping included</th>
                  {kits.map((k) => <td key={k.slug} className="price text-center">{formatCad(k.price, 2)}</td>)}
                </tr>
                <tr>
                  <th scope="row" className="font-normal">Retail per foot</th>
                  {kits.map((k) => <td key={k.slug} className="text-center">{formatCad(kitPerFoot(k), 2)}</td>)}
                </tr>
                <tr>
                  <th scope="row" className="font-normal">Pucks</th>
                  {kits.map((k) => <td key={k.slug} className="text-center">{kitLightCount(k)}</td>)}
                </tr>
                <tr>
                  <th scope="row" className="font-normal">Track supplied</th>
                  {kits.map((k) => <td key={k.slug} className="text-center">{kitTrackFeet(k)} ft</td>)}
                </tr>
                {kitComponents.map((c) => (
                  <tr key={c.key}>
                    <th scope="row" className="font-normal">{c.name}</th>
                    {kits.map((k) => <td key={k.slug} className="text-center">{k.bom[c.key] ? k.bom[c.key] : <span className="text-[var(--color-border-strong)]">–</span>}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-sm text-[var(--color-muted)]">
            Retail list prices in Canadian dollars, before tax; trade pricing by account. Track is cut in 42-inch pieces, so each kit supplies a little more than its nominal run.
            <span className="md:hidden"> Slide the table sideways to see every kit.</span>
          </p>
        </div>
      </section>

      <section id="whats-included" className="scroll-mt-28 border-t border-[var(--color-border)] bg-[var(--color-bg-warm)]">
        <div className="shell section">
          <h2 className="font-display h2-fluid track-title">What each component does on the job</h2>
          <ul className="mt-9 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {kitComponents.map((c) => (
              <li key={c.key}>
                <Link href={`/product/${c.productSlug}`} className="group flex gap-4">
                  <span className="grid size-[72px] shrink-0 place-items-center overflow-hidden border border-[var(--color-border)] bg-white">
                    <Image src={c.image} alt={`${c.name} for 12V track lighting`} width={72} height={72} className="size-[72px] object-contain" />
                  </span>
                  <span>
                    <span className="block font-semibold text-[var(--color-ink)] group-hover:underline">{c.name}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-[var(--color-text-soft)]">{c.blurb}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="smart-control" className="scroll-mt-28">
        <div className="shell section grid gap-10 md:grid-cols-2 md:items-center">
          <Photo name="home-blue-app-control" ratio="aspect-[4/3]" sizes="(max-width: 768px) 100vw, 560px" />
          <div>
            <p className="eyebrow text-[var(--color-gold-text)]">The controller</p>
            <h2 className="font-display h2-fluid mt-2">Program it on install day. Hand it over at the door.</h2>
            <div className="mt-4 space-y-4 text-[var(--color-text-soft)]">
              <p>Every kit&rsquo;s controller runs WLED, open-source lighting firmware with a free Android and iPhone app. Set the zones, a few scenes and a sunset schedule before you pack up, then show the homeowner the app.</p>
              <p>Scenes live on the controller, not in a cloud account, so nothing is tied to your phone or to ours, and the schedule keeps running if the internet drops. No subscription for you or the customer.</p>
            </div>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-1.5 text-[0.95rem] text-[var(--color-text-soft)]">
              {["16 million colours and a warm white", "Saved scenes for each holiday", "Sunset and timer schedules", "Zones for each side of the house", "Works with Alexa and Google Home", "Runs offline once it is set"].map((t) => (
                <li key={t} className="border-t border-[var(--color-border)] py-1.5">{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="border-t border-[var(--color-border)]">
        <div className="shell section grid gap-10 md:grid-cols-2 md:items-center">
          <div>
            <p className="eyebrow text-[var(--color-gold-text)]">Track colours</p>
            <h2 className="font-display h2-fluid mt-2">Four finishes, matched to the soffit.</h2>
            <p className="mt-4 text-[var(--color-text-soft)]">Confirm the soffit colour with the customer before ordering: the track mounts on the underside of the eave, so that is the surface it has to blend into. Black, white, wicker and brown cover most installed soffit, and screws ship in the matching colour.</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {kitColours.map((c) => (
                <li key={c.key} className="inline-flex min-h-[40px] items-center gap-2 border border-[var(--color-border-strong)] px-3 text-sm">
                  <span aria-hidden className="size-4 rounded-full border border-black/20" style={{ background: c.hex }} />
                  {c.label}
                </li>
              ))}
            </ul>
          </div>
          <Photo name="detail-tracks" ratio="aspect-[4/3]" sizes="(max-width: 768px) 100vw, 560px" />
        </div>
      </section>

      <section className="border-t border-[var(--color-border)] bg-[var(--color-bg-warm)]">
        <div className="shell section">
          <div className="mx-auto max-w-3xl">
            <h2 className="font-display h2-fluid">Before you quote</h2>
            <div className="mt-5 border-t border-[var(--color-border-strong)]">
              {FAQ.map((f) => (
                <details key={f.q} className="group border-b border-[var(--color-border-strong)]">
                  <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 py-3 font-semibold text-[var(--color-ink)]">
                    {f.q}
                    <span aria-hidden className="text-xl leading-none text-[var(--color-muted)] transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="pb-5 pr-6 leading-relaxed text-[var(--color-text-soft)]">{f.a}</p>
                </details>
              ))}
            </div>
            <div className="mt-8 grid gap-6 sm:grid-cols-3">
              {[
                ["Ship to the site, or pick up", `Free to any address in Canada, job site included, or collect from the counter at ${BRAND.street}, ${BRAND.city}.`, "/shipping-returns", "Shipping and pickup"],
                ["Five years on parts", "A puck, controller or supply that fails from a defect inside five years is replaced.", "/warranty", "Read the warranty"],
                ["Trade account", "Contractor price list for every kit and component, one business day.", "/trade-account", "Get trade pricing"]
              ].map(([t, b, h, l]) => (
                <div key={t}>
                  <h3 className="font-display text-[1.1rem]">{t}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--color-text-soft)]">{b}</p>
                  <Link href={h} className="text-link mt-1 inline-flex min-h-[40px] items-center text-sm">{l}</Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
