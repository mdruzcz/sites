"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type L = { label: string; href: string };

export function MobileMenu({ nav, cta, phone, phoneHref }: { nav: L[]; cta: L; phone: string | null; phoneHref: string | null }) {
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
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-[72px] z-40 overflow-y-auto border-t border-[var(--line)] bg-[var(--page-2)]">
          <nav aria-label="Mobile" className="wrap flex flex-col py-4">
            {[{ label: "Home", href: "/" }, ...nav, { label: "About", href: "/about" }].map((n) => (
              <Link key={n.href} href={n.href} onClick={close} className="flex min-h-[56px] items-center border-b border-[var(--line)] text-[1.15rem] font-semibold">
                {n.label}
              </Link>
            ))}
            <Link href={cta.href} onClick={close} className="btn btn-gold mt-6 w-full">
              {cta.label}
            </Link>
            {phone && phoneHref && (
              <a href={phoneHref} className="btn btn-dark mt-3 w-full">
                Call {phone}
              </a>
            )}
          </nav>
        </div>
      )}
    </div>
  );
}
