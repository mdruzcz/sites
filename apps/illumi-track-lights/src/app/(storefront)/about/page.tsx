import Link from "next/link";
import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { Photo } from "@/components/photo";
import { INSTALL_CITIES } from "@/lib/installation";
import { kits } from "@/lib/kits";
import { photo } from "@/lib/photos";
import { BRAND, POSTAL_ADDRESS, SITE_URL } from "@/lib/utils";

const PAGE_URL = `${SITE_URL}/about`;
const TITLE = "About Illumi: Track Lighting Supply in Woodstock, Ontario";
const DESCRIPTION =
  "Illumi Track Lights supplies permanent 12V LED track lighting to contractors from Woodstock, Ontario: run-length kits, every component, trade accounts and layout help.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: { type: "website", title: `${TITLE} | ${BRAND.name}`, description: DESCRIPTION, url: PAGE_URL, images: [photo("home-install").src] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION }
};

export default function AboutPage() {
  const feet = kits.map((k) => k.feet);
  const smallest = Math.min(...feet);
  const largest = Math.max(...feet);
  const installCities = [...INSTALL_CITIES.map((c) => c.city), "London"];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: `About ${BRAND.name}`,
    url: PAGE_URL,
    description: DESCRIPTION,
    // Same node the root layout describes; repeated here with the address so the page stands alone.
    mainEntity: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: BRAND.name,
      url: SITE_URL,
      email: BRAND.email,
      address: POSTAL_ADDRESS
    }
  };

  const facts: [string, React.ReactNode][] = [
    ["Where", BRAND.address],
    ["Who we supply", "Roofers, eavestrough and soffit crews, electricians, landscape and holiday lighting companies"],
    ["What we stock", `${kits.length} run-length kits, ${smallest} to ${largest} ft, and every component in them`],
    ["Voltage", "12V. Every light, controller, power supply and connector"],
    ["Shipping", "Free on every order, to any address in Canada"],
    ["Pickup", `Free, by appointment, at ${BRAND.street}`],
    ["Warranty", `${BRAND.warrantyYears} years on parts. Workmanship is covered on our own installs`],
    ["Trade pricing", <><Link href="/trade-account" className="text-link">Apply for a trade account</Link></>],
    ["How to reach us", <>The <Link href="/contact-us" className="text-link">contact form</Link> or <a href={`mailto:${BRAND.email}`} className="text-link">{BRAND.email}</a></>]
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero
        compact
        photo="home-install"
        eyebrow="About Illumi"
        title="A track lighting supplier for the trades."
        intro={`One permanent lighting system, kept in stock at ${BRAND.street} in ${BRAND.city}, ${BRAND.region}, and shipped to contractors across Canada.`}
        crumbs={[{ label: "About" }]}
      />

      <section>
        <div className="shell section grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
          <div className="space-y-10">
            <div>
              <h2 className="font-display h2-fluid">Why we sell to contractors</h2>
              <div className="mt-4 space-y-4 text-[var(--color-text-soft)]">
                <p>
                  <strong className="text-[var(--color-text)]">Short answer:</strong> the people best placed to install permanent lighting are already on the roofline for another reason.
                </p>
                <p>
                  <strong className="text-[var(--color-text)]">Long answer:</strong> a roofer replacing shingles, a crew hanging new eavestrough and soffit, an electrician adding an outdoor receptacle, a holiday lighting company tired of hanging and removing strings every year: each one has the ladders, the access and the customer. What they usually lack is a supplier that keeps the parts in stock, publishes the specs and answers wiring questions. That is the job Illumi does.
                </p>
                <p>
                  We do not publish trade pricing. <Link href="/trade-account" className="text-link">Apply for a trade account</Link> and the price list comes by return, within one business day.
                </p>
              </div>
            </div>

            <div>
              <h2 className="font-display h2-fluid">What is on the shelf</h2>
              <div className="mt-4 space-y-4 text-[var(--color-text-soft)]">
                <p>
                  {kits.length} run-length kits, from {smallest} to {largest} feet, each counted out to the last jumper. Every component is also sold loose for custom layouts, extensions and service calls. The whole line is 12V, so a part bought this season fits a run installed last season.
                </p>
                <p>
                  The controller runs WLED, open-source lighting firmware with a free app. Your customer&rsquo;s lights do not depend on any one company keeping an app alive, ours included, and the customer relationship stays with you.
                </p>
                <p>
                  <Link href="/diy-kits" className="text-link">Kits by run length</Link>
                  <span className="mx-2 text-[var(--color-border-strong)]">|</span>
                  <Link href="/shop" className="text-link">All components</Link>
                </p>
              </div>
            </div>

            <div>
              <h2 className="font-display h2-fluid">Where our crew installs</h2>
              <div className="mt-4 space-y-4 text-[var(--color-text-soft)]">
                <p>
                  We install in {installCities.slice(0, -1).join(", ")} and {installCities[installCities.length - 1]}, and in the towns between them. An install starts with a free measurement at the house. The track is matched to your soffit colour, the wiring is sealed, and we walk you through the app before we leave. The parts carry the same five-year warranty as a kit you put up yourself.
                </p>
                <p>
                  <Link href="/installation" className="text-link">Installation areas and what is included</Link>
                </p>
              </div>
            </div>

            <div>
              <h2 className="font-display h2-fluid">What happens when you write to us</h2>
              <div className="mt-4 space-y-4 text-[var(--color-text-soft)]">
                <p>
                  We answer the inbox within one business day. Send a photo of the house and we will tell you which kit fits. Send a photo of a dead light and we will ship the replacement.
                </p>
                <p className="note">
                  <strong>Not sure where to start?</strong> The <Link href="/resources" className="text-link">guides</Link> cover measuring, mounting and wiring, and <Link href="/how-it-works" className="text-link">how it works</Link> walks through an install from the tape measure to the app.
                </p>
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="grid grid-cols-2 gap-3">
              <Photo name="soffit-lights-perm" ratio="aspect-[4/5]" sizes="(max-width: 1024px) 50vw, 240px" />
              <Photo name="detail-tracks" ratio="aspect-[4/5]" sizes="(max-width: 1024px) 50vw, 240px" />
            </div>

            <div className="border border-[var(--color-border)] p-5 md:p-6">
              <h2 className="eyebrow text-[var(--color-gold-text)]">Illumi in brief</h2>
              <dl className="mt-3 text-[0.95rem]">
                {facts.map(([k, v]) => (
                  <div key={k} className="border-t border-[var(--color-border)] py-3 first:border-t-0 first:pt-0">
                    <dt className="eyebrow text-[var(--color-text-soft)]">{k}</dt>
                    <dd className="mt-0.5 text-[var(--color-text)]">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        </div>
      </section>

      <section className="border-y border-[var(--color-border)] bg-[var(--color-bg-warm)]">
        <div className="shell section grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-start">
          <div>
            <p className="eyebrow text-[var(--color-gold-text)]">Where to find us</p>
            <h2 className="font-display h2-fluid mt-2">Stock, packing and pickup at one address.</h2>
            <p className="mt-4 text-[var(--color-text-soft)]">
              Orders are packed within one to two business days and ship free anywhere in Canada. If you are near {BRAND.city}, choose pickup at checkout and wait for the email that says your order is ready. Pickups are by appointment and cost nothing.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/trade-account" className="btn-primary">Get trade pricing</Link>
              <Link href="/contact-us" className="btn-secondary">Ask us a question</Link>
            </div>
          </div>
          <div className="border border-[var(--color-border)] bg-white p-6">
            <h3 className="eyebrow text-[var(--color-gold-text)]">Pickup address</h3>
            <address className="font-display mt-2 text-[1.35rem] not-italic leading-snug">
              {BRAND.street}
              <br />
              {BRAND.city}, {BRAND.regionCode} {BRAND.postal}
            </address>
            <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
              <a href={BRAND.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-link inline-flex min-h-[44px] items-center">Open in Google Maps</a>
              <Link href="/shipping-returns#pickup" className="text-link inline-flex min-h-[44px] items-center">How pickup works</Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
