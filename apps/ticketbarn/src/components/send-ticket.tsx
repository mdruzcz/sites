"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

/** Send one ticket to a friend. The old QR stops working and they get a fresh one by email. */
export function SendTicket({ code, token }: { code: string; token: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    const res = await fetch(`/api/tickets/${code}/transfer`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, name: f.get("name"), email: f.get("email") }) }).catch(() => null);
    const d = await res?.json().catch(() => ({}));
    setBusy(false);
    if (!res?.ok) return setError(d?.error || "Could not send the ticket. Please try again.");
    setSentTo(String(f.get("email")));
    router.refresh();
  }

  if (sentTo) return <p role="status" className="text-sm font-semibold text-ok py-1 print:hidden">Sent to {sentTo}. This ticket has a new QR code.</p>;
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="block min-h-[44px] text-left text-sm font-semibold text-accent underline print:hidden">Send to a friend</button>;
  return (
    <form onSubmit={submit} className="mt-1 grid gap-2 print:hidden">
      <input className="field !min-h-[44px]" name="name" placeholder="Their name" required minLength={2} aria-label="Their name" />
      <input className="field !min-h-[44px]" name="email" type="email" inputMode="email" placeholder="Their email" required aria-label="Their email" />
      {error && <p role="alert" className="text-sm font-semibold text-accent">{error}</p>}
      <div className="flex gap-2">
        <button className="btn !min-h-[44px] flex-1 !py-2 text-sm" disabled={busy}>{busy ? "Sending..." : "Send ticket"}</button>
        <button type="button" className="btn btn-ghost !min-h-[44px] !py-2 text-sm" onClick={() => setOpen(false)}>Cancel</button>
      </div>
      <p className="text-xs text-muted">They get a fresh QR code by email. The one shown here stops working.</p>
    </form>
  );
}
