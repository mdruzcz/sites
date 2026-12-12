import Link from "next/link";
import { site } from "@/lib/site";
import { PICKS } from "@/lib/photos";
import { Photo } from "./Photo";
import { PriceQuoteForm } from "./PriceQuoteForm";
import { PhoneIcon, CheckIcon } from "./icons";

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-[var(--ink)] text-white">
      <Photo name={PICKS.heroHome} ratio="absolute inset-0" sizes="100vw" priority scrim="hero" className="!absolute" />
      <div className="shell relative grid gap-8 pt-28 pb-14 md:pt-36 md:pb-24 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-10">
        <div className="reveal">
          <p className="eyebrow-pill">Family owned · Hamilton to Niagara</p>
          <h1 className="font-display display mt-5 max-w-2xl text-white drop-shadow-sm">
            Classic Christmas lights, hung for you.
            <span className="font-accent mt-2 block text-[0.62em] leading-tight text-[var(--gold)]">And taken down in January, too.</span>
          </h1>
          <p className="lead mt-5 max-w-xl text-white/90">
            Warm C9 rooflines, wrapped trees, garland and wreaths, designed and installed by our own insured crew, then taken down and stored after the holidays. Rather never climb a ladder again? Ask about permanent LED rooflines that stay up all year.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href={site.phoneHref} className="btn-candy" aria-label={`Call ${site.phone}`}><PhoneIcon className="w-4 h-4" />{site.phone}</a>
            <Link href="/services/christmas-light-installation" className="btn-white">🎄 Classic lights</Link>
            <Link href="/services/permanent-lighting" className="btn-white">✨ Permanent LED</Link>
          </div>
          <ul className="mt-8 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            {site.trustBadges.map((b) => (
              <li key={b.label} className="flex items-start gap-2">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[var(--gold)] text-[var(--ink)]"><CheckIcon className="w-3 h-3" /></span>
                <span><span className="block font-bold leading-tight">{b.label}</span><span className="text-xs text-white/80">{b.value}</span></span>
              </li>
            ))}
          </ul>
        </div>
        <div className="reveal scroll-mt-24" id="get-price">
          <PriceQuoteForm variant="hero" placement="home-hero" />
        </div>
      </div>
    </section>
  );
}
