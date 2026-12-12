import Link from "next/link";
import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { TradeAccountForm } from "@/components/trade-account-form";
import { photo } from "@/lib/photos";
import { TRADE_CONTACT, TRADE_TYPES, mailHref, telHref } from "@/lib/trade";
import { BRAND, SITE_URL } from "@/lib/utils";

const PAGE_URL = `${SITE_URL}/trade-account`;
const TITLE = "Trade Account & Contractor Price List";
const DESCRIPTION =
  "Apply for an Illumi trade account and get the contractor price list for permanent 12V LED track lighting kits and parts. For roofers, eavestrough crews, electricians and lighting installers.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: { type: "website", title: `${TITLE} | ${BRAND.name}`, description: DESCRIPTION, url: PAGE_URL, images: [photo("install-eder").src] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION }
};

const FAQ: { q: string; a: string }[] = [
  { q: "How long does it take to hear back?", a: "One business day, Monday to Friday. A person at the trade desk reads every request and replies with the trade price list and the next steps for your account." },
  { q: "Is there a minimum order?", a: "Not to apply. Tell us your expected volume on the form if you know it; it helps us set the account up, and leaving it blank is fine." },
  { q: "Can I still buy at retail before the account is set up?", a: "Yes. The online store is open to everyone at the listed retail prices, with free shipping in Canada. Your trade pricing applies once the account is confirmed." },
  { q: "Do you sell to homeowners?", a: "The store is open to anyone, but this site is set up for contractors: spec tables, run-length kits and parts sold loose for custom layouts." }
];

export default function TradeAccountPage() {
  const tel = telHref();
  const mail = mailHref(TRADE_CONTACT.email, "Trade account");
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: `${TITLE} | ${BRAND.name}`,
      description: DESCRIPTION,
      url: PAGE_URL,
      about: { "@id": `${SITE_URL}/#organization` },
      audience: { "@type": "BusinessAudience", audienceType: TRADE_TYPES.join(", ") }
    },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero
        compact
        photo="install-eder"
        photoAlt="Installer on a ladder mounting a lighting controller under a dark soffit lined with lit puck lights"
        eyebrow="Trade accounts"
        title="Trade pricing for crews that install permanent lighting."
        intro="Send three details and get the contractor price list for every kit and component. One business day, no obligation."
        crumbs={[{ label: "Trade account" }]}
      />

      <section>
        <div className="shell section grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
          <div className="space-y-9">
            <div>
              <h2 className="font-display h2-fluid track-title is-left">What you get</h2>
              <ul className="mt-5 divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
                {[
                  ["Trade price list", "For the six run-length kits and every component sold loose. Pricing is per account, so it is sent, not published."],
                  ["Spec data", "Part-by-part kit contents, puck, track, controller and supply specs for your quotes and submittals."],
                  ["Layout help", "Send run lengths or photos; we return the parts list with power injection and amplifier points marked."],
                  ["Stock and shipping", `Parts held in ${BRAND.city}, packed in one to two business days, shipped free in Canada to your shop or the job.`]
                ].map(([t, b]) => (
                  <li key={t} className="grid gap-1 py-3 sm:grid-cols-[11rem_1fr] sm:gap-4">
                    <span className="font-semibold text-[var(--color-ink)]">{t}</span>
                    <span className="text-[0.975rem] leading-relaxed text-[var(--color-text-soft)]">{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-display h3-fluid">Who it is for</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {TRADE_TYPES.map((t) => (
                  <li key={t} className="spec-chip">{t}</li>
                ))}
              </ul>
            </div>

            {(tel || mail) && (
              <div className="note">
                <strong>Prefer to talk?</strong>{" "}
                {tel && <a href={tel} className="text-link">Call the trade desk at {TRADE_CONTACT.phone}</a>}
                {tel && mail && " or "}
                {mail && <a href={mail} className="text-link">email {TRADE_CONTACT.email}</a>}.
              </div>
            )}

            <p className="text-[var(--color-text-soft)]">
              Want a bigger commitment, such as tier pricing and homeowner referrals? See the <Link href="/professional-installer" className="text-link">installer program</Link>.
            </p>
          </div>

          <div id="trade-form" className="scroll-mt-28">
            <TradeAccountForm id="trade-form-page" />
          </div>
        </div>
      </section>

      <section className="border-t border-[var(--color-border)] bg-[var(--color-bg-warm)]">
        <div className="shell section">
          <h2 className="font-display h2-fluid track-title is-left">Before you apply</h2>
          <div className="mt-8 max-w-3xl border-t-2 border-[var(--color-ink)]">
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
        </div>
      </section>
    </>
  );
}
