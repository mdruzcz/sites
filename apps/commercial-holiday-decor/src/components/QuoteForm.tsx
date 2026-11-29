"use client";

import { useEffect, useRef, useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";
import { site } from "@/lib/site";
import { rememberAttribution, trackLead, type Attribution } from "@/lib/gtm";

const INTERESTS = [
  "Commercial Christmas trees",
  "Wreaths & garland",
  "Commercial lighting (roofline & trees)",
  "Architectural lighting",
  "Pole-mounted motifs",
  "Santa set / photo-op",
  "Lobby & interior decor",
  "Tree & park lighting",
  "Custom display"
];

const PROPERTY_TYPES = [
  "Shopping mall / retail centre",
  "Retail store / plaza",
  "Office building / corporate lobby",
  "Government office / public building",
  "Embassy / consulate / official residence",
  "Municipality / BIA",
  "Hotel / restaurant / venue",
  "Condo / apartment / managed property",
  "Other"
];

const TIMELINES = ["This season", "Next season", "Just budgeting for now"];

interface QuoteFormProps {
  /** Short form for landing pages: contact details, property and a note. */
  compact?: boolean;
  /** Where the form sits, e.g. "lp/shopping-malls". Sent with the lead. */
  source?: string;
  /** Pre-selects the property type on sector pages. */
  defaultPropertyType?: string;
  submitLabel?: string;
}

export function QuoteForm({ compact = false, source = "website", defaultPropertyType = "", submitLabel }: QuoteFormProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [token, setToken] = useState("");
  const successRef = useRef<HTMLDivElement>(null);
  const attribution = useRef<Attribution>({});

  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    attribution.current = rememberAttribution();
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "loading") return;
    setStatus("loading");
    setErrorMsg("");

    const form = e.currentTarget;
    const fd = new FormData(form);
    const interests = fd.getAll("interests").map(String);
    const data = Object.fromEntries(fd);

    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, interests, source, attribution: attribution.current, turnstileToken: token })
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Something went wrong.");
      trackLead({ source, propertyType: String(data.propertyType ?? "") });
      setStatus("success");
      setTimeout(() => successRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div
        ref={successRef}
        role="status"
        className="rounded-2xl border border-[var(--color-green)] bg-[var(--color-green-soft)] p-8 text-center"
      >
        <div className="mx-auto grid size-12 place-items-center rounded-full bg-[var(--color-green)]">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M5 13l4 4L19 7" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h3 className="font-display mt-5 text-xl">Request received</h3>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[var(--color-text-soft)]">
          Thanks, we have your details. Someone will get back to you within {site.responseTime} to book a
          site walk-through. If it is urgent, call{" "}
          <a href={site.phoneHref} className="font-semibold text-[var(--color-green-dark)] underline">
            {site.phone}
          </a>
          .
        </p>
      </div>
    );
  }

  const field =
    "mt-2 min-h-11 w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface-2)] px-4 py-2.5 text-sm outline-none transition focus:border-[var(--color-green)] focus:bg-white focus:ring-4 focus:ring-[var(--color-green)]/10";
  const label = "text-sm font-semibold text-[var(--color-text)]";
  // Ids are prefixed so two forms on one page never share an id.
  const id = (name: string) => `${compact ? "c" : "q"}-${name}`;

  return (
    <form onSubmit={handleSubmit} className={compact ? "space-y-4" : "space-y-6"}>
      {/* Honeypot — real people never fill this */}
      <div className="absolute left-[-9999px]" aria-hidden>
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className={`grid sm:grid-cols-2 ${compact ? "gap-4" : "gap-5"}`}>
        <div>
          <label className={label} htmlFor={id("company")}>Company / organization *</label>
          <input id={id("company")} name="company" required autoComplete="organization" className={field} />
        </div>
        <div>
          <label className={label} htmlFor={id("name")}>Contact name *</label>
          <input id={id("name")} name="name" required autoComplete="name" className={field} />
        </div>
        <div>
          <label className={label} htmlFor={id("email")}>Email *</label>
          <input id={id("email")} name="email" type="email" inputMode="email" required autoComplete="email" className={field} />
        </div>
        <div>
          <label className={label} htmlFor={id("phone")}>Phone *</label>
          <input id={id("phone")} name="phone" type="tel" inputMode="tel" required autoComplete="tel" className={field} />
        </div>
      </div>

      <div className={`grid sm:grid-cols-2 ${compact ? "gap-4" : "gap-5"}`}>
        <div>
          <label className={label} htmlFor={id("propertyAddress")}>Property address or city *</label>
          <input id={id("propertyAddress")} name="propertyAddress" required autoComplete="street-address" className={field} />
        </div>
        <div>
          <label className={label} htmlFor={id("propertyType")}>Property type</label>
          <select id={id("propertyType")} name="propertyType" className={field} defaultValue={defaultPropertyType}>
            <option value="">Select…</option>
            {PROPERTY_TYPES.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
      </div>

      {!compact && (
        <>
          <fieldset>
            <legend className={label}>What are you interested in?</legend>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {INTERESTS.map((i) => (
                <label
                  key={i}
                  className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-[var(--color-border)] bg-white px-4 text-sm transition hover:border-[var(--color-green)] has-[:checked]:border-[var(--color-green)] has-[:checked]:bg-[var(--color-green-soft)]"
                >
                  <input type="checkbox" name="interests" value={i} className="size-4 accent-[var(--color-green)]" />
                  {i}
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label className={label} htmlFor={id("timeline")}>Timeline</label>
            <select id={id("timeline")} name="timeline" className={field} defaultValue="">
              <option value="">Select…</option>
              {TIMELINES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </>
      )}

      <div>
        <label className={label} htmlFor={id("message")}>
          {compact ? "What would you like decorated?" : "Anything else we should know?"}
        </label>
        <textarea
          id={id("message")}
          name="message"
          rows={compact ? 3 : 4}
          className={field}
          placeholder={
            compact
              ? "Lobby tree, storefront, atrium, whole street… and any dates we need to hit."
              : "Frontage length, mounting height, power access, anything you already know."
          }
        />
      </div>

      {siteKey && (
        <Turnstile siteKey={siteKey} onSuccess={setToken} onExpire={() => setToken("")} options={{ theme: "light", size: "flexible" }} />
      )}

      {status === "error" && (
        <p role="alert" className="rounded-xl border border-[var(--color-red)] bg-[var(--color-red-soft)] px-4 py-3 text-sm text-[var(--color-red)]">
          {errorMsg} You can also call us at{" "}
          <a href={site.phoneHref} className="font-semibold underline">{site.phone}</a>.
        </p>
      )}

      <button type="submit" disabled={status === "loading"} className="btn-ember group w-full disabled:opacity-60">
        {status === "loading" ? (
          <>
            <svg className="size-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
              <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
            Processing…
          </>
        ) : (
          <>
            {submitLabel ?? site.quote.ctaLong}
            <svg className="btn-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </>
        )}
      </button>

      <p className="text-center text-xs leading-relaxed text-[var(--color-muted)]">
        We reply within {site.responseTime}. No obligation, and we never share your details.
      </p>
    </form>
  );
}
