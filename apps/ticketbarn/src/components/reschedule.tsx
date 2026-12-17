"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { dayKey, fmtDate, fmtTime } from "@/lib/util";

export function Reschedule(props: { orderRef: string; token: string; tz: string; currentId: string; seats: number; sessions: { id: string; startsAt: string; remaining: number }[] }) {
  const { sessions, currentId, tz } = props;
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [day, setDay] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const byDay = useMemo(() => {
    const m = new Map<string, typeof sessions>();
    for (const s of sessions) {
      if (s.id === currentId) continue;
      const k = dayKey(s.startsAt, tz);
      m.set(k, [...(m.get(k) ?? []), s]);
    }
    return m;
  }, [sessions, currentId, tz]);

  async function move(id: string) {
    setBusy(id);
    setError("");
    const res = await fetch(`/api/orders/${props.orderRef}/reschedule`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: props.token, sessionId: id }) });
    const d = await res.json().catch(() => ({}));
    setBusy("");
    if (!res.ok) return setError(d.error || "Could not move your tickets.");
    setOpen(false);
    router.refresh();
  }

  if (!open) return <button type="button" className="btn btn-ghost w-full sm:w-auto" onClick={() => setOpen(true)}>Change date or time</button>;
  return (
    <div className="card p-5 w-full">
      <h3 className="text-lg font-bold">Move your tickets</h3>
      <p className="text-sm text-muted">Free to change. Your QR codes stay the same.</p>
      <label className="label mt-3" htmlFor="rs-day">New date</label>
      <select id="rs-day" className="field" value={day} onChange={(e) => setDay(e.target.value)}>
        <option value="">Choose a date</option>
        {[...byDay.keys()].sort().map((d) => <option key={d} value={d}>{fmtDate(d + "T12:00:00Z", "UTC")}</option>)}
      </select>
      {day && (
        <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-2">
          {byDay.get(day)!.map((s) => (
            <button key={s.id} type="button" disabled={s.remaining < props.seats || !!busy} onClick={() => move(s.id)} className="min-h-[48px] rounded-xl border-2 border-line bg-white font-bold hover:border-accent disabled:opacity-40 disabled:line-through">
              {busy === s.id ? "Moving..." : fmtTime(s.startsAt, props.tz)}
            </button>
          ))}
        </div>
      )}
      {error && <p role="alert" className="mt-3 text-sm font-semibold text-accent">{error}</p>}
      <button type="button" className="mt-3 min-h-[44px] text-sm font-semibold text-muted underline" onClick={() => setOpen(false)}>Keep my current time</button>
    </div>
  );
}
