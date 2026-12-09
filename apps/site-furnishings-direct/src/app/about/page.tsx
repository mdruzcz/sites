import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, Check, CtaBand, Headline } from "@/components/ui";
import { breadcrumbLd, JsonLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "About Us",
  description:
    "Site Furnishings Direct supplies commercial benches, picnic tables, receptacles and bike racks from Thamesford, Ontario, with delivered quotes and spec sheets across Canada.",
  path: "/about",
});

const MATERIALS = [
  { name: "Hot-dip galvanized steel", body: "Zinc-coated inside and out before powder coating, so a chip in the paint does not start rust. Used for frames, perforated seats and tables, receptacles and bike racks." },
  { name: "Recycled plastic lumber", body: "Solid HDPE made from post-consumer plastic. Colour runs all the way through, so scratches do not show, and it never needs paint." },
  { name: "Wood-plastic composite", body: "A blend of wood fibre and plastic with a real wood-grain look. Warm to the touch, splinter-free and low maintenance." },
  { name: "Stainless steel", body: "For bike racks and coastal or high-salt sites where you never want to touch up a finish." },
];

export default function AboutPage() {
  return (
    <>
      <section className="bg-[var(--soft)]">
        <div className="wrap pt-2">
          <Breadcrumbs items={[{ name: "About", path: "/about" }]} />
        </div>
        <div className="wrap pb-12 pt-4">
          <Headline as="h1" size="h1" title={`About ${site.name}`} accent="Commercial outdoor furniture, without the runaround." />
        </div>
      </section>
      <section className="section">
        <div className="wrap grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
          <div className="prose-sfd">
            <p className="lede">
              {site.name} is an Ontario supplier of commercial site furnishings, based in Thamesford near London. We focus on the products people actually order most: benches, picnic tables, trash receptacles and bike racks.
            </p>
            <h2>Why a short catalogue</h2>
            <p>
              Most site furnishing catalogues run to hundreds of models. Ours is deliberately short: the 20 products that cover nearly every park, school yard, campus, streetscape and commercial property. A short list means we know every product well, keep popular colours moving and can quote you quickly.
            </p>
            <h2>Who we work with</h2>
            <p>Municipal parks and public works departments, school boards, colleges and universities, property managers and condo boards, landscape architects, and the landscape and general contractors who install their designs.</p>
            <h2>How we quote</h2>
            <p>
              Every quote includes freight to your site, so you can compare total cost, not list price. We reply within {site.responseTime} and include spec sheets for each product, formatted for tenders and purchase orders when you need them.
            </p>
          </div>
          <div className="bg-[var(--soft)] p-7">
            <h2 className="h3 text-[1.1rem]">What you can count on</h2>
            <ul className="mt-4 space-y-3">
              {["Delivered pricing within one business day", "Spec sheets for every product", "Accessible table options in every range", "Custom colours on project orders", "Delivery anywhere in Canada"].map((t) => (
                <li key={t} className="flex gap-2.5">
                  <Check /> {t}
                </li>
              ))}
            </ul>
            <Link href="/quote" className="btn btn-accent mt-7 w-full">
              Start your project
            </Link>
          </div>
        </div>
      </section>
      <section className="section bg-[var(--soft)]" id="materials">
        <div className="wrap">
          <h2 className="display h2">Materials</h2>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {MATERIALS.map((m) => (
              <li key={m.name} className="bg-white p-6">
                <h3 className="h3">{m.name}</h3>
                <p className="mt-2 text-[0.92rem] text-[var(--muted)]">{m.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <CtaBand />
      <JsonLd data={breadcrumbLd([{ name: "About", path: "/about" }])} />
    </>
  );
}
