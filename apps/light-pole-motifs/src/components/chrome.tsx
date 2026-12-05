import Link from "next/link";
import { childrenOf, getArticle } from "@/lib/content";
import { phoneHref, site } from "@/lib/site";
import { MobileMenu } from "./mobile-menu";
import { Arrow } from "./ui";

/** Wordmark: first words reversed out of a black block, the rest beside it. */
export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-stretch font-[family-name:var(--font-sans)] text-[1.05rem] font-bold leading-none tracking-[-0.03em]" aria-label={site.name}>
      <span className={`rounded-l-[4px] px-2 py-1.5 ${dark ? "bg-[var(--on-dark)] text-[var(--dark)]" : "bg-[var(--ink)] text-[var(--page)]"}`}>{site.logo.block}</span>
      <span className={`rounded-r-[4px] border-2 px-2 py-[0.3rem] ${dark ? "border-[var(--on-dark)] text-[var(--on-dark)]" : "border-[var(--ink)] text-[var(--ink)]"}`}>{site.logo.rest}</span>
    </span>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--page-2)]">
      <div className="wrap flex h-[72px] items-center justify-between gap-6">
        <Link href="/" className="inline-flex min-h-[44px] items-center" aria-label={`${site.name} home`}>
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {site.nav.map((n) => (
            <Link key={n.href} href={n.href} className="inline-flex min-h-[44px] items-center font-[family-name:var(--font-ui)] text-[0.9rem] text-[var(--link)] hover:text-[var(--ink)]">
              {n.label}
            </Link>
          ))}
          <Link href={site.cta.href} className="btn btn-gold !min-h-[44px] !px-5">
            {site.cta.label}
          </Link>
        </nav>
        <MobileMenu nav={site.nav} cta={site.cta} phone={site.phone} phoneHref={phoneHref} />
      </div>
    </header>
  );
}

export function InfoStrip({ label, text, link }: { label: string; text: string; link: { label: string; href: string } }) {
  return (
    <div className="on-dark">
      <div className="wrap flex flex-col gap-3 py-6 md:flex-row md:items-center md:justify-between md:gap-8">
        <p className="eyebrow !text-[var(--on-dark)]">{label}</p>
        <p className="text-[0.95rem] md:text-center">{text}</p>
        <Link href={link.href} className="text-link self-start md:self-auto">
          {link.label} <Arrow />
        </Link>
      </div>
    </div>
  );
}

/** Closing call to action used at the foot of content pages. */
export function CtaBand({ title = "Ready when you are.", accent = "Start with the paperwork." }: { title?: string; accent?: string }) {
  return (
    <section className="bg-[var(--card)]">
      <div className="wrap flex flex-col gap-8 py-14 md:flex-row md:items-center md:justify-between md:py-16">
        <div>
          <p className="display h2">
            {title}
            <span className="accent mt-1">{accent}</span>
          </p>
          <p className="mt-4 max-w-lg text-[var(--muted)]">
            Tell us about your street. We reply within {site.responseTime} with options, a spec package and a quote.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row md:flex-col lg:flex-row">
          <Link href={site.cta.href} className="btn btn-gold">
            {site.cta.label} <Arrow />
          </Link>
          {site.phone && phoneHref && (
            <a href={phoneHref} className="btn btn-dark">
              Call {site.phone}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const hubs = site.footerHubs.map((h) => ({ hub: getArticle(h), items: childrenOf(h) })).filter((x) => x.hub);
  return (
    <footer className="on-dark">
      <div className="wrap grid gap-12 py-16 md:py-20 lg:grid-cols-2 lg:gap-20">
        <div>
          <p className="eyebrow">Let&rsquo;s talk</p>
          <p className="display h2 mt-4">
            {site.footer.title}
            <span className="accent mt-1">{site.footer.accent}</span>
          </p>
          <p className="muted mt-5 max-w-md">{site.footer.text}</p>
          <div className="mt-7 space-y-3">
            {site.email && (
              <a href={`mailto:${site.email}`} className="inline-block border-b-2 border-[var(--gold)] pb-1 text-[1.3rem] font-semibold md:text-[1.5rem]">
                {site.email}
              </a>
            )}
            {site.phone && phoneHref && (
              <p>
                <a href={phoneHref} className="inline-flex min-h-[44px] items-center text-[1.1rem]">
                  {site.phone}
                </a>
              </p>
            )}
          </div>
          <p className="muted mt-4 text-sm">We reply within {site.responseTime}.</p>
          <address className="muted mt-6 not-italic">
            {site.address.street}
            <br />
            {site.address.locality}, {site.address.region} {site.address.postalCode}
          </address>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-2">
          {hubs.map(({ hub, items }) => (
            <div key={hub!.path}>
              <p className="eyebrow !text-[0.68rem]">
                <Link href={hub!.path} className="inline-flex min-h-[44px] items-center">
                  {hub!.navLabel}
                </Link>
              </p>
              <ul className="mt-1 space-y-0.5 text-[0.9rem]">
                {items.slice(0, 8).map((a) => (
                  <li key={a.path}>
                    <Link href={a.path} className="inline-flex min-h-[36px] items-center text-[color-mix(in_srgb,var(--on-dark)_78%,transparent)] hover:text-[var(--on-dark)]">
                      {a.navLabel}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="wrap">
        <div className="border-t border-[color-mix(in_srgb,var(--on-dark)_16%,transparent)] py-6 text-sm">
          <p className="muted">
            {site.sister.text}{" "}
            <a href={site.sister.url} className="text-[var(--on-dark)] underline underline-offset-4">
              {site.sister.name}
            </a>
          </p>
        </div>
      </div>
      <div className="border-t border-[color-mix(in_srgb,var(--on-dark)_14%,transparent)]">
        <div className="wrap flex flex-col gap-3 py-6 text-[0.82rem] md:flex-row md:items-center md:justify-between">
          <p className="muted">
            © {new Date().getFullYear()} {site.name} · {site.address.locality}, Ontario
          </p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
            {[
              { label: "About", href: "/about" },
              { label: "FAQ", href: "/faq" },
              { label: "Contact", href: "/contact" },
              { label: "Privacy", href: "/privacy" },
              { label: "Terms", href: "/terms" },
            ].map((l) => (
              <Link key={l.href} href={l.href} className="inline-flex min-h-[44px] items-center">
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
