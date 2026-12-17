"use client";
import { useState } from "react";
import { ActionForm, type Action } from "./action-form";
import { EventArt, THEME_LABELS, THEME_NAMES } from "@/components/event-art";
import { computeTotals, money, type FeeMode } from "@/lib/fees";
import type { EventRow, Faq } from "@/lib/types";

type Fields = Pick<EventRow, "id" | "title" | "tagline" | "description" | "category" | "venue_name" | "address" | "city" | "province" | "theme" | "refund_policy" | "important_info" | "faqs" | "fee_mode" | "tax_bp">;

export function DetailsForm({ action, event }: { action: Action; event: Fields }) {
  const [theme, setTheme] = useState(event.theme);
  const [feeMode, setFeeMode] = useState<FeeMode>(event.fee_mode);
  const [hst, setHst] = useState(event.tax_bp > 0);
  const [faqs, setFaqs] = useState<Faq[]>(Array.isArray(event.faqs) ? event.faqs : []);
  const ex = computeTotals([{ priceCents: 2000, qty: 1 }], { feeMode, taxBp: hst ? 1300 : 0 });

  const setFaq = (i: number, patch: Partial<Faq>) => setFaqs((f) => f.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const move = (i: number, d: number) => setFaqs((f) => {
    const j = i + d;
    if (j < 0 || j >= f.length) return f;
    const n = [...f];
    [n[i], n[j]] = [n[j], n[i]];
    return n;
  });
  const small = "btn btn-ghost !min-h-[44px] !min-w-[44px] !px-3 !py-2 text-sm";

  return (
    <ActionForm action={action} submit="Save details" className="grid gap-6">
      <input type="hidden" name="event_id" value={event.id} />
      <input type="hidden" name="theme" value={theme} />
      <input type="hidden" name="faqs" value={JSON.stringify(faqs)} />

      <section className="card grid gap-4 p-5">
        <h2 className="text-lg font-bold">The basics</h2>
        <div><label className="label" htmlFor="title">Event title</label><input className="field" id="title" name="title" defaultValue={event.title} required maxLength={140} /></div>
        <div><label className="label" htmlFor="tagline">One-line summary</label><input className="field" id="tagline" name="tagline" defaultValue={event.tagline} maxLength={240} /></div>
        <div><label className="label" htmlFor="description">Description</label><textarea className="field" id="description" name="description" rows={7} defaultValue={event.description} /><p className="mt-1 text-xs text-muted">Leave a blank line between paragraphs.</p></div>
        <div><label className="label" htmlFor="category">Category</label><input className="field" id="category" name="category" defaultValue={event.category} maxLength={60} list="category-list" /><datalist id="category-list">{["Light Show", "Light Trail", "Festival of Lights", "Holiday Market", "Tree Lighting", "Parade of Lights", "Winter Carnival", "Skating", "Halloween & Fall Nights", "Community Event"].map((c) => <option key={c} value={c} />)}</datalist></div>
      </section>

      <section className="card grid gap-4 p-5">
        <h2 className="text-lg font-bold">Where</h2>
        <div><label className="label" htmlFor="venue_name">Venue name</label><input className="field" id="venue_name" name="venue_name" defaultValue={event.venue_name} maxLength={140} /></div>
        <div><label className="label" htmlFor="address">Street address</label><input className="field" id="address" name="address" defaultValue={event.address} autoComplete="street-address" maxLength={200} /></div>
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-2"><label className="label" htmlFor="city">City or town</label><input className="field" id="city" name="city" defaultValue={event.city} maxLength={80} /></div>
          <div><label className="label" htmlFor="province">Province</label><input className="field" id="province" name="province" defaultValue={event.province} maxLength={2} /></div>
        </div>
      </section>

      <section className="card p-5">
        <h2 className="text-lg font-bold">Cover art</h2>
        <p className="text-sm text-muted">Used at the top of your event page when you have not added a photo yet. A real photo of your lights always looks better.</p>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4" role="radiogroup" aria-label="Cover art theme">
          {THEME_NAMES.map((t) => (
            <button key={t} type="button" role="radio" aria-checked={theme === t} onClick={() => setTheme(t)} className={`overflow-hidden rounded-xl border-2 text-left ${theme === t ? "border-accent ring-2 ring-accent-soft" : "border-line"}`}>
              <EventArt theme={t} className="block aspect-video w-full" />
              <span className="block px-3 py-2 text-sm font-bold">{THEME_LABELS[t] ?? t}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="card grid gap-4 p-5">
        <h2 className="text-lg font-bold">Fees and tax</h2>
        <fieldset>
          <legend className="label">Who pays the ticketing fees?</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {([["pass", "The buyer pays", "Fees are added to the ticket price at checkout. You keep the full ticket price."], ["absorb", "I pay", "The buyer pays exactly the ticket price. Fees come out of your payout."]] as const).map(([v, t, d]) => (
              <label key={v} className={`card flex cursor-pointer gap-3 p-4 ${feeMode === v ? "!border-accent ring-2 ring-accent-soft" : ""}`}>
                <input type="radio" name="fee_mode" value={v} checked={feeMode === v} onChange={() => setFeeMode(v)} className="mt-1 h-5 w-5 accent-[var(--accent)]" />
                <span><span className="block font-bold">{t}</span><span className="text-sm text-muted">{d}</span></span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex min-h-[44px] cursor-pointer items-start gap-3">
          <input type="checkbox" name="charge_hst" checked={hst} onChange={(e) => setHst(e.target.checked)} className="mt-1 h-5 w-5 accent-[var(--accent)]" />
          <span><span className="font-bold">Charge 13% HST on tickets</span><span className="block text-sm text-muted">The HST is paid out to you with your ticket money. You are responsible for reporting and remitting it to the CRA.</span></span>
        </label>
        <div className="rounded-xl bg-page p-4 text-sm" aria-live="polite">
          <p className="font-bold">Example: one $20.00 ticket</p>
          <dl className="mt-2 grid grid-cols-[1fr_auto] gap-x-4 gap-y-1">
            <dt>Buyer pays</dt><dd className="text-right font-bold">{money(ex.totalCents)}</dd>
            {ex.taxCents > 0 && (<><dt className="text-muted">of which HST</dt><dd className="text-right text-muted">{money(ex.taxCents)}</dd></>)}
            <dt className="text-muted">Ticketbarn fee</dt><dd className="text-right text-muted">{money(ex.platformFeeCents)}</dd>
            <dt className="text-muted">Card processing</dt><dd className="text-right text-muted">{money(ex.processingFeeCents)}</dd>
            <dt>You receive</dt><dd className="text-right font-bold text-ok">{money(ex.payoutCents)}</dd>
          </dl>
        </div>
      </section>

      <section className="card grid gap-4 p-5">
        <h2 className="text-lg font-bold">Good to know</h2>
        <div><label className="label" htmlFor="refund_policy">Refund and exchange policy</label><textarea className="field" id="refund_policy" name="refund_policy" rows={3} defaultValue={event.refund_policy} /></div>
        <div><label className="label" htmlFor="important_info">Important information</label><textarea className="field" id="important_info" name="important_info" rows={5} defaultValue={event.important_info} /><p className="mt-1 text-xs text-muted">One point per line: parking, accessibility, age limits, pets, what to bring.</p></div>
      </section>

      <section className="card p-5">
        <h2 className="text-lg font-bold">Questions and answers</h2>
        <ol className="mt-3 grid gap-4">
          {faqs.map((f, i) => (
            <li key={i} className="rounded-xl border border-line p-3">
              <label className="label" htmlFor={`fq${i}`}>Question {i + 1}</label>
              <input className="field" id={`fq${i}`} value={f.q} onChange={(e) => setFaq(i, { q: e.target.value })} maxLength={300} />
              <label className="label mt-2" htmlFor={`fa${i}`}>Answer</label>
              <textarea className="field" id={`fa${i}`} rows={2} value={f.a} onChange={(e) => setFaq(i, { a: e.target.value })} />
              <div className="mt-2 flex gap-2">
                <button type="button" className={small} onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move question ${i + 1} up`}>Up</button>
                <button type="button" className={small} onClick={() => move(i, 1)} disabled={i === faqs.length - 1} aria-label={`Move question ${i + 1} down`}>Down</button>
                <button type="button" className={small} onClick={() => setFaqs((x) => x.filter((_, j) => j !== i))} aria-label={`Remove question ${i + 1}`}>Remove</button>
              </div>
            </li>
          ))}
        </ol>
        <button type="button" className="btn btn-ghost mt-3" onClick={() => setFaqs((x) => [...x, { q: "", a: "" }])}>Add a question</button>
        <p className="mt-2 text-xs text-muted">Questions without an answer are dropped when you save.</p>
      </section>
    </ActionForm>
  );
}
