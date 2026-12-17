"use client";
import { useMemo, useState } from "react";
import { ActionForm, type Action } from "./action-form";

const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

/** Bulk-create timed entry slots. The count shown here is recomputed by the server on save. */
export function SessionGenerator({ action, eventId, today }: { action: Action; eventId: string; today: string }) {
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(today);
  const [days, setDays] = useState<number[]>([4, 5, 6, 0]);
  const [first, setFirst] = useState("17:00");
  const [last, setLast] = useState("20:30");
  const [slot, setSlot] = useState(30);
  const [capacity, setCapacity] = useState(60);

  const preview = useMemo(() => {
    if (!from || !to || to < from || !first || !last || last < first || slot < 5) return null;
    let dayCount = 0;
    const end = new Date(to + "T12:00:00Z").getTime();
    for (let d = new Date(from + "T12:00:00Z").getTime(); d <= end && dayCount < 5000; d += 86400000) if (days.includes(new Date(d).getUTCDay())) dayCount++;
    const perDay = Math.floor((toMin(last) - toMin(first)) / slot) + 1;
    return { dayCount, perDay, total: dayCount * perDay };
  }, [from, to, days, first, last, slot]);

  return (
    <ActionForm action={action} submit={preview && preview.total > 0 ? `Create ${preview.total} time slots` : "Create time slots"} busy="Creating...">
      <input type="hidden" name="event_id" value={eventId} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="g-from">First date</label><input className="field" id="g-from" name="from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} required /></div>
        <div><label className="label" htmlFor="g-to">Last date</label><input className="field" id="g-to" name="to" type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} required /></div>
      </div>
      <fieldset>
        <legend className="label">Open on these days</legend>
        <div className="flex flex-wrap gap-2">
          {DOW.map((d, i) => (
            <label key={d} className={`inline-flex min-h-[44px] min-w-[56px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 px-3 font-bold ${days.includes(i) ? "border-accent bg-accent-soft text-accent-deep" : "border-line bg-white"}`}>
              <input type="checkbox" name="dow" value={i} checked={days.includes(i)} onChange={() => setDays((x) => (x.includes(i) ? x.filter((y) => y !== i) : [...x, i]))} className="sr-only" />
              {d}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div><label className="label" htmlFor="g-first">First entry time</label><input className="field" id="g-first" name="first" type="time" value={first} onChange={(e) => setFirst(e.target.value)} required /></div>
        <div><label className="label" htmlFor="g-last">Last entry time</label><input className="field" id="g-last" name="last" type="time" value={last} onChange={(e) => setLast(e.target.value)} required /></div>
        <div><label className="label" htmlFor="g-slot">Slot length (minutes)</label><input className="field" id="g-slot" name="slot" type="number" inputMode="numeric" min={5} step={5} value={slot} onChange={(e) => setSlot(Number(e.target.value))} required /></div>
        <div><label className="label" htmlFor="g-cap">Capacity per slot</label><input className="field" id="g-cap" name="capacity" type="number" inputMode="numeric" min={1} value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} required /></div>
      </div>
      <p className="rounded-xl bg-page p-3 text-sm" aria-live="polite">
        {preview
          ? preview.total > 0
            ? `This will create ${preview.total} time slots: ${preview.perDay} a day on ${preview.dayCount} day${preview.dayCount === 1 ? "" : "s"}, with room for ${(preview.total * capacity).toLocaleString("en-CA")} people in total. Slots that already exist are skipped.`
            : "No dates in that range fall on the days you picked."
          : "Fill in the dates and times to see how many slots this makes."}
      </p>
    </ActionForm>
  );
}

export function SingleSessionForm({ action, eventId, today }: { action: Action; eventId: string; today: string }) {
  return (
    <ActionForm action={action} submit="Add this time">
      <input type="hidden" name="event_id" value={eventId} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div><label className="label" htmlFor="s-date">Date</label><input className="field" id="s-date" name="date" type="date" defaultValue={today} required /></div>
        <div><label className="label" htmlFor="s-time">Start time</label><input className="field" id="s-time" name="time" type="time" defaultValue="19:00" required /></div>
        <div><label className="label" htmlFor="s-min">Length in minutes (optional)</label><input className="field" id="s-min" name="minutes" type="number" inputMode="numeric" min={0} /></div>
        <div><label className="label" htmlFor="s-cap">Capacity</label><input className="field" id="s-cap" name="capacity" type="number" inputMode="numeric" min={1} defaultValue={100} required /></div>
      </div>
      <div><label className="label" htmlFor="s-label">Label (optional)</label><input className="field" id="s-label" name="label" maxLength={60} placeholder="Matinee, Opening night" /></div>
    </ActionForm>
  );
}
