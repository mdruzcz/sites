import type { Metadata } from "next";
import Link from "next/link";
import { requireOrganizer } from "@/lib/auth";
import { q } from "@/lib/db";
import { staffEventIds, type StaffMember } from "@/lib/staff";
import { fmtDateTime } from "@/lib/util";
import { ActionButton, ActionForm } from "@/components/dashboard/action-form";
import { TeamMemberFields } from "@/components/dashboard/team-member-fields";
import { addStaffAction, removeStaffAction, resendInviteAction, toggleStaffAction, updateStaffAction } from "./actions";

export const metadata: Metadata = { title: "Team", robots: { index: false } };
export const dynamic = "force-dynamic";

const TZ = "America/Toronto";
const CHIP = { invited: "bg-warn/10 text-warn", active: "bg-ok/10 text-ok", deactivated: "bg-line text-muted" } as const;
const LABEL = { invited: "Invited", active: "Active", deactivated: "Turned off" } as const;

export default async function TeamPage() {
  const org = await requireOrganizer();
  const [members, events] = await Promise.all([
    q<StaffMember>("select * from ticketbarn_staff where organizer_id = $1 order by active desc, name", [org.id]),
    q<{ id: string; title: string; status: string }>("select id, title, status from ticketbarn_events where organizer_id = $1 and status <> 'archived' order by created_at desc", [org.id]),
  ]);
  const titles = new Map(events.map((e) => [e.id, e.title]));

  return (
    <div className="wrap max-w-4xl py-8">
      <Link href="/dashboard" className="inline-block py-2 text-sm font-semibold text-accent">&larr; Dashboard</Link>
      <p className="eyebrow">Gate and box office</p>
      <h1 className="mt-1 text-3xl font-extrabold">Your team</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Give each person at the gate their own sign-in. They use their own phone, see only the events you give them, and every ticket they scan or sell is recorded under their name.
      </p>
      <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
        <li className="card p-4"><strong>Gate</strong> scan tickets with the phone camera, type a code or find a guest by name. They see how many are in tonight, nothing else.</li>
        <li className="card p-4"><strong>Box office</strong> also sell at the gate: cash, your own card terminal, or the guest pays on their phone. They see only their own shift totals.</li>
        <li className="card p-4"><strong>Neither</strong> can see your revenue, online sales, buyer lists, exports, payouts, settings or anyone else&apos;s numbers.</li>
      </ul>

      <section className="mt-8">
        <h2 className="text-lg font-bold">Team members</h2>
        {members.length === 0 ? (
          <p className="mt-2 text-muted">No one yet. Add your first team member below. Until then, the scanning link on each event&apos;s Door tab still works.</p>
        ) : (
          <ul className="mt-3 grid gap-3">
            {members.map((m) => {
              const state = !m.active ? "deactivated" : m.password_hash ? "active" : "invited";
              const ids = staffEventIds(m.event_ids);
              const where = m.all_events ? "All events" : ids.map((id) => titles.get(id) ?? "A removed event").join(", ") || "No events";
              return (
                <li key={m.id} className="card p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-bold">{m.name} <span className={`chip ml-1 ${CHIP[state]}`}>{LABEL[state]}</span></p>
                      <p className="break-all text-sm text-muted">{m.email}</p>
                      <p className="mt-1 text-sm">
                        {m.role === "box_office" ? `Box office${m.can_comp ? ", can give comps" : ""}` : "Gate"}. {where}.
                      </p>
                      <p className="text-xs text-muted">{m.last_seen_at ? `Last seen ${fmtDateTime(m.last_seen_at, TZ)}` : state === "invited" ? "Has not set a password yet" : "Not signed in yet"}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {m.active && <ActionButton action={resendInviteAction} fields={{ id: m.id }} label={state === "invited" ? "Resend invite" : "Send password link"} busy="Sending..." />}
                      <ActionButton action={toggleStaffAction} fields={{ id: m.id }} label={m.active ? "Turn off access" : "Turn access back on"} busy="Saving..." />
                      <ActionButton action={removeStaffAction} fields={{ id: m.id }} label="Remove" busy="Removing..." confirm={`Remove ${m.name}?`} />
                    </div>
                  </div>
                  <details className="mt-3 border-t border-line pt-2">
                    <summary className="min-h-[44px] cursor-pointer py-2 text-sm font-semibold">Change role or events</summary>
                    <ActionForm action={updateStaffAction} submit="Save changes" busy="Saving..." className="mt-2 grid gap-4">
                      <input type="hidden" name="id" value={m.id} />
                      <TeamMemberFields idPrefix={`ev-${m.id}`} events={events} role={m.role} canComp={m.can_comp} allEvents={m.all_events} eventIds={ids} />
                    </ActionForm>
                  </details>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="card mt-8 p-5">
        <h2 className="text-lg font-bold">Add a team member</h2>
        <p className="mb-4 mt-1 text-sm text-muted">We email them a link to choose a password. The link lasts 7 days and works once.</p>
        <ActionForm action={addStaffAction} submit="Send invite" busy="Sending..." className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="tm-name">Name</label><input className="field" id="tm-name" name="name" required maxLength={120} autoComplete="off" /></div>
            <div><label className="label" htmlFor="tm-email">Email</label><input className="field" id="tm-email" name="email" type="email" inputMode="email" required maxLength={200} autoComplete="off" /></div>
          </div>
          <TeamMemberFields idPrefix="new" events={events} />
        </ActionForm>
      </section>
    </div>
  );
}
