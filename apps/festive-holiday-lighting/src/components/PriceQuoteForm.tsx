"use client";

import { useId, useRef, useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";
import { site } from "@/lib/site";
import { FOOTAGE_CHIPS, FOOTAGE_MAX, FOOTAGE_MIN, classicRange, money, permanentRange, permanentTiers } from "@/lib/pricing";
import { isEmail, isPhone, markLeadSent, splitContact, track } from "@/lib/leads";
import { CheckIcon, PhoneIcon } from "./icons";

type Choice = "classic" | "permanent" | "unsure";

const CHOICES: { id: Choice; icon: string; label: string; sub: string; service: string }[] = [
  { id: "classic", icon: "🎄", label: "Classic seasonal", sub: "Hung each fall, taken down & stored", service: "Classic Christmas Lights (Seasonal)" },
  { id: "permanent", icon: "✨", label: "Permanent LED", sub: "Never climb a ladder again", service: "Permanent Holiday Lighting" },
  { id: "unsure", icon: "🎁", label: "Not sure yet", sub: "Show me both", service: "Not sure yet" },
];

const PROPERTY_TYPES = ["Residential Home", "Commercial Property", "Municipal / BIA", "Other"];
const HEARD = ["Google Search", "Facebook / Instagram", "Saw a Festive install on a home", "Word of mouth / Referral", "Drove past our truck or yard sign", "Other"];
const MAX_FILE_MB = 10;

function initialChoice(service?: string): Choice {
  if (!service) return "unsure";
  if (/permanent/i.test(service)) return "permanent";
  if (/classic|seasonal/i.test(service)) return "classic";
  return "unsure";
}

/**
 * Instant-price quote form. Three required answers (name, phone or email,
 * address or roofline footage) plus a service choice; everything else lives in
 * an optional collapsed section of the same submit. Posts to /api/contact, the
 * same route (and lead table) the site has always used.
 */
export function PriceQuoteForm({
  variant = "full",
  placement,
  city,
  service,
}: {
  variant?: "hero" | "full";
  /** Where the form sits, recorded with the lead and in analytics. */
  placement: string;
  city?: string;
  service?: string;
}) {
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const hero = variant === "hero";

  const [choice, setChoice] = useState<Choice>(initialChoice(service));
  const [feet, setFeet] = useState<string>("");
  const [contact, setContact] = useState("");
  const [address, setAddress] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [engaged, setEngaged] = useState(false);
  const [sentName, setSentName] = useState("");
  const loadedAt = useRef(Date.now());
  const estimatorTracked = useRef(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "1x00000000000000000000AA";

  const ft = Number(feet);
  const feetOk = Number.isFinite(ft) && ft >= FOOTAGE_MIN && ft <= FOOTAGE_MAX;
  const perm = feetOk ? permanentRange(ft) : null;
  const classic = feetOk ? classicRange(ft) : null;
  const from = permanentTiers[0];
  const contactSplit = splitContact(contact);

  function pickFeet(v: string) {
    setFeet(v);
    if (!estimatorTracked.current && v) {
      estimatorTracked.current = true;
      track("estimator-used", { placement, service: choice });
    }
  }

  /** Plain-text version of what the visitor saw, stored with the lead. */
  function estimateText(): string {
    const parts: string[] = [];
    if (choice !== "classic") {
      parts.push(perm ? `Permanent LED, about ${ft} ft: ${money(perm.low)}–${money(perm.high)} installed (CAD)` : `Permanent LED: from ${money(from.low)} (no footage given)`);
    }
    if (choice !== "permanent") {
      parts.push(classic ? `Classic seasonal, about ${ft} ft: ${money(classic.low)}–${money(classic.high)}` : "Classic seasonal: quoted after a quick measure");
    }
    return parts.join(" | ");
  }

  function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files ?? []).filter((f) => f.type.startsWith("image/") && f.size <= MAX_FILE_MB * 1024 * 1024);
    setFiles((prev) => [...prev, ...picked].slice(0, 5));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const { email, phone } = contactSplit;
    const other = String(form.get("other_contact") ?? "").trim();
    const otherSplit = splitContact(other);

    const problems: string[] = [];
    if (name.length < 2) problems.push("Please add your name.");
    if (!contact.trim()) problems.push("Please add a phone number or email.");
    else if (email ? !isEmail(email) : !isPhone(phone)) problems.push("That phone number or email doesn't look right.");
    if (!address.trim() && !feetOk) problems.push(`Add your address, or pick your roofline footage (${FOOTAGE_MIN}–${FOOTAGE_MAX} ft).`);
    if (!token) problems.push("Please complete the quick check below.");
    if (problems.length) {
      setEngaged(true);
      setError(problems.join(" "));
      setStatus("error");
      return;
    }

    const [first, ...rest] = name.split(/\s+/);
    const picked = CHOICES.find((c) => c.id === choice)!;
    const serviceLabel = choice === "unsure" && service && initialChoice(service) === "unsure" ? service : picked.service;
    const out = new FormData();
    out.set("first_name", first ?? "");
    out.set("last_name", rest.join(" "));
    out.set("email", email || otherSplit.email);
    out.set("phone", phone || otherSplit.phone);
    out.set("address", address.trim());
    out.set("city", String(form.get("city") ?? "").trim());
    out.set("service", serviceLabel);
    out.set("property_type", String(form.get("property_type") ?? ""));
    out.set("heard_about", String(form.get("heard_about") ?? "") || `Website price form (${placement})`);
    out.set("message", String(form.get("message") ?? "").trim());
    out.set("footage", feetOk ? String(ft) : "");
    out.set("estimate", estimateText());
    out.set("page", window.location.pathname);
    out.set("website", String(form.get("website") ?? ""));
    out.set("_loaded", String(loadedAt.current));
    out.set("token", token ?? "");
    files.forEach((f) => out.append("photos", f));

    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", { method: "POST", body: out });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || `Something went wrong. Please call ${site.phone}.`);
        setStatus("error");
        return;
      }
      setSentName(first ?? "");
      setStatus("success");
      markLeadSent();
      track("form-submission", { type: "price-quote", service: choice, placement });
    } catch {
      setError(`Network error. Please call ${site.phone}.`);
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className={`fhl-tag text-center ${hero ? "p-6" : "p-8"}`} role="status">
        <div className="mx-auto grid size-14 place-items-center rounded-full bg-[var(--pine)] text-white"><CheckIcon className="w-7 h-7" /></div>
        <h3 className="font-display mt-4 text-2xl text-[var(--ink)]">Thank you{sentName ? `, ${sentName}` : ""}!</h3>
        <p className="font-accent mt-1 text-lg text-[var(--candy-deep)]">Your request is on its way to the crew.</p>
        <p className="mt-3 text-sm text-[var(--ink-soft)]">We reply within {site.responseTime}, usually the same day, to confirm your price and book a quick measure.</p>
        <a href={site.phoneHref} className="btn-outline btn-sm mt-5"><PhoneIcon className="w-4 h-4" />Rather talk now? {site.phone}</a>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} onFocus={() => setEngaged(true)} noValidate data-get-price className={`fhl-tag ${hero ? "p-5 sm:p-6" : "p-5 sm:p-7"}`} aria-labelledby={id("title")}>
      <p className="eyebrow-pill candy">Free · no obligation</p>
      <h3 id={id("title")} className={`font-display mt-3 text-[var(--ink)] ${hero ? "text-xl sm:text-2xl" : "text-2xl"}`}>
        See your price <span className="font-accent text-[var(--candy-deep)]">in 30 seconds</span>
      </h3>

      {/* 1. Service */}
      <fieldset className="mt-4">
        <legend className="label">What would you like?</legend>
        <div className="grid grid-cols-3 gap-2">
          {CHOICES.map((c) => (
            <label key={c.id} className="fhl-choice">
              <input type="radio" name="choice" value={c.id} checked={choice === c.id} onChange={() => setChoice(c.id)} className="peer sr-only" />
              <span className="fhl-choice-box">
                <span aria-hidden className="text-xl leading-none">{c.icon}</span>
                <span className="mt-1 block text-[0.82rem] font-bold leading-tight text-[var(--ink)]">{c.label}</span>
                {!hero && <span className="mt-0.5 hidden text-[0.72rem] leading-snug text-[var(--ink-soft)] sm:block">{c.sub}</span>}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* 2. Footage → instant price */}
      <fieldset className="mt-4">
        <legend className="label">Front roofline, roughly</legend>
        <div className="flex flex-wrap gap-1.5">
          {FOOTAGE_CHIPS.map((n) => (
            <button key={n} type="button" onClick={() => pickFeet(String(n))} aria-pressed={feet === String(n)} className="fhl-chip">
              {n} ft
            </button>
          ))}
          <label htmlFor={id("feet")} className="sr-only">Roofline length in feet</label>
          <input
            id={id("feet")}
            type="number"
            inputMode="numeric"
            min={FOOTAGE_MIN}
            max={FOOTAGE_MAX}
            step={5}
            placeholder="Other ft"
            value={FOOTAGE_CHIPS.includes(Number(feet)) ? "" : feet}
            onChange={(e) => pickFeet(e.target.value)}
            className="input !min-h-[40px] w-[6.5rem] !rounded-full !px-3 !py-1.5 text-sm"
          />
        </div>
      </fieldset>

      <div className="fhl-estimate mt-3" aria-live="polite">
        {choice !== "classic" && (
          <div>
            <p className="text-[0.7rem] font-bold uppercase tracking-wider text-[var(--pine-deep)]">Permanent LED, installed</p>
            {perm ? (
              <p className="font-display text-2xl text-[var(--ink)] sm:text-[1.7rem]">{money(perm.low)} – {money(perm.high)}</p>
            ) : (
              <p className="font-display text-2xl text-[var(--ink)]">From {money(from.low)}<span className="ml-1 text-sm font-semibold text-[var(--ink-soft)]">for ~{from.ft} ft</span></p>
            )}
          </div>
        )}
        {choice !== "permanent" && (
          <div className={choice === "unsure" ? "mt-2 border-t border-[var(--line)] pt-2" : ""}>
            <p className="text-[0.7rem] font-bold uppercase tracking-wider text-[var(--candy-deep)]">Classic seasonal lights</p>
            {classic ? (
              <p className="font-display text-2xl text-[var(--ink)]">{money(classic.low)} – {money(classic.high)}</p>
            ) : (
              <p className="font-accent text-lg leading-snug text-[var(--ink)]">Quoted after a quick measure</p>
            )}
          </div>
        )}
        <p className="mt-1.5 text-xs text-[var(--ink-soft)]">
          {choice === "classic"
            ? "Every roofline, tree and wreath is different, so we measure first. It's free."
            : "In CAD. A starting range; your exact price is confirmed after a free measure."}
        </p>
      </div>

      {/* 3. The three required answers */}
      <div className="mt-4 grid gap-3">
        <div>
          <label className="label" htmlFor={id("name")}>Your name</label>
          <input id={id("name")} name="name" required autoComplete="name" className="input" placeholder="Jane Smith" />
        </div>
        <div>
          <label className="label" htmlFor={id("contact")}>Phone or email</label>
          <input id={id("contact")} name="contact" required autoComplete="on" inputMode={contact.includes("@") ? "email" : "text"} value={contact} onChange={(e) => setContact(e.target.value)} className="input" placeholder="Whichever you prefer" />
        </div>
        <div>
          <label className="label" htmlFor={id("address")}>
            Home address <span className="font-normal normal-case tracking-normal text-[var(--ink-soft)]">{feetOk ? "(optional, footage picked)" : "(or pick footage above)"}</span>
          </label>
          <input id={id("address")} name="address" autoComplete="street-address" value={address} onChange={(e) => setAddress(e.target.value)} className="input" placeholder="123 Main St, Hamilton" />
        </div>

        <details className="fhl-details group">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 text-sm font-bold text-[var(--pine-deep)]">
            <span>Add more details <span className="font-normal text-[var(--ink-soft)]">(optional)</span></span>
            <span aria-hidden className="transition group-open:rotate-45 text-lg leading-none">+</span>
          </summary>
          <div className="grid gap-3 pb-1 pt-2">
            <div>
              <label className="label" htmlFor={id("other")}>{contactSplit.email ? "Phone too" : "Email too"}</label>
              <input id={id("other")} name="other_contact" type={contactSplit.email ? "tel" : "email"} autoComplete={contactSplit.email ? "tel" : "email"} className="input" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label" htmlFor={id("city")}>City</label>
                <input id={id("city")} name="city" autoComplete="address-level2" defaultValue={city ?? ""} className="input" placeholder="Hamilton" />
              </div>
              <div>
                <label className="label" htmlFor={id("ptype")}>Property</label>
                <select id={id("ptype")} name="property_type" defaultValue="" className="input">
                  <option value="">Select…</option>
                  {PROPERTY_TYPES.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="label" htmlFor={id("heard")}>How did you hear about us?</label>
              <select id={id("heard")} name="heard_about" defaultValue="" className="input">
                <option value="">Select…</option>
                {HEARD.map((h) => <option key={h} value={h}>{h}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor={id("msg")}>Anything else?</label>
              <textarea id={id("msg")} name="message" rows={3} className="input resize-none" placeholder="Warm white or multicolour, trees to wrap, wreaths, garland, timing…" />
            </div>
            {!hero && (
              <div>
                <p className="label">Photos of your home <span className="font-normal normal-case tracking-normal text-[var(--ink-soft)]">(up to 5)</span></p>
                <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/heic" multiple onChange={onFiles} className="sr-only" id={id("photos")} />
                <label htmlFor={id("photos")} className="btn-outline btn-sm cursor-pointer">Attach photos</label>
                {files.length > 0 && (
                  <ul className="mt-2 space-y-1 text-sm text-[var(--ink-soft)]">
                    {files.map((f, i) => (
                      <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-2">
                        <span className="truncate">{f.name}</span>
                        <button type="button" onClick={() => setFiles((p) => p.filter((_, j) => j !== i))} className="min-h-9 px-2 text-[var(--candy-deep)] underline" aria-label={`Remove ${f.name}`}>Remove</button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </details>

        <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
          <label htmlFor={id("website")}>Website</label>
          <input id={id("website")} type="text" name="website" tabIndex={-1} autoComplete="off" />
        </div>

        {engaged && <Turnstile siteKey={siteKey} onSuccess={setToken} onExpire={() => setToken(null)} options={{ theme: "light", size: "flexible" }} />}

        {status === "error" && <p role="alert" className="rounded-xl bg-[var(--candy-soft)] px-4 py-2.5 text-sm text-[var(--candy-deep)]">{error}</p>}

        <button type="submit" disabled={status === "sending"} className="btn-candy w-full disabled:opacity-60">
          {status === "sending" ? "Sending…" : choice === "classic" ? "Book my free measure" : "Send me my exact price"}
        </button>
        <p className="text-center text-xs text-[var(--ink-soft)]">
          Prefer to talk? <a href={site.phoneHref} className="font-bold text-[var(--candy-deep)] underline underline-offset-2">{site.phone}</a> · we reply within {site.responseTime}
        </p>
      </div>
    </form>
  );
}
