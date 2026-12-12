"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { trackEvent } from "@/lib/analytics";
import { TRADE_CONTACT, TRADE_PAGE, mailHref, telHref } from "@/lib/trade";

/**
 * Phone-only action bar pinned to the bottom of the screen: Call | Trade
 * pricing | Email. Call and Email render only when a trade phone / inbox is
 * configured (src/lib/trade.ts); Trade pricing is always there. A spacer of the
 * same height sits at the end of the page so the bar never covers the footer.
 * Hidden at lg and up, and on checkout.
 */
export function MobileActionBar() {
  const pathname = usePathname() ?? "/";
  if (pathname.startsWith("/checkout")) return null;

  const tel = telHref();
  const mail = mailHref(TRADE_CONTACT.email, "Trade pricing enquiry");
  const onTradePage = pathname === TRADE_PAGE;

  const cell = "flex h-[var(--action-bar-h)] flex-col items-center justify-center gap-0.5 px-2 text-[0.72rem] font-bold uppercase tracking-[0.08em]";
  const items: React.ReactNode[] = [];

  if (tel) {
    items.push(
      <li key="call">
        <a href={tel} onClick={() => trackEvent("mobile-bar-call", { page: pathname })} className={`${cell} text-white`}>
          <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></svg>
          Call
        </a>
      </li>
    );
  }
  items.push(
    <li key="trade">
      <Link
        href={onTradePage ? "#trade-form" : `${TRADE_PAGE}#trade-form`}
        onClick={() => trackEvent("mobile-bar-trade", { page: pathname })}
        className={`${cell} bg-[var(--color-gold)] text-[var(--color-ink-deep)]`}
      >
        <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h10l6 6v10H4z" /><path d="M14 4v6h6M8 14h8M8 17h5" /></svg>
        Trade pricing
      </Link>
    </li>
  );
  if (mail) {
    items.push(
      <li key="email">
        <a href={mail} onClick={() => trackEvent("mobile-bar-email", { page: pathname })} className={`${cell} text-white`}>
          <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18v12H3z" /><path d="m3 7 9 6 9-6" /></svg>
          Email
        </a>
      </li>
    );
  }

  return (
    <>
      <div aria-hidden className="h-[calc(var(--action-bar-h)+env(safe-area-inset-bottom))] lg:hidden" />
      <nav aria-label="Quick actions" className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-[var(--color-gold)] bg-[var(--color-ink)] pb-[env(safe-area-inset-bottom)] lg:hidden">
        <ul className="grid" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
          {items}
        </ul>
      </nav>
    </>
  );
}
