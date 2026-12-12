"use client";

import { useId, useRef, useState } from "react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { pricing, site } from "@/lib/site";
import { estimateFor, formatRange } from "@/lib/estimate";
import { rememberLeadSubmitted, submitLead } from "@/lib/submitLead";
import { trackEvent, trackLead } from "@/lib/track";
import { PhoneIcon, CheckIcon } from "./icons";

const services = [
  "New Installation",
  "Consultation",
  "Replace Existing Lights",
  "Repair Service",
  "Maintenance",
  "Other",
];

const heardOptions = [
  "Google Search",
  "Facebook / Instagram",
  "Saw a Halton Glow install on a home",
  "Word of mouth / Referral",
  "Drove past our truck or yard sign",
  "Other",
];

const footagePresets = [50, 100, 150, 200, 250, 300];
const SLIDER_MAX = 400;
const MAX_FILE_SIZE_MB = 10;

type Channel = "phone" | "email";

const inputClass =
  "w-full min-h-12 px-4 py-3 rounded-sm border text-base outline-none transition bg-white/[0.04] border-white/20 text-white placeholder-white/50 focus:border-[var(--gold)] focus:ring-1 focus:ring-[var(--gold)]";
const labelClass = "block text-[13px] font-medium mb-1.5 text-white/80";

/**
 * Instant price range + short lead form (one submit, one lead row).
 * Required: name · phone or email · address or footage. Everything else is in
 * the optional "Add details" disclosure of the same form.
 */
