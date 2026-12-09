import type { Metadata } from "next";
import { QuoteForm } from "@/components/quote-form";
import { Breadcrumbs, Headline } from "@/components/ui";
import { breadcrumbLd, JsonLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";
import { phoneHref, site } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Contact Us",
  description:
    "Contact Site Furnishings Direct for commercial benches, picnic tables, receptacles and bike racks. Call, email or send a request and we reply within one business day.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <section className="bg-[var(--soft)]">
        <div className="wrap pt-2">
          <Breadcrumbs items={[{ name: "Contact", path: "/contact" }]} />
        </div>
        <div className="wrap pb-12 pt-4">
          <Headline as="h1" size="h1" title="Contact" accent="Talk to a site furnishings specialist." />
          <p className="lede mt-5 max-w-2xl">
            Send us a photo of your site, a landscape plan or just a list of what you need. We&rsquo;ll suggest products, quantities and layout, and send delivered pricing.
          </p>
        </div>
      </section>
      <section className="wrap grid gap-12 py-16 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <h2 className="eyebrow">Office</h2>
          <dl className="mt-4 space-y-6">
            {phoneHref && (
              <div>
                <dt className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">Phone</dt>
                <dd>
                  <a href={phoneHref} className="inline-flex min-h-[44px] items-center text-[1.3rem] font-medium text-[var(--ink)]">
                    {site.phone}
                  </a>
                </dd>
              </div>
            )}
            <div>
              <dt className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">Email</dt>
              <dd>
                <a href={`mailto:${site.email}`} className="inline-flex min-h-[44px] items-center text-[1.05rem] text-[var(--ink)] underline underline-offset-4">
                  {site.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">Address</dt>
              <dd className="mt-1">
                {site.address.street}
                <br />
                {site.address.locality}, {site.address.region} {site.address.postalCode}
              </dd>
            </div>
            <div>
              <dt className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">Office hours</dt>
              <dd className="mt-1">
                {site.hours}
                <br />
                Closed weekends and statutory holidays
              </dd>
            </div>
          </dl>
        </div>
        <QuoteForm responseTime={site.responseTime} phone={site.phone} phoneHref={phoneHref} showList={false} />
      </section>
      <JsonLd data={breadcrumbLd([{ name: "Contact", path: "/contact" }])} />
    </>
  );
}
