import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { site } from "@/lib/site";
import { industries, products, serviceAreas } from "@/lib/content";

const hover = "transition hover:text-[var(--color-gold-bright)]";

export function Footer({ variant = "site" }: { variant?: "site" | "lp" }) {
  if (variant === "lp") {
    return (
      <footer className="bg-[var(--color-ink-deep)] py-8 text-white/60">
        <div className="shell flex flex-col items-center justify-between gap-4 text-center text-xs sm:flex-row sm:text-left">
          <p>
            © {new Date().getFullYear()} {site.name} · {site.addressLine} {site.address.postalCode}
          </p>
          <p className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <a href={site.phoneHref} className={`font-semibold text-white ${hover}`}>{site.phone}</a>
            <Link href="/" className={hover}>Full website</Link>
            <Link href="/privacy-policy" className={hover}>Privacy</Link>
          </p>
        </div>
      </footer>
    );
  }

  return (
    <footer className="relative bg-[var(--color-ink-deep)] text-white/70">
      {/* Final CTA band */}
      <div className="border-b border-white/10">
        <div className="shell flex flex-col items-center justify-between gap-6 py-12 text-center md:flex-row md:text-left">
          <div>
            <p className="font-display h3-fluid text-white">Planning this season&rsquo;s decor?</p>
            <p className="mt-2 text-sm text-white/60">
              Book by {site.season.bookingOpens} for a same-season install. We reply within {site.responseTime}.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/quote" className="btn-ember">{site.quote.ctaLong}</Link>
            <a href={site.phoneHref} className="btn-ghost-light">{site.phone}</a>
          </div>
        </div>
      </div>

      <div className="shell grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1fr] md:py-20">
        <div>
          <div className="flex items-center gap-2.5">
            <BrandMark className="size-9" ring="var(--color-green-bright)" star="var(--color-gold-bright)" />
            <p className="font-display text-xl text-white">
              Commercial <span className="text-[var(--color-gold-bright)]">Holiday Decor</span>
            </p>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
            Commercial and municipal Christmas decor, designed, installed, serviced and stored by one insured
            contractor in Southwestern Ontario.
          </p>
          <address className="mt-6 space-y-2 text-sm not-italic">
            <p>
              <a href={site.phoneHref} className={`font-semibold text-white ${hover}`}>{site.phone}</a>
            </p>
            <p>
              <a href={site.emailHref} className={hover}>{site.email}</a>
            </p>
            <p>
              <a href={site.mapLink} target="_blank" rel="noopener noreferrer" className={hover}>
                {site.address.street}
                <br />
                {site.address.city}, {site.address.region} {site.address.postalCode}
              </a>
            </p>
            <p className="text-white/45">{site.hours}</p>
          </address>
        </div>

        <div>
          <h2 className="eyebrow text-white/45">Industries</h2>
          <ul className="mt-5 space-y-3 text-sm">
            {industries.map((i) => (
              <li key={i.slug}>
                <Link href={`/industries/${i.slug}`} className={hover}>{i.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="eyebrow text-white/45">Products</h2>
          <ul className="mt-5 space-y-3 text-sm">
            {products.map((p) => (
              <li key={p.slug}>
                <Link href={`/products/${p.slug}`} className={hover}>{p.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="eyebrow text-white/45">Service areas</h2>
          <ul className="mt-5 space-y-3 text-sm">
            {serviceAreas.slice(0, 7).map((a) => (
              <li key={a.slug}>
                <Link href={`/service-areas/${a.slug}`} className={hover}>{a.name}</Link>
              </li>
            ))}
            <li>
              <Link href="/service-areas" className={`font-semibold text-white/85 ${hover}`}>All areas →</Link>
            </li>
          </ul>
          <h2 className="eyebrow mt-9 text-white/45">Company</h2>
          <ul className="mt-5 space-y-3 text-sm">
            <li><Link href="/installation" className={hover}>Installation &amp; service</Link></li>
            <li><Link href="/gallery" className={hover}>Gallery</Link></li>
            <li><Link href="/about" className={hover}>About</Link></li>
            <li><Link href="/faq" className={hover}>FAQ</Link></li>
            <li><Link href="/contact" className={hover}>Contact</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-6">
        <div className="shell flex flex-col items-center justify-between gap-3 text-xs text-white/45 sm:flex-row">
          <p>© {new Date().getFullYear()} {site.name} · Insured &amp; WSIB covered</p>
          <div className="flex gap-5">
            <Link href="/privacy-policy" className="transition hover:text-white/80">Privacy</Link>
            <Link href="/terms-of-service" className="transition hover:text-white/80">Terms</Link>
            <Link href="/contact" className="transition hover:text-white/80">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
