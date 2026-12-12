"use client";

import Link from "next/link";

import { useRef, useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";
import { site } from "@/lib/site";
import { cad, estimateFor, parseFootage } from "@/lib/estimate";
import { getAttribution, trackFormSubmission } from "@/lib/gtm";
import { markLeadSent } from "@/lib/visitor";
import { Icon } from "./Icons";

/**
 * "Price + picture" lead form.
 *
 * One submit, one lead row: a live price range from roofline footage, an
 * optional photo for the Free AI Home Preview, and only three things the
 * visitor must give us (name, a phone number OR email, and the footage,
 * which the slider always supplies). Everything else sits in a collapsed
 * "more details" section of the same form. Posts to /api/ai-preview, which
 * recomputes the estimate server-side and writes it into the lead message.
 *
 * `lead` decides what comes first: the price ("price") or the photo ("photo").
 */

const COLOURS = ["Warm white (everyday)", "Cool white", "Multicolour / holiday", "Red & green (Christmas)", "Orange & purple (Halloween)", "Team colours", "Not sure, surprise me"];
const FOOTAGE_CHIPS = [50, 100, 150, 200, 250];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type ContactKind = "email" | "phone" | null;

function contactKind(v: string): ContactKind {
  const s = v.trim();
  if (!s) return null;
  if (s.includes("@")) return EMAIL_RE.test(s) ? "email" : null;
  const digits = s.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15 && /^[\d\s()+.\-]+$/.test(s) ? "phone" : null;
}

/** Shrink the upload client-side so the request stays small and fast on mobile. */
async function compressImage(file: File, maxSide = 1600, quality = 0.82): Promise<string> {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result));
      r.onerror = rej;
      r.readAsDataURL(file);
    });
  }
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.drawImage(bitmap, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", quality);
}

