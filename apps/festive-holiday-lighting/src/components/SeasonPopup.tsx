"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Turnstile } from "@marsidev/react-turnstile";
import { site } from "@/lib/site";
import { CASL_CONSENT_TEXT, NEXT_SEASON_SOURCE, isEmail, leadAlreadySent, markLeadSent, track } from "@/lib/leads";
import { scrollToPriceForm } from "./MobileActionBar";
import { CheckIcon } from "./icons";

const SEEN_KEY = "fhl-season-popup-seen";
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const DELAY_MS = 15_000;
/** Never interrupt someone who is already on a quote page. */
const BLOCKED_PATHS = ["/contact"];

function recentlySeen(): boolean {
  try {
    const t = Number(localStorage.getItem(SEEN_KEY));
    return Number.isFinite(t) && Date.now() - t < WEEK_MS;
  } catch {
    return true;
  }
}

const typing = () => {
  const el = document.activeElement;
  return !!el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
};

/**
 * "Get on next season's install list" email capture. Shows at most once per
 * 7 days, after ~15 s (or exit intent on desktop), never on quote pages and
 * never once a lead has been sent. Stored through /api/contact with its own
 * source so Matt can tell these apart from quote requests.
 */
export function SeasonPopup() {
  const pathname = usePathname();
  const blocked = BLOCKED_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [engaged, setEngaged] = useState(false);
  const loadedAt = useRef(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const uid = useId();
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "1x00000000000000000000AA";

  const show = useCallback(() => {
    if (recentlySeen() || leadAlreadySent()) return;
    try {
      localStorage.setItem(SEEN_KEY, String(Date.now()));
    } catch {}
    lastFocus.current = document.activeElement as HTMLElement | null;
    loadedAt.current = Date.now();
    setOpen(true);
    track("popup-shown", { type: "next-season-list" });
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    lastFocus.current?.focus?.();
  }, []);

  // Triggers: 15 s timer (retries while the visitor is typing in a form) + desktop exit intent.
  useEffect(() => {
    if (blocked || open || recentlySeen() || leadAlreadySent()) return;
    let timer = 0;
    const arm = (ms: number) => {
      timer = window.setTimeout(() => (typing() ? arm(10_000) : show()), ms);
    };
    arm(DELAY_MS);
    const desktop = window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches;
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget && e.clientY <= 0 && !typing()) show();
    };
    if (desktop) document.addEventListener("mouseout", onOut);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("mouseout", onOut);
    };
  }, [blocked, open, show]);

  // Esc to close, simple focus trap, lock page scroll while open.
  useEffect(() => {
    if (!open) return;
    const root = dialogRef.current;
    // Focus the dialog itself (not the email box) so phones don't pop the keyboard uninvited.
    root?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "Tab" && root) {
        const items = Array.from(root.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input:not([type='hidden']), iframe")).filter((el) => el.offsetParent !== null);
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
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, close]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const consent = form.get("casl_consent") === "yes";
    const problems: string[] = [];
    if (!isEmail(email)) problems.push("Please enter a valid email.");
    if (!consent) problems.push("Please tick the box so we're allowed to email you.");
    if (!token) problems.push("Please complete the quick check.");
    if (problems.length) {
      setEngaged(true);
      setError(problems.join(" "));
      setStatus("error");
      return;
    }
    const name = String(form.get("name") ?? "").trim();
    const [first, ...rest] = name.split(/\s+/);
    const out = new FormData();
    out.set("source", NEXT_SEASON_SOURCE);
    out.set("first_name", first ?? "");
    out.set("last_name", rest.join(" "));
    out.set("email", email);
    out.set("phone", "");
    out.set("casl_consent", "yes");
    out.set("heard_about", "Website popup: next-season install list");
    out.set("page", window.location.pathname);
    out.set("website", String(form.get("website") ?? ""));
    out.set("_loaded", String(loadedAt.current));
    out.set("token", token ?? "");
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", { method: "POST", body: out });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        setStatus("error");
        return;
      }
      setStatus("success");
      markLeadSent();
      track("form-submission", { type: "next-season-list" });
    } catch {
      setError("Network error. Please try again.");
      setStatus("error");
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center p-3 sm:items-center sm:p-6" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
      <div className="absolute inset-0 bg-[rgba(20,24,32,0.62)]" onClick={close} aria-hidden="true" />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${uid}-title`}
        aria-describedby={`${uid}-desc`}
        tabIndex={-1}
        className="fhl-tag relative w-full max-w-md max-h-[92vh] overflow-y-auto p-6 pt-8 outline-none sm:p-8"
      >
        <button type="button" onClick={close} className="absolute right-2 top-3 grid size-11 place-items-center rounded-full text-2xl leading-none text-[var(--ink-soft)] hover:bg-[var(--paper)] hover:text-[var(--ink)]" aria-label="Close">
          ×
        </button>

        {status === "success" ? (
          <div className="py-4 text-center" role="status">
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-[var(--pine)] text-white"><CheckIcon className="w-7 h-7" /></div>
            <h2 id={`${uid}-title`} className="font-display mt-4 text-2xl">You&apos;re on the list.</h2>
            <p id={`${uid}-desc`} className="mt-2 text-sm text-[var(--ink-soft)]">We&apos;ll email you when next season&apos;s install booking opens. Merry Christmas from all of us at {site.name}!</p>
            <button type="button" onClick={close} className="btn-pine btn-sm mt-5">Back to the site</button>
          </div>
        ) : (
          <>
            <div className="bulb-string" aria-hidden>{Array.from({ length: 9 }).map((_, i) => <span key={i} />)}</div>
            <p className="font-accent mt-4 text-center text-lg text-[var(--candy-deep)]">Already thinking about next year?</p>
            <h2 id={`${uid}-title`} className="font-display mt-1 text-center text-2xl sm:text-[1.7rem]">Get on next season&apos;s install list</h2>
            <p id={`${uid}-desc`} className="mt-3 text-center text-sm leading-relaxed text-[var(--ink-soft)]">
              Install spots fill up fast in October and November. Leave your email and we&apos;ll send you a reminder the moment booking opens, so you can pick your date early.
            </p>
            <form onSubmit={onSubmit} onFocus={() => setEngaged(true)} noValidate className="mt-5 grid gap-3">
              <div>
                <label htmlFor={`${uid}-email`} className="label">Email</label>
                <input id={`${uid}-email`} name="email" type="email" required autoComplete="email" inputMode="email" className="input" placeholder="you@email.com" />
              </div>
              <div>
                <label htmlFor={`${uid}-name`} className="label">First name <span className="font-normal normal-case tracking-normal text-[var(--ink-soft)]">(optional)</span></label>
                <input id={`${uid}-name`} name="name" autoComplete="given-name" className="input" />
              </div>
              <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-[var(--paper)] p-3 text-[0.8rem] leading-snug text-[var(--ink-soft)]">
                <input type="checkbox" name="casl_consent" value="yes" required defaultChecked={false} className="mt-0.5 size-5 shrink-0 accent-[var(--pine)]" />
                <span>{CASL_CONSENT_TEXT}</span>
              </label>
              <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
                <label htmlFor={`${uid}-website`}>Website</label>
                <input id={`${uid}-website`} type="text" name="website" tabIndex={-1} autoComplete="off" />
              </div>
              {engaged && <Turnstile siteKey={siteKey} onSuccess={setToken} onExpire={() => setToken(null)} options={{ theme: "light", size: "flexible" }} />}
              {status === "error" && <p role="alert" className="rounded-xl bg-[var(--candy-soft)] px-4 py-2.5 text-sm text-[var(--candy-deep)]">{error}</p>}
              <button type="submit" disabled={status === "sending"} className="btn-candy w-full disabled:opacity-60">
                {status === "sending" ? "Adding you…" : "Remind me when booking opens"}
              </button>
              <p className="text-center text-xs text-[var(--ink-soft)]">
                {site.name} · {site.address.city}, Ontario · <a href={site.phoneHref} className="underline underline-offset-2">{site.phone}</a>
              </p>
            </form>
            <p className="mt-4 border-t border-dashed border-[var(--line-strong)] pt-4 text-center text-sm text-[var(--ink-soft)]">
              Want lights this season instead?{" "}
              <button
                type="button"
                className="font-bold text-[var(--candy-deep)] underline underline-offset-2"
                onClick={() => {
                  close();
                  if (!scrollToPriceForm()) window.location.href = "/contact#get-price";
                }}
              >
                See your price
              </button>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
