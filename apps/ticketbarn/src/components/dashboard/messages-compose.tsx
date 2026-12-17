"use client";
import { useActionState, useState } from "react";
import type { Action, ActionState } from "./action-form";

export interface DayOpt { day: string; label: string; count: number; sessions: { id: string; label: string; count: number }[] }

/** Compose an email to ticket holders. The recipient count updates as the audience changes. */
export function MessagesCompose({ action, eventId, eventTitle, all, days }: { action: Action; eventId: string; eventTitle: string; all: number; days: DayOpt[] }) {
  const [who, setWho] = useState<"all" | "day" | "session">("all");
  const [day, setDay] = useState(days[0]?.day ?? "");
  const [sid, setSid] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [state, formAction, pending] = useActionState(async (prev: ActionState, fd: FormData) => {
    const r = await action(prev, fd);
    if (r?.ok) { setSubject(""); setBody(""); }
    return r;
  }, null);

  const d = days.find((x) => x.day === day) ?? days[0];
  const slot = d?.sessions.find((x) => x.id === sid) ?? d?.sessions[0];
  const audience = who === "all" ? "all" : who === "day" ? `day:${d?.day ?? ""}` : `session:${slot?.id ?? ""}`;
  const count = who === "all" ? all : who === "day" ? d?.count ?? 0 : slot?.count ?? 0;

  const templates: [string, string, string][] = [
    ["Weather delay", `Weather update for ${eventTitle}`, `Hi there,\n\nBecause of the weather we are running late tonight. Gates will now open at [new time].\n\nYour tickets are still good. Show the same QR code when you arrive.\n\nIf the new time does not work for you, contact us and we will sort it out.\n\nThank you for your patience.`],
    ["Parking and arrival", `Getting to ${eventTitle}`, `Hi there,\n\nA few things to make your visit easy:\n\nParking: [where to park]\nArrive: about 10 minutes before your time\nBring: your tickets on your phone, and dress for the weather\n\nSee you soon.`],
    ["Thank you", `Thank you for coming to ${eventTitle}`, `Hi there,\n\nThank you for joining us. We hope you had a great time.\n\nIf you took photos we would love to see them. [Where to share them]\n\nWe hope to see you again.`],
  ];

  return (
    <form action={formAction} className="grid gap-4">
      <input type="hidden" name="event_id" value={eventId} />
      <input type="hidden" name="audience" value={audience} />
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="msg-who">Send to</label>
          <select className="field" id="msg-who" value={who} onChange={(e) => setWho(e.target.value as "all" | "day" | "session")}>
            <option value="all">Everyone with a ticket</option>
            <option value="day" disabled={days.length === 0}>One day</option>
            <option value="session" disabled={days.length === 0}>One time slot</option>
          </select>
        </div>
        {who !== "all" && (
          <div>
            <label className="label" htmlFor="msg-day">Day</label>
            <select className="field" id="msg-day" value={d?.day ?? ""} onChange={(e) => { setDay(e.target.value); setSid(""); }}>
              {days.map((x) => <option key={x.day} value={x.day}>{x.label}</option>)}
            </select>
          </div>
        )}
        {who === "session" && (
          <div>
            <label className="label" htmlFor="msg-slot">Time</label>
            <select className="field" id="msg-slot" value={slot?.id ?? ""} onChange={(e) => setSid(e.target.value)}>
              {d?.sessions.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
            </select>
          </div>
        )}
      </div>
      <p className="rounded-xl bg-page p-3 text-sm font-semibold" aria-live="polite">
        This will email {count} {count === 1 ? "person" : "people"}.
        {who !== "all" && <span className="block font-normal text-muted">Season pass holders have no set day, so they are only included in &quot;Everyone with a ticket&quot;.</span>}
      </p>

      <div>
        <p className="label">Start from a template</p>
        <div className="flex flex-wrap gap-2">
          {templates.map(([name, sub, text]) => (
            <button key={name} type="button" className="btn btn-ghost !min-h-[44px] !py-2 !px-3 text-sm" onClick={() => { setSubject(sub.slice(0, 150)); setBody(text); }}>{name}</button>
          ))}
        </div>
      </div>
      <div>
        <label className="label" htmlFor="msg-subject">Subject</label>
        <input className="field" id="msg-subject" name="subject" required minLength={3} maxLength={150} value={subject} onChange={(e) => setSubject(e.target.value)} />
      </div>
      <div>
        <label className="label" htmlFor="msg-body">Message</label>
        <textarea className="field min-h-[200px]" id="msg-body" name="body" required minLength={5} maxLength={5000} value={body} onChange={(e) => setBody(e.target.value)} />
        <p className="mt-1 text-xs text-muted">Plain text. Your name and contact details are added at the bottom for you.</p>
      </div>
      {state?.error && <p role="alert" className="font-semibold text-accent">{state.error}</p>}
      {state?.ok && <p role="status" className="font-semibold text-ok">{state.ok}</p>}
      <div>
        <button type="submit" className="btn" disabled={pending || count === 0}>{pending ? "Sending..." : `Send to ${count} ${count === 1 ? "person" : "people"}`}</button>
      </div>
    </form>
  );
}
