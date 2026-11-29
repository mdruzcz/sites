import Link from "next/link";
import { MobileNav } from "@/components/MobileNav";
import { NavMenu } from "@/components/NavMenu";
import { BrandMark } from "@/components/BrandMark";
import { StickyBar } from "@/components/StickyBar";
import { site } from "@/lib/site";
import { industries, products } from "@/lib/content";

const NAV = [
  { label: "Installation", href: "/installation", always: true },
  { label: "Gallery", href: "/gallery", always: false },
  { label: "Service Areas", href: "/service-areas", always: true },
  { label: "FAQ", href: "/faq", always: false }
];

function Wordmark() {
  return (
    <span className="flex flex-col leading-none">
      <span className="font-display text-[1.05rem] tracking-tight text-white md:text-[1.25rem]">
        Commercial <span className="text-[var(--color-gold-bright)]">Holiday Decor</span>
      </span>
      <span className="mt-1 text-[0.55rem] font-semibold uppercase tracking-[0.14em] text-white/65 sm:text-[0.6rem] sm:tracking-[0.18em]">
        Thamesford · Southwestern Ontario
      </span>
    </span>
  );
}

/**
 * The header floats over the hero photograph on every page (each page opens on
 * a dark photo band), with the navigation in a centred glass pill.
 *
 * `variant="lp"` is the stripped header for ad landing pages: logo and phone
 * only, so the only way forward is the form.
 */
export function Header({ variant = "site" }: { variant?: "site" | "lp" }) {
  if (variant === "lp") {
    return (
      <header className="absolute inset-x-0 top-0 z-30">
        <div className="shell flex items-center justify-between gap-4 py-4">
          <Link href="/" aria-label={`${site.name} home`} className="flex shrink-0 items-center gap-2.5">
            <BrandMark className="size-9 shrink-0" ring="var(--color-green-bright)" star="var(--color-gold-bright)" />
            <Wordmark />
          </Link>
          <a href={site.phoneHref} className="chip shrink-0" aria-label={`Call ${site.phone}`}>
            <PhoneIcon />
            <span className="sm:hidden">Call</span>
            <span className="hidden sm:inline">Call {site.phone}</span>
          </a>
        </div>
      </header>
    );
  }

  return (
    <>
      <header className="absolute inset-x-0 top-0 z-30">
        {/* Announcement line */}
        <div className="border-b border-white/10 bg-[rgba(8,12,9,0.55)] text-[11px] tracking-wide text-white/80 backdrop-blur-sm">
          <div className="shell flex items-center justify-center gap-x-2 py-2 sm:justify-between">
            <p>
              <span className="eyebrow-star inline-flex font-semibold text-[var(--color-gold-bright)]">
                Booking opens {site.season.bookingOpens}
              </span>
              <span className="mx-2 hidden text-white/30 min-[480px]:inline">·</span>
              <span className="hidden min-[480px]:inline">Installs {site.season.installWindow}</span>
              <span className="mx-2 text-white/30 min-[480px]:hidden">·</span>
              <span className="min-[480px]:hidden">Commercial &amp; municipal only</span>
            </p>
            <p className="hidden items-center gap-4 sm:flex">
              <span className="hidden md:inline">Commercial &amp; municipal only</span>
              <a href={site.phoneHref} className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[var(--color-gold-bright)]">
                <PhoneIcon size={12} />
                {site.phone}
              </a>
            </p>
          </div>
        </div>

        <div className="shell flex items-center justify-between gap-4 py-4">
          <Link href="/" aria-label={`${site.name} home`} className="flex shrink-0 items-center gap-2.5">
            <BrandMark className="size-9 shrink-0 md:size-10" ring="var(--color-green-bright)" star="var(--color-gold-bright)" />
            <Wordmark />
          </Link>

          <nav className="pill-nav relative hidden lg:flex" aria-label="Primary">
            <NavMenu
              label="Industries"
              items={industries.map((i) => ({
                href: `/industries/${i.slug}`,
                name: i.short,
                note: i.scope.slice(0, 2).map((s) => s.name).join(", ")
              }))}
              aside={{
                eyebrow: "Who we work for",
                text: "Malls, retailers, offices, government and diplomatic buildings, towns and BIAs. Each one has its own rules, so each one has its own page.",
                allHref: "/industries",
                allLabel: "All industries"
              }}
            />
            <NavMenu
              label="Products"
              items={products.map((p) => ({ href: `/products/${p.slug}`, name: p.name, note: p.eyebrow }))}
              aside={{
                eyebrow: "One contractor",
                text: "Design, install, in-season service and January takedown, everything on one invoice.",
                allHref: "/products",
                allLabel: "See the full catalogue"
              }}
            />
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={`pill-link ${n.always ? "" : "hidden xl:inline-flex"}`}>
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/quote" className="btn-ember hidden whitespace-nowrap md:inline-flex">
              {site.quote.cta}
            </Link>
            <MobileNav />
          </div>
        </div>
      </header>
      <StickyBar />
    </>
  );
}

function PhoneIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
