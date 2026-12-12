import Link from "next/link";
import { phoneDisplay, phoneHref, site } from "@/lib/site";
import { MobileMenu } from "./mobile-menu";
import { Icon, Logo, Seal } from "./ui";

function DesktopNav() {
  return (
    <nav aria-label="Main" className="hidden lg:block">
      <ul className="flex items-center">
        {site.nav.map((item) => (
          <li key={item.href} className="nav-item">
            <Link href={item.href} className="nav-link">
              {item.label}
              {item.children && (
                <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
                  <path d="m1.500 3.500 3.500 3.500 3.500-3.500" fill="none" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" />
                </svg>
              )}
            </Link>
            {item.children && (
              <div className="nav-drop">
                {item.children.map((c) => (
                  <Link key={c.href} href={c.href}>
                    {c.label}
                    {c.note && <small>{c.note}</small>}
                  </Link>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** London: glass pill that floats over the hero. */
function HeaderAurora() {
  return (
    <header className="header-aurora">
      <div className="pill text-[var(--on-dark)]">
        <Logo onDark />
        <DesktopNav />
        <div className="flex items-center gap-2">
          {phoneHref && (
            <a href={phoneHref} className="nav-link hidden xl:inline-flex">
              <Icon name="phone" size={16} /> {phoneDisplay}
            </a>
          )}
          <Link href="/contact" className="btn btn-primary btn-sm hidden sm:inline-flex">
            Free quote
          </Link>
          <MobileMenu nav={site.nav} phone={phoneDisplay} phoneHref={phoneHref} cta="Get a free quote" />
        </div>
      </div>
    </header>
  );
}

/** Woodstock: utility strip, then a solid bar with the logo left and the menu right. */
function HeaderHearth() {
  return (
    <>
      <div className="utility-bar">
        <div className="wrap flex min-h-[40px] flex-wrap items-center justify-between gap-x-6 gap-y-1 py-1.5">
          <p className="flex items-center gap-2 font-semibold">
            <Icon name="shield" size={15} className="text-[var(--accent-on-dark)]" />
            {site.system.brand} Certified Contractor &amp; Installer · {site.county}
          </p>
          <p className="hidden text-[var(--muted-on-dark)] md:block">{site.hours}</p>
        </div>
      </div>
      <header className="header-hearth">
        <div className="wrap flex min-h-[72px] items-center justify-between gap-4">
          <Logo />
          <DesktopNav />
          <div className="flex items-center gap-3">
            {phoneHref && (
              <a href={phoneHref} className="hidden min-h-[44px] flex-col justify-center text-right leading-tight xl:flex">
                <span className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">Call or text</span>
                <span className="text-[1.05rem] font-bold text-[var(--link)]">{phoneDisplay}</span>
              </a>
            )}
            <Link href="/contact" className="btn btn-primary btn-sm hidden sm:inline-flex">
              Free quote
            </Link>
            <MobileMenu nav={site.nav} phone={phoneDisplay} phoneHref={phoneHref} cta="Get a free quote" />
          </div>
        </div>
      </header>
    </>
  );
}

export function Header() {
  return site.layout === "aurora" ? <HeaderAurora /> : <HeaderHearth />;
}

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="on-dark border-t border-[var(--line)]">
      <div className="wrap py-14 md:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.25fr_2.75fr]">
          <div>
            <Logo onDark />
            <p className="mt-5 max-w-sm text-[0.95rem] text-[var(--muted)]">{site.description}</p>
            <div className="mt-6 flex items-center gap-4">
              <Seal size={84} />
              <p className="text-sm text-[var(--muted)]">
                Installing the{" "}
                <a href={site.system.url} target="_blank" rel="noopener noreferrer" className="text-link">
                  {site.system.brand}
                </a>{" "}
                permanent lighting system in {site.city} and {site.county}.
              </p>
            </div>
            <ul className="mt-6 grid gap-1 text-[0.95rem]">
              {phoneHref && (
                <li>
                  <a href={phoneHref} className="inline-flex min-h-[44px] items-center gap-2 font-semibold">
                    <Icon name="phone" size={16} className="text-[var(--link)]" /> {phoneDisplay}
                  </a>
                </li>
              )}
              {site.email && (
                <li>
                  <a href={`mailto:${site.email}`} className="inline-flex min-h-[44px] items-center gap-2 font-semibold">
                    <Icon name="chat" size={16} className="text-[var(--link)]" /> {site.email}
                  </a>
                </li>
              )}
              <li className="flex items-center gap-2 text-[var(--muted)]">
                <Icon name="clock" size={16} className="text-[var(--link)]" /> {site.hours}
              </li>
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {site.footer.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <p className="eyebrow mb-3">{col.title}</p>
                <ul>
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="inline-flex min-h-[44px] min-w-[44px] items-center text-[0.93rem] text-[var(--muted)] hover:text-[var(--ink)]">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="mt-10 border-t border-[var(--line)] pt-6 text-sm text-[var(--muted)]">
          <p>
            {site.name} serves {site.areaServed.slice(0, -1).join(", ")} and the rest of {site.areaServed[site.areaServed.length - 1]}.
          </p>
          <p className="mt-2">
            © {year} {site.name}. {site.system.brand} is the lighting system we are certified to install. {site.system.app} is the app that controls it.
          </p>
        </div>
      </div>
    </footer>
  );
}
