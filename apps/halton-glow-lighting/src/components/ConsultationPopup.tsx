"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { site } from "@/lib/site";
import { MARKETING_CONSENT_TEXT } from "@/lib/consent";
import { LEAD_SUBMITTED_KEY, rememberLeadSubmitted, submitLead } from "@/lib/submitLead";
import { trackEvent, trackLead } from "@/lib/track";
import { CloseIcon } from "./icons";

const SEEN_KEY = "hg_consult_popup_seen_at";
const SHOW_EVERY_MS = 7 * 24 * 60 * 60 * 1000;
const DELAY_MS = 15_000;
// Never interrupt someone who is already on a quote / contact page.
const EXCLUDED_PREFIXES = ["/contact", "/quote", "/estimate", "/get-a-quote"];

function readNumber(key: string): number {
  try {
    return Number(localStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
}

/** True while the visitor is looking at or typing in the on-page quote form. */
function isEngagedWithQuoteForm(): boolean {
  const section = document.getElementById("contact");
  if (!section) return false;
  if (section.contains(document.activeElement)) return true;
  const r = section.getBoundingClientRect();
  return r.top < window.innerHeight && r.bottom > 0;
}

/**
 * Private design consultation / spring install planning popup (non-monetary).
 * Once per 7 days · after ~15 s or exit intent (desktop) · never on quote/contact
 * pages · Esc, backdrop and × close it · stored via the normal lead route with
 * lead_type=consultation so it's a distinct source in the CRM.
 */
export function ConsultationPopup() {
  const pathname = usePathname() || "/";
  const excluded = EXCLUDED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const uid = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const turnstileRef = useRef<TurnstileInstance | undefined>(undefined);
  // Page-load time for the server's 3 s anti-bot time-gate (popup opens ≥15 s later).
  const loadedAt = useRef(Date.now());
  const shownRef = useRef(false);

  const show = useCallback(() => {
    if (shownRef.current) return;
    shownRef.current = true;
    try {
      localStorage.setItem(SEEN_KEY, String(Date.now()));
    } catch {
      /* ignore */
    }
    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    setOpen(true);
    trackEvent("consult-popup-shown");
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    restoreFocusRef.current?.focus?.();
  }, []);

  // Arm triggers
  useEffect(() => {
    if (excluded || shownRef.current) return;
    if (Date.now() - readNumber(SEEN_KEY) < SHOW_EVERY_MS) return;
    if (readNumber(LEAD_SUBMITTED_KEY)) return;

    let timer: ReturnType<typeof setTimeout>;
    const tryShow = () => {
      if (readNumber(LEAD_SUBMITTED_KEY)) return;
      if (isEngagedWithQuoteForm()) {
        timer = setTimeout(tryShow, 10_000); // check again later
        return;
      }
      show();
    };
    timer = setTimeout(tryShow, DELAY_MS);

    const desktop = window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches;
    const onMouseOut = (e: MouseEvent) => {
      if (e.clientY <= 0 && !e.relatedTarget && !isEngagedWithQuoteForm()) show();
    };
    if (desktop) document.addEventListener("mouseout", onMouseOut);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("mouseout", onMouseOut);
    };
  }, [excluded, show]);

  // Dialog behaviour: Esc, focus trap, scroll lock
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => emailRef.current?.focus(), 50);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const nodes = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!nodes.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, close]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setErrorMsg("Please complete the security check.");
      setStatus("error");
      return;
    }
    setStatus("sending");
    setErrorMsg("");

    const fd = new FormData();
    fd.append("lead_type", "consultation");
    fd.append("email", email);
    fd.append("service", "Design Consultation (popup)");
    if (consent) fd.append("marketing_consent", "yes");
    fd.append("website", website);
    fd.append("_loaded", String(loadedAt.current));
    fd.append("token", token);

    const result = await submitLead(fd);
    if (!result.ok) {
      setErrorMsg(result.error);
      setStatus("error");
      turnstileRef.current?.reset();
      setToken(null);
      return;
    }
    trackLead("consultation_popup", { marketing_consent: consent });
    rememberLeadSubmitted();
    setStatus("success");
  };

  if (excluded || !open) return null;

  const titleId = `${uid}-title`;
  const descId = `${uid}-desc`;

  return (
    <div className="fixed inset-0 z-[60] flex items-end lg:items-center justify-center">
      <div
        className="absolute inset-0 bg-[rgba(5,9,16,0.72)] backdrop-blur-[2px]"
        onClick={close}
        aria-hidden="true"
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="animate-rise relative w-full lg:max-w-lg max-h-[88vh] overflow-y-auto border-t lg:border rounded-t-md lg:rounded-sm px-6 pt-7 sm:px-9 sm:pt-9"
        style={{
          backgroundColor: "var(--night)",
          borderColor: "var(--hairline)",
          paddingBottom: "calc(1.75rem + env(safe-area-inset-bottom))",
        }}
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute top-3 right-3 w-11 h-11 flex items-center justify-center text-white/75 hover:text-white"
        >
          <CloseIcon className="w-5 h-5" />
        </button>

        {status === "success" ? (
          <div className="py-4 pr-6" role="status">
            <p className="eyebrow mb-4">Request received</p>
            <h2 id={titleId} className="font-display text-3xl font-semibold text-white mb-3 leading-tight">
              Thank you. We&apos;ll be in touch.
            </h2>
            <p id={descId} className="text-white/75 leading-relaxed mb-6">
              Expect an email from us within {site.responseTime} to find a
              convenient time for your private design consultation.
            </p>
            <button type="button" onClick={close} className="btn-ghost w-full sm:w-auto">
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="pr-8">
              <p className="eyebrow mb-4">By appointment</p>
              <h2 id={titleId} className="font-display text-3xl sm:text-[2.1rem] font-semibold text-white leading-tight">
                Plan this spring&apos;s installation, <span className="text-gradient-gold">privately.</span>
              </h2>
              <p id={descId} className="text-white/75 leading-relaxed mt-3">
                Reserve a private design consultation. We&apos;ll walk your
                property, note the rooflines and stonework worth lighting, and
                have a considered plan ready before the season begins.
              </p>
            </div>

            <div>
              <label htmlFor={`${uid}-email`} className="block text-[13px] font-medium mb-1.5 text-white/80">
                Email
              </label>
              <input
                ref={emailRef}
                id={`${uid}-email`}
                type="email"
                required
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-12 px-4 py-3 rounded-sm border text-base outline-none bg-white/[0.04] border-white/20 text-white placeholder-white/50 focus:border-[var(--gold)] focus:ring-1 focus:ring-[var(--gold)]"
                placeholder="you@example.com"
              />
            </div>

            <label htmlFor={`${uid}-consent`} className="flex items-start gap-3 text-sm text-white/75 leading-snug cursor-pointer">
              <input
                id={`${uid}-consent`}
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 w-5 h-5 flex-shrink-0 accent-[var(--gold)]"
              />
              <span>{MARKETING_CONSENT_TEXT}</span>
            </label>

            <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", top: "-9999px", height: 0, overflow: "hidden" }}>
              <label htmlFor={`${uid}-website`}>Website</label>
              <input type="text" id={`${uid}-website`} autoComplete="off" tabIndex={-1} value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>

            {status === "error" && errorMsg && (
              <p role="alert" className="text-sm text-[#FFD2CC] bg-[rgba(220,80,60,0.12)] border border-[rgba(220,80,60,0.4)] rounded-sm p-3">
                {errorMsg}
              </p>
            )}

            <Turnstile
              ref={turnstileRef}
              siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "1x00000000000000000000AA"}
              onSuccess={setToken}
              onExpire={() => setToken(null)}
              options={{ theme: "dark" }}
            />

            <button type="submit" disabled={status === "sending" || !token} className="btn-primary w-full min-h-12">
              {status === "sending" ? "Sending…" : "Request my consultation"}
            </button>

            <p className="text-xs text-white/65 leading-relaxed">
              No obligation. {site.name} · {site.addressLine} ·{" "}
              <a href={site.phoneHref} className="underline underline-offset-2 hover:text-white">
                {site.phone}
              </a>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
