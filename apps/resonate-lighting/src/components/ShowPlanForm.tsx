"use client";

import { useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";
import { site } from "@/lib/site";
import { BUILD_CHECKLIST, LIGHT_UP, SITE_SIZE, TIMING } from "@/lib/show-plan";
import { getAttribution, rememberLead, trackEvent, trackLead } from "@/lib/analytics";

type Status = "idle" | "sending" | "sent" | "error";

const inputClass =
  "w-full rounded-lg border border-line bg-surface px-3 py-3 text-base sm:text-sm text-white placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-resonant focus:border-resonant transition-colors min-h-[48px]";
const labelClass = "block text-xs font-semibold text-muted-strong mb-1.5 uppercase tracking-wider";

/**
 * The short "Plan my show" form: three required answers, optional show details
 * folded away, one submit. Falls back to a pre-filled email if sending fails.
 */
export function ShowPlanForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [mailto, setMailto] = useState<string>(site.emailHref);
  const [started, setStarted] = useState(false);
  const [contactError, setContactError] = useState(false);

  function onFirstInput() {
    if (started) return;
    setStarted(true);
    trackEvent("plan-my-show-start");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;

    const contactValue = (data.contact ?? "").trim();
    const contactOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contactValue) || contactValue.replace(/\D/g, "").length >= 10;
    setContactError(!contactOk);
    if (!contactOk) {
      document.getElementById("sp-contact")?.focus();
      return;
    }

    // Pre-filled email for the fallback, built before anything can fail.
    const summary = [
      `Name: ${data.name ?? ""}`,
      `Email or phone: ${data.contact ?? ""}`,
      `What I want to light up: ${data.lightUp ?? ""}`,
      data.siteSize ? `House / site size: ${data.siteSize}` : "",
      data.timing ? `Timing: ${data.timing}` : "",
      data.goals ? `Music & show goals: ${data.goals}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    setMailto(
      `${site.emailHref}?subject=${encodeURIComponent(`Plan my show: ${data.lightUp ?? ""}`)}&body=${encodeURIComponent(summary)}`,
    );

    if (!token) {
      setErrorMsg("The spam check is still loading. Give it a second and press send again.");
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
          ...data,
          kind: "plan-my-show",
          token,
          page: window.location.pathname,
          attribution: getAttribution(),
        }),
      });
      if (res.ok) {
        const contact = (data.contact ?? "").trim();
        trackLead("plan-my-show", contact.includes("@") ? { email: contact } : { phone: contact });
        rememberLead();
        setStatus("sent");
        requestAnimationFrame(() =>
          document.getElementById("show-plan-success")?.scrollIntoView({ behavior: "smooth", block: "center" }),
        );
      } else {
        const out = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorMsg(out.error || "");
        setStatus("error");
        trackEvent("plan-my-show-error", { status: res.status });
      }
    } catch {
      setStatus("error");
      trackEvent("plan-my-show-error", { status: 0 });
    }
  }

  if (status === "sent") {
    return (
      <div id="show-plan-success" className="card p-6 sm:p-8" role="status">
        <p className="spec-chip mb-4">
          <span className="w-2 h-2 rounded-full bg-[var(--pixel-green)]" aria-hidden="true" />
          Signal received
        </p>
        <h3 className="h-display text-2xl text-white mb-2">Your show plan is in the queue.</h3>
        <p className="text-muted-strong mb-6">
          We reply within {site.responseTime} with a recommendation and an itemised quote in Canadian dollars. Need it sooner? Call{" "}
          <a href={site.phoneHref} className="text-resonant font-semibold hover:underline">
            {site.phone}
          </a>
          .
        </p>
        <p className="text-[11px] uppercase tracking-widest text-cool font-bold mb-3">While you wait: what helps us plan it</p>
        <ul className="space-y-2 text-sm text-muted-strong">
          {BUILD_CHECKLIST.map((item) => (
            <li key={item} className="flex gap-2">
              <span className="mt-1.5 w-2 h-2 shrink-0 rounded-sm bg-gradient-to-br from-[#FF9A3C] to-[#4CC9F0]" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} onInput={onFirstInput} className="card card-glow is-active p-5 sm:p-7 space-y-5">
      <div>
        <p className="text-[11px] uppercase tracking-widest text-resonant font-bold mb-1">Plan my show · 3 quick answers</p>
        <h3 className="h-display text-2xl text-white">Tell us what should react.</h3>
      </div>

      {/* Honeypot */}
      <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="sp-name" className={labelClass}>
            Name <span aria-hidden="true">*</span>
          </label>
          <input id="sp-name" name="name" type="text" required autoComplete="name" className={inputClass} />
        </div>
        <div>
          <label htmlFor="sp-contact" className={labelClass}>
            Email or phone <span aria-hidden="true">*</span>
          </label>
          <input
            id="sp-contact"
            name="contact"
            type="text"
            required
            autoComplete="email"
            placeholder="Email, or phone with area code"
            aria-describedby={contactError ? "sp-contact-error" : undefined}
            aria-invalid={contactError || undefined}
            className={inputClass}
          />
          {contactError && (
            <p id="sp-contact-error" className="mt-1.5 text-xs text-[#FF8FA3]">
              Enter an email address, or a phone number with area code.
            </p>
          )}
        </div>
      </div>

      <fieldset>
        <legend className={labelClass}>
          What do you want to light up? <span aria-hidden="true">*</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {LIGHT_UP.map((opt) => (
            <label
              key={opt}
              className="cursor-pointer select-none rounded-full border border-line bg-surface px-3.5 py-2.5 text-sm text-muted-strong min-h-[44px] inline-flex items-center transition-colors hover:border-resonant/60 hover:text-white has-[:checked]:border-resonant has-[:checked]:bg-[rgba(255,154,60,0.14)] has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-resonant"
            >
              <input type="radio" name="lightUp" value={opt} required className="sr-only" />
              {opt}
            </label>
          ))}
        </div>
      </fieldset>

      <details className="group rounded-xl border border-line bg-[rgba(20,27,46,0.6)]">
        <summary className="cursor-pointer list-none px-4 py-3 min-h-[48px] flex items-center justify-between gap-3 text-sm font-semibold text-white">
          <span>
            Add show details <span className="text-muted font-normal">(optional: size, music, timing)</span>
          </span>
          <svg className="w-4 h-4 text-cool transition-transform group-open:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
          </svg>
        </summary>
        <div className="px-4 pb-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sp-size" className={labelClass}>House / site size</label>
              <select id="sp-size" name="siteSize" defaultValue="" className={inputClass}>
                <option value="">Select…</option>
                {SITE_SIZE.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="sp-timing" className={labelClass}>Timing</label>
              <select id="sp-timing" name="timing" defaultValue="" className={inputClass}>
                <option value="">Select…</option>
                {TIMING.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="sp-goals" className={labelClass}>Music &amp; show goals</label>
            <textarea
              id="sp-goals"
              name="goals"
              rows={3}
              placeholder="Live mic off the PA, a playlist on a schedule, a mega tree as the centrepiece, songs you want it to hit…"
              className={`${inputClass} resize-y`}
            />
          </div>
        </div>
      </details>

      <Turnstile
        siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "1x00000000000000000000AA"}
        onSuccess={setToken}
        onExpire={() => setToken(null)}
        options={{ theme: "dark", size: "flexible" }}
      />

      <button type="submit" disabled={status === "sending"} className="btn btn-primary w-full text-base disabled:opacity-60 disabled:cursor-not-allowed">
        {status === "sending" ? (
          <>
            <span className="inline-block w-4 h-4 rounded-full border-2 border-black/30 border-t-black animate-spin" aria-hidden="true" />
            Sending…
          </>
        ) : (
          <>Send my show plan</>
        )}
      </button>

      <p className="text-xs text-center text-muted">
        No obligation. We reply within {site.responseTime} and only contact you about your show.
      </p>

      {status === "error" && (
        <div className="rounded-xl border border-[rgba(255,59,92,0.5)] bg-[rgba(255,59,92,0.08)] p-4 text-sm" role="alert">
          <p className="text-white mb-2">{errorMsg || "That did not go through."}</p>
          <p className="text-muted-strong">
            Send it by{" "}
            <a href={mailto} className="text-cool font-semibold underline underline-offset-2">
              email instead
            </a>{" "}
            (your answers are filled in) or call{" "}
            <a href={site.phoneHref} className="text-resonant font-semibold hover:underline">
              {site.phone}
            </a>
            .
          </p>
        </div>
      )}
    </form>
  );
}
