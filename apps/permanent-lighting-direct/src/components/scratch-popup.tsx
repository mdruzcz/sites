"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ScratchCard, type ScratchPhase } from "@/components/scratch-card";

/**
 * Christmas Scratch & Save as a popup. Opens once per browser session, 6 seconds
 * after landing or once the visitor scrolls past the first screen, never on cart,
 * checkout or order tracking. Closed, it leaves a small "Scratch & Save" tab in
 * the corner; after the reveal the tab shows the discount that is locked in.
 * The prize itself is rolled and stored server-side (see scratch-card.tsx).
 */
const PHOTO = "/images/photos/xmas-couple-gift.webp"; // Unsplash, Michael DeMoya (Unsplash License)
const PHOTO_ALT = "A couple opening Christmas presents beside a lit tree";
const CLOSED_KEY = "pld_scratch_popup_closed";
const SKIP_PATHS = /^\/(checkout|cart|track-order)(\/|$)/;
const OPEN_AFTER_MS = 6000;
// Mirrors SCRATCH_PROMO.prizes in lib/orders/policy.ts. Not imported, so the
// postal-code distance table that file loads stays out of every page's bundle.
const PRIZES_LABEL = "5%, 7% or 10%";

// Fixed positions so the snowfall looks the same on every open.
const FLAKES = [
  { left: 6, delay: 0, dur: 7, size: 12 }, { left: 17, delay: 2.4, dur: 9, size: 9 }, { left: 28, delay: 1.1, dur: 8, size: 14 },
  { left: 39, delay: 3.6, dur: 10, size: 10 }, { left: 51, delay: 0.6, dur: 7.5, size: 12 }, { left: 62, delay: 2.9, dur: 9.5, size: 8 },
  { left: 73, delay: 1.7, dur: 8.5, size: 13 }, { left: 84, delay: 4.2, dur: 10, size: 10 }, { left: 93, delay: 0.3, dur: 7, size: 11 },
];

export function ScratchPopup() {
  const pathname = usePathname() ?? "";
  const skip = SKIP_PATHS.test(pathname);
  const [active, setActive] = useState(false);
  const [pct, setPct] = useState<number | null>(null);
  const [phase, setPhase] = useState<ScratchPhase>("loading");
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    fetch("/api/promo/scratch")
      .then((r) => r.json())
      .then((j: { active?: boolean; pct?: number | null }) => {
        setActive(Boolean(j.active));
        setPct(typeof j.pct === "number" ? j.pct : null);
      })
      .catch(() => setActive(false));
  }, []);

  // Open once per session for visitors who haven't scratched yet.
  useEffect(() => {
    if (skip || !active || pct != null) return;
    try {
      if (window.sessionStorage.getItem(CLOSED_KEY)) return;
    } catch {}
    const show = () => {
      cleanup();
      setOpen(true);
    };
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 0.8) show();
    };
    const timer = window.setTimeout(show, OPEN_AFTER_MS);
    window.addEventListener("scroll", onScroll, { passive: true });
    function cleanup() {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    }
    return cleanup;
  }, [skip, active, pct]);

  const close = useCallback(() => {
    setOpen(false);
    try {
      window.sessionStorage.setItem(CLOSED_KEY, "1");
    } catch {}
  }, []);

  // Esc closes, the page behind doesn't scroll, focus starts on the close button.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  const onPhase = useCallback((p: ScratchPhase, won: number | null) => {
    setPhase(p);
    if (won != null) setPct(won);
    if (p === "hidden") {
      setActive(false);
      setOpen(false);
    }
  }, []);

  if (skip || !active) return null;
  const revealed = pct != null && phase !== "ready";
  const onKitPage = pathname.startsWith("/diy-kits") || pathname.startsWith("/product/");

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-4 left-4 z-[55] flex items-center gap-2 rounded-full bg-gradient-to-r from-red-700 to-emerald-700 px-4 py-2.5 text-sm font-bold text-white shadow-xl ring-2 ring-white/80 transition hover:scale-105"
        >
          <span aria-hidden>🎁</span>
          {pct != null ? `${pct}% off kits locked in` : "Scratch & Save"}
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 p-3 motion-safe:animate-[fade-in_200ms_ease-out] sm:items-center" onClick={close}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="scratch-popup-title"
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[calc(100dvh-1.5rem)] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-2xl motion-safe:animate-[reveal-in_300ms_ease-out]"
          >
            <div className="relative h-48 sm:h-56">
              <Image src={PHOTO} alt={PHOTO_ALT} fill sizes="(min-width: 640px) 448px, 100vw" className="object-cover object-[center_28%]" priority />
              <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/20 to-red-950/85" />
              <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
                {FLAKES.map((f, i) => (
                  <span
                    key={i}
                    className="absolute -top-4 text-white/90 motion-safe:animate-[snow-fall_linear_infinite]"
                    style={{ left: `${f.left}%`, fontSize: f.size, animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s` }}
                  >
                    ❄
                  </span>
                ))}
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                aria-label="Close"
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-lg font-bold text-slate-700 shadow hover:bg-white"
              >
                ×
              </button>
              <div className="absolute inset-x-0 bottom-0 px-5 pb-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-200">🎄 Christmas Scratch &amp; Save</p>
                <h2 id="scratch-popup-title" className="font-display mt-1 text-2xl font-bold leading-tight text-white">
                  {revealed ? "Merry Christmas! 🎉" : "A little gift from us to you"}
                </h2>
              </div>
            </div>

            <div className="h-1.5 bg-[repeating-linear-gradient(135deg,#b91c1c_0_10px,#ffffff_10px_20px,#047857_20px_30px,#ffffff_30px_40px)]" />

            <div className="px-5 pb-5 pt-4">
              <p className="text-sm text-slate-700">
                {revealed
                  ? "Your discount is saved for checkout, on top of free shipping anywhere in Canada."
                  : `Scratch the foil to reveal ${PRIZES_LABEL} off any complete permanent lighting kit. Plus free shipping anywhere in Canada.`}
              </p>

              <ScratchCard variant="popup" onPhase={onPhase} className="mt-3" />

              {revealed ? (
                onKitPage ? (
                  <button type="button" onClick={close} className="mt-4 w-full rounded-xl bg-red-700 px-4 py-3 font-semibold text-white hover:bg-red-800">
                    Keep shopping
                  </button>
                ) : (
                  <Link href="/diy-kits" onClick={close} className="mt-4 block w-full rounded-xl bg-red-700 px-4 py-3 text-center font-semibold text-white hover:bg-red-800">
                    Shop kits with my discount
                  </Link>
                )
              ) : (
                <button type="button" onClick={close} className="mt-3 w-full text-center text-xs text-slate-500 hover:text-slate-700">
                  No thanks, maybe later
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
