"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Turnstile } from "@marsidev/react-turnstile";
import { BUILD_CHECKLIST, CHECKLIST_CONSENT_TEXT } from "@/lib/show-plan";
import { getAttribution, hasSentLead, rememberLead, trackEvent, trackLead } from "@/lib/analytics";

const SEEN_KEY = "rl_popup_seen";
const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;
const DELAY_MS = 15_000;

/** Pages where the popup never appears (the full quote form lives on /contact). */
const EXCLUDED = ["/contact", "/privacy-policy", "/terms-of-service"];

function recentlySeen(): boolean {
  try {
    const ts = Number(localStorage.getItem(SEEN_KEY) || 0);
    return Date.now() - ts < SEVEN_DAYS;
  } catch {
    return true; // storage blocked: stay quiet rather than show on every page
  }
}

function markSeen() {
  try {
    localStorage.setItem(SEEN_KEY, String(Date.now()));
  } catch {
    /* ignore */
  }
}

function isTyping(): boolean {
  const el = document.activeElement;
  return !!el && ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName);
}

/**
 * Show-season checklist popup: email + CASL consent (unticked by default),
 * stored through /api/lead as source "show-checklist". Once per 7 days, after
 * 15 s or on exit intent (desktop), never on the quote page.
 */
export function LeadPopup() {
  const pathname = usePathname() || "/";
  const excluded = EXCLUDED.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  // Hidden if the visitor navigates to an excluded page while it is open.
  const visible = open && !excluded;

  const show = useCallback(
    (trigger: "timer" | "exit-intent") => {
      if (excluded || recentlySeen() || hasSentLead()) return false;
      restoreRef.current = document.activeElement as HTMLElement | null;
      markSeen();
      setOpen(true);
      trackEvent("popup-shown", { trigger });
      return true;
    },
    [excluded],
  );

  const close = useCallback(() => {
    setOpen(false);
    restoreRef.current?.focus?.();
  }, []);

  // Triggers: 15 s on the site (skipped while the visitor is typing), or exit intent on desktop.
  useEffect(() => {
    if (excluded || open) return;
    if (recentlySeen() || hasSentLead()) return;
    let done = false;
    const fire = (trigger: "timer" | "exit-intent") => {
      if (done) return;
      if (trigger === "timer" && isTyping()) {
        timer = window.setTimeout(() => fire("timer"), 5_000);
        return;
      }
      done = show(trigger) || done;
    };
    let timer = window.setTimeout(() => fire("timer"), DELAY_MS);
    const desktop = window.matchMedia("(pointer: fine) and (min-width: 1024px)").matches;
    const onLeave = (e: MouseEvent) => {
      if (!e.relatedTarget && e.clientY <= 0) fire("exit-intent");
    };
    if (desktop) document.documentElement.addEventListener("mouseout", onLeave);
    return () => {
      window.clearTimeout(timer);
      document.documentElement.removeEventListener("mouseout", onLeave);
    };
  }, [excluded, open, show]);

  // Focus in, Esc to close, keep Tab inside the dialog.
  useEffect(() => {
    if (!visible) return;
    const dialog = dialogRef.current;
    dialog?.querySelector<HTMLElement>("input, button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab" || !dialog) return;
      const items = Array.from(
        dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([type="hidden"]):not([tabindex="-1"]), iframe'),
      ).filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [visible, close]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (!token) {
      setErrorMsg("The spam check is still loading. Give it a second and try again.");
      setStatus("error");
      return;
    }
    setStatus("sending");
    setErrorMsg("");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "show-checklist",
          email: data.email,
          consent: data.consent === "yes",
          website: data.website,
          token,
          page: window.location.pathname,
          attribution: getAttribution(),
        }),
      });
      if (res.ok) {
        trackLead("show-checklist", { email: data.email });
        rememberLead();
        setStatus("sent");
      } else {
        const out = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorMsg(out.error || "That did not go through. Please try again.");
        setStatus("error");
      }
    } catch {
      setErrorMsg("That did not go through. Please check your connection and try again.");
      setStatus("error");
    }
  }

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center sm:p-4">
      <div className="absolute inset-0 bg-[rgba(5,8,15,0.78)] backdrop-blur-sm" onClick={close} aria-hidden="true" />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lead-popup-title"
        aria-describedby="lead-popup-desc"
        className="relative w-full sm:max-w-md max-h-[85vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-line bg-ink-700 shadow-2xl pb-[env(safe-area-inset-bottom)]"
      >
        <div className="h-1 w-full bg-gradient-to-r from-[#FF9A3C] via-[#FFD08A] to-[#4CC9F0]" aria-hidden="true" />
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute top-3 right-3 w-11 h-11 rounded-full flex items-center justify-center text-muted-strong hover:text-white hover:bg-white/10"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="p-6 sm:p-7">
          {status === "sent" ? (
            <>
              <p className="spec-chip spec-chip-cool mb-3">Unlocked</p>
              <h2 id="lead-popup-title" className="h-display text-2xl text-white mb-2 pr-10">
                Your show-season build checklist
              </h2>
              <p id="lead-popup-desc" className="text-sm text-muted-strong mb-4">
                You&rsquo;re on the list for new kits and looks. Here&rsquo;s what to gather before you plan a build:
              </p>
              <ol className="space-y-2.5 text-sm text-muted-strong list-none mb-6">
                {BUILD_CHECKLIST.map((item, i) => (
                  <li key={item} className="flex gap-3">
                    <span className="font-mono text-xs text-resonant mt-0.5 w-5 shrink-0">{String(i + 1).padStart(2, "0")}</span>
                    {item}
                  </li>
                ))}
              </ol>
              <button type="button" onClick={close} className="btn btn-ghost w-full">
                Back to the site
              </button>
            </>
          ) : (
            <>
              <p className="eyebrow">Show season</p>
              <h2 id="lead-popup-title" className="h-display text-2xl sm:text-[1.7rem] text-white mb-2 pr-10">
                Get the show-season build checklist.
              </h2>
              <p id="lead-popup-desc" className="text-sm text-muted-strong mb-5">
                Six things to line up before you plan a music-reactive build, shown as soon as you sign up. Plus be first to hear about new kits and looks.
              </p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                <div>
                  <label htmlFor="lp-email" className="block text-xs font-semibold text-muted-strong mb-1.5 uppercase tracking-wider">
                    Email
                  </label>
                  <input
                    id="lp-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    className="w-full rounded-lg border border-line bg-surface px-3 py-3 text-base sm:text-sm text-white placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-resonant focus:border-resonant min-h-[48px]"
                  />
                </div>
                <label className="flex items-start gap-3 text-xs text-muted-strong leading-relaxed cursor-pointer">
                  <input type="checkbox" name="consent" value="yes" required className="mt-0.5 w-5 h-5 shrink-0 accent-[#FF9A3C]" />
                  <span>{CHECKLIST_CONSENT_TEXT}</span>
                </label>
                <Turnstile
                  siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "1x00000000000000000000AA"}
                  onSuccess={setToken}
                  onExpire={() => setToken(null)}
                  options={{ theme: "dark", size: "flexible" }}
                />
                <button type="submit" disabled={status === "sending"} className="btn btn-primary w-full disabled:opacity-60">
                  {status === "sending" ? "Sending…" : "Show me the checklist"}
                </button>
                {status === "error" && (
                  <p className="text-sm text-[#FF8FA3]" role="alert">
                    {errorMsg}
                  </p>
                )}
                <button type="button" onClick={close} className="w-full text-xs text-muted hover:text-white underline underline-offset-2 min-h-[44px]">
                  No thanks
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
