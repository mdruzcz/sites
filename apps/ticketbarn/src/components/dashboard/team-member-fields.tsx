"use client";
import { useState } from "react";

/** Role, comps and which events: shared by the add form and each member's edit form. */
export function TeamMemberFields({ idPrefix, events, role: role0 = "gate", canComp = false, allEvents = true, eventIds = [] }: {
  idPrefix: string; events: { id: string; title: string; status: string }[];
  role?: "gate" | "box_office"; canComp?: boolean; allEvents?: boolean; eventIds?: string[];
}) {
  const [role, setRole] = useState(role0);
  const [all, setAll] = useState(allEvents);
  const option = (on: boolean) => `flex min-h-[52px] cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-2 ${on ? "border-accent bg-accent-soft" : "border-line bg-white"}`;
  return (
    <>
      <fieldset>
        <legend className="label">What they can do</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          <label className={option(role === "gate")}>
            <input type="radio" name="role" value="gate" checked={role === "gate"} onChange={() => setRole("gate")} className="h-5 w-5" />
            <span className="font-bold">Gate: scan tickets only</span>
          </label>
          <label className={option(role === "box_office")}>
            <input type="radio" name="role" value="box_office" checked={role === "box_office"} onChange={() => setRole("box_office")} className="h-5 w-5" />
            <span className="font-bold">Box office: sell and scan</span>
          </label>
        </div>
      </fieldset>
      {role === "box_office" && (
        <label className="flex min-h-[44px] cursor-pointer items-center gap-3">
          <input type="checkbox" name="can_comp" defaultChecked={canComp} className="h-5 w-5" />
          <span>Can give free (complimentary) tickets</span>
        </label>
      )}
      <fieldset>
        <legend className="label">Which events</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          <label className={option(all)}>
            <input type="radio" name="events" value="all" checked={all} onChange={() => setAll(true)} className="h-5 w-5" />
            <span className="font-bold">All my events</span>
          </label>
          <label className={option(!all)}>
            <input type="radio" name="events" value="pick" checked={!all} onChange={() => setAll(false)} className="h-5 w-5" />
            <span className="font-bold">Only the ones I pick</span>
          </label>
        </div>
        {!all && (
          events.length === 0 ? <p className="mt-2 text-sm text-muted">You have no events yet.</p> : (
            <ul className="mt-2 grid gap-1">
              {events.map((e) => (
                <li key={e.id}>
                  <label className="flex min-h-[44px] cursor-pointer items-center gap-3" htmlFor={`${idPrefix}-${e.id}`}>
                    <input id={`${idPrefix}-${e.id}`} type="checkbox" name="event_id" value={e.id} defaultChecked={eventIds.includes(e.id)} className="h-5 w-5" />
                    <span>{e.title}{e.status !== "published" ? <span className="text-muted"> (not on sale yet)</span> : null}</span>
                  </label>
                </li>
              ))}
            </ul>
          )
        )}
      </fieldset>
    </>
  );
}
