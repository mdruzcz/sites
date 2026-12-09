import type { Metadata } from "next";
import { QuoteForm } from "@/components/quote-form";
import { Breadcrumbs, Headline } from "@/components/ui";
import { breadcrumbLd, JsonLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";
import { phoneHref, site } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Request a Quote",
  description:
    "Request a delivered quote for commercial benches, picnic tables, trash receptacles and bike racks. Send your product list and we reply within one business day.",
  path: "/quote",
});

export default function QuotePage() {
  return (
    <section>
      <div className="wrap pt-2">
        <Breadcrumbs items={[{ name: "Request a quote", path: "/quote" }]} />
      </div>
      <div className="wrap grid gap-12 pb-20 pt-4 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <p className="eyebrow">Start your project</p>
          <Headline as="h1" size="h1" title="Request a quote" accent="Delivered pricing, one business day." className="mt-3" />
          <p className="lede mt-6">
            Check your product list and quantities, tell us where it&rsquo;s going, and we&rsquo;ll send pricing with freight to your site, lead times and spec sheets for every product.
          </p>
          <ul className="mt-8 space-y-4 border-t border-[var(--line)] pt-8 text-[0.95rem]">
            <li>
              <strong className="text-[var(--ink)]">Have a site plan or drawing?</strong> Email it to{" "}
              <a href={`mailto:${site.email}`} className="underline underline-offset-4">
                {site.email}
              </a>{" "}
              and mention your name, and we&rsquo;ll match it to your request.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Tendering?</strong> Add the tender number in the details box and we&rsquo;ll format the quote to suit.
            </li>
            {phoneHref && (
              <li>
                <strong className="text-[var(--ink)]">Rather call?</strong>{" "}
                <a href={phoneHref} className="underline underline-offset-4">
                  {site.phone}
                </a>
                , {site.hours.toLowerCase()}.
              </li>
            )}
          </ul>
        </div>
        <QuoteForm responseTime={site.responseTime} phone={site.phone} phoneHref={phoneHref} />
      </div>
      <JsonLd data={breadcrumbLd([{ name: "Request a quote", path: "/quote" }])} />
    </section>
  );
}
