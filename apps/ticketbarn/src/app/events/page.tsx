import type { Metadata } from "next";
import Link from "next/link";
import { q } from "@/lib/db";
import { listEvents } from "@/lib/store";
import { EventCard } from "@/components/event-card";
import { isoInDays } from "@/lib/util";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Light Shows and Holiday Events in Ontario",
  description: "Browse light shows, light trails, festivals of lights, holiday markets and winter events across Ontario on Ticketbarn. Clear prices and instant mobile tickets.",
  alternates: { canonical: "/events" },
  openGraph: { title: "Light Shows and Holiday Events in Ontario | Ticketbarn", description: "Light shows, light trails, festivals of lights and holiday nights out across Ontario, with clear prices and instant mobile tickets.", url: "/events" },
  twitter: { card: "summary", title: "Light Shows and Holiday Events in Ontario | Ticketbarn", description: "Light shows, light trails, festivals of lights and holiday nights out across Ontario, with clear prices and instant mobile tickets." },
};

const WHEN: Record<string, [string, number]> = { week: ["Next 7 days", 7], month: ["Next 30 days", 30] };

export default async function EventsPage({ searchParams }: { searchParams: Promise<{ q?: string; city?: string; category?: string; when?: string }> }) {
  const sp = await searchParams;
  const text = (sp.q || "").trim().slice(0, 80);
  const city = (sp.city || "").trim().slice(0, 80);
  const category = (sp.category || "").trim().slice(0, 80);
  const when = WHEN[sp.when || ""] ? sp.when! : "";

  // Build the filter with numbered parameters only; nothing typed by a visitor goes into the SQL text.
  const where = ["e.status = 'published'", "not e.hidden"];
  const params: unknown[] = [];
  const add = (value: unknown) => {
    params.push(value);
    return "$" + params.length;
  };
  if (text) {
    const p = add("%" + text.replace(/[%_\\]/g, (c) => "\\" + c) + "%");
    where.push(`(e.title ilike ${p} or e.tagline ilike ${p} or e.venue_name ilike ${p} or e.city ilike ${p} or og.name ilike ${p})`);
  }
  if (city) where.push(`e.city = ${add(city)}`);
  if (category) where.push(`e.category = ${add(category)}`);
  if (when) {
    const until = isoInDays(WHEN[when][1]);
    where.push(`exists (select 1 from ticketbarn_sessions s where s.event_id = e.id and s.status = 'open' and s.starts_at > now() and s.starts_at < ${add(until)})`);
  }

  const [all, facets] = await Promise.all([
    listEvents(where.join(" and "), params),
    q<{ city: string; category: string }>("select distinct city, category from ticketbarn_events where status = 'published' and not hidden"),
  ]);
  const upcoming = all.filter((e) => e.next_at);
  const cities = [...new Set(facets.map((f) => f.city).filter(Boolean))].sort();
  const categories = [...new Set(facets.map((f) => f.category).filter(Boolean))].sort();
  const filtered = !!(text || city || category || when);

  return (
    <div className="wrap py-10">
      <p className="eyebrow">Browse</p>
      <h1 className="text-4xl sm:text-5xl font-extrabold mt-2">Light shows and holiday nights out</h1>
      <form method="get" className="card mt-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]" role="search" aria-label="Find an event">
        <div>
          <label className="label" htmlFor="ev-q">Search</label>
          <input className="field" id="ev-q" name="q" type="search" defaultValue={text} placeholder="Event, venue or town" />
        </div>
        <div>
          <label className="label" htmlFor="ev-city">Town</label>
          <select className="field" id="ev-city" name="city" defaultValue={city}>
            <option value="">Anywhere</option>
            {cities.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="ev-cat">Type</label>
          <select className="field" id="ev-cat" name="category" defaultValue={category}>
            <option value="">All types</option>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="ev-when">When</label>
          <select className="field" id="ev-when" name="when" defaultValue={when}>
            <option value="">Any date</option>
            {Object.entries(WHEN).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </div>
        <div className="flex items-end"><button className="btn w-full">Search</button></div>
      </form>
      {filtered && (
        <p className="mt-4 text-sm text-muted" role="status">
          {upcoming.length} {upcoming.length === 1 ? "event" : "events"} found. <Link href="/events" className="font-semibold text-accent underline">Clear filters</Link>
        </p>
      )}
      {upcoming.length === 0 ? (
        <p className="mt-8 text-lg text-muted">{filtered ? "No events match that search. Try fewer filters." : "Nothing on sale right now. Check back soon."}</p>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {upcoming.map((e) => <EventCard key={e.id} e={e} />)}
        </div>
      )}
    </div>
  );
}
