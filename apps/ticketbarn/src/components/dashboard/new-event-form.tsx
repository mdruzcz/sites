"use client";
import { useState } from "react";
import { ActionForm, type Action } from "./action-form";

const CATEGORIES = ["Light Show", "Light Trail", "Festival of Lights", "Holiday Market", "Tree Lighting", "Parade of Lights", "Winter Carnival", "Skating", "Halloween & Fall Nights", "Lights & Seasonal", "Community Event", "Family", "Fundraiser"];

export function NewEventForm({ action }: { action: Action }) {
  const [shape, setShape] = useState("one");
  return (
    <ActionForm action={action} submit="Create draft event" busy="Creating...">
      <div>
        <label className="label" htmlFor="title">Event name</label>
        <input className="field" id="title" name="title" required maxLength={140} placeholder="Main Street Festival of Lights" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="category">Category</label>
          <select className="field" id="category" name="category">{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        </div>
        <div>
          <label className="label" htmlFor="city">City or town</label>
          <input className="field" id="city" name="city" maxLength={80} />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="venue_name">Venue name</label>
        <input className="field" id="venue_name" name="venue_name" maxLength={140} />
      </div>
      <fieldset>
        <legend className="label">When does it happen?</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {[["one", "One date", "A single show, dance or dinner."], ["many", "Many dates or entry times", "Timed entry, a season, or several shows. You will add the times next."]].map(([v, t, d]) => (
            <label key={v} className={`card flex cursor-pointer gap-3 p-4 ${shape === v ? "!border-accent ring-2 ring-accent-soft" : ""}`}>
              <input type="radio" name="shape" value={v} checked={shape === v} onChange={() => setShape(v)} className="mt-1 h-5 w-5 accent-[var(--accent)]" />
              <span><span className="block font-bold">{t}</span><span className="text-sm text-muted">{d}</span></span>
            </label>
          ))}
        </div>
      </fieldset>
      {shape === "one" && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div><label className="label" htmlFor="date">Date</label><input className="field" id="date" name="date" type="date" required /></div>
          <div><label className="label" htmlFor="time">Start time</label><input className="field" id="time" name="time" type="time" required defaultValue="19:00" /></div>
          <div><label className="label" htmlFor="capacity">Capacity</label><input className="field" id="capacity" name="capacity" type="number" inputMode="numeric" min={1} required defaultValue={100} /></div>
        </div>
      )}
    </ActionForm>
  );
}
