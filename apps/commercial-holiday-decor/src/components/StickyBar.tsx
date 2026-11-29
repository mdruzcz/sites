"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BrandMark } from "@/components/BrandMark";
import { site } from "@/lib/site";

/**
 * Compact bar that slides in once the floating header has scrolled away, so a
 * quote request is always one click from anywhere on a long page.
 *
 * No backdrop-filter here on purpose: it would turn the bar into a containing
 * block for fixed children.
 */
export function StickyBar() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > 520);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={`fixed inset-x-0 top-0 z-40 border-b border-[var(--color-border)] bg-white/95 shadow-[var(--shadow-md)] transition duration-300 ${
        shown ? "translate-y-0" : "invisible -translate-y-full"
      }`}
      aria-hidden={!shown}
    >
      <div className="shell flex items-center justify-between gap-3 py-2.5">
        <Link href="/" tabIndex={shown ? 0 : -1} className="flex min-h-11 items-center gap-2.5" aria-label={`${site.name} home`}>
          <BrandMark className="size-8 shrink-0" />
          <span className="font-display hidden text-base tracking-tight sm:block">
            Commercial <span className="text-[var(--color-green-text)]">Holiday Decor</span>
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <a
            href={site.phoneHref}
            tabIndex={shown ? 0 : -1}
            className="hidden min-h-11 items-center px-3 text-sm font-semibold text-[var(--color-text)] hover:text-[var(--color-green-text)] md:inline-flex"
          >
            {site.phone}
          </a>
          <Link href="/industries" tabIndex={shown ? 0 : -1} className="btn-secondary hidden lg:inline-flex">
            Industries
          </Link>
          <Link href="/quote" tabIndex={shown ? 0 : -1} className="btn-ember whitespace-nowrap">
            {site.quote.cta}
          </Link>
        </div>
      </div>
    </div>
  );
}
