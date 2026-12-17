"use client";
import { useState } from "react";
import { ActionForm, type Action } from "./action-form";

/** Ticketbarn staff: record that a week's remittance has been sent to an organizer. */
export function MarkSentForm({ action, organizerId, start, amount }: { action: Action; organizerId: string; start: string; amount: string }) {
  const [open, setOpen] = useState(false);
  const id = `${organizerId}-${start}`;
  if (!open) return <button type="button" className="btn !min-h-[44px] !py-2 text-sm" onClick={() => setOpen(true)}>Mark as sent</button>;
  return (
    <div className="w-full rounded-xl border border-line bg-page p-4">
      <ActionForm action={action} submit={`Record ${amount} as sent`} busy="Recording...">
        <input type="hidden" name="organizer_id" value={organizerId} />
        <input type="hidden" name="start" value={start} />
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor={`m-${id}`}>How was it sent?</label>
            <select className="field" id={`m-${id}`} name="method" defaultValue="Interac e-Transfer">
              <option>Interac e-Transfer</option><option>EFT</option><option>Cheque</option><option>Other</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor={`r-${id}`}>Reference or confirmation number</label>
            <input className="field" id={`r-${id}`} name="reference" maxLength={120} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor={`n-${id}`}>Note for the organizer <span className="font-normal text-muted">(optional)</span></label>
          <input className="field" id={`n-${id}`} name="note" maxLength={500} />
        </div>
        <p className="text-xs text-muted">Send the money first, then record it here. This cannot be undone from this screen.</p>
      </ActionForm>
      <button type="button" className="mt-1 min-h-[44px] text-sm font-semibold text-muted underline" onClick={() => setOpen(false)}>Close</button>
    </div>
  );
}
