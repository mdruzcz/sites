"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type L = { label: string; href: string };

export function MobileMenu({ nav, phone, phoneHref }: { nav: L[]; phone: string | null; phoneHref: string | null }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        className="grid h-11 w-11 place-items-center"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-[73px] z-40 overflow-y-auto border-t border-[var(--line)] bg-white md:top-[109px]">
          <nav aria-label="Mobile" className="wrap flex flex-col py-4">
            {[{ label: "Home", href: "/" }, ...nav].map((n) => (
              <Link key={n.href} href={n.href} onClick={close} className="flex min-h-[54px] items-center border-b border-[var(--line)] text-[0.95rem] font-semibold uppercase tracking-[0.08em] text-[var(--ink)]">
                {n.label}
              </Link>
            ))}
            <Link href="/quote" onClick={close} className="btn btn-accent mt-6 w-full">
              Request a quote
            </Link>
            {phone && phoneHref && (
              <a href={phoneHref} className="btn btn-outline mt-3 w-full">
                Call {phone}
              </a>
            )}
          </nav>
        </div>
      )}
    </div>
  );
}
