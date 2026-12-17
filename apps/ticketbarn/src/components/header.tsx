import Link from "next/link";

/** The mark: a ticket with a short string of lights and a star in the stub. */
export function LogoMark({ size = 34, light = false }: { size?: number; light?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path
        d="M7 9h26a4 4 0 0 1 4 4v5a3 3 0 0 0 0 6v5a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-5a3 3 0 0 0 0-6v-5a4 4 0 0 1 4-4Z"
        fill={light ? "var(--accent)" : "var(--night)"}
      />
      <path d="M28 12v18" stroke="#fff" strokeWidth="1.2" strokeDasharray="2 2" opacity="0.6" />
      <path d="M6 14Q16 22 26 14" fill="none" stroke="#fff" strokeWidth="1.2" opacity="0.9" />
      <circle cx="10" cy="21" r="4.2" fill="var(--gold)" opacity="0.3" />
      <circle cx="16" cy="22.4" r="4.2" fill="var(--gold)" opacity="0.3" />
      <circle cx="22" cy="21" r="4.2" fill="var(--gold)" opacity="0.3" />
      <ellipse cx="10" cy="20.6" rx="2.1" ry="2.8" fill="var(--gold)" />
      <ellipse cx="16" cy="22" rx="2.1" ry="2.8" fill="#fff6d6" />
      <ellipse cx="22" cy="20.6" rx="2.1" ry="2.8" fill="var(--gold)" />
      <path d="M32.5 17.6l.82 2.27 2.41.08-1.9 1.48.67 2.32-2-1.35-2 1.35.67-2.32-1.9-1.48 2.41-.08Z" fill="var(--gold)" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 sm:gap-2 font-display text-lg sm:text-xl font-extrabold whitespace-nowrap">
      <LogoMark light={light} />
      <span className={light ? "text-white" : "text-ink"}>
        Ticket<span className={light ? "text-gold" : "text-accent"}>barn</span>
      </span>
    </span>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-40 bg-page/95 border-b border-line">
      <div className="wrap flex items-center justify-between h-16">
        <Link href="/" aria-label="Ticketbarn home">
          <Logo />
        </Link>
        <nav className="flex items-center sm:gap-2 text-sm font-semibold whitespace-nowrap" aria-label="Main">
          <Link href="/events" className="px-2 sm:px-3 py-3 hover:text-accent">Events</Link>
          <Link href="/features" className="hidden md:block px-3 py-3 hover:text-accent">Features</Link>
          <Link href="/pricing" className="px-2 sm:px-3 py-3 hover:text-accent">Pricing</Link>
          <Link href="/help" className="hidden lg:block px-3 py-3 hover:text-accent">Help</Link>
          <Link href="/find-tickets" className="hidden sm:block px-3 py-3 hover:text-accent">Find my tickets</Link>
          <Link href="/dashboard" className="btn !min-h-[44px] !py-2 !px-3 sm:!px-4 ml-1">Sell tickets</Link>
        </nav>
      </div>
    </header>
  );
}
