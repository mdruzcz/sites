"use client";
import Image from "next/image";
import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { money } from "@/lib/fees";
import { ActionButton, type Action } from "./action-form";
import { EmailSale, PhonePay, type PhoneCancelFn, type PhoneHold, type PhoneStatusFn } from "./phone-pay";

export type PayId = "cash" | "terminal" | "phone" | "comp";
export interface BoxOfficeSale {
  ref: string; token: string; totalCents: number; taxCents: number; payment: "cash" | "terminal" | "comp";
  tickets: { code: string; type: string; admits: number }[]; email: string;
}
export type BoxOfficeState = { error?: string; sale?: BoxOfficeSale; phone?: PhoneHold } | null;
type SaleAction = (prev: BoxOfficeState, fd: FormData) => Promise<BoxOfficeState>;

export interface BoxType { id: string; name: string; kind: string; priceCents: number; admits: number; remaining: number }

const PAY: { id: PayId; label: string; note: string }[] = [
  { id: "cash", label: "Cash", note: "You take the cash" },
  { id: "terminal", label: "Card on your own terminal", note: "Your own card machine. Recorded here, charged there" },
  { id: "phone", label: "Customer pays on their phone", note: "They scan a code and pay by card. Online fees apply" },
  { id: "comp", label: "Complimentary", note: "Free, no charge" },
];

