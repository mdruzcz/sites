"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";
import { trackEvent } from "@/lib/analytics";

/** Mobile-only bottom bar: Call | Plan my show | Email. Safe-area aware. */
export function MobileActionBar() {
  const pathname = usePathname() || "/";
  const onQuotePage = pathname === "/contact";
  const planHref = onQuotePage ? "#quote" : pathname === "/" ? "#plan-my-show" : "/#plan-my-show";

  const side =
    "flex flex-1 flex-col items-center justify-center gap-0.5 min-h-[56px] text-[11px] font-semibold uppercase tracking-wider text-muted-strong hover:text-white active:bg-white/5";

  return (
    <nav
      aria-label="Quick actions"
      className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-line bg-[rgba(11,15,26,0.94)] backdrop-blur-xl pb-[env(safe-area-inset-bottom)]"
    >
      <div className="flex items-stretch gap-1 px-2 py-1.5">
        <a href={site.phoneHref} className={side} onClick={() => trackEvent("mobile-bar-call")}>
          <svg className="w-5 h-5 text-resonant" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
          </svg>
          Call
        </a>
        <Link
          href={planHref}
          className="flex flex-[1.6] items-center justify-center gap-2 rounded-xl min-h-[56px] px-3 text-sm font-bold text-[#1A0E04] bg-gradient-to-br from-[#FF9A3C] to-[#F26B1D] shadow-[0_4px_20px_rgba(255,154,60,0.35)]"
          onClick={() => trackEvent("mobile-bar-plan")}
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <rect x="3" y="9" width="2.5" height="6" rx="1" />
            <rect x="7.5" y="5" width="2.5" height="14" rx="1" />
            <rect x="12" y="7" width="2.5" height="10" rx="1" />
            <rect x="16.5" y="10" width="2.5" height="4" rx="1" />
          </svg>
          Plan my show
        </Link>
        <a href={site.emailHref} className={side} onClick={() => trackEvent("mobile-bar-email")}>
          <svg className="w-5 h-5 text-cool" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          Email
        </a>
      </div>
    </nav>
  );
}
