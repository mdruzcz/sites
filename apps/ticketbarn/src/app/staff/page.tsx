import type { Metadata } from "next";
import Link from "next/link";
import { canSell, requireStaff, staffEvents } from "@/lib/staff";
import { fmtDate, fmtTime } from "@/lib/util";
import { staffLogoutAction } from "./actions";

export const metadata: Metadata = { title: "My events", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function StaffHome() {
  const staff = await requireStaff();
  const events = await staffEvents(staff);
  const sells = canSell(staff);
  return (
    <div className="wrap max-w-xl py-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">{staff.role === "box_office" ? "Box office" : "Gate staff"}</p>
          <h1 className="mt-1 text-3xl font-extrabold">Hi {staff.name.split(" ")[0]}.</h1>
          <p className="text-lg text-muted">{staff.organizer_name}</p>
        </div>
        <form action={staffLogoutAction}>
          <button className="btn btn-ghost !min-h-[48px]" type="submit">Sign out</button>
        </form>
      </div>

      {events.length === 0 ? (
        <div className="card mt-6 p-6">
          <p className="font-bold">No events to work right now.</p>
          <p className="mt-1 text-muted">When {staff.organizer_name} puts you on an event that is on sale, it will show up here.</p>
        </div>
      ) : (
        <ul className="mt-6 grid gap-4">
          {events.map((e) => (
            <li key={e.id} className={`card p-5 ${e.today ? "border-2 !border-accent" : ""}`}>
              {e.today && <p className="chip bg-accent-soft text-accent">Today</p>}
              <h2 className="mt-1 text-xl font-extrabold">{e.title}</h2>
              <p className="text-sm text-muted">
                {[e.venue_name, e.city].filter(Boolean).join(", ")}
                {e.next_at ? `. Next: ${fmtDate(e.next_at, e.timezone, false)}, ${fmtTime(e.next_at, e.timezone)}` : ". Season passes"}
              </p>
              <div className={`mt-4 grid gap-3 ${sells ? "grid-cols-2" : ""}`}>
                <Link href={`/staff/events/${e.id}/scan`} className="btn !min-h-[56px] text-lg">Scan tickets</Link>
                {sells && <Link href={`/staff/events/${e.id}/sell`} className="btn btn-gold !min-h-[56px] text-lg">Sell tickets</Link>}
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-8 text-sm text-muted">
        Tip: the scanner keeps working without signal. Open it once at the gate while you still have a connection so it can save today&apos;s ticket list.
      </p>
    </div>
  );
}