export function BoxOfficeForm({ eventId, basePath, sessionId, sessions, types, taxBp, sellAction, checkInAction, payments = ["cash", "terminal", "comp"], emailAction, phoneStatus, phoneCancel }: {
  eventId: string; basePath: string; sessionId: string | null; sessions: { id: string; label: string; remaining: number }[];
  types: BoxType[]; taxBp: number; sellAction: SaleAction; checkInAction: Action;
  /** Which ways to pay to offer. "phone" needs phoneStatus and phoneCancel. */
  payments?: PayId[]; emailAction?: Action; phoneStatus?: PhoneStatusFn; phoneCancel?: PhoneCancelFn;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(sellAction, null);
  const [qty, setQty] = useState<Record<string, number>>({});
  const offered = PAY.filter((p) => payments.includes(p.id) && (p.id !== "phone" || (phoneStatus && phoneCancel)));
  const [payment, setPayment] = useState<PayId>(offered[0]?.id ?? "cash");
  const [closedRef, setClosedRef] = useState<string | null>(null);

  const sale = state?.sale && state.sale.ref !== closedRef ? state.sale : null;
  const phone = state?.phone && state.phone.ref !== closedRef ? state.phone : null;
  if (phone && phoneStatus && phoneCancel) {
    return <PhonePay key={phone.ref} eventId={eventId} hold={phone} status={phoneStatus} cancel={phoneCancel} checkInAction={checkInAction} onDone={() => { setClosedRef(phone.ref); setQty({}); router.refresh(); }} />;
  }
  const comp = payment === "comp";
  const count = types.reduce((n, t) => n + (qty[t.id] ?? 0), 0);
  const subtotal = comp ? 0 : types.reduce((n, t) => n + (qty[t.id] ?? 0) * t.priceCents, 0);
  const tax = Math.round((subtotal * taxBp) / 10000);
  const total = subtotal + tax;
  const bump = (t: BoxType, d: number) => setQty((p) => ({ ...p, [t.id]: Math.max(0, Math.min(Math.min(t.remaining, 50), (p[t.id] ?? 0) + d)) }));

  if (sale) {
    return (
      <section className="card p-5" aria-live="polite">
        <p className="eyebrow">Sale complete</p>
        <h2 className="mt-1 text-2xl font-extrabold">
          {sale.payment === "comp" ? "Complimentary tickets issued" : sale.payment === "cash" ? `Collect ${money(sale.totalCents)} in cash` : `Charge ${money(sale.totalCents)} on your card terminal`}
        </h2>
        <p className="mt-1 text-sm text-muted">
          Order {sale.ref}. {sale.tickets.length} ticket{sale.tickets.length === 1 ? "" : "s"}{sale.taxCents > 0 ? `, includes ${money(sale.taxCents)} HST` : ""}.
          {sale.email ? ` Tickets emailed to ${sale.email}.` : ""}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <ActionButton action={checkInAction} fields={{ event_id: eventId, ref: sale.ref }} label="Check in now" busy="Checking in..." className="btn" />
          <button type="button" className="btn btn-ghost" onClick={() => { setClosedRef(sale.ref); setQty({}); router.refresh(); }}>Next sale</button>
          <a className="btn btn-ghost" href={`/order/${sale.ref}?t=${sale.token}`} target="_blank" rel="noreferrer">Open tickets to print</a>
        </div>
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {sale.tickets.map((t) => (
            <li key={t.code} className="rounded-xl border border-line bg-white p-3 text-center">
              <Image src={`/api/qr/${t.code}.svg`} alt={`QR code for ${t.type} ticket ${t.code}`} width={160} height={160} unoptimized className="mx-auto h-auto w-full max-w-[160px]" />
              <p className="mt-2 text-sm font-bold">{t.type}</p>
              <p className="font-mono text-xs text-muted">{t.code}{t.admits > 1 ? ` (admits ${t.admits})` : ""}</p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted">The guest can photograph a code, or you can check them in now and wave them through.</p>
        {emailAction && !sale.email && <EmailSale eventId={eventId} refCode={sale.ref} action={emailAction} />}
      </section>
    );
  }

  return (
    <form action={formAction} className="grid gap-5">
      <input type="hidden" name="event_id" value={eventId} />
      <input type="hidden" name="session_id" value={sessionId ?? ""} />

      {sessions.length > 0 && (
        <div>
          <label className="label" htmlFor="bo-session">Date and time</label>
          <select className="field" id="bo-session" value={sessionId ?? ""} onChange={(e) => { setQty({}); router.push(`${basePath}?session=${e.target.value}`); }}>
            {sessions.map((s) => <option key={s.id} value={s.id}>{s.label} ({s.remaining} left)</option>)}
          </select>
        </div>
      )}

      <fieldset>
        <legend className="label">Tickets</legend>
        {types.length === 0 ? (
          <p className="text-muted">This event has no active ticket types yet. Add one on the Tickets tab.</p>
        ) : (
          <ul className="grid gap-2">
            {types.map((t) => {
              const n = qty[t.id] ?? 0;
              const max = Math.min(t.remaining, 50);
              return (
                <li key={t.id} className="card flex items-center justify-between gap-3 p-3">
                  <div className="min-w-0">
                    <p className="font-bold">{t.name}</p>
                    <p className="text-sm text-muted">
                      {comp ? "Free" : t.priceCents > 0 ? money(t.priceCents) : "Free"}{t.kind === "pass" ? ", season pass" : ""}. {t.remaining >= 9999 ? "No limit" : t.remaining > 0 ? `${t.remaining} left` : "Sold out"}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button type="button" className="btn btn-ghost !min-h-[48px] !min-w-[48px] !p-0 text-2xl" aria-label={`One fewer ${t.name}`} disabled={n === 0} onClick={() => bump(t, -1)}>&minus;</button>
                    <span className="w-9 text-center text-xl font-extrabold tabular-nums" aria-live="polite">{n}</span>
                    <button type="button" className="btn btn-ghost !min-h-[48px] !min-w-[48px] !p-0 text-2xl" aria-label={`One more ${t.name}`} disabled={n >= max} onClick={() => bump(t, 1)}>+</button>
                    <input type="hidden" name={`qty_${t.id}`} value={n} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </fieldset>

      <fieldset>
        <legend className="label">How are they paying?</legend>
        <div className={`grid gap-2 ${offered.length === 4 ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
          {offered.map((p) => (
            <label key={p.id} className={`flex min-h-[56px] cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-2 ${payment === p.id ? "border-accent bg-accent-soft" : "border-line bg-white"}`}>
              <input type="radio" name="payment" value={p.id} checked={payment === p.id} onChange={() => setPayment(p.id)} className="h-5 w-5 accent-current" />
              <span><span className="block font-bold">{p.label}</span><span className="block text-xs text-muted">{p.note}</span></span>
            </label>
          ))}
        </div>
      </fieldset>

      <details className="rounded-xl border border-line p-4">
        <summary className="min-h-[44px] cursor-pointer py-2 font-semibold">Add the guest&apos;s name or email (optional)</summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div><label className="label" htmlFor="bo-name">Name</label><input className="field" id="bo-name" name="buyer_name" maxLength={120} autoComplete="off" /></div>
          <div><label className="label" htmlFor="bo-email">Email</label><input className="field" id="bo-email" name="buyer_email" type="email" inputMode="email" autoComplete="off" maxLength={200} /></div>
          <div><label className="label" htmlFor="bo-phone">Phone</label><input className="field" id="bo-phone" name="buyer_phone" type="tel" inputMode="tel" autoComplete="off" maxLength={40} /></div>
        </div>
        <p className="mt-2 text-xs text-muted">With an email, the tickets are sent to them as well as shown on this screen.</p>
      </details>

      {state?.error && <p role="alert" className="font-semibold text-accent">{state.error}</p>}

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-between gap-3 border-t border-line bg-page px-4 py-3 sm:static sm:mx-0 sm:border-0 sm:px-0">
        <div>
          <p className="text-sm text-muted">{count} ticket{count === 1 ? "" : "s"}{tax > 0 ? `, includes ${money(tax)} HST` : ""}</p>
          <p className="font-display text-3xl font-extrabold tabular-nums">{comp ? "No charge" : money(total)}</p>
        </div>
        <button type="submit" className="btn !min-h-[52px] px-6 text-lg" disabled={pending || count === 0}>
          {pending ? "Processing..." : comp ? "Issue free tickets" : payment === "cash" ? "Cash received, issue tickets" : payment === "phone" ? "Show the payment code" : "Card approved, issue tickets"}
        </button>
      </div>
    </form>
  );
}
