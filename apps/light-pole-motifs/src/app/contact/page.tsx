import type { Metadata } from "next";
import { QuoteForm } from "@/components/quote-form";
import { Breadcrumbs, Eyebrow, Headline } from "@/components/ui";
import { breadcrumbLd, JsonLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";
import { phoneHref, site } from "@/lib/site";

const c = site.contact;
export const metadata: Metadata = pageMeta({ title: c.title, description: c.metaDescription, path: "/contact" });

export default function ContactPage() {
  return (
    <section className="bg-[var(--page-2)]">
      <div className="wrap pt-2">
        <Breadcrumbs items={[{ name: "Contact", path: "/contact" }]} />
      </div>
      <div className="wrap grid gap-12 pb-20 pt-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <Eyebrow>{c.eyebrow}</Eyebrow>
          <Headline as="h1" size="h1" title={c.h1} accent={c.h1Accent} className="mt-6" />
          <p className="lede mt-6">{c.intro}</p>
          <dl className="mt-10 space-y-6 border-t border-[var(--line)] pt-8">
            {site.phone && phoneHref && (
              <div>
                <dt className="eyebrow !text-[0.68rem]">Phone</dt>
                <dd className="mt-1">
                  <a href={phoneHref} className="inline-flex min-h-[44px] items-center text-[1.3rem] font-semibold">
                    {site.phone}
                  </a>
                </dd>
              </div>
            )}
            {site.email && (
              <div>
                <dt className="eyebrow !text-[0.68rem]">Email</dt>
                <dd className="mt-1">
                  <a href={`mailto:${site.email}`} className="inline-flex min-h-[44px] items-center text-[1.1rem] underline underline-offset-4">
                    {site.email}
                  </a>
                </dd>
              </div>
            )}
            <div>
              <dt className="eyebrow !text-[0.68rem]">Office</dt>
              <dd className="mt-2 text-[var(--muted)]">
                {site.address.street}
                <br />
                {site.address.locality}, {site.address.region} {site.address.postalCode}
              </dd>
            </div>
            <div>
              <dt className="eyebrow !text-[0.68rem]">Reply time</dt>
              <dd className="mt-2 text-[var(--muted)]">Within {site.responseTime}.</dd>
            </div>
          </dl>
        </div>
        <QuoteForm interests={c.interests} orgTypes={c.orgTypes} responseTime={site.responseTime} phone={site.phone} phoneHref={phoneHref} />
      </div>
      <JsonLd data={breadcrumbLd([{ name: "Contact", path: "/contact" }])} />
    </section>
  );
}
