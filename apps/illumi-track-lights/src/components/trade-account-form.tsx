"use client";

import { useRef, useState, useTransition } from "react";
import { usePathname } from "next/navigation";
import { Turnstile } from "@marsidev/react-turnstile";
import { submitTradeAccount } from "@/lib/actions/trade";
import { trackEvent } from "@/lib/analytics";
import { TRADE_TYPES, TRADE_VOLUMES } from "@/lib/trade";

/**
 * Trade account / price-list request. Three things are required (company,
 * contact, and an email or a phone); everything else is optional and goes in
 * the same submit, so nobody is asked twice.
 */
export function TradeAccountForm({ id = "trade-form", compact = false }: { id?: string; compact?: boolean }) {
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [state, setState] = useState<"idle" | "ok" | "err">("idle");
  const [message, setMessage] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [started, setStarted] = useState(false);
  const successRef = useRef<HTMLDivElement | null>(null);

  function onFirstInput() {
    if (started) return;
    setStarted(true);
    trackEvent("trade-form-start", { page: pathname });
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const el = e.currentTarget;
    const email = String(form.get("email") ?? "").trim();
    const phone = String(form.get("phone") ?? "").trim();
    if (!email && !phone) {
      setState("err");
      setMessage("Please give us an email address or a phone number so we can send the price list.");
      return;
    }
    setState("idle");
    const tradeType = String(form.get("trade_type") ?? "");
    startTransition(async () => {
      try {
        const res = await submitTradeAccount({
          company: String(form.get("company") ?? ""),
          contact_name: String(form.get("contact_name") ?? ""),
          email,
          phone,
          trade_type: tradeType,
          service_area: String(form.get("service_area") ?? ""),
          annual_volume: String(form.get("annual_volume") ?? ""),
          page: pathname,
          website: String(form.get("website") ?? ""),
          turnstile_token: token
        });
        if (!res.ok) {
          setState("err");
          setMessage(res.error);
          trackEvent("trade-form-error", { page: pathname });
          return;
        }
        setState("ok");
        trackEvent("trade-form-submit", { page: pathname, trade: tradeType || "unspecified", contact: email ? "email" : "phone" });
        el.reset();
        setTimeout(() => successRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
      } catch {
        setState("err");
        setMessage("We could not reach the server. Please try again in a minute.");
        trackEvent("trade-form-error", { page: pathname, reason: "network" });
      }
    });
  }

  if (state === "ok") {
    return (
      <div ref={successRef} role="status" className="scroll-mt-28 border-l-4 border-[var(--color-green)] bg-[var(--color-green-soft)] p-5 md:p-6">
        <h3 className="font-display text-[1.5rem] !text-[var(--color-green)]">Request received.</h3>
        <p className="mt-2 text-[0.975rem] text-[var(--color-text-soft)]">
          A person at the trade desk reads every request. We will reply within one business day with the trade price list and next steps for your account.
        </p>
      </div>
    );
  }

  return (
    <form id={id} onSubmit={onSubmit} onInput={onFirstInput} className="relative grid gap-4 border border-[var(--color-border-strong)] border-t-[6px] border-t-[var(--color-gold)] bg-white p-5 md:p-6">
      {!compact && (
        <div>
          <h3 className="font-display text-[1.6rem]">Get the trade price list</h3>
          <p className="mt-1 text-sm text-[var(--color-text-soft)]">Three fields. The rest is optional and helps us quote you properly.</p>
        </div>
      )}
      <Field prefix={id} label="Company" name="company" required autoComplete="organization" />
      <Field prefix={id} label="Contact name" name="contact_name" required autoComplete="name" />
      <fieldset className="grid gap-4 md:grid-cols-2">
        <legend className="label mb-2 md:col-span-2">Email or phone <span aria-hidden>*</span><span className="sr-only">(one of the two is required)</span></legend>
        <Field prefix={id} label="Email" name="email" type="email" autoComplete="email" inputMode="email" hideLabelStyle />
        <Field prefix={id} label="Phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" hideLabelStyle />
      </fieldset>

      <details className="group border-t border-[var(--color-border)] pt-3" open={!compact}>
        <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between text-sm font-semibold text-[var(--color-ink)]">
          Optional: trade, area and volume
          <span aria-hidden className="text-xl leading-none text-[var(--color-muted)] transition group-open:rotate-45">+</span>
        </summary>
        <div className="mt-2 grid gap-4">
          <Field prefix={id} label="Trade type" name="trade_type" element="select" options={[...TRADE_TYPES]} />
          <Field prefix={id} label="Service area" name="service_area" placeholder="e.g. Kitchener-Waterloo and Guelph" autoComplete="address-level2" />
          <Field prefix={id} label="Expected annual volume" name="annual_volume" element="select" options={[...TRADE_VOLUMES]} />
        </div>
      </details>

      {/* Honeypot: hidden from people and assistive tech. */}
      <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <Turnstile siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "1x00000000000000000000AA"} onSuccess={setToken} />

      {state === "err" && (
        <p role="alert" className="border-l-[3px] border-[var(--color-red)] bg-[var(--color-red-soft)] px-4 py-3 text-sm text-[var(--color-red)]">{message}</p>
      )}
      <button type="submit" disabled={pending} aria-busy={pending} className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60">
        {pending ? "Sending…" : "Send me the trade price list"}
      </button>
      <p className="text-xs leading-relaxed text-[var(--color-muted)]">
        We use these details to reply about a trade account and nothing else. No obligation, and no card needed.
      </p>
    </form>
  );
}

function Field({
  prefix,
  label,
  name,
  required,
  type = "text",
  element = "input",
  options,
  placeholder,
  autoComplete,
  inputMode,
  hideLabelStyle
}: {
  prefix: string;
  label: string;
  name: string;
  required?: boolean;
  type?: string;
  element?: "input" | "select";
  options?: string[];
  placeholder?: string;
  autoComplete?: string;
  inputMode?: "tel" | "text" | "email" | "url" | "numeric";
  hideLabelStyle?: boolean;
}) {
  const id = `${prefix}-${name}`;
  return (
    <div>
      <label className={hideLabelStyle ? "mb-1 block text-sm font-semibold text-[var(--color-text-soft)]" : "label"} htmlFor={id}>
        {label}
        {required && <span aria-hidden> *</span>}
      </label>
      {element === "input" ? (
        <input id={id} name={name} type={type} required={required} aria-required={required || undefined} placeholder={placeholder} autoComplete={autoComplete} inputMode={inputMode} className="input" />
      ) : (
        <select id={id} name={name} className="input" defaultValue="">
          <option value="">Select (optional)</option>
          {options?.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      )}
    </div>
  );
}
