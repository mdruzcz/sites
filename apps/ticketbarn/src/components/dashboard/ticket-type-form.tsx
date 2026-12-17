"use client";
import { useState } from "react";
import { ActionForm, type Action } from "./action-form";
import type { TicketType } from "@/lib/types";
import { toLocalInput } from "@/lib/util";

const KINDS: [TicketType["kind"], string, string][] = [
  ["timed", "Ticket for a date and time", "The buyer picks one of your dates or entry times. The usual choice."],
  ["pass", "Season pass", "Good for every date. No time slot needed. Scans once per day."],
  ["addon", "Add-on", "An extra for a chosen time, like a fire table, parking or a meal."],
];

export function TicketTypeForm({ action, eventId, type, tz = "America/Toronto" }: { action: Action; eventId: string; type?: TicketType; tz?: string }) {
  const [kind, setKind] = useState<TicketType["kind"]>(type?.kind ?? "timed");
  const p = type ? type.id : "new";
  return (
    <ActionForm action={action} submit={type ? "Save ticket" : "Add ticket"}>
      <input type="hidden" name="event_id" value={eventId} />
      {type && <input type="hidden" name="type_id" value={type.id} />}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2"><label className="label" htmlFor={`${p}-name`}>Ticket name</label><input className="field" id={`${p}-name`} name="name" defaultValue={type?.name} required maxLength={80} placeholder="Adult" /></div>
        <div><label className="label" htmlFor={`${p}-price`}>Price ($)</label><input className="field" id={`${p}-price`} name="price" inputMode="decimal" defaultValue={type ? (type.price_cents / 100).toFixed(2) : ""} required placeholder="20.00" /><p className="mt-1 text-xs text-muted">Use 0 for free. Free tickets have no fees.</p></div>
      </div>
      <div><label className="label" htmlFor={`${p}-desc`}>Short description (optional)</label><input className="field" id={`${p}-desc`} name="description" defaultValue={type?.description} maxLength={300} placeholder="Ages 13 and up" /></div>
      <fieldset>
        <legend className="label">What kind of ticket is it?</legend>
        <div className="grid gap-2 md:grid-cols-3">
          {KINDS.map(([v, t, d]) => (
            <label key={v} className={`card flex cursor-pointer gap-3 p-3 ${kind === v ? "!border-accent ring-2 ring-accent-soft" : ""}`}>
              <input type="radio" name="kind" value={v} checked={kind === v} onChange={() => setKind(v)} className="mt-1 h-5 w-5 shrink-0 accent-[var(--accent)]" />
              <span><span className="block text-sm font-bold">{t}</span><span className="text-xs text-muted">{d}</span></span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div><label className="label" htmlFor={`${p}-admits`}>People admitted per ticket</label><input className="field" id={`${p}-admits`} name="admits" type="number" inputMode="numeric" min={1} defaultValue={type?.admits ?? 1} /><p className="mt-1 text-xs text-muted">A family 4-pack admits 4.</p></div>
        <div><label className="label" htmlFor={`${p}-max`}>Most per order</label><input className="field" id={`${p}-max`} name="max_per_order" type="number" inputMode="numeric" min={1} max={100} defaultValue={type?.max_per_order ?? 10} /></div>
        <div><label className="label" htmlFor={`${p}-total`}>Total for sale (optional)</label><input className="field" id={`${p}-total`} name="quantity_total" type="number" inputMode="numeric" min={0} defaultValue={type?.quantity_total ?? ""} /><p className="mt-1 text-xs text-muted">Across all dates. Blank means no limit.</p></div>
        {kind !== "pass" && (
          <div><label className="label" htmlFor={`${p}-per`}>Limit per time slot (optional)</label><input className="field" id={`${p}-per`} name="per_session_limit" type="number" inputMode="numeric" min={0} defaultValue={type?.per_session_limit ?? ""} /><p className="mt-1 text-xs text-muted">For example 6 fire tables per slot.</p></div>
        )}
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        {kind !== "pass" && (
          <label className="flex min-h-[44px] cursor-pointer items-start gap-3 sm:col-span-2">
            <input type="checkbox" name="counts_capacity" defaultChecked={type ? type.counts_capacity : kind !== "addon"} key={kind} className="mt-1 h-5 w-5 accent-[var(--accent)]" />
            <span className="text-sm"><span className="font-bold">Counts toward the capacity of the time slot</span><span className="block text-muted">Leave this off for add-ons that do not bring extra people through the gate.</span></span>
          </label>
        )}
        <div><label className="label" htmlFor={`${p}-sort`}>Display order</label><input className="field" id={`${p}-sort`} name="sort" type="number" inputMode="numeric" min={0} defaultValue={type?.sort ?? 0} /></div>
      </div>
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="label">Sale window (optional)</legend>
        <div><label className="label !font-normal" htmlFor={`${p}-start`}>On sale from</label><input className="field" id={`${p}-start`} name="sales_start" type="datetime-local" defaultValue={toLocalInput(type?.sales_start, tz)} /></div>
        <div><label className="label !font-normal" htmlFor={`${p}-end`}>Stops selling at</label><input className="field" id={`${p}-end`} name="sales_end" type="datetime-local" defaultValue={toLocalInput(type?.sales_end, tz)} /><p className="mt-1 text-xs text-muted">For an early-bird price, set an end time here and add a regular ticket that starts then.</p></div>
      </fieldset>
      {type && (
        <label className="flex min-h-[44px] cursor-pointer items-center gap-3">
          <input type="checkbox" name="inactive" defaultChecked={!type.active} className="h-5 w-5 accent-[var(--accent)]" />
          <span className="text-sm font-bold">Switched off (hidden from buyers)</span>
        </label>
      )}
    </ActionForm>
  );
}
