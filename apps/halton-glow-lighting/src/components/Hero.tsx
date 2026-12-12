import Image from "next/image";
import { site } from "@/lib/site";
import { PhoneIcon } from "./icons";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-16 lg:pt-0 lg:min-h-[92vh] lg:flex lg:items-center bg-[var(--night-deep)]">
      {/* Mobile: photo on top, copy below (keeps the image sharp). Desktop: full-bleed. */}
      <div className="relative aspect-[16/10] lg:absolute lg:inset-0 lg:aspect-auto">
        <Image
          src="/images/hero-led-house.png"
          alt="Two-storey stone and stucco home with warm-white permanent LED lighting tracing every roofline at dusk"
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        <div
          className="absolute inset-0 hidden lg:block"
          style={{
            background:
              "linear-gradient(90deg, rgba(10,18,32,0.94) 0%, rgba(10,18,32,0.82) 38%, rgba(10,18,32,0.35) 70%, rgba(10,18,32,0.15) 100%)",
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[var(--night-deep)] to-transparent" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pb-14 pt-2 lg:py-32 w-full">
        <div className="max-w-xl">
          <p className="eyebrow mb-5">Burlington · Oakville</p>

          <h1 className="font-display text-[2.6rem] leading-[1.05] sm:text-5xl lg:text-[4.25rem] font-semibold text-white mb-6">
            Permanent outdoor lighting,{" "}
            <span className="text-gradient-gold">composed</span> for your
            architecture.
          </h1>

          <p className="text-lg text-white/80 mb-9 leading-relaxed">
            Warm-white accent lighting that traces your rooflines and brings out
            stone and detail after dark. Discreet by day, quietly reassuring
            every night of the year — with full colour on hand whenever an
            occasion calls for it.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 mb-12">
            <a href="#contact" className="btn-primary" data-umami-event="hero-price">
              See your typical investment
            </a>
            <a href={site.phoneHref} className="btn-ghost" data-umami-event="hero-call">
              <PhoneIcon className="w-4 h-4" />
              {site.phone}
            </a>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-0 sm:divide-x divide-[var(--hairline)] border-t pt-6" style={{ borderColor: "var(--hairline)" }}>
            {site.trustBadges.map((b, i) => (
              <div key={b.label} className={i === 0 ? "sm:pr-5" : "sm:px-5"}>
                <dt className="text-sm font-semibold text-white">{b.label}</dt>
                <dd className="text-sm text-white/70 mt-0.5">{b.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
