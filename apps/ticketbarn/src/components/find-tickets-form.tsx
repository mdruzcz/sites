"use client";
import { useRef, useState } from "react";

export function FindTicketsForm() {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");
  const doneRef = useRef<HTMLDivElement>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("busy");
    setError("");
    const res = await fetch("/api/find-tickets", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: new FormData(e.currentTarget).get("email") }) }).catch(() => null);
    const d = await res?.json().catch(() => ({}));
    if (!res?.ok) { setError(d?.error || "Something went wrong. Please try again."); setState("idle"); return; }
    setState("done");
    setTimeout(() => doneRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
  }

  if (state === "done") return <div ref={doneRef} className="card p-5 mt-6" role="status"><p className="font-bold text-ok">Check your inbox.</p><p className="text-ink-soft mt-1">If that email has tickets, the links will arrive within a minute.</p></div>;
  return (
    <form onSubmit={submit} className="card p-5 mt-6 grid gap-4">
      <div>
        <label className="label" htmlFor="ft-email">Email</label>
        <input id="ft-email" name="email" type="email" inputMode="email" autoComplete="email" required className="field" />
      </div>
      {error && <p role="alert" className="text-sm font-semibold text-accent">{error}</p>}
      <button className="btn" disabled={state === "busy"}>{state === "busy" ? "Processing..." : "Email me my tickets"}</button>
    </form>
  );
}
