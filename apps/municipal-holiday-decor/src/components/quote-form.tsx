"use client";

import { useEffect, useRef, useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";
import { trackFormSubmission } from "@/lib/gtm";

interface Props {
  interests: string[];
  orgTypes: string[];
  responseTime: string;
  phone: string | null;
  phoneHref: string | null;
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

export function QuoteForm({ interests, orgTypes, responseTime, phone, phoneHref }: Props) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [token, setToken] = useState("");
  const successRef = useRef<HTMLDivElement>(null);
  const interestRef = useRef<HTMLSelectElement>(null);
  const openedAt = useRef(0);

  // A page can preselect what the visitor is asking about with ?interest=...
  // Set on the element directly so the contact page itself stays static.
  useEffect(() => {
    openedAt.current = Date.now();
    const wanted = new URLSearchParams(window.location.search).get("interest");
    if (wanted && interestRef.current && interests.includes(wanted)) interestRef.current.value = wanted;
  }, [interests]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, turnstileToken: token, formId: "quote", page: document.referrer || "", elapsedMs: Date.now() - openedAt.current }),
      });
      if (!res.ok) {
        const out = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(out.error || "Something went wrong. Please try again.");
      }
      setStatus("success");
      trackFormSubmission("quote_form", { interest: data.interest });
      setTimeout(() => successRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div ref={successRef} className="border-l-4 border-[var(--gold-ink)] bg-[var(--page-2)] p-8" role="status">
        <p className="display text-[2rem]">
          Thank you.
          <span className="accent mt-1">We have your request.</span>
        </p>
        <p className="mt-4 max-w-md text-[var(--muted)]">
          We&rsquo;ll reply within <strong className="text-[var(--ink)]">{responseTime}</strong> with design options and the documents your pole owner will ask for.
          {phone && phoneHref && (
            <>
              {" "}
              Need us sooner? Call{" "}
              <a href={phoneHref} className="font-semibold text-[var(--link)] underline underline-offset-4">
                {phone}
              </a>
              .
            </>
          )}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5 bg-[var(--page-2)] p-5 md:p-8">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="q-name" className="label">Your name *</label>
          <input id="q-name" name="name" required autoComplete="name" className="field" />
        </div>
        <div>
          <label htmlFor="q-role" className="label">Role or title</label>
          <input id="q-role" name="role" autoComplete="organization-title" className="field" placeholder="e.g. Manager, Public Works" />
        </div>
        <div>
          <label htmlFor="q-email" className="label">Email *</label>
          <input id="q-email" name="email" type="email" required autoComplete="email" inputMode="email" className="field" />
        </div>
        <div>
          <label htmlFor="q-phone" className="label">Phone *</label>
          <input id="q-phone" name="phone" type="tel" required autoComplete="tel" inputMode="tel" className="field" />
        </div>
        <div>
          <label htmlFor="q-org" className="label">Organization *</label>
          <input id="q-org" name="organization" required autoComplete="organization" className="field" placeholder="e.g. Town of Example, Downtown BIA" />
        </div>
        <div>
          <label htmlFor="q-type" className="label">You are a</label>
          <select id="q-type" name="orgType" className="field" defaultValue="">
            <option value="">Choose one</option>
            {orgTypes.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="q-town" className="label">Town or city *</label>
          <input id="q-town" name="town" required autoComplete="address-level2" className="field" />
        </div>
        <div>
          <label htmlFor="q-poles" className="label">Roughly how many poles?</label>
          <input id="q-poles" name="poles" inputMode="numeric" className="field" placeholder="e.g. 40" />
        </div>
      </div>
      <div>
        <label htmlFor="q-interest" className="label">What do you need?</label>
        <select id="q-interest" name="interest" className="field" defaultValue="" ref={interestRef}>
          <option value="">Choose one</option>
          {interests.map((i) => (
            <option key={i}>{i}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="q-message" className="label">Tell us about the street or the project</label>
        <textarea id="q-message" name="message" rows={5} className="field" placeholder="Streets or parks, pole types (wood, steel, decorative), who owns them if you know, timing, budget year" />
      </div>

      {SITE_KEY && (
        <Turnstile siteKey={SITE_KEY} options={{ theme: "light", size: "flexible" }} onSuccess={setToken} onExpire={() => setToken("")} onError={() => setToken("")} />
      )}

      {status === "error" && (
        <p role="alert" className="border-l-4 border-red-700 bg-red-50 p-3 text-sm font-semibold text-red-900">
          {error}
        </p>
      )}

      {/* Never disabled while waiting on the captcha: a stalled widget must not trap the visitor. */}
      <button type="submit" disabled={status === "loading"} className="btn btn-gold w-full">
        {status === "loading" ? "Processing..." : "Send my request"} {status !== "loading" && <span aria-hidden>↗</span>}
      </button>
      <p className="text-center text-xs text-[var(--muted)]">No obligation. We reply within {responseTime}.</p>
    </form>
  );
}
