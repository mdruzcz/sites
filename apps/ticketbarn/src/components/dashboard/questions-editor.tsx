"use client";
import { useActionState, useState } from "react";
import type { Action } from "./action-form";

type QType = "text" | "select" | "checkbox";
interface Draft { id: string; label: string; type: QType; required: boolean; options: string }
export interface QuestionInput { id: string; label: string; type: QType; required: boolean; options: string[] }

const MAX = 8;
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
/** Same shape as the server's ids. Only ever called from a click, never while rendering. */
function newId(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

const SMALL = "btn btn-ghost !min-h-[44px] !py-2 !px-3 text-sm";

export function QuestionsEditor({ action, eventId, initial }: { action: Action; eventId: string; initial: QuestionInput[] }) {
  const [list, setList] = useState<Draft[]>(() => initial.map((x) => ({ ...x, options: x.options.join("\n") })));
  const [dirty, setDirty] = useState(false);
  const [state, formAction, pending] = useActionState(async (prev: Awaited<ReturnType<Action>>, fd: FormData) => {
    const r = await action(prev, fd);
    if (r?.ok) setDirty(false);
    return r;
  }, null);

  const change = (next: Draft[]) => { setList(next); setDirty(true); };
  const patch = (id: string, p: Partial<Draft>) => change(list.map((x) => (x.id === id ? { ...x, ...p } : x)));
  const move = (i: number, by: number) => {
    const j = i + by;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    change(next);
  };
  const payload = JSON.stringify(list.map((x) => ({ id: x.id, label: x.label, type: x.type, required: x.required, options: x.type === "select" ? x.options.split("\n") : [] })));

  return (
    <form action={formAction} className="grid gap-4">
      <input type="hidden" name="event_id" value={eventId} />
      <input type="hidden" name="questions" value={payload} />
      {list.length === 0 && <p className="text-muted">No questions yet. Buyers are only asked for their name, email and phone.</p>}
      <ol className="grid gap-3">
        {list.map((x, i) => (
          <li key={x.id} className="rounded-xl border border-line p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold">Question {i + 1}</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={SMALL} onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move question ${i + 1} up`}>Move up</button>
                <button type="button" className={SMALL} onClick={() => move(i, 1)} disabled={i === list.length - 1} aria-label={`Move question ${i + 1} down`}>Move down</button>
                <button type="button" className={SMALL} onClick={() => change(list.filter((y) => y.id !== x.id))} aria-label={`Remove question ${i + 1}`}>Remove</button>
              </div>
            </div>
            <div className="mt-3 grid gap-4 sm:grid-cols-[1fr_220px]">
              <div>
                <label className="label" htmlFor={`q-label-${x.id}`}>What do you want to ask?</label>
                <input className="field" id={`q-label-${x.id}`} value={x.label} maxLength={120} required onChange={(e) => patch(x.id, { label: e.target.value })} placeholder="Any accessibility needs we should know about?" />
              </div>
              <div>
                <label className="label" htmlFor={`q-type-${x.id}`}>Answer type</label>
                <select className="field" id={`q-type-${x.id}`} value={x.type} onChange={(e) => patch(x.id, { type: e.target.value as QType })}>
                  <option value="text">Short text</option>
                  <option value="select">Pick one from a list</option>
                  <option value="checkbox">Tick box</option>
                </select>
              </div>
            </div>
            {x.type === "select" && (
              <div className="mt-4">
                <label className="label" htmlFor={`q-options-${x.id}`}>Choices, one per line</label>
                <textarea className="field min-h-[110px]" id={`q-options-${x.id}`} value={x.options} onChange={(e) => patch(x.id, { options: e.target.value })} placeholder={"Facebook\nRadio\nA friend told me"} />
              </div>
            )}
            <label className="mt-3 flex min-h-[44px] cursor-pointer items-center gap-3">
              <input type="checkbox" className="h-5 w-5 accent-[var(--accent)]" checked={x.required} onChange={(e) => patch(x.id, { required: e.target.checked })} />
              <span className="font-semibold">{x.type === "checkbox" ? "Buyers must tick this to continue" : "Buyers must answer this"}</span>
            </label>
          </li>
        ))}
      </ol>
      <div>
        <button type="button" className="btn btn-ghost" disabled={list.length >= MAX} onClick={() => change([...list, { id: newId(), label: "", type: "text", required: false, options: "" }])}>
          {list.length >= MAX ? `${MAX} questions is the most` : "Add a question"}
        </button>
      </div>
      {dirty && !pending && <p className="text-sm font-semibold text-warn">You have changes that are not saved yet.</p>}
      {state?.error && <p role="alert" className="font-semibold text-accent">{state.error}</p>}
      {state?.ok && !dirty && <p role="status" className="font-semibold text-ok">{state.ok}</p>}
      <div>
        <button type="submit" className="btn" disabled={pending}>{pending ? "Saving..." : "Save questions"}</button>
      </div>
    </form>
  );
}
