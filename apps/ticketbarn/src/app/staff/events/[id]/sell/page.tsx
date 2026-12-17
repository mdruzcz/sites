import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { doorSessions } from "@/lib/boxoffice";
import { money } from "@/lib/fees";
import { canSell, requireStaff, staffCanWork, staffShift } from "@/lib/staff";
import { getTicketTypes, typeRemaining } from "@/lib/store";
import { fmtDate, fmtTime } from "@/lib/util";
import { BoxOfficeForm, type PayId } from "@/components/dashboard/box-office-form";
import { staffCheckInAction, staffEmailAction, staffPhoneCancel, staffPhoneStatus, staffSaleAction } from "./actions";

export const metadata: Metadata = { title: "Sell tickets", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function StaffSellPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ session?: string }> }) {
  const { id } = await params;
  const { session } = await searchParams;
  const staff = await requireStaff();
  // Gate staff get the same "not found" as anyone else: there is no selling screen for them.
  if (!canSell(staff)) notFound();
  const event = await staffCanWork(staff, id);
  if (!event) notFound();

  const { sessions, defaultId } = await doorSessions(event);
  const sessionId = sessions.some((s) => s.id === session) ? session! : defaultId;
  const types = await getTicketTypes(event.id, true);
  const left = await typeRemaining(event.id, sessionId, types);
  const sellable = types.filter((t) => t.kind === "pass" || sessionId);
  const shift = await staffShift(staff, event);
  const payments: PayId[] = ["cash", "terminal", "phone", ...(staff.can_comp ? (["comp"] as PayId[]) : [])];
  const tiles: [string, string, string][] = [
    ["Sales", String(shift.count), shift.phone.sales ? `${shift.phone.sales} paid on their phone` : "today"],
    ["Cash collected", money(shift.cash.cents), `${shift.cash.sales} sale${shift.cash.sales === 1 ? "" : "s"}`],
    ["Card terminal", money(shift.terminal.cents), `${shift.terminal.sales} sale${shift.terminal.sales === 1 ? "" : "s"}`],
    ["Comps", `${shift.comps.tickets}`, `ticket${shift.comps.tickets === 1 ? "" : "s"}`],
  ];

  return (
    <div className="wrap max-w-3xl py-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <Link href="/staff" className="inline-flex min-h-[44px] items-center font-semibold text-accent">&larr; My events</Link>
        <Link href={`/staff/events/${event.id}/scan`} className="inline-flex min-h-[44px] items-center font-semibold text-accent">Open the scanner</Link>
      </div>
      <p className="eyebrow mt-2">Box office</p>
      <h1 className="text-2xl font-extrabold sm:text-3xl">{event.title}</h1>

      <section className="mt-5" aria-labelledby="shift">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="shift" className="text-lg font-bold">Your shift today</h2>
          <Link href={`/staff/events/${event.id}/sell/close-out`} className="inline-flex min-h-[44px] items-center font-semibold text-accent underline">Close out my shift</Link>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {tiles.map(([label, value, note]) => (
            <div key={label} className="card p-3">
              <p className="text-sm text-muted">{label}</p>
              <p className="font-display text-2xl font-extrabold tabular-nums">{value}</p>
              <p className="text-xs text-muted">{note}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="mb-3 text-lg font-bold">New sale</h2>
        {types.length > 0 && sellable.length < types.length && (
          <p className="mb-4 rounded-xl bg-warn/10 p-3 text-sm font-semibold text-warn">There are no dates today or later, so only passes can be sold.</p>
        )}
        <BoxOfficeForm
          key={sessionId ?? "none"}
          eventId={event.id}
          basePath={`/staff/events/${event.id}/sell`}
          sessionId={sessionId}
          sessions={sessions.map((s) => ({ id: s.id, label: `${fmtDate(s.starts_at, event.timezone, false)}, ${fmtTime(s.starts_at, event.timezone)}${s.label ? ` (${s.label})` : ""}`, remaining: s.remaining }))}
          types={sellable.map((t) => ({ id: t.id, name: t.name, kind: t.kind, priceCents: t.price_cents, admits: t.admits, remaining: left[t.id] ?? 0 }))}
          taxBp={event.tax_bp}
          sellAction={staffSaleAction}
          checkInAction={staffCheckInAction}
          payments={payments}
          emailAction={staffEmailAction}
          phoneStatus={staffPhoneStatus}
          phoneCancel={staffPhoneCancel}
        />
      </section>
    </div>
  );
}
