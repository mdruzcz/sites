import type { Metadata } from "next";
import { ownedEvent } from "@/lib/organizer";
import { getSessions } from "@/lib/store";
import { dayKey, fmtDate, fmtTime } from "@/lib/util";
import { ActionButton } from "@/components/dashboard/action-form";
import { SessionGenerator, SingleSessionForm } from "@/components/dashboard/session-forms";
import { addSessionAction, generateSessionsAction, sessionStatusAction } from "../../../actions";
import type { SessionAvail } from "@/lib/types";

export const metadata: Metadata = { title: "Dates and times", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function DatesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { event } = await ownedEvent(id);
  const sessions = await getSessions(event.id, false);
  const tz = event.timezone;
  const today = dayKey(new Date(), tz);
  const byDay = new Map<string, SessionAvail[]>();
  for (const s of sessions) {
    const k = dayKey(s.starts_at, tz);
    byDay.set(k, [...(byDay.get(k) ?? []), s]);
  }
  const upcoming = [...byDay.entries()].filter(([k]) => k >= today);
  const past = [...byDay.entries()].filter(([k]) => k < today);

  const dayBlock = ([k, list]: [string, SessionAvail[]], open: boolean) => {
    const cap = list.reduce((n, s) => n + (s.status === "open" ? s.capacity : 0), 0);
    const sold = list.reduce((n, s) => n + (s.capacity - s.remaining), 0);
    return (
      <details key={k} className="card" open={open}>
        <summary className="flex min-h-[52px] cursor-pointer flex-wrap items-center justify-between gap-2 px-4 py-2">
          <span className="font-bold">{fmtDate(list[0].starts_at, tz)}</span>
          <span className="text-sm text-muted">{list.length} time{list.length === 1 ? "" : "s"}, {sold} of {cap} places sold</span>
        </summary>
        <ul className="border-t border-line">
          {list.map((s) => {
            const sSold = s.capacity - s.remaining;
            return (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2 last:border-b-0">
                <span className={s.status === "cancelled" ? "text-muted line-through" : ""}>
                  <span className="font-bold">{fmtTime(s.starts_at, tz)}</span>
                  {s.label && <span className="ml-2 text-sm text-muted">{s.label}</span>}
                  <span className="ml-3 text-sm">{sSold} / {s.capacity} sold</span>
                </span>
                {s.status === "cancelled" ? (
                  <span className="flex items-center gap-2"><span className="chip bg-line text-muted">Cancelled</span><ActionButton action={sessionStatusAction} fields={{ event_id: event.id, session_id: s.id, op: "reopen" }} label="Reopen" /></span>
                ) : (
                  <ActionButton action={sessionStatusAction} fields={{ event_id: event.id, session_id: s.id, op: "remove" }} label={sSold > 0 ? "Cancel" : "Delete"} confirm={sSold > 0 ? "Cancel this time? Buyers are not refunded automatically." : "Delete this time?"} />
                )}
              </li>
            );
          })}
        </ul>
      </details>
    );
  };

  return (
    <div className="grid max-w-4xl gap-6">
      <section>
        <h2 className="text-lg font-bold">Upcoming dates</h2>
        {upcoming.length === 0 ? <p className="mt-2 text-muted">No upcoming dates yet. Add one below.</p> : <div className="mt-3 grid gap-2">{upcoming.map((d, i) => dayBlock(d, i === 0 && upcoming.length <= 3))}</div>}
      </section>
      <section className="card p-5">
        <h2 className="text-lg font-bold">Create many time slots at once</h2>
        <p className="mb-4 text-sm text-muted">Best for timed entry: pick the dates, the days you open, and how often people can enter. Times are in {tz.replace("_", " ")} time.</p>
        <SessionGenerator action={generateSessionsAction} eventId={event.id} today={today} />
      </section>
      <section className="card p-5">
        <h2 className="mb-4 text-lg font-bold">Add one date and time</h2>
        <SingleSessionForm action={addSessionAction} eventId={event.id} today={today} />
      </section>
      {past.length > 0 && (
        <section>
          <h2 className="text-lg font-bold">Past dates</h2>
          <div className="mt-3 grid gap-2">{past.reverse().slice(0, 60).map((d) => dayBlock(d, false))}</div>
        </section>
      )}
    </div>
  );
}