export function AiPreviewForm({
  formId = "ai",
  lead = "photo",
  defaultContact = "",
  onDone,
}: {
  formId?: string;
  /** Kept for older call sites; the form is the same size everywhere now. */
  compact?: boolean;
  lead?: "price" | "photo";
  defaultContact?: string;
  onDone?: () => void;
}) {
  const p = site.pricing;
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState<string>("");
  const [photo, setPhoto] = useState<string>("");
  const [photoName, setPhotoName] = useState<string>("");
  const [token, setToken] = useState("");
  const [drag, setDrag] = useState(false);
  const [ftInput, setFtInput] = useState(String(p.defaultFt));
  const [contact, setContact] = useState(defaultContact);
  const [extra, setExtra] = useState("");
  const [sent, setSent] = useState<{ withPhoto: boolean; hasEmail: boolean } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  const ft = parseFootage(ftInput) ?? p.defaultFt;
  const est = estimateFor(ft);
  const sliderValue = Math.min(p.sliderMax, Math.max(p.sliderMin, ft));
  const kind = contactKind(contact);
  // With a photo but only a phone number, ask (optionally) where to email the preview.
  const promoteEmail = Boolean(photo) && kind === "phone";
  const extraLabel = kind === "email" ? "Phone (optional)" : "Email (optional, previews are sent by email)";

  async function handleFile(file?: File | null) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose a photo (JPG, PNG or HEIC).");
      return;
    }
    setError("");
    try {
      const dataUrl = await compressImage(file);
      setPhoto(dataUrl);
      setPhotoName(file.name);
    } catch {
      setError("We couldn't read that photo. Try a different one.");
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const name = String(data.name ?? "").trim();
    if (!name) return setError("Add your name so we know who we're talking to.");
    if (!kind) return setError("Enter a phone number or email so we can reach you.");
    const extraVal = extra.trim();
    const email = kind === "email" ? contact.trim() : EMAIL_RE.test(extraVal) ? extraVal : "";
    const phone = kind === "phone" ? contact.trim() : extraVal;
    if (kind === "phone" && extraVal && !email) return setError("That email address doesn't look right.");

    setStatus("loading");
    setError("");
    try {
      const res = await fetch("/api/ai-preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          website: data.website,
          name,
          email,
          phone,
          address: data.address,
          colour: data.colour,
          notes: data.notes,
          footage: ft,
          photo: photo || undefined,
          turnstileToken: token,
          formId,
          attribution: getAttribution(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Failed");
      setSent({ withPhoto: Boolean(photo), hasEmail: Boolean(email) });
      setStatus("success");
      // Name plus a way to reach them, so it counts as a lead.
      trackFormSubmission(`${photo ? "ai_preview" : "estimate"}_${formId}`, { email, phone });
      markLeadSent();
      onDone?.();
      setTimeout(() => successRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error && err.message !== "Failed" ? err.message : "Something went wrong. Please try again.");
    }
  }

  if (status === "success" && sent) {
    return (
      <div ref={successRef} className="rounded-2xl border-2 border-[var(--accent)] bg-[#f0fdfb] p-6 text-center">
        <div className="w-12 h-12 rounded-full bg-[var(--accent)] text-[#04121a] flex items-center justify-center mx-auto mb-3">
          <Icon.Check strokeWidth={3} />
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-1.5">
          {sent.withPhoto ? "Got it! Your price and AI preview are on the way." : "Got it! Your estimate is saved."}
        </h3>
        <p className="text-sm text-slate-700 leading-relaxed">
          Your ballpark for <strong>{est.ft} ft</strong>: <strong>{cad(est.low)} to {cad(est.high)}</strong> installed.{" "}
          {sent.withPhoto
            ? sent.hasEmail
              ? <>We’ll email your AI preview <strong>{site.aiPreview.turnaround}</strong>.</>
              : <>We’ll be in touch {site.aiPreview.turnaround} to get your preview to you.</>
            : <>We’ll reach out within <strong>{site.responseTime}</strong> to book your free on-site demo and pin down the exact price.</>}
        </p>
        <Link href="/occasions" className="mt-4 inline-block text-sm font-semibold text-[var(--accent-ink)] hover:underline">Browse scenes for every occasion</Link>
      </div>
    );
  }

  const estimateBlock = (
    <div className="estimate-card">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={`${formId}-ft`} className="text-sm font-bold text-slate-900">
          Feet of roofline to light
        </label>
        <div className="flex items-center gap-1.5">
          <input
            id={`${formId}-ft`}
            type="number"
            inputMode="numeric"
            min={1}
            max={2000}
            value={ftInput}
            onChange={(e) => setFtInput(e.target.value)}
            onBlur={() => setFtInput(String(ft))}
            className="field !min-h-[44px] !w-[5.5rem] !py-1.5 !px-2.5 text-right font-bold"
          />
          <span className="text-sm font-semibold text-slate-600">ft</span>
        </div>
      </div>
      <input
        type="range"
        min={p.sliderMin}
        max={p.sliderMax}
        step={5}
        value={sliderValue}
        onChange={(e) => setFtInput(e.target.value)}
        aria-label="Feet of roofline"
        aria-valuetext={`${sliderValue} feet`}
        className="range-party mt-3"
      />
      <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Common roofline lengths">
        {FOOTAGE_CHIPS.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setFtInput(String(n))}
            aria-pressed={ft === n}
            className={`ft-chip ${ft === n ? "ft-chip-on" : ""}`}
          >
            {n} ft
          </button>
        ))}
      </div>
      <div className="mt-4 flex items-end justify-between gap-3" aria-live="polite">
        <div>
          <p className="text-[0.7rem] font-bold uppercase tracking-[0.12em] text-slate-600">Your ballpark, installed</p>
          <p className="price-num" key={`${est.low}-${est.high}`}>
            {cad(est.low)}<span className="text-slate-500 font-semibold"> – </span>{cad(est.high)}
          </p>
        </div>
        <span className="hidden sm:inline-flex pill !text-[0.62rem]">CAD</span>
      </div>
      <p className="mt-2 text-xs text-slate-600 leading-snug">
        {p.note} Not sure of your footage? A best guess is fine.
      </p>
    </div>
  );

  const photoBlock = (
    <div
      className={`relative rounded-2xl border-2 border-dashed p-4 text-center transition-colors ${drag ? "border-[var(--accent)] bg-[var(--accent-light)]" : "border-[var(--border-strong)] bg-white"}`}
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files?.[0]); }}
    >
      <input
        ref={fileRef}
        id={`${formId}-photo`}
        name="photoFile"
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      {photo ? (
        <div className="flex items-center gap-3 text-left">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt="Your uploaded home photo" className="w-20 h-16 object-cover rounded-lg" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-900 truncate">{photoName}</p>
            <p className="text-xs text-[var(--accent-ink)] font-bold">Free AI preview added</p>
            <div className="flex gap-4">
              <button type="button" onClick={() => fileRef.current?.click()} className="text-xs text-slate-700 underline min-h-[32px]">Change</button>
              <button type="button" onClick={() => { setPhoto(""); setPhotoName(""); if (fileRef.current) fileRef.current.value = ""; }} className="text-xs text-slate-700 underline min-h-[32px]">Remove</button>
            </div>
          </div>
        </div>
      ) : (
        <label htmlFor={`${formId}-photo`} className="flex items-center gap-3 cursor-pointer text-left min-h-[44px]">
          <span className="icon-tile shrink-0"><Icon.Camera /></span>
          <span>
            <span className="block text-sm font-bold text-slate-900">
              {lead === "photo" ? "Add a photo of your home" : "Add a photo for a free AI preview"}{" "}
              <span className="font-semibold text-slate-600">{lead === "photo" ? "(recommended)" : "(optional)"}</span>
            </span>
            <span className="block text-xs text-slate-600">Front of the house from the street, whole roofline in frame. We email it back lit up.</span>
          </span>
        </label>
      )}
    </div>
  );

  const extraField = (
    <div>
      <label htmlFor={`${formId}-extra`} className="block text-xs font-semibold text-slate-700 mb-1">
        {promoteEmail ? "Where should we email your preview? (optional)" : extraLabel}
      </label>
      <input
        id={`${formId}-extra`}
        value={extra}
        onChange={(e) => setExtra(e.target.value)}
        type={kind === "email" ? "tel" : "email"}
        inputMode={kind === "email" ? "tel" : "email"}
        autoComplete={kind === "email" ? "tel" : "email"}
        className="field"
      />
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-3" noValidate>
      <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />

      {lead === "price" ? estimateBlock : photoBlock}
      {lead === "price" ? photoBlock : estimateBlock}

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${formId}-name`} className="sr-only">Your name</label>
          <input id={`${formId}-name`} name="name" required autoComplete="name" placeholder="Your name *" className="field" />
        </div>
        <div>
          <label htmlFor={`${formId}-contact`} className="sr-only">Phone or email</label>
          <input
            id={`${formId}-contact`}
            name="contact"
            required
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            autoComplete="email"
            placeholder="Phone or email *"
            className="field"
          />
        </div>
      </div>

      {promoteEmail && extraField}

      <details className="more-details">
        <summary>
          <span>More details <span className="font-normal text-slate-600">(optional)</span></span>
          <Icon.Chevron width={16} height={16} className="more-chev" />
        </summary>
        <div className="grid gap-3 pt-3">
          <div>
            <label htmlFor={`${formId}-address`} className="block text-xs font-semibold text-slate-700 mb-1">Address or town</label>
            <input id={`${formId}-address`} name="address" autoComplete="street-address" list={`${formId}-towns`} className="field" />
            <datalist id={`${formId}-towns`}>
              {site.serviceAreas.map((c) => <option key={c} value={c} />)}
            </datalist>
          </div>
          {!promoteEmail && extraField}
          <div>
            <label htmlFor={`${formId}-colour`} className="block text-xs font-semibold text-slate-700 mb-1">Colours you’re picturing</label>
            <select id={`${formId}-colour`} name="colour" className="field" defaultValue="">
              <option value="">Choose one</option>
              {COLOURS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor={`${formId}-notes`} className="block text-xs font-semibold text-slate-700 mb-1">Anything else?</label>
            <textarea id={`${formId}-notes`} name="notes" placeholder="e.g. just the front, include the garage, our big nights are Halloween and game days" className="field !min-h-[84px]" />
          </div>
        </div>
      </details>

      <Turnstile
        siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "1x00000000000000000000AA"}
        onSuccess={setToken}
        onExpire={() => setToken("")}
        options={{ size: "flexible", theme: "light" }}
      />

      {error && <p className="text-sm font-semibold text-red-700" role="alert">{error}</p>}

      <button type="submit" disabled={status === "loading"} className="btn btn-primary w-full disabled:opacity-60 disabled:cursor-not-allowed">
        {status === "loading" ? (
          <>
            <span className="w-4 h-4 rounded-full border-2 border-[#04121a]/30 border-t-[#04121a] animate-spin" aria-hidden="true" />
            {photo ? "Uploading…" : "Sending…"}
          </>
        ) : photo ? (
          <>
            <Icon.Sparkle width={16} height={16} /> Get my price + AI preview
          </>
        ) : (
          <>
            Get my exact price <Icon.Arrow width={16} height={16} />
          </>
        )}
      </button>
      <p className="text-[11px] text-slate-600 text-center leading-snug">
        Free, no obligation. {photo ? `Your photo is only used for your preview, emailed ${site.aiPreview.turnaround}.` : `We reply within ${site.responseTime}.`}{" "}
        <Link href="/privacy-policy" className="underline">Privacy</Link>
      </p>
    </form>
  );
}
