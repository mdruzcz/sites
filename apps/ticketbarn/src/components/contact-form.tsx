"use client";
import { useRef, useState } from "react";

export const CONTACT_TOPICS = ["Selling tickets", "Help with my tickets", "Billing and payouts", "Something else"];

export function ContactForm() {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");
  // When the form was first shown. The server ignores anything sent faster than a person can type.
  const [startedAt] = useState(() => Date.now());
  const doneRef = useRef<HTMLDivElement>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "busy") return;
    setState("busy");
    setError("");
    const f = new FormData(e.currentTarget);
    const body = {
      name: f.get("name"), email: f.get("email"), topic: f.get("topic"), message: f.get("message"),
      company: f.get("company"), startedAt,
    };
    const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    const d = await res?.json().catch(() => ({}));
    if (!res?.ok) { setError(d?.error || "Something went wrong. Please try again."); setState("idle"); return; }
    setState("done");
    setTimeout(() => doneRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
  }

  if (state === "done") {
    return (
      <div ref={doneRef} className="card p-6" role="status">
        <p className="text-xl font-bold text-ok">Thanks, your message is on its way.</p>
        <p className="text-ink-soft mt-2">We reply within one business day, to the email address you gave us.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card p-5 sm:p-6 grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="cf-name">Your name</label>
          <input id="cf-name" name="name" type="text" autoComplete="name" required maxLength={120} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="cf-email">Email</label>
          <input id="cf-email" name="email" type="email" inputMode="email" autoComplete="email" required maxLength={200} className="field" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="cf-topic">What is this about?</label>
        <select id="cf-topic" name="topic" required defaultValue={CONTACT_TOPICS[0]} className="field">
          {CONTACT_TOPICS.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="cf-message">Message</label>
        <textarea id="cf-message" name="message" required rows={6} maxLength={4000} className="field" aria-describedby="cf-message-hint" />
        <p id="cf-message-hint" className="text-sm text-muted mt-1">If this is about an order, include the order number. It starts with TB.</p>
      </div>
      {/* Honeypot: hidden from people, tempting to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="cf-company">Company</label>
        <input id="cf-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      {error && <p role="alert" className="text-sm font-semibold text-accent">{error}</p>}
      <button className="btn" disabled={state === "busy"}>{state === "busy" ? "Processing..." : "Send message"}</button>
      <p className="text-sm text-muted">We reply within one business day.</p>
    </form>
  );
}
