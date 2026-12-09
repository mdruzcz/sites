"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";
import { trackFormSubmission } from "@/lib/gtm";
import { quote, useQuote } from "@/lib/quote-store";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

const INDUSTRIES = [
  "Municipality or public sector",
  "School or school board",
  "College or university",
  "Landscape architect or designer",
  "Contractor or landscaper",
  "Property management",
  "Hospital or long-term care",
  "Retail, restaurant or hospitality",
  "Parks, camping or recreation",
  "Other",
];
const PROVINCES = ["ON", "QC", "BC", "AB", "MB", "SK", "NS", "NB", "NL", "PE", "YT", "NT", "NU", "Outside Canada"];

export function QuoteForm({ responseTime, phone, phoneHref, showList = true }: { responseTime: string; phone: string | null; phoneHref: string | null; showList?: boolean }) {
  const items = useQuote();
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [token, setToken] = useState("");
  const [sent, setSent] = useState<typeof items>([]);
  const successRef = useRef<HTMLDivElement>(null);
  const openedAt = useRef(0);

  useEffect(() => {
    openedAt.current = Date.now();
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          items: items.map(({ sku, name, qty }) => ({ sku, name, qty })),
          turnstileToken: token,
          formId: items.length ? "quote-list" : "contact",
          page: document.referrer || "",
          elapsedMs: Date.now() - openedAt.current,
        }),
      });
      if (!res.ok) {
        const out = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(out.error || "Something went wrong. Please try again.");
      }
      setSent(items);
      quote.clear();
      setStatus("success");
      trackFormSubmission("quote_form", { items: items.length });
      setTimeout(() => successRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div ref={successRef} className="border-l-4 border-[var(--accent)] bg-[var(--soft)] p-8" role="status">
        <p className="display text-[1.9rem]">Thank you, we have your request.</p>
        <p className="mt-4 max-w-lg text-[var(--muted)]">
          We&rsquo;ll reply within <strong className="text-[var(--ink)]">{responseTime}</strong> with pricing, freight to your site and spec sheets
          {sent.length > 0 ? ` for the ${sent.length} product${sent.length > 1 ? "s" : ""} on your list` : ""}.
          {phone && phoneHref && (
            <>
              {" "}
              Need it sooner? Call{" "}
              <a href={phoneHref} className="font-semibold text-[var(--accent-ink)] underline underline-offset-4">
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
    <form onSubmit={onSubmit} className="space-y-6">
      {showList && (
        <fieldset className="border border-[var(--line)] bg-white">
          <legend className="sr-only">Products to quote</legend>
          <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-3">
            <p className="eyebrow">Your quote list</p>
            <Link href="/products" className="text-sm font-semibold text-[var(--accent-ink)] underline underline-offset-4">
              Add products
            </Link>
          </div>
          {items.length === 0 ? (
            <p className="px-5 py-6 text-[0.95rem] text-[var(--muted)]">
              Your list is empty. Browse the <Link href="/products" className="underline underline-offset-4">catalogue</Link> and use Add to quote, or just describe what you need below.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--line)]">
              {items.map((i) => (
                <li key={i.sku} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <Link href={i.path} className="font-semibold hover:underline">
                      {i.name}
                    </Link>
                    <p className="text-xs uppercase tracking-[0.1em] text-[var(--muted)]">{i.sku}</p>
                  </div>
                  <label className="sr-only" htmlFor={`ql-${i.sku}`}>
                    Quantity for {i.name}
                  </label>
                  <input
                    id={`ql-${i.sku}`}
                    type="number"
                    min={0}
                    max={999}
                    inputMode="numeric"
                    value={i.qty}
                    onChange={(e) => quote.setQty(i.sku, Number(e.target.value))}
                    className="field !min-h-[44px] !w-20 text-center"
                  />
                  <button type="button" onClick={() => quote.remove(i.sku)} className="min-h-[44px] px-2 text-sm text-[var(--muted)] underline underline-offset-4 hover:text-[var(--ink)]">
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </fieldset>
      )}

      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="name" label="Your name *" required autoComplete="name" />
        <Field id="email" label="Email *" type="email" required autoComplete="email" inputMode="email" />
        <Field id="phone" label="Phone *" type="tel" required autoComplete="tel" inputMode="tel" />
        <Field id="company" label="Company or organization *" required autoComplete="organization" />
        <div>
          <label htmlFor="q-industry" className="label">
            Industry
          </label>
          <select id="q-industry" name="industry" className="field" defaultValue="">
            <option value="">Choose one</option>
            {INDUSTRIES.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
        <Field id="role" label="Title or department" autoComplete="organization-title" />
        <Field id="city" label="Delivery city *" required autoComplete="address-level2" />
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="q-province" className="label">
              Province *
            </label>
            <select id="q-province" name="province" required className="field" defaultValue="ON">
              {PROVINCES.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </div>
          <Field id="postal" label="Postal code" autoComplete="postal-code" />
        </div>
      </div>
      <div>
        <label htmlFor="q-message" className="label">
          Project details
        </label>
        <textarea id="q-message" name="message" rows={5} className="field" placeholder="Colours, mounting (surface, in-ground or portable), deadline, tender number, or anything else we should know" />
      </div>

      {SITE_KEY && <Turnstile siteKey={SITE_KEY} options={{ theme: "light", size: "flexible" }} onSuccess={setToken} onExpire={() => setToken("")} onError={() => setToken("")} />}

      {status === "error" && (
        <p role="alert" className="border-l-4 border-red-700 bg-red-50 p-3 text-sm font-semibold text-red-900">
          {error}
        </p>
      )}

      {/* Never disabled while waiting on the captcha: a stalled widget must not trap the visitor. */}
      <button type="submit" disabled={status === "loading"} className="btn btn-accent w-full disabled:opacity-60">
        {status === "loading" ? "Sending..." : showList && items.length ? `Request a quote for ${items.length} product${items.length > 1 ? "s" : ""}` : "Send request"}
      </button>
      <p className="text-center text-xs text-[var(--muted)]">No obligation. We reply within {responseTime} with delivered pricing.</p>
    </form>
  );
}

function Field({ id, label, ...rest }: { id: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={`q-${id}`} className="label">
        {label}
      </label>
      <input id={`q-${id}`} name={id} className="field" {...rest} />
    </div>
  );
}
