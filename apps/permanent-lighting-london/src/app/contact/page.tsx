import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { QuoteForm } from "@/components/quote-form";
import { Icon, Seal } from "@/components/ui";
import { breadcrumbLd, JsonLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";
import { phoneDisplay, phoneHref, site, smsHref } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Free Quote & Contact",
  description: `Request a free permanent lighting quote in ${site.cityLong} from the ${site.system.brand} Certified Contractor. We measure on site and reply within ${site.responseTime}.`,
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Free quote"
        title={<>Tell us about the building. <em>We will price it.</em></>}
        intro={`Fill in what you know. We reply within ${site.responseTime} to book a time to measure, or with a first estimate from satellite imagery.`}
        crumb={{ name: "Contact", path: "/contact" }}
      />
      <section className="section">
        <div className="wrap grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
          <QuoteForm interests={site.interests} responseTime={site.responseTime} phone={phoneDisplay} phoneHref={phoneHref} city={site.city} formId="contact" tone={site.layout === "aurora" ? "dark" : "light"} />
          <aside className="grid content-start gap-8">
            <div>
              <h2 className="h3">Talk to us</h2>
              <ul className="mt-4 grid gap-3">
                {phoneHref && (
                  <li>
                    <a href={phoneHref} className="talk-row">
                      <Icon name="phone" className="text-[var(--link)]" />
                      <span>
                        Call {phoneDisplay}
                        <small>{site.hours}</small>
                      </span>
                    </a>
                  </li>
                )}
                {smsHref && (
                  <li>
                    <a href={smsHref} className="talk-row">
                      <Icon name="chat" className="text-[var(--link)]" />
                      <span>
                        Text the same number
                        <small>Send a photo of the house if you like</small>
                      </span>
                    </a>
                  </li>
                )}
                {site.email && (
                  <li>
                    <a href={`mailto:${site.email}`} className="talk-row">
                      <Icon name="chat" className="text-[var(--link)]" />
                      <span>
                        {site.email}
                        <small>Answered within {site.responseTime}</small>
                      </span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <div>
              <h2 className="h3">What happens next</h2>
              <ol className="mt-4 grid gap-4">
                {[
                  ["We get in touch", `Within ${site.responseTime}, by phone or email, whichever you prefer.`],
                  ["We measure", "On site, or from satellite imagery for a first number. You choose which rooflines to light."],
                  ["You get a firm price", "In writing, with the track colour and the layout spelled out. No obligation."],
                ].map(([t, d], i) => (
                  <li key={t} className="flex gap-4">
                    <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-[var(--accent)] text-sm font-bold text-[var(--on-accent)]">{i + 1}</span>
                    <span>
                      <strong className="block">{t}</strong>
                      <span className="text-[var(--muted)]">{d}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="flex items-center gap-4 border-t border-[var(--line)] pt-6">
              <Seal size={84} className="flex-none" />
              <p className="text-sm text-[var(--muted)]">
                {site.name} is the {site.system.brand} Certified Contractor and installer for {site.cityLong}. We serve {site.areaServed.slice(0, 6).join(", ")} and the rest of {site.county}.
              </p>
            </div>
          </aside>
        </div>
      </section>
      <JsonLd data={breadcrumbLd([{ name: "Contact", path: "/contact" }])} />
    </>
  );
}
