"use client";
import { useActionState, useState } from "react";
import type { Action, ActionState } from "./action-form";

export interface CancelDay { day: string; label: string; orders: number; total: string; sessions: { id: string; label: string; orders: number; total: string }[] }

/** Cancel a whole day or one time slot. The organizer must type CANCEL before the button works. */
export function MessagesCancel({ action, eventId, days }: { action: Action; eventId: string; days: CancelDay[] }) {
  const [scope, setScope] = useState<"day" | "session">("day");
  const [day, setDay] = useState(days[0]?.day ?? "");
  const [sid, setSid] = useState("");
  const [reason, setReason] = useState("");
  const [confirm, setConfirm] = useState("");
  const [state, formAction, pending] = useActionState(async (prev: ActionState, fd: FormData) => {
    const r = await action(prev, fd);
    if (r?.ok) { setReason(""); setConfirm(""); setSid(""); }
    return r;
  }, null);

  const d = days.find((x) => x.day === day) ?? days[0];
  const slot = d?.sessions.find((x) => x.id === sid) ?? d?.sessions[0];
  const value = scope === "day" ? `day:${d?.day ?? ""}` : `session:${slot?.id ?? ""}`;
  const orders = scope === "day" ? d?.orders ?? 0 : slot?.orders ?? 0;
  const total = scope === "day" ? d?.total ?? "$0.00" : slot?.total ?? "$0.00";
  const slots = scope === "day" ? d?.sessions.length ?? 0 : slot ? 1 : 0;
  const ready = confirm === "CANCEL" && reason.trim().length >= 5 && slots > 0;

  return (
    <form action={formAction} className="grid gap-4">
      <input type="hidden" name="event_id" value={eventId} />
      <input type="hidden" name="scope" value={value} />
      {state?.ok && <p role="status" className="rounded-xl bg-ok/10 p-3 font-semibold text-ok">{state.ok}</p>}
      {days.length === 0 ? (
        <p className="text-muted">There are no open dates left to cancel.</p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label" htmlFor="cx-scope">Cancel</label>
              <select className="field" id="cx-scope" value={scope} onChange={(e) => setScope(e.target.value as "day" | "session")}>
                <option value="day">A whole day</option>
                <option value="session">One time slot</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="cx-day">Day</label>
              <select className="field" id="cx-day" value={d?.day ?? ""} onChange={(e) => { setDay(e.target.value); setSid(""); }}>
                {days.map((x) => <option key={x.day} value={x.day}>{x.label}</option>)}
              </select>
            </div>
            {scope === "session" && (
              <div>
                <label className="label" htmlFor="cx-slot">Time</label>
                <select className="field" id="cx-slot" value={slot?.id ?? ""} onChange={(e) => setSid(e.target.value)}>
                  {d?.sessions.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
                </select>
              </div>
            )}
          </div>
          <p className="rounded-xl bg-accent-soft p-3 text-sm font-semibold text-accent-deep" aria-live="polite">
            This closes {slots} time slot{slots === 1 ? "" : "s"}, refunds {orders} paid order{orders === 1 ? "" : "s"} ({total}) in full and emails every buyer. It cannot be undone.
          </p>
          <div>
            <label className="label" htmlFor="cx-reason">Reason (your ticket holders will read this)</label>
            <input className="field" id="cx-reason" name="reason" required minLength={5} maxLength={240} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Freezing rain has made the trail unsafe tonight." />
          </div>
          <div className="max-w-xs">
            <label className="label" htmlFor="cx-confirm">Type CANCEL to confirm</label>
            <input className="field uppercase" id="cx-confirm" name="confirm" autoComplete="off" autoCapitalize="characters" value={confirm} onChange={(e) => setConfirm(e.target.value.toUpperCase())} />
          </div>
          {state?.error && <p role="alert" className="font-semibold text-accent">{state.error}</p>}
          <div>
            <button type="submit" className="btn" disabled={pending || !ready}>{pending ? "Cancelling and refunding..." : "Cancel and refund everyone"}</button>
          </div>
        </>
      )}
    </form>
  );
}
