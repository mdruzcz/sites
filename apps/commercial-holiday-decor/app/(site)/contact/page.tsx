import Link from "next/link";
import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { QuoteForm } from "@/components/QuoteForm";
import { JsonLd } from "@/components/JsonLd";
import { site } from "@/lib/site";
import { pageMeta } from "@/lib/meta";

const TITLE = "Contact Commercial Holiday Decor | Thamesford, ON";
const DESCRIPTION =
  "Call 519-266-6796 or visit 105 George Street, Thamesford. Talk to us about commercial trees, wreaths, displays and installation. Reply in one business day.";

export const metadata: Metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: "/contact" });

export default function ContactPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Contact Commercial Holiday Decor",
    url: `${site.url}/contact`,
    mainEntity: {
      "@type": "LocalBusiness",
      "@id": `${site.url}/#business`,
      name: site.name,
      telephone: site.phone,
      email: site.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: site.address.street,
        addressLocality: site.address.city,
        addressRegion: site.address.region,
        postalCode: site.address.postalCode,
        addressCountry: site.address.country
      }
    }
  };

  return (
    <>
      <JsonLd data={jsonLd} />

      <PageHero
        photo="own-park-arch"
        eyebrow="Get in touch"
        title="Contact us"
        intro={`We answer our own phone and inbox. Most messages get a reply within ${site.responseTime}.`}
        crumbs={[{ name: "Contact", href: "/contact" }]}
      />

      <section className="bg-[var(--color-bg)]">
        <div className="shell section">
          <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <div className="reveal">
              <p className="eyebrow eyebrow-rule text-[var(--color-gold-text)]">Direct</p>
              <h2 className="font-display h2-fluid mt-6">Reach us</h2>

              <div className="mt-10 space-y-5">
                <a href={site.phoneHref} className="card flex items-center justify-between gap-4 p-6">
                  <span>
                    <span className="eyebrow block text-[var(--color-muted)]">Phone</span>
                    <span className="mt-1.5 block text-lg font-semibold">{site.phone}</span>
                  </span>
                  <span aria-hidden className="text-[var(--color-gold-text)]">→</span>
                </a>
                <a href={site.emailHref} className="card flex items-center justify-between gap-4 p-6">
                  <span>
                    <span className="eyebrow block text-[var(--color-muted)]">Email</span>
                    <span className="mt-1.5 block break-all text-lg font-semibold">{site.email}</span>
                  </span>
                  <span aria-hidden className="text-[var(--color-gold-text)]">→</span>
                </a>
                <a href={site.mapLink} target="_blank" rel="noopener noreferrer" className="card flex items-center justify-between gap-4 p-6">
                  <address className="not-italic">
                    <span className="eyebrow block text-[var(--color-muted)]">Shop &amp; office</span>
                    <span className="mt-1.5 block text-lg font-semibold">{site.address.street}</span>
                    <span className="block text-lg font-semibold">
                      {site.address.city}, {site.address.region} {site.address.postalCode}
                    </span>
                    <span className="mt-2 block text-sm leading-relaxed text-[var(--color-text-soft)]">
                      Serving commercial and municipal properties across Southwestern Ontario.
                    </span>
                  </address>
                  <span aria-hidden className="text-[var(--color-gold-text)]">→</span>
                </a>
                <div className="card p-6">
                  <span className="eyebrow block text-[var(--color-muted)]">Hours</span>
                  <span className="mt-1.5 block text-lg font-semibold">{site.hours}</span>
                </div>
              </div>

              <p className="mt-9 text-sm leading-relaxed text-[var(--color-text-soft)]">
                Looking for pricing?{" "}
                <Link href="/quote" className="font-semibold text-[var(--color-gold-text)] hover:underline">
                  Request a quote
                </Link>{" "}
                and we will book a site walk-through.
              </p>

              <div className="mt-10 overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)]">
                <iframe
                  title="Map showing Commercial Holiday Decor at 105 George Street, Thamesford, Ontario"
                  src={site.mapEmbed}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="block aspect-[4/3] w-full border-0"
                />
              </div>
            </div>

            <div className="reveal rounded-3xl border border-[var(--color-border)] bg-white p-7 md:p-10">
              <h2 className="font-display text-xl">Send us the details</h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-soft)]">
                The more you can tell us about the property, the faster we can come back with something
                useful.
              </p>
              <div className="mt-8">
                <QuoteForm source="contact" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