export function Contact() {
  const uid = useId();
  const [feet, setFeet] = useState<number>(pricing.defaultFeet);
  const [feetTouched, setFeetTouched] = useState(false);
  const [channel, setChannel] = useState<Channel>("phone");
  const [form, setForm] = useState({
    name: "",
    contact: "",
    address: "",
    other_contact: "",
    city: "",
    service: "",
    heard_about: "",
    message: "",
    website: "",
  });
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const turnstileRef = useRef<TurnstileInstance | undefined>(undefined);
  const loadedAt = useRef(Date.now());
  const trackedEstimate = useRef(false);

  const estimate = estimateFor(feet);
  const fill = `${(Math.min(feet, SLIDER_MAX) - pricing.minFeet) / (SLIDER_MAX - pricing.minFeet) * 100}%`;

  const touchFeet = (n: number) => {
    setFeet(n);
    setFeetTouched(true);
    if (!trackedEstimate.current) {
      trackedEstimate.current = true;
      trackEvent("estimate-used");
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const valid: File[] = [];
    for (const f of Array.from(e.target.files ?? [])) {
      if (f.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        setErrorMsg(`"${f.name}" is larger than ${MAX_FILE_SIZE_MB} MB.`);
        continue;
      }
      if (!f.type.startsWith("image/")) {
        setErrorMsg(`"${f.name}" isn't an image file.`);
        continue;
      }
      valid.push(f);
    }
    setFiles((prev) => [...prev, ...valid].slice(0, 5));
    if (valid.length) setErrorMsg("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setErrorMsg("Please complete the security check above the button.");
      setStatus("error");
      return;
    }
    setStatus("sending");
    setErrorMsg("");

    // Respect what was typed even if the toggle was left on the other option.
    const primaryIsEmail = channel === "email" || form.contact.includes("@");
    const phone = primaryIsEmail ? form.other_contact : form.contact;
    const email = primaryIsEmail ? form.contact : form.other_contact;

    const fd = new FormData();
    fd.append("lead_type", "estimate");
    fd.append("name", form.name);
    fd.append("phone", phone);
    fd.append("email", email);
    fd.append("address", form.address);
    fd.append("city", form.city);
    fd.append("service", form.service);
    fd.append("heard_about", form.heard_about);
    fd.append("message", form.message);
    fd.append("website", form.website);
    if (feetTouched) fd.append("footage", String(estimate.feet));
    fd.append("_loaded", String(loadedAt.current));
    fd.append("token", token);
    files.forEach((f) => fd.append("photos", f));

    const result = await submitLead(fd);
    if (!result.ok) {
      setErrorMsg(result.error);
      setStatus("error");
      turnstileRef.current?.reset();
      setToken(null);
      return;
    }

    trackLead("instant_estimate", feetTouched
      ? { footage: estimate.feet, estimate_low: estimate.low, estimate_high: estimate.high }
      : { footage: "not_provided" });
    rememberLeadSubmitted();
    setSubmittedName(form.name.trim().split(/\s+/)[0] || "");
    setStatus("success");
    setForm({ name: "", contact: "", address: "", other_contact: "", city: "", service: "", heard_about: "", message: "", website: "" });
    setFiles([]);
    setToken(null);
    loadedAt.current = Date.now();
  };

  const contactIsPhone = channel === "phone";

  return (
    <section
      id="contact"
      className="relative py-20 lg:py-28 scroll-mt-16"
      style={{ backgroundColor: "var(--night-deep)" }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10 lg:mb-14">
          <p className="eyebrow mb-4">Typical investment</p>
          <h2 className="font-display text-4xl lg:text-5xl font-semibold text-white leading-[1.08] mb-4">
            Your price range, <span className="text-gradient-gold">in a moment.</span>
          </h2>
          <p className="text-lg text-white/75 leading-relaxed">
            Slide to the length of roofline you&apos;d like lit for a typical
            installed investment. We confirm the exact figure after measuring
            your home at a private design consultation.
          </p>
        </div>

        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-6 lg:gap-10 items-start">
          {/* ── Estimator ─────────────────────────────── */}
          <div
            className="rounded-sm border p-6 sm:p-8"
            style={{ backgroundColor: "var(--night)", borderColor: "var(--hairline)" }}
          >
            <div className="flex items-end justify-between gap-4 mb-1">
              <label htmlFor={`${uid}-feet`} className="text-[13px] font-medium text-white/80">
                Roofline to be lit
              </label>
              <div className="flex items-baseline gap-1.5">
                <input
                  type="number"
                  inputMode="numeric"
                  min={pricing.minFeet}
                  max={pricing.maxFeet}
                  step={5}
                  value={feet}
                  onChange={(e) => touchFeet(Number(e.target.value) || 0)}
                  onBlur={() => setFeet(estimate.feet)}
                  aria-label="Roofline length in feet"
                  className="w-20 text-right bg-transparent border-b border-white/25 font-display text-3xl font-semibold text-white outline-none focus:border-[var(--gold)]"
                />
                <span className="text-white/70 text-sm">ft</span>
              </div>
            </div>
            <input
              id={`${uid}-feet`}
              type="range"
              className="hg-range"
              min={pricing.minFeet}
              max={SLIDER_MAX}
              step={5}
              value={Math.min(feet, SLIDER_MAX)}
              onChange={(e) => touchFeet(Number(e.target.value))}
              style={{ ["--fill" as string]: fill }}
              aria-valuetext={`${feet} feet`}
            />
            <div className="flex flex-wrap gap-2 mt-2" role="group" aria-label="Common roofline lengths">
              {footagePresets.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => touchFeet(p)}
                  aria-pressed={feetTouched && feet === p}
                  className={`min-h-10 px-3.5 rounded-sm border text-sm transition ${
                    feetTouched && feet === p
                      ? "border-[var(--gold)] text-[var(--gold-bright)] bg-[rgba(217,192,141,0.1)]"
                      : "border-white/20 text-white/75 hover:border-white/45"
                  }`}
                >
                  {p} ft
                </button>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t" style={{ borderColor: "var(--hairline)" }} aria-live="polite">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--gold)] mb-2">
                Typical investment · installed
              </p>
              <p className="font-display text-4xl sm:text-5xl font-semibold text-white leading-none">
                {formatRange(estimate)}
              </p>
              <p className="text-sm text-white/70 mt-3">
                CAD for about {estimate.feet} ft of permanent roofline lighting.
              </p>
            </div>

            <p className="text-sm text-white/70 leading-relaxed mt-6">
              A starting point, not a quote. Not sure of your footage? Leave it
              — share your address and we&apos;ll measure for you.
            </p>
          </div>

          {/* ── Short lead form ───────────────────────── */}
          <div
            className="rounded-sm border p-6 sm:p-8"
            style={{ backgroundColor: "rgba(19,33,58,0.6)", borderColor: "var(--hairline)" }}
          >
            {status === "success" ? (
              <div className="py-8 text-center" role="status">
                <div
                  className="w-14 h-14 mx-auto rounded-full flex items-center justify-center mb-5 border"
                  style={{ borderColor: "var(--gold)", color: "var(--gold)" }}
                >
                  <CheckIcon className="w-7 h-7" />
                </div>
                <h3 className="font-display text-3xl font-semibold text-white mb-3">
                  Thank you{submittedName ? `, ${submittedName}` : ""}.
                </h3>
                <p className="text-white/75 max-w-sm mx-auto mb-6">
                  Your request is with us. We&apos;ll be in touch within{" "}
                  {site.responseTime} to arrange your private design consultation.
                </p>
                <a href={site.phoneHref} className="btn-ghost">
                  <PhoneIcon className="w-4 h-4" /> Prefer to talk now? {site.phone}
                </a>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => setStatus("idle")}
                    className="text-sm text-white/70 underline underline-offset-4 hover:text-white min-h-11"
                  >
                    Send another request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white">
                    Request your private consultation
                  </h3>
                  <p className="text-sm text-white/70 mt-1.5">
                    Three details. We reply within {site.responseTime}.
                  </p>
                </div>

                <div>
                  <label htmlFor={`${uid}-name`} className={labelClass}>Your name</label>
                  <input
                    id={`${uid}-name`}
                    type="text"
                    name="name"
                    required
                    minLength={2}
                    autoComplete="name"
                    value={form.name}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor={`${uid}-contact`} className="text-[13px] font-medium text-white/80">
                      Best way to reach you
                    </label>
                    <div className="inline-flex rounded-sm border border-white/20 p-0.5" role="group" aria-label="Contact method">
                      {(["phone", "email"] as Channel[]).map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setChannel(c)}
                          aria-pressed={channel === c}
                          className={`min-h-9 px-3 text-[13px] rounded-sm transition ${
                            channel === c ? "bg-[var(--gold)] text-[var(--night-deep)] font-semibold" : "text-white/75"
                          }`}
                        >
                          {c === "phone" ? "Phone" : "Email"}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    id={`${uid}-contact`}
                    key={channel}
                    type={contactIsPhone ? "tel" : "email"}
                    name="contact"
                    required
                    inputMode={contactIsPhone ? "tel" : "email"}
                    autoComplete={contactIsPhone ? "tel" : "email"}
                    placeholder={contactIsPhone ? "Mobile or home number" : "you@example.com"}
                    value={form.contact}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor={`${uid}-address`} className={labelClass}>
                    Home address{" "}
                    <span className="text-white/65 font-normal">
                      {feetTouched ? `(optional — we have your ${estimate.feet} ft)` : "(or set your footage)"}
                    </span>
                  </label>
                  <input
                    id={`${uid}-address`}
                    type="text"
                    name="address"
                    required={!feetTouched}
                    autoComplete="street-address"
                    value={form.address}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <details className="group rounded-sm border border-white/15">
                  <summary className="flex items-center justify-between cursor-pointer list-none min-h-12 px-4 text-sm text-white/85 [&::-webkit-details-marker]:hidden">
                    Add details <span className="text-white/65">(optional)</span>
                    <span aria-hidden className="ml-auto pl-3 text-[var(--gold)] transition group-open:rotate-45 text-xl leading-none">+</span>
                  </summary>
                  <div className="px-4 pb-5 pt-1 space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor={`${uid}-other`} className={labelClass}>
                          {contactIsPhone ? "Email" : "Phone"}
                        </label>
                        <input
                          id={`${uid}-other`}
                          key={`other-${channel}`}
                          type={contactIsPhone ? "email" : "tel"}
                          name="other_contact"
                          inputMode={contactIsPhone ? "email" : "tel"}
                          autoComplete={contactIsPhone ? "email" : "tel"}
                          value={form.other_contact}
                          onChange={handleChange}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label htmlFor={`${uid}-city`} className={labelClass}>City</label>
                        <select id={`${uid}-city`} name="city" value={form.city} onChange={handleChange} className={inputClass}>
                          <option value="" className="bg-[var(--night)]">Select…</option>
                          {site.serviceAreas.map((c) => (
                            <option key={c} value={c} className="bg-[var(--night)]">{c}</option>
                          ))}
                          <option value="Other" className="bg-[var(--night)]">Other</option>
                        </select>
                      </div>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor={`${uid}-service`} className={labelClass}>I&apos;m interested in</label>
                        <select id={`${uid}-service`} name="service" value={form.service} onChange={handleChange} className={inputClass}>
                          <option value="" className="bg-[var(--night)]">Select…</option>
                          {services.map((s) => (
                            <option key={s} value={s} className="bg-[var(--night)]">{s}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor={`${uid}-heard`} className={labelClass}>How did you hear about us?</label>
                        <select id={`${uid}-heard`} name="heard_about" value={form.heard_about} onChange={handleChange} className={inputClass}>
                          <option value="" className="bg-[var(--night)]">Select…</option>
                          {heardOptions.map((h) => (
                            <option key={h} value={h} className="bg-[var(--night)]">{h}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label htmlFor={`${uid}-message`} className={labelClass}>Anything we should know?</label>
                      <textarea
                        id={`${uid}-message`}
                        name="message"
                        rows={3}
                        value={form.message}
                        onChange={handleChange}
                        className={`${inputClass} resize-none`}
                        placeholder="Stonework or features to highlight, timing, gate code…"
                      />
                    </div>
                    <div>
                      <span className={labelClass}>Photos of your home <span className="text-white/65 font-normal">(up to 5)</span></span>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/heic"
                        multiple
                        onChange={handleFileChange}
                        className="sr-only"
                        id={`${uid}-photos`}
                      />
                      <label
                        htmlFor={`${uid}-photos`}
                        className="flex items-center justify-center min-h-12 rounded-sm border border-dashed border-white/25 text-sm text-white/80 cursor-pointer hover:border-[var(--gold)]"
                      >
                        {files.length ? `Add more (${files.length}/5 attached)` : "Attach photos"}
                      </label>
                      {files.length > 0 && (
                        <ul className="mt-2 space-y-1.5">
                          {files.map((f, i) => (
                            <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-3 text-sm text-white/80 bg-white/[0.04] px-3 py-2 rounded-sm">
                              <span className="truncate">{f.name}</span>
                              <button
                                type="button"
                                onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}
                                className="text-white/70 hover:text-white min-h-8 px-1"
                                aria-label={`Remove ${f.name}`}
                              >
                                ×
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </details>

                {/* Honeypot */}
                <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", top: "-9999px", height: 0, overflow: "hidden" }}>
                  <label htmlFor={`${uid}-website`}>Website</label>
                  <input type="text" id={`${uid}-website`} name="website" autoComplete="off" tabIndex={-1} value={form.website} onChange={handleChange} />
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

                <button type="submit" disabled={status === "sending" || !token} className="btn-primary w-full min-h-12 text-base">
                  {status === "sending" ? "Sending…" : feetTouched ? "Send my estimate request" : "Request my consultation"}
                </button>

                <p className="text-xs text-center text-white/65">
                  {feetTouched
                    ? `Your ${formatRange(estimate)} estimate for ${estimate.feet} ft is included. No obligation.`
                    : "No obligation. Your details are used only to reply to you."}
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
