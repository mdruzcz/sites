import { site } from "@/lib/site";
import { PhoneIcon } from "./icons";

export function CtaBand() {
  return (
    <section
      className="relative py-16 lg:py-20 border-y"
      style={{ backgroundColor: "var(--midnight)", borderColor: "var(--hairline)" }}
    >
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <p className="eyebrow mb-4">Concierge consultation</p>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold text-white mb-3 leading-tight">
              Let&apos;s walk your property and design it properly.
            </h2>
            <p className="text-white/75 text-lg">
              A private, no-obligation design consultation at your home — we
              measure, colour-match the track to your trim and show you exactly
              what will be lit.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0 w-full sm:w-auto">
            <a href="/#contact" className="btn-primary">
              Request a consultation
            </a>
            <a href={site.phoneHref} className="btn-ghost">
              <PhoneIcon className="w-4 h-4" />
              {site.phone}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
