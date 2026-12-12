"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { usePathname } from "next/navigation";
import { submitTradePack } from "@/lib/actions/trade";
import { trackEvent } from "@/lib/analytics";
import { isNoPopupPath } from "@/lib/trade";
import { BRAND } from "@/lib/utils";

const KEY = "itl-trade-pack-popup";
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const DELAY_MS = 15_000;

function recentlyShown(): boolean {
  try {
    const at = Number(localStorage.getItem(KEY) ?? 0);
    return Number.isFinite(at) && Date.now() - at < WEEK_MS;
  } catch {
    return true; // storage blocked: never nag
  }
}

function markShown() {
  try {
    localStorage.setItem(KEY, String(Date.now()));
  } catch {
    /* ignore */
  }
}

/**
 * Offers the trade price list and spec sheet pack (nothing monetary). Opens at
 * most once every 7 days: after ~15 s on a page, or on exit intent on desktop.
 * Never on the cart, checkout or any page that already has a form. Esc, the
 * backdrop and the × all close it.
 */
export function TradePopup() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "ok" | "err">("idle");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const show = useCallback((trigger: "timer" | "exit-intent") => {
    if (recentlyShown()) return;
    const active = document.activeElement;
    if (active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName)) return; // someone is typing
    if (document.querySelector("[role='dialog'][aria-modal='true']")) return; // another dialog is up
    markShown();
    returnFocus.current = active instanceof HTMLElement ? active : null;
    setOpen(true);
    trackEvent("trade-popup-shown", { trigger, page: window.location.pathname });
  }, []);

  // Triggers. Re-armed on every route change; cleared on unmount / navigation.
  useEffect(() => {
    if (open || isNoPopupPath(pathname) || recentlyShown()) return;
    const timer = window.setTimeout(() => show("timer"), DELAY_MS);
    const desktop = window.matchMedia("(pointer: fine) and (min-width: 1024px)").matches;
    const onLeave = (e: MouseEvent) => {
      if (!e.relatedTarget && e.clientY <= 0) show("exit-intent");
    };
    if (desktop) document.addEventListener("mouseout", onLeave);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("mouseout", onLeave);
    };
  }, [pathname, open, show]);

  // Close if the visitor navigates onto a page that must not carry the popup.
  useEffect(() => {
    if (open && isNoPopupPath(pathname)) setOpen(false);
  }, [pathname, open]);

  const close = useCallback(
    (how: string) => {
      setOpen(false);
      if (state !== "ok") trackEvent("trade-popup-dismiss", { how });
      setTimeout(() => returnFocus.current?.focus?.(), 0);
    },
    [state]
  );

  // Esc, focus trap, scroll lock while open.
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => emailRef.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close("escape");
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const f = panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input:not([disabled]):not([tabindex='-1']), select, textarea");
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, close]);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const consent = form.get("consent") === "yes";
    startTransition(async () => {
      try {
        const res = await submitTradePack({
          email: String(form.get("email") ?? ""),
          consent,
          page: window.location.pathname,
          website: String(form.get("website") ?? "")
        });
        if (!res.ok) {
          setState("err");
          setError(res.error);
          return;
        }
        setState("ok");
        trackEvent("trade-popup-submit", { consent, page: window.location.pathname });
        try {
          localStorage.setItem(KEY, String(Date.now() + 365 * 24 * 60 * 60 * 1000)); // asked and answered: don't offer again
        } catch {
          /* ignore */
        }
      } catch {
        setState("err");
        setError("We could not reach the server. Please try again in a minute.");
      }
    });
  }

  if (!open) return null;

  return (
    <div className="modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) close("backdrop"); }}>
      <div ref={panelRef} role="dialog" aria-modal="true" aria-labelledby="trade-pack-title" aria-describedby="trade-pack-desc" className="modal-panel">
        <button type="button" onClick={() => close("close-button")} aria-label="Close" className="absolute right-1 top-1 grid size-11 place-items-center text-[var(--color-text-soft)] hover:text-[var(--color-ink)]">
          <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
        <div className="p-6 pr-12 sm:p-7 sm:pr-14">
          <p className="eyebrow text-[var(--color-gold-text)]">For contractors</p>
          <h2 id="trade-pack-title" className="font-display mt-1 text-[1.9rem]">Trade price list + spec sheet pack</h2>
          {state === "ok" ? (
            <div role="status" className="mt-3">
              <p className="text-[var(--color-text-soft)]">Got it. The trade desk will email the price list and spec sheets within one business day.</p>
              <button type="button" onClick={() => close("done")} className="btn-ink mt-5 w-full">Back to the site</button>
            </div>
          ) : (
            <>
              <p id="trade-pack-desc" className="mt-2 text-[0.975rem] leading-relaxed text-[var(--color-text-soft)]">
                Run-length kit specs, part data for every component and the trade price list, sent to your inbox. For roofers, eavestrough crews, electricians and lighting installers.
              </p>
              <form onSubmit={onSubmit} className="relative mt-4 grid gap-3">
                <div>
                  <label htmlFor="trade-pack-email" className="label">Work email</label>
                  <input ref={emailRef} id="trade-pack-email" name="email" type="email" required autoComplete="email" inputMode="email" className="input" />
                </div>
                <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
                  <label htmlFor="trade-pack-website">Website</label>
                  <input id="trade-pack-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                </div>
                <label className="flex items-start gap-3 text-sm leading-snug text-[var(--color-text-soft)]">
                  <input type="checkbox" name="consent" value="yes" defaultChecked={false} className="mt-0.5 size-5 shrink-0 accent-[var(--color-ink)]" />
                  <span>Also send me occasional trade updates (new stock, new parts, season prep) from Illumi Track Lights. Unsubscribe any time.</span>
                </label>
                {state === "err" && <p role="alert" className="border-l-[3px] border-[var(--color-red)] bg-[var(--color-red-soft)] px-3 py-2 text-sm text-[var(--color-red)]">{error}</p>}
                <button type="submit" disabled={pending} aria-busy={pending} className="btn-primary w-full disabled:opacity-60">
                  {pending ? "Sending…" : "Email me the pack"}
                </button>
                <p className="text-xs text-[var(--color-muted)]">
                  {/* CASL: express consent is opt-in and unticked by default; sender name and mailing address shown. */}
                  The checkbox is optional. Leave it clear and we only send what you asked for. {BRAND.name}, {BRAND.address}.
                </p>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
