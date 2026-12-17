"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { money } from "@/lib/fees";
import { ActionButton, ActionForm, CopyButton, type Action, type ActionState } from "./action-form";

export interface PhoneHold { ref: string; url: string; qr: string; totalCents: number; count: number; minutes: number }
export interface PhoneStatus { status: "pending" | "paid" | "expired" | "cancelled"; secondsLeft: number; tickets: { code: string; type: string; admits: number }[] }
export type PhoneStatusFn = (eventId: string, ref: string) => Promise<PhoneStatus | null>;
export type PhoneCancelFn = (eventId: string, ref: string) => Promise<ActionState>;

/**
 * "Customer pays on their phone": the guest scans this code, pays on the normal checkout page with
 * their own card or wallet, and the gate screen turns green by itself. Checks every 2 seconds.
 */
export function PhonePay({ eventId, hold, status, cancel, checkInAction, onDone }: {
  eventId: string; hold: PhoneHold; status: PhoneStatusFn; cancel: PhoneCancelFn; checkInAction: Action; onDone: () => void;
}) {
  const [state, setState] = useState<PhoneStatus>({ status: "pending", secondsLeft: hold.minutes * 60, tickets: [] });
  const [cancelling, setCancelling] = useState(false);
  const [problem, setProblem] = useState("");
  const done = state.status !== "pending";

  useEffect(() => {
    if (done) return;
    let stop = false;
    const tick = async () => {
      try {
        const s = await status(eventId, hold.ref);
        if (!stop && s) setState(s);
      } catch { /* try again on the next tick */ }
    };
    const t = setInterval(() => void tick(), 2000);
    return () => { stop = true; clearInterval(t); };
  }, [done, status, eventId, hold.ref]);

  const doCancel = async () => {
    setCancelling(true);
    const r = await cancel(eventId, hold.ref).catch(() => ({ error: "Could not cancel. Try again." }) as ActionState);
    if (r?.error) setProblem(r.error);
    else setState({ status: "cancelled", secondsLeft: 0, tickets: [] });
    setCancelling(false);
  };

  if (state.status === "paid") {
    return (
      <section className="card p-5" aria-live="polite">
        <p className="eyebrow text-ok">Paid on their phone</p>
        <h2 className="mt-1 text-2xl font-extrabold">Paid. {state.tickets.length} ticket{state.tickets.length === 1 ? "" : "s"} issued.</h2>
        <p className="mt-1 text-sm text-muted">Order {hold.ref}. The guest has their tickets on their phone and by email.</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <ActionButton action={checkInAction} fields={{ event_id: eventId, ref: hold.ref }} label="Check them in now" busy="Checking in..." className="btn !min-h-[52px]" />
          <button type="button" className="btn btn-ghost !min-h-[52px]" onClick={onDone}>Next sale</button>
        </div>
      </section>
    );
  }
  if (done) {
    return (
      <section className="card p-5" aria-live="polite">
        <p className="eyebrow text-warn">{state.status === "cancelled" ? "Cancelled" : "Time ran out"}</p>
        <h2 className="mt-1 text-2xl font-extrabold">Not paid, start again</h2>
        <p className="mt-1 text-sm text-muted">No money was taken and the places were released. Order {hold.ref}.</p>
        <button type="button" className="btn mt-4 !min-h-[52px]" onClick={onDone}>Start again</button>
      </section>
    );
  }
  const mins = Math.floor(state.secondsLeft / 60);
  const secs = String(state.secondsLeft % 60).padStart(2, "0");
  return (
    <section className="card p-5 text-center" aria-live="polite">
      <p className="eyebrow">Customer pays on their phone</p>
      <h2 className="mt-1 text-2xl font-extrabold">Ask them to scan this with their camera</h2>
      <p className="mt-1 text-muted">{hold.count} ticket{hold.count === 1 ? "" : "s"}, {money(hold.totalCents)} including fees. They pay by card, Apple Pay or Google Pay.</p>
      <Image src={hold.qr} alt={`QR code that opens the payment page for order ${hold.ref}`} width={320} height={320} unoptimized className="mx-auto mt-4 h-auto w-full max-w-[320px] rounded-xl border border-line bg-white p-2" />
      <p className="mt-3 break-all rounded-xl bg-page p-3 font-mono text-xs">{hold.url}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <CopyButton text={hold.url} />
      </div>
      <p className="mt-4 font-semibold" role="status">Waiting for payment... {mins}:{secs} left</p>
      <p className="text-xs text-muted">This screen updates by itself when they have paid.</p>
      {problem && <p role="alert" className="mt-2 font-semibold text-accent">{problem}</p>}
      <button type="button" className="btn btn-ghost mt-4 !min-h-[48px]" disabled={cancelling} onClick={() => void doCancel()}>{cancelling ? "Cancelling..." : "Cancel this sale"}</button>
    </section>
  );
}

/** After a cash, terminal or comp sale: send the tickets to the guest's email. */
export function EmailSale({ eventId, refCode, action }: { eventId: string; refCode: string; action: Action }) {
  return (
    <details className="mt-4 rounded-xl border border-line p-4">
      <summary className="min-h-[44px] cursor-pointer py-2 font-semibold">Email the tickets to the guest</summary>
      <ActionForm action={action} submit="Send tickets" busy="Sending..." className="mt-3 grid gap-3">
        <input type="hidden" name="event_id" value={eventId} />
        <input type="hidden" name="ref" value={refCode} />
        <div>
          <label className="label" htmlFor={`em-${refCode}`}>Their email</label>
          <input className="field" id={`em-${refCode}`} name="email" type="email" inputMode="email" autoComplete="off" required maxLength={200} />
        </div>
      </ActionForm>
    </details>
  );
}
