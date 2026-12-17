"use client";
import { useActionState, useState } from "react";

export type ActionState = { error?: string; ok?: string } | null;
export type Action = (prev: ActionState, fd: FormData) => Promise<ActionState>;

/** A form wired to a server action: shows the returned error or success line and a busy button. */
export function ActionForm({ action, children, submit = "Save", busy = "Saving...", className = "grid gap-4", buttonClass = "btn" }: {
  action: Action; children: React.ReactNode; submit?: string; busy?: string; className?: string; buttonClass?: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form action={formAction} className={className}>
      {children}
      {state?.error && <p role="alert" className="font-semibold text-accent">{state.error}</p>}
      {state?.ok && <p role="status" className="font-semibold text-ok">{state.ok}</p>}
      <div>
        <button type="submit" className={buttonClass} disabled={pending}>{pending ? busy : submit}</button>
      </div>
    </form>
  );
}

/** A single button that posts hidden fields to a server action. `confirm` adds a second "are you sure" tap. */
export function ActionButton({ action, fields, label, busy = "Working...", className = "btn btn-ghost !min-h-[44px] !py-2 !px-3 text-sm", confirm }: {
  action: Action; fields: Record<string, string>; label: string; busy?: string; className?: string; confirm?: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const [armed, setArmed] = useState(false);
  return (
    <form action={formAction} className="inline-flex flex-wrap items-center gap-2">
      {Object.entries(fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {confirm && !armed ? (
        <button type="button" className={className} onClick={() => setArmed(true)}>{label}</button>
      ) : (
        <>
          {confirm && <span className="text-sm font-semibold">{confirm}</span>}
          <button type="submit" className={className} disabled={pending}>{pending ? busy : confirm ? "Yes, " + label.toLowerCase() : label}</button>
          {confirm && <button type="button" className="btn btn-ghost !min-h-[44px] !py-2 !px-3 text-sm" onClick={() => setArmed(false)}>No</button>}
        </>
      )}
      {state?.error && <span role="alert" className="text-sm font-semibold text-accent">{state.error}</span>}
      {state?.ok && <span role="status" className="text-sm font-semibold text-ok">{state.ok}</span>}
    </form>
  );
}

export function CopyButton({ text, label = "Copy link" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className="btn btn-ghost" onClick={async () => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 2000); } catch { /* clipboard blocked: the link is shown on the page */ } }}>
      {done ? "Copied" : label}
    </button>
  );
}
