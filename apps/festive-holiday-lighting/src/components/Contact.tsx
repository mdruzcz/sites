import { site } from "@/lib/site";
import { PhoneIcon, MapPinIcon } from "./icons";
import { PriceQuoteForm } from "./PriceQuoteForm";

/**
 * Quote section at the bottom of most pages. The form is the short instant-price
 * form (3 required answers, extras collapsed) posting to /api/contact.
 */
export function Contact({ cityName, priceAnchor = true }: { cityName?: string; /** false where the page already has #get-price higher up */ priceAnchor?: boolean }) {
  return (
    <section id="contact" className="relative py-16 lg:py-28 bg-[var(--paper)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
          {/* Left column */}
          <div>
            <p className="eyebrow-pill candy">Get in touch</p>
            <h2 className="font-display h2-fluid mt-4 mb-5">
              Your price, <span className="font-accent text-candy">before the kettle boils</span>
            </h2>
            <p className="lead text-[var(--ink-soft)] mb-8">
              Pick classic or permanent, give us a rough roofline length or your address, and we&apos;ll take it from there. We reply within {site.responseTime} with your free, no-obligation quote. Got a photo of the house? Add it under &ldquo;more details&rdquo; and we can often rough in a price before we visit.
            </p>

            <div className="space-y-5 mb-8">
              <a href={site.phoneHref} className="flex items-center gap-4 group min-h-11">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 bg-[var(--candy)]">
                  <PhoneIcon className="text-white" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider mb-0.5 text-[var(--ink-soft)]">Phone</p>
                  <p className="font-bold text-[var(--ink)] group-hover:text-[var(--candy)] transition">{site.phone}</p>
                </div>
              </a>

              <div className="flex items-center gap-4 min-h-11">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 bg-[var(--pine)]">
                  <MapPinIcon className="text-white" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider mb-0.5 text-[var(--ink-soft)]">Service area</p>
                  <p className="font-bold text-[var(--ink)]">Hamilton · Burlington · Oakville · Niagara · and more</p>
                </div>
              </div>
            </div>

            <div className="card p-5">
              <p className="font-bold mb-1">Hours of operation</p>
              <p className="text-sm text-[var(--ink-soft)]">Mon – Fri: 8:00 AM – 6:00 PM</p>
              <p className="text-sm text-[var(--ink-soft)]">Extended hours during the holiday season</p>
            </div>
          </div>

          {/* Form */}
          <div id={priceAnchor ? "get-price" : undefined} className="scroll-mt-24">
            <PriceQuoteForm variant="full" placement={cityName ? `contact-section-${cityName}` : "contact-section"} city={cityName} />
          </div>
        </div>
      </div>
    </section>
  );
}
