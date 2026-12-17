import type { Metadata } from "next";
import { ownedEvent } from "@/lib/organizer";
import { audienceOptions, cancellableSlots, messageHistory } from "@/lib/comms";
import { money } from "@/lib/fees";
import { dayKey, fmtDate, fmtDateTime, fmtTime } from "@/lib/util";
import { MessagesCompose, type DayOpt } from "@/components/dashboard/messages-compose";
import { MessagesCancel, type CancelDay } from "@/components/dashboard/messages-cancel";
import { cancelNightAction, sendMessageAction } from "./actions";

export const metadata: Metadata = { title: "Messages", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function MessagesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { event } = await ownedEvent(id);
  const tz = event.timezone;
  const [options, slots, history] = await Promise.all([audienceOptions(event), cancellableSlots(event.id), messageHistory(event.id)]);

  const days: DayOpt[] = options.days.map((d) => ({
    day: d.day,
    label: `${fmtDate(d.day + "T12:00:00Z", "UTC", false)} (${d.count})`,
    count: d.count,
    sessions: d.sessions.map((s) => ({ id: s.id, label: `${fmtTime(s.startsAt, tz)} (${s.count})`, count: s.count })),
  }));

  const byDay = new Map<string, typeof slots>();
  for (const s of slots) {
    const k = dayKey(s.starts_at, tz);
    byDay.set(k, [...(byDay.get(k) ?? []), s]);
  }
  const cancelDays: CancelDay[] = [...byDay.entries()].map(([day, list]) => ({
    day,
    label: fmtDate(day + "T12:00:00Z", "UTC", false),
    orders: list.reduce((n, s) => n + s.orders, 0),
    total: money(list.reduce((n, s) => n + s.cents, 0)),
    sessions: list.map((s) => ({ id: s.id, label: fmtTime(s.starts_at, tz), orders: s.orders, total: money(s.cents) })),
  }));

  return (
    <div className="grid max-w-3xl gap-6">
      <section className="card p-5">
        <h2 className="text-lg font-bold">Email your ticket holders</h2>
        <p className="mb-4 mt-1 text-sm text-muted">Weather changes, parking news, a thank you. Goes to the buyer of every valid ticket, and to anyone a ticket was passed on to.</p>
        <MessagesCompose action={sendMessageAction} eventId={event.id} eventTitle={event.title} all={options.all} days={days} />
      </section>

      <section className="card border-2 !border-accent p-5">
        <p className="eyebrow">Careful</p>
        <h2 className="text-lg font-bold">Cancel a night</h2>
        <p className="mb-4 mt-1 text-sm text-muted">For closures you cannot avoid. Every paid order for the day or time is refunded in full, the tickets stop scanning, and each buyer gets an email with your reason.</p>
        <MessagesCancel action={cancelNightAction} eventId={event.id} days={cancelDays} />
      </section>

      <section>
        <h2 className="text-lg font-bold">Sent messages</h2>
        {history.length === 0 ? (
          <p className="mt-2 text-muted">Nothing sent yet.</p>
        ) : (
          <ul className="mt-3 grid gap-2">
            {history.map((m) => (
              <li key={m.id} className="card p-4">
                <details>
                  <summary className="flex min-h-[44px] cursor-pointer list-none flex-wrap items-center justify-between gap-2">
                    <span className="font-bold">{m.subject}</span>
                    <span className="text-sm text-muted">{fmtDateTime(m.created_at, tz)}, {m.recipients} {m.recipients === 1 ? "person" : "people"}{m.session_at ? `, ${fmtDateTime(m.session_at, tz)} slot` : ""}</span>
                  </summary>
                  <p className="mt-2 whitespace-pre-line text-sm text-ink-soft">{m.body}</p>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
