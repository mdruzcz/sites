"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export interface NavMenuItem {
  href: string;
  name: string;
  note: string;
}

interface NavMenuProps {
  label: string;
  items: NavMenuItem[];
  /** Dark side panel: a one-line pitch and the two actions for this menu. */
  aside: { eyebrow: string; text: string; allHref: string; allLabel: string };
}

/**
 * Desktop drop-down for the header pill. Eight sectors and ten product lines
 * are too many for a flat bar, so each gets one trigger and a panel.
 *
 * The panel is positioned against the pill (the nearest positioned ancestor),
 * not the trigger, so it stays centred under the nav and never runs off the
 * left edge when the trigger is the first item.
 */
export function NavMenu({ label, items, aside }: NavMenuProps) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    function onClick(e: MouseEvent) {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpen(false), 160);
  };

  return (
    <div ref={wrap} onMouseEnter={() => { cancelClose(); setOpen(true); }} onMouseLeave={scheduleClose}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        // Open only, never toggle: a mouse user has already opened the panel by
        // hovering, so a toggle here would close it on the click that follows.
        onClick={() => { cancelClose(); setOpen(true); }}
        className="pill-link"
      >
        {label}
        <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden className={`transition ${open ? "rotate-180" : ""}`}>
          <path d="M2.5 4.5L6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div className="absolute left-1/2 top-full z-40 w-[min(54rem,94vw)] -translate-x-1/2 pt-3">
          <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white text-[var(--color-text)] shadow-[var(--shadow-xl)]">
            <div className="grid gap-4 p-4 sm:grid-cols-[1.7fr_1fr]">
              <ul className="grid content-start gap-1 sm:grid-cols-2">
                {items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="group block rounded-xl px-4 py-2.5 transition hover:bg-[var(--color-green-soft)]"
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold">{item.name}</span>
                        <span aria-hidden className="btn-arrow text-xs text-[var(--color-green-text)] opacity-0 transition group-hover:opacity-100">→</span>
                      </span>
                      <span className="mt-0.5 block text-xs leading-snug text-[var(--color-muted)]">{item.note}</span>
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="flex flex-col justify-between rounded-xl bg-[var(--color-ink-deep)] p-5 text-white">
                <div>
                  <p className="eyebrow eyebrow-star text-[var(--color-gold-bright)]">{aside.eyebrow}</p>
                  <p className="mt-3 text-sm leading-relaxed text-white/75">{aside.text}</p>
                </div>
                <div className="mt-5 space-y-2">
                  <Link href={aside.allHref} onClick={() => setOpen(false)} className="btn-ember w-full text-[0.85rem]">
                    {aside.allLabel}
                  </Link>
                  <Link href="/quote" onClick={() => setOpen(false)} className="btn-ghost-light w-full text-[0.85rem]">
                    Request a quote
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
