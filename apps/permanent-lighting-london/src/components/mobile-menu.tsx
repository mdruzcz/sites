"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import type { NavItem } from "@/lib/site-types";

/** Full-screen menu for small screens. Rendered into <body> so no header style can clip it. */
export function MobileMenu({ nav, phone, phoneHref, cta }: { nav: NavItem[]; phone: string | null; phoneHref: string | null; cta: string }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        aria-expanded={open}
        className="grid h-11 w-11 place-items-center rounded-full border border-[var(--line)] lg:hidden"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      {open &&
        createPortal(
          <div className="fixed inset-0 z-[70] overflow-y-auto bg-[var(--page)] text-[var(--ink)] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
            <div className="wrap flex items-center justify-between py-4">
              <span className="eyebrow">Menu</span>
              <button type="button" onClick={close} aria-label="Close menu" className="grid h-11 w-11 place-items-center rounded-full border border-[var(--line)] text-2xl leading-none">
                ×
              </button>
            </div>
            <nav className="wrap pb-28" aria-label="Mobile">
              <ul className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
                {nav.map((item) => (
                  <li key={item.href} className="py-2">
                    <Link href={item.href} onClick={close} className="flex min-h-[48px] items-center text-xl font-semibold" style={{ fontFamily: "var(--font-head)" }}>
                      {item.label}
                    </Link>
                    {item.children && (
                      <ul className="mb-2 grid gap-0.5 pl-3">
                        {item.children.map((c) => (
                          <li key={c.href}>
                            <Link href={c.href} onClick={close} className="flex min-h-[44px] items-center text-[var(--muted)]">
                              {c.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
              <div className="mt-6 grid gap-3">
                <Link href="/contact" onClick={close} className="btn btn-primary">
                  {cta}
                </Link>
                {phone && phoneHref && (
                  <a href={phoneHref} className="btn btn-ghost">
                    Call {phone}
                  </a>
                )}
              </div>
            </nav>
          </div>,
          document.body,
        )}
    </>
  );
}
