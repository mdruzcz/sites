"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Turnstile } from "@marsidev/react-turnstile";
import { trackFormSubmission } from "@/lib/gtm";

interface Props {
  interests: string[];
  responseTime: string;
  phone: string | null;
  phoneHref: string | null;
  city: string;
  /** "compact" drops the address, sides and message fields for hero and sidebar use. */
  variant?: "full" | "compact";
  formId?: string;
  /** Turnstile widget theme; the dark layout passes "dark". */
  tone?: "light" | "dark";
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";
const SIDES = ["Front", "Back", "Left side", "Right side", "Garage or shop", "Not sure yet"];
const PROPERTY = ["Bungalow", "Two-storey home", "Townhouse or semi", "Farm or rural property", "Business or commercial", "Other"];

export function QuoteForm({ interests, responseTime, phone, phoneHref, city, variant = "full", formId = "quote", tone = "light" }: Props) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [token, setToken] = useState("");
  // The captcha script loads only once someone starts the form, so it never slows the first paint.
  const [touched, setTouched] = useState(false);
  const successRef = useRef<HTMLDivElement>(null);
  const interestRef = useRef<HTMLSelectElement>(null);
  const openedAt = useRef(0);
  const pathname = usePathname();
  const id = (name: string) => `${formId}-${name}`;

  // A page can preselect what the visitor is asking about with ?interest=...
  useEffect(() => {
    openedAt.current = Date.now();
    const wanted = new URLSearchParams(window.location.search).get("interest");
    if (wanted && interestRef.current && interests.includes(wanted)) interestRef.current.value = wanted;
  }, [interests]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setError("");
    const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(fd);
    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, areas: fd.getAll("areas"), turnstileToken: token, formId, page: pathname, elapsedMs: Date.now() - openedAt.current }),
      });
      if (!res.ok) {
        const out = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(out.error || "Something went wrong. Please try again.");
      }
      setStatus("success");
      trackFormSubmission("quote_form", { form_id: formId, interest: data.interest });
      setTimeout(() => successRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div ref={successRef} className="form-shell" role="status">
        <p className="h3">Thank you. Your request is in.</p>
        <p className="mt-3 text-[var(--form-muted)]">
          We will get back to you within <strong className="text-[var(--form-ink)]">{responseTime}</strong> to set up a time to measure, or with a first estimate from satellite imagery.
          {phone && phoneHref && (
            <>
              {" "}
              Need us sooner? Call{" "}
              <a href={phoneHref} className="font-semibold underline underline-offset-4">
                {phone}
              </a>
              .
            </>
          )}
        </p>
      </div>
    );
  }

  const full = variant === "full";
  return (
    <form onSubmit={onSubmit} onFocus={() => setTouched(true)} className="form-shell space-y-4">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className={full ? "" : "sm:col-span-2"}>
          <label htmlFor={id("name")} className="label">Your name *</label>
          <input id={id("name")} name="name" required autoComplete="name" className="field" />
        </div>
        <div>
          <label htmlFor={id("phone")} className="label">Phone *</label>
          <input id={id("phone")} name="phone" type="tel" required autoComplete="tel" inputMode="tel" className="field" />
        </div>
        <div>
          <label htmlFor={id("email")} className="label">Email *</label>
          <input id={id("email")} name="email" type="email" required autoComplete="email" inputMode="email" className="field" />
        </div>
        {full && (
          <>
            <div>
              <label htmlFor={id("address")} className="label">Street address</label>
              <input id={id("address")} name="address" autoComplete="street-address" className="field" placeholder="So we can look at the roofline" />
            </div>
            <div>
              <label htmlFor={id("town")} className="label">Town or city</label>
              <input id={id("town")} name="town" autoComplete="address-level2" className="field" defaultValue={city} />
            </div>
            <div>
              <label htmlFor={id("property")} className="label">Type of property</label>
              <select id={id("property")} name="propertyType" className="field" defaultValue="">
                <option value="">Choose one</option>
                {PROPERTY.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </div>
          </>
        )}
        <div className={full ? "" : "sm:col-span-2"}>
          <label htmlFor={id("interest")} className="label">What are you interested in?</label>
          <select id={id("interest")} name="interest" className="field" defaultValue="" ref={interestRef}>
            <option value="">Choose one</option>
            {interests.map((i) => (
              <option key={i}>{i}</option>
            ))}
          </select>
        </div>
      </div>

      {full && (
        <>
          <fieldset>
            <legend className="label">Which sides should we quote?</legend>
            <div className="mt-1 flex flex-wrap gap-2">
              {SIDES.map((side) => (
                <label key={side} className="chip">
                  <input type="checkbox" name="areas" value={side} className="sr-only" />
                  <span>{side}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor={id("message")} className="label">Anything we should know?</label>
            <textarea id={id("message")} name="message" rows={4} className="field" placeholder="Storeys, soffit colour, new build or existing, when you would like it done" />
          </div>
        </>
      )}

      {SITE_KEY && touched && (
        <Turnstile siteKey={SITE_KEY} options={{ theme: tone, size: "flexible" }} onSuccess={setToken} onExpire={() => setToken("")} onError={() => setToken("")} />
      )}

      {status === "error" && (
        <p role="alert" className="rounded border-l-4 border-red-600 bg-red-50 p-3 text-sm font-semibold text-red-900">
          {error}
        </p>
      )}

      {/* Never disabled while waiting on the captcha: a stalled widget must not trap the visitor. */}
      <button type="submit" disabled={status === "loading"} className="btn btn-primary w-full">
        {status === "loading" ? "Processing..." : "Get my free quote"}
      </button>
      <p className="text-center text-xs text-[var(--form-muted)]">No obligation. We reply within {responseTime}.</p>
    </form>
  );
}
