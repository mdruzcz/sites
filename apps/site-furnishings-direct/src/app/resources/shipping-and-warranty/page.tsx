import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, CtaBand, FaqList, Headline } from "@/components/ui";
import { breadcrumbLd, faqLd, JsonLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = pageMeta({
  title: "Shipping & Warranty",
  description: "How site furnishings ship to Canada, what to check on delivery day, and how manufacturer guarantees, returns and tax-exempt orders are handled on your quote.",
  path: "/resources/shipping-and-warranty",
});

const crumbs = [
  { name: "Resource Center", path: "/resources" },
  { name: "Shipping & Warranty", path: "/resources/shipping-and-warranty" },
];

const SECTIONS = [
  { heading: "How orders ship", body: "Site furnishings are heavy and bulky, so they travel by LTL freight on pallets rather than by courier. Your quote includes freight to your delivery address, and it states the expected ship date before you commit. Quick Ship items leave the factory sooner than made-to-order colours and sizes." },
  { heading: "Delivery day", body: "Tell us whether the site has a loading dock or forklift. If it does not, we add a lift-gate truck so pallets can be lowered to the ground. Before signing for the delivery, check each pallet for damage and note anything you see on the carrier's delivery receipt, then send us photos. That note is what makes a freight claim straightforward." },
  { heading: "Assembly and installation", body: "Most products ship knocked down with hardware and instructions and go together with basic hand tools. Surface-mount and in-ground products need concrete anchors or footings, which your contractor or works crew installs. We can include anchor kits on the quote." },
  { heading: "Manufacturer guarantees", body: "Products are covered by the manufacturer's guarantee, which varies by product line and is shown on each product page: up to 50 years against breakage on most recycled plastic, and 10 or 20 years on thermoplastic-coated steel lines. If something fails, contact us with your order details and photos and we handle the claim with the manufacturer." },
  { heading: "Returns and cancellations", body: "Many items are made to order in your chosen colour and size, so return and cancellation terms depend on the product. The terms that apply are written on your quote. If an item arrives damaged or incorrect, tell us right away and we will put it right." },
  { heading: "Taxes and purchase orders", body: "Quotes are in Canadian dollars with applicable sales tax shown separately. We accept purchase orders from municipalities, school boards and other public bodies. If your organization holds a tax exemption, send the certificate with your order." },
];

const FAQS = [
  { q: "Is freight included in the price?", a: "The prices on product pages are starting prices before freight. Your quote adds freight to your address and shows one delivered total, so there are no surprises at the border or the door." },
  { q: "How long does delivery take?", a: "It depends on the product, colour and your location. Quick Ship items leave soonest; made-to-order items take longer. Your quote states the expected ship date." },
  { q: "Do I need a forklift?", a: "No. Tell us if the site has no dock or forklift and we will arrange a lift-gate delivery." },
];

export default function ShippingPage() {
  return (
    <>
      <section className="bg-[var(--soft)]">
        <div className="wrap pt-2">
          <Breadcrumbs items={crumbs} />
        </div>
        <div className="wrap pb-12 pt-4">
          <Headline as="h1" size="h1" title="Shipping and warranty" accent="What to expect from quote to delivery." />
        </div>
      </section>
      <article className="section">
        <div className="wrap max-w-3xl space-y-10">
          {SECTIONS.map((s) => (
            <section key={s.heading}>
              <h2 className="display text-[1.5rem]">{s.heading}</h2>
              <p className="mt-3">{s.body}</p>
            </section>
          ))}
          <p className="border-l-2 border-[var(--accent)] pl-4 text-[0.95rem]">
            Questions about a specific order? Email{" "}
            <a href={`mailto:${site.email}`} className="font-semibold text-[var(--ink)] underline underline-offset-4">
              {site.email}
            </a>{" "}
            or <Link href="/contact" className="font-semibold text-[var(--ink)] underline underline-offset-4">contact us</Link>.
          </p>
        </div>
      </article>
      <section className="section bg-[var(--soft)]">
        <div className="wrap max-w-3xl">
          <h2 className="display h2">Quick answers</h2>
          <div className="mt-8">
            <FaqList items={FAQS} />
          </div>
        </div>
      </section>
      <CtaBand />
      <JsonLd data={breadcrumbLd(crumbs)} />
      <JsonLd data={faqLd(FAQS)} />
    </>
  );
}
