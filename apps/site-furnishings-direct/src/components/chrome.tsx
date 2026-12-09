import Link from "next/link";
import { categories, locations, productsIn } from "@/lib/content";
import { phoneHref, site } from "@/lib/site";
import { MobileMenu } from "./mobile-menu";
import { QuoteBadge } from "./quote-buttons";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5" aria-label={site.name}>
      <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="3" fill={light ? "#fff" : "#222"} />
        <rect x="6" y="10" width="20" height="3" rx="1" fill="#c8503a" />
        <rect x="6" y="15" width="20" height="3" rx="1" fill={light ? "#222" : "#fff"} />
        <path d="M9 18v7M23 18v7" stroke={light ? "#222" : "#fff"} strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <span className={`leading-none ${light ? "text-white" : "text-[var(--ink)]"}`}>
        <span className="block whitespace-nowrap text-[0.98rem] font-semibold uppercase tracking-[0.14em]">Site Furnishings</span>
        <span className="mt-1 block text-[0.66rem] font-medium uppercase tracking-[0.42em] text-[var(--accent)]">Direct</span>
      </span>
    </span>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-white">
      <div className="hidden bg-[var(--dark)] text-[0.78rem] text-white/80 md:block">
        <div className="wrap flex h-9 items-center justify-between">
          <p>Commercial site furnishings, delivered across Canada</p>
          <p className="flex gap-6">
            {phoneHref && (
              <a href={phoneHref} className="hover:text-white">
                {site.phone}
              </a>
            )}
            <a href={`mailto:${site.email}`} className="hover:text-white">
              {site.email}
            </a>
          </p>
        </div>
      </div>
      <div className="wrap flex h-[72px] items-center justify-between gap-6">
        <Link href="/" className="inline-flex min-h-[44px] items-center" aria-label={`${site.name} home`}>
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          <div className="group relative">
            <Link href="/products" className="inline-flex min-h-[44px] items-center whitespace-nowrap px-2.5 text-[0.76rem] font-semibold uppercase tracking-[0.08em] text-[var(--ink)] hover:text-[var(--accent)]">
              Products <span className="ml-1 text-[0.6rem]">▾</span>
            </Link>
            <div className="invisible absolute left-0 top-full z-50 w-[640px] translate-y-1 border border-[var(--line)] bg-white p-6 opacity-0 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.25)] transition group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              <div className="grid grid-cols-2 gap-x-8 gap-y-5">
                {categories.map((c) => (
                  <div key={c.slug}>
                    <Link href={`/${c.slug}`} className="text-[0.78rem] font-semibold uppercase tracking-[0.12em] text-[var(--accent-ink)] hover:underline">
                      {c.name}
                    </Link>
                    <ul className="mt-1.5 space-y-0.5">
                      {productsIn(c.slug).map((p) => (
                        <li key={p.sku}>
                          <Link href={`/${c.slug}/${p.slug}`} className="block py-0.5 text-[0.85rem] text-[var(--muted)] hover:text-[var(--ink)]">
                            {p.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {site.nav.map((n) => (
            <Link key={n.href} href={n.href} className="inline-flex min-h-[44px] items-center whitespace-nowrap px-2.5 text-[0.76rem] font-semibold uppercase tracking-[0.08em] text-[var(--ink)] hover:text-[var(--accent)]">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <QuoteBadge />
          <Link href="/quote" className="btn btn-accent !hidden !min-h-[44px] !px-5 xl:!inline-flex">
            Start your project
          </Link>
          <MobileMenu nav={[{ label: "All products", href: "/products" }, ...site.nav, { label: "Contact", href: "/contact" }]} phone={site.phone} phoneHref={phoneHref} />
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="on-dark">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4 md:py-16">
        <div>
          <Logo light />
          <p className="muted mt-5 text-[0.9rem]">{site.tagline}, quoted with freight to your site anywhere in Canada.</p>
          <address className="muted mt-5 text-[0.9rem] not-italic">
            {site.address.street}
            <br />
            {site.address.locality}, {site.address.region} {site.address.postalCode}
          </address>
          <p className="mt-3 text-[0.9rem]">
            {phoneHref && (
              <a href={phoneHref} className="inline-flex min-h-[44px] items-center text-white">
                {site.phone}
              </a>
            )}
            <br />
            <a href={`mailto:${site.email}`} className="inline-flex min-h-[44px] items-center text-white underline underline-offset-4">
              {site.email}
            </a>
          </p>
          <p className="muted text-[0.85rem]">{site.hours}</p>
        </div>
        {categories.slice(0, 2).map((c) => (
          <FooterCol key={c.slug} title={c.name} href={`/${c.slug}`} links={productsIn(c.slug).map((p) => ({ label: p.name, href: `/${c.slug}/${p.slug}` }))} />
        ))}
        <div className="space-y-8">
          <FooterCol title="Products" href="/products" links={categories.map((c) => ({ label: c.title, href: `/${c.slug}` }))} />
          <FooterCol title="Delivery areas" href="/locations" links={locations.map((l) => ({ label: l.city, href: `/locations/${l.slug}` }))} />
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap flex flex-col gap-2 py-5 text-[0.8rem] md:flex-row md:items-center md:justify-between">
          <p className="muted">© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
            {[
              { label: "About", href: "/about" },
              { label: "FAQ", href: "/faq" },
              { label: "Contact", href: "/contact" },
              { label: "Privacy", href: "/privacy" },
              { label: "Terms", href: "/terms" },
            ].map((l) => (
              <Link key={l.href} href={l.href} className="inline-flex min-h-[44px] items-center text-white/75 hover:text-white">
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, href, links }: { title: string; href: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <Link href={href} className="text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-white hover:text-[#f0a796]">
        {title}
      </Link>
      <ul className="mt-3 space-y-0.5 text-[0.88rem]">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="inline-flex min-h-[34px] items-center text-white/70 hover:text-white">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
