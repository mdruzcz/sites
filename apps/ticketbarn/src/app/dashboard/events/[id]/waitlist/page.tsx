import type { Metadata } from "next";
import { q } from "@/lib/db";
import { LIVE, ownedEvent } from "@/lib/organizer";
import { fmtDate, fmtDateTime, fmtTime } from "@/lib/util";
import { ActionButton } from "@/components/dashboard/action-form";
import { notifyWaitlistAction, removeWaitlistAction } from "./actions";

export const metadata: Metadata = { title: "Waitlist", robots: { index: false } };
export const dynamic = "force-dynamic";

interface Entry { id: string; session_id: string | null; name: string; email: string; qty: number; created_at: Date; notified_at: Date | null }
interface Slot { id: string; starts_at: Date; status: string; past: boolean; remaining: number }

export default async function WaitlistPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { event } = await ownedEvent(id);
  const tz = event.timezone;
  const entries = await q<Entry>("select id, session_id, name, email, qty, created_at, notified_at from ticketbarn_waitlist where event_id = $1 order by created_at", [event.id]);
  // Places free right now: capacity less paid orders and live baskets, the same rule the buyer page uses.
  const slots = await q<Slot>(
    `select s.id, s.starts_at, s.status, (s.starts_at < now()) as past, greatest(0, s.capacity - coalesce((
         select sum(oi.qty * tt.admits) from ticketbarn_order_items oi
         join ticketbarn_orders o on o.id = oi.order_id
         join ticketbarn_ticket_types tt on tt.id = oi.ticket_type_id
         where oi.session_id = s.id and tt.counts_capacity and ${LIVE}), 0))::int as remaining
     from ticketbarn_sessions s
     where s.event_id = $1 and s.id in (select w.session_id from ticketbarn_waitlist w where w.event_id = $1 and w.session_id is not null)
     order by s.starts_at`,
    [event.id],
  );
  const groups: { slot: Slot | null; list: Entry[] }[] = slots.map((slot) => ({ slot, list: entries.filter((e) => e.session_id === slot.id) }));
  const loose = entries.filter((e) => !e.session_id || !slots.some((s) => s.id === e.session_id));
  if (loose.length) groups.push({ slot: null, list: loose });

  if (entries.length === 0) {
    return (
      <div className="card max-w-3xl p-6">
        <h2 className="text-lg font-bold">Nobody is waiting yet</h2>
        <p className="mt-2 text-ink-soft">When a time sells out, buyers see &quot;Join the waitlist&quot; on your event page and leave their name and email. They show up here, grouped by the time they wanted.</p>
        <p className="mt-2 text-ink-soft">If places open again, because of a refund or because someone moved their tickets, everyone waiting for that time is emailed automatically. First come, first served.</p>
      </div>
    );
  }

  return (
    <div className="grid max-w-3xl gap-5">
      <p className="text-sm text-muted">People are emailed automatically when a refund or a move frees places at their time. Use the button if you add capacity yourself.</p>
      {groups.map(({ slot, list }) => {
        const waiting = list.filter((e) => !e.notified_at);
        const people = waiting.reduce((n, e) => n + e.qty, 0);
        const past = slot ? slot.past : false;
        return (
          <section key={slot?.id ?? "any"} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">{slot ? `${fmtDate(slot.starts_at, tz, false)}, ${fmtTime(slot.starts_at, tz)}` : "No set time"}</h2>
                <p className="text-sm text-muted">
                  {people} {people === 1 ? "place" : "places"} wanted by {waiting.length} {waiting.length === 1 ? "person" : "people"} still waiting.
                  {slot ? ` ${slot.status === "cancelled" ? "This time was cancelled." : past ? "This time has passed." : `${slot.remaining} ${slot.remaining === 1 ? "place is" : "places are"} free right now.`}` : ""}
                </p>
              </div>
              {slot && slot.status === "open" && !past && waiting.length > 0 && (
                <ActionButton action={notifyWaitlistAction} fields={{ event_id: event.id, session_id: slot.id }} label="Email everyone waiting for this time" busy="Emailing..." confirm={`Email ${waiting.length}?`} />
              )}
            </div>
            <ul className="mt-3">
              {list.map((e) => (
                <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-line py-3">
                  <div className="min-w-0">
                    <p className="font-semibold">{e.name || "No name given"} <span className="font-normal text-muted">wants {e.qty}</span></p>
                    <p className="break-all text-sm text-muted">{e.email}</p>
                    <p className="text-xs text-muted">Joined {fmtDateTime(e.created_at, tz)}. {e.notified_at ? <span className="font-semibold text-ok">Emailed {fmtDateTime(e.notified_at, tz)}.</span> : "Not emailed yet."}</p>
                  </div>
                  <ActionButton action={removeWaitlistAction} fields={{ event_id: event.id, entry_id: e.id }} label="Remove" busy="Removing..." confirm="Remove them?" />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
