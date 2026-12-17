"use client";
import { useState } from "react";

/** Read-only text with a copy button. Tapping the text selects it, for browsers that block the clipboard. */
export function ShareCopyField({ id, label, value, rows = 1, copyLabel = "Copy" }: { id: string; label: string; value: string; rows?: number; copyLabel?: string }) {
  const [done, setDone] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(value); setDone(true); setTimeout(() => setDone(false), 2000); } catch { /* clipboard blocked: the text is on screen to select */ }
  }
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
        {rows > 1 ? (
          <textarea id={id} className="field min-w-0 flex-1 font-mono text-sm" rows={rows} readOnly value={value} onFocus={(e) => e.currentTarget.select()} />
        ) : (
          <input id={id} className="field min-w-0 flex-1 font-mono text-sm" readOnly value={value} onFocus={(e) => e.currentTarget.select()} />
        )}
        <button type="button" className="btn btn-ghost shrink-0" onClick={copy}>{done ? "Copied" : copyLabel}</button>
      </div>
    </div>
  );
}
