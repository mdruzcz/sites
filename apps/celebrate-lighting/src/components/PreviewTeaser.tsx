"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Turnstile } from "@marsidev/react-turnstile";
import { site } from "@/lib/site";
import { getAttribution } from "@/lib/gtm";
import { markLeadSent } from "@/lib/visitor";
import { Icon } from "./Icons";
import { useDialog } from "./AiPreviewProvider";

/**
 * The auto-opening popup: hook is a free AI preview of the visitor's own
 * home. Collects an email (plus an optional CASL marketing opt-in, unchecked
 * by default) through /api/quote with its own service + source so these
 * soft leads are easy to tell apart in the CRM. Timing and the 7-day memory
 * live in AiPreviewProvider.
 */

const SCENES = [
  { src: "/images/gallery/warm-white-permanent-roofline-lights-brick-home-garage-gable.jpg", label: "Every night" },
  { src: "/images/gallery/rainbow-permanent-roofline-lights-brick-home-garage-gable.jpg", label: "Holidays" },
  { src: "/images/gallery/purple-and-teal-permanent-roofline-lights-brick-home-garage-gable.jpg", label: "Party mode" },
  { src: "/images/gallery/cool-white-permanent-roofline-lights-brick-home-garage-gable.jpg", label: "Crisp white" },
];

/* The next stop on the celebration calendar, by month (Jan = 0). Names match /occasions. */
const NEXT_UP = ["Valentine's Day", "St. Patrick's Day", "Easter", "Canada Day", "Canada Day", "Canada Day", "Thanksgiving", "Halloween", "Halloween", "Christmas", "Christmas", "New Year's Eve"];

const CONSENT_TEXT = "Yes, Celebrate Lighting can email me lighting ideas and booking reminders. I can unsubscribe anytime.";

export function PreviewTeaser({ onClose, onAddPhoto }: { onClose: () => void; onAddPhoto: (email: string) => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [token, setToken] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [nextUp] = useState(() => NEXT_UP[new Date().getMonth()]);
  useDialog(true, onClose, panelRef);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return setError("Enter your email so we can send your preview.");
    setStatus("loading");
    setError("");
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          website: fd.get("website"),
          email: value,
          service: "AI Preview Popup (email sign-up)",
          message: "Signed up from the AI preview popup. Next step: ask for a photo of the front of their home.",
          consent,
          consentText: consent ? CONSENT_TEXT : undefined,
          formId: "popup_email",
          turnstileToken: token,
          attribution: getAttribution(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Failed");
      setStatus("success");
      markLeadSent();
      window.setTimeout(() => panelRef.current?.querySelector<HTMLElement>("[data-success-focus]")?.focus(), 30);
      // An email-only sign-up is a soft lead: log it for GTM, but don't fire
      // the $300 quote conversion that value-based bidding optimises toward.
      if (typeof window !== "undefined" && window.dataLayer) {
        window.dataLayer.push({ event: "form_submission", form_name: "popup_ai_preview_email" });
      }
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error && err.message !== "Failed" ? err.message : "Something went wrong. Please try again.");
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true" aria-labelledby="teaser-title" aria-describedby="teaser-desc">
      <button type="button" tabIndex={-1} className="absolute inset-0 bg-black/70 backdrop-blur-sm" aria-label="Close" onClick={onClose} />
      <div ref={panelRef} className="relative w-full sm:max-w-[27rem] max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white pop-in shadow-2xl">
        <div className="party-strip h-1.5" aria-hidden="true" />
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-4 z-10 inline-flex w-11 h-11 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75"
          aria-label="Close popup"
        >
          <Icon.X />
        </button>

        {/* Same house, four scenes: the point of the product in one glance. */}
        <div className="grid grid-cols-4 sm:grid-cols-2 gap-1 p-1 pb-0">
          {SCENES.map((s, i) => (
            <div key={s.src} className={`relative aspect-[3/4] sm:aspect-[16/10] overflow-hidden ${i === 0 ? "rounded-tl-[1.3rem]" : ""} ${i === 1 ? "sm:rounded-tr-[1.3rem]" : ""} ${i === 3 ? "rounded-tr-[1.3rem] sm:rounded-tr-none" : ""}`}>
              <Image src={s.src} alt="" fill sizes="(max-width: 640px) 25vw, 220px" className="object-cover" />
              <span className="absolute left-1.5 bottom-1.5 rounded-full bg-white/90 px-2 py-0.5 text-[0.6rem] font-bold text-slate-900">{s.label}</span>
            </div>
          ))}
        </div>

        <div className="p-5 sm:p-6">
          {status === "success" ? (
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-[var(--accent)] text-[#04121a] flex items-center justify-center mx-auto mb-3">
                <Icon.Check strokeWidth={3} />
              </div>
              <h2 id="teaser-title" className="font-display text-2xl text-slate-900 leading-tight">You’re in!</h2>
              <p id="teaser-desc" className="mt-2 text-sm text-slate-700 leading-relaxed">
                We’ll email you within {site.responseTime} to grab a photo of your home. Got one handy? Add it now and get an instant price range too.
              </p>
              <button type="button" data-success-focus onClick={() => onAddPhoto(email.trim())} className="btn btn-primary w-full mt-4">
                <Icon.Camera width={18} height={18} /> Add my photo now
              </button>
              <button type="button" onClick={onClose} className="mt-2 text-sm font-semibold text-slate-700 underline min-h-[44px]">Maybe later</button>
            </div>
          ) : (
            <>
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent-ink)]">Next up on the calendar: {nextUp}</p>
              <h2 id="teaser-title" className="mt-1.5 font-display text-[1.6rem] sm:text-3xl text-slate-900 leading-[1.1]">
                Your house, <span className="party-text">every celebration.</span> See it first, free.
              </h2>
              <p id="teaser-desc" className="mt-2 text-sm text-slate-700 leading-relaxed">
                Send us one photo of your home and we’ll email back an AI preview of it lit up in the colours you pick, from everyday warm white to Christmas red and green or your team’s colours.
              </p>
              <form onSubmit={submit} className="mt-4 space-y-3" noValidate>
                <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                <div>
                  <label htmlFor="teaser-email" className="sr-only">Email</label>
                  <input
                    id="teaser-email"
                    data-autofocus
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email *"
                    className="field"
                  />
                </div>
                <label className="flex items-start gap-2.5 text-xs text-slate-700 leading-snug cursor-pointer">
                  <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#0b7f73]" />
                  <span>{CONSENT_TEXT} (Optional.)</span>
                </label>
                <Turnstile
                  siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "1x00000000000000000000AA"}
                  onSuccess={setToken}
                  onExpire={() => setToken("")}
                  options={{ size: "flexible", theme: "light", appearance: "interaction-only" }}
                />
                {error && <p className="text-sm font-semibold text-red-700" role="alert">{error}</p>}
                <button type="submit" disabled={status === "loading"} className="btn btn-primary w-full disabled:opacity-60">
                  {status === "loading" ? "Sending…" : <><Icon.Sparkle width={16} height={16} /> Get my free AI preview</>}
                </button>
                <p className="text-[11px] text-slate-600 text-center leading-snug">
                  We use your email to reply about your preview. {site.name}, {site.addressLine}.{" "}
                  <Link href="/privacy-policy" className="underline" onClick={onClose}>Privacy</Link>
                </p>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
