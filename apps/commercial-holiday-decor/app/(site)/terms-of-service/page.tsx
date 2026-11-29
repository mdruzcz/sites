import type { Metadata } from "next";
import { site } from "@/lib/site";
import { PageHero } from "@/components/PageHero";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta({
  title: "Terms of Service | Commercial Holiday Decor",
  description:
    "Commercial Holiday Decor's terms of service, covering use of this website, quote requests and the commercial holiday decor services we provide in Ontario.",
  path: "/terms-of-service"
});

export default function TermsPage() {
  return (
    <>
    <PageHero photo="own-park-trees" title="Terms of Service" crumbs={[{ name: "Terms of Service", href: "/terms-of-service" }]} />
    <section className="bg-[var(--color-surface)] py-16 md:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <p className="text-sm text-[var(--color-muted)] mb-8">Last updated: May 2025</p>

        <div className="prose-clean max-w-none space-y-6">
          <section>
            <h2 className="font-display h3-fluid text-[var(--color-text)] mb-3">1. Acceptance of Terms</h2>
            <p>By using the Commercial Holiday Decor website and services, you agree to these terms. If you do not agree, please do not use our services.</p>
          </section>

          <section>
            <h2 className="font-display h3-fluid text-[var(--color-text)] mb-3">2. Services</h2>
            <p>Commercial Holiday Decor provides permanent outdoor LED lighting installation, repair, maintenance, and consultation services in Southwestern Ontario. Specific terms for each engagement are set out in our service agreement provided at the time of booking.</p>
          </section>

          <section>
            <h2 className="font-display h3-fluid text-[var(--color-text)] mb-3">3. Quotes and Pricing</h2>
            <p>All quotes provided are estimates based on information available at the time. Final pricing is confirmed after an on-site assessment. We provide detailed, written quotes before any work begins.</p>
          </section>

          <section>
            <h2 className="font-display h3-fluid text-[var(--color-text)] mb-3">4. Warranty</h2>
            <p>Our lifetime warranty covers LED lights, mounting hardware, and installation workmanship as described in the warranty documentation provided at installation. The warranty is non-transferable and applies to residential installations only unless otherwise agreed in writing.</p>
          </section>

          <section>
            <h2 className="font-display h3-fluid text-[var(--color-text)] mb-3">5. Limitation of Liability</h2>
            <p>Commercial Holiday Decor&apos;s liability is limited to the value of the services provided. We are not responsible for indirect, incidental, or consequential damages.</p>
          </section>

          <section>
            <h2 className="font-display h3-fluid text-[var(--color-text)] mb-3">6. Contact</h2>
            <p>For questions about these terms, contact us at <a href={site.emailHref} className="text-[var(--color-ember-text)] hover:underline">{site.email}</a>.</p>
          </section>
        </div>
      </div>
    </section>
    </>
  );
}
