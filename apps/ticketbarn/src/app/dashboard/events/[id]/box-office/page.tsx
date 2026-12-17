import type { Metadata } from "next";
import { ownedEvent } from "@/lib/organizer";
import Link from "next/link";
import { doorSessions, doorTotals, recentDoorSales, teamDay } from "@/lib/boxoffice";
import { getTicketTypes, typeRemaining } from "@/lib/store";
import { BOX_OFFICE_FEE_CENTS, money } from "@/lib/fees";
import { fmtDate, fmtTime } from "@/lib/util";
import { BoxOfficeForm } from "@/components/dashboard/box-office-form";
import { checkInSaleAction, doorSaleAction, emailSaleAction, phoneCancelAction, phoneStatusAction } from "./actions";

export const metadata: Metadata = { title: "Box office", robots: { index: false } };
export const dynamic = "force-dynamic";

const PAID_BY: Record<string, string> = { cash: "Cash", terminal: "Card terminal", comp: "Complimentary" };
const count = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

export default async function BoxOfficePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ session?: string }> }) {
  const { id } = await params;
  const { session } = await searchParams;
  const { event } = await ownedEvent(id);
  const { sessions, defaultId } = await doorSessions(event);
  const sessionId = sessions.some((s) => s.id === session) ? session! : defaultId;
  const types = await getTicketTypes(event.id, true);
  const left = await typeRemaining(event.id, sessionId, types);
  const [totals, recent, team] = [await doorTotals(event), await recentDoorSales(event), await teamDay(event)];
  // Timed tickets need a date. Without one today or later, only passes can be sold here.
  const sellable = types.filter((t) => t.kind === "pass" || sessionId);
  const cards: [string, { tickets: number; cents: number; sales: number }, boolean][] = [["Cash today", totals.cash, true], ["Card terminal today", totals.terminal, true], ["Comps today", totals.comp, false]];
  return (
    <div className="grid max-w-4xl gap-6">
      <div className="grid gap-3 sm:grid-cols-3">
        {cards.map(([label, t, showMoney]) => (
          <div key={label} className="card p-4">
            <p className="text-sm text-muted">{label}</p>
            <p className="font-display text-2xl font-extrabold tabular-nums">{showMoney ? money(t.cents) : `${t.tickets} ticket${t.tickets === 1 ? "" : "s"}`}</p>
            <p className="text-xs text-muted">{showMoney ? `${t.tickets} ticket${t.tickets === 1 ? "" : "s"} in ${t.sales} sale${t.sales === 1 ? "" : "s"}` : `${t.sales} time${t.sales === 1 ? "" : "s"}`}</p>
          </div>
        ))}
      </div>

      <section>
        <h2 className="text-lg font-bold">Sell at the door</h2>
        <p className="mb-4 text-sm text-muted">
          Tickets sold here come out of the same capacity as online sales, so you cannot oversell a time slot. You keep door money yourself.
          {BOX_OFFICE_FEE_CENTS > 0 ? ` Ticketbarn charges ${money(BOX_OFFICE_FEE_CENTS)} per paid door ticket.` : " Ticketbarn charges nothing on door sales or comps."}
        </p>
        {types.length > 0 && sellable.length < types.length && (
          <p className="mb-4 rounded-xl bg-warn/10 p-3 text-sm font-semibold text-warn">There are no dates today or later, so only passes can be sold. Add a date on the Dates tab.</p>
        )}
        <BoxOfficeForm
          key={sessionId ?? "none"}
          eventId={event.id}
          basePath={`/dashboard/events/${event.id}/box-office`}
          sessionId={sessionId}
          sessions={sessions.map((s) => ({ id: s.id, label: `${fmtDate(s.starts_at, event.timezone, false)}, ${fmtTime(s.starts_at, event.timezone)}${s.label ? ` (${s.label})` : ""}`, remaining: s.remaining }))}
          types={sellable.map((t) => ({ id: t.id, name: t.name, kind: t.kind, priceCents: t.price_cents, admits: t.admits, remaining: left[t.id] ?? 0 }))}
          taxBp={event.tax_bp}
          sellAction={doorSaleAction}
          checkInAction={checkInSaleAction}
          payments={["cash", "terminal", "phone", "comp"]}
          emailAction={emailSaleAction}
          phoneStatus={phoneStatusAction}
          phoneCancel={phoneCancelAction}
        />
      </section>

      <section>
        <h2 className="text-lg font-bold">Today by team member</h2>
        <p className="mt-1 text-sm text-muted">Cash each person should hand in at the end of the night. Phone payments go through Stripe to your weekly payout, so there is nothing to collect for those. <Link href="/dashboard/team" className="inline-block py-2 font-semibold text-accent underline">Manage your team</Link></p>
        {team.length === 0 ? (
          <p className="mt-2 text-muted">No sales at the gate yet today.</p>
        ) : (
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead><tr className="border-b border-line text-muted"><th className="py-2 pr-3 font-semibold">Who</th><th className="py-2 pr-3 font-semibold">Sales</th><th className="py-2 pr-3 font-semibold">Cash to collect</th><th className="py-2 pr-3 font-semibold">Card terminal</th><th className="py-2 pr-3 font-semibold">Comps</th><th className="py-2 font-semibold">Phone payments</th></tr></thead>
              <tbody>
                {team.map((r) => (
                  <tr key={r.staffId ?? "you"} className="border-b border-line">
                    <td className="py-2 pr-3 font-semibold">{r.who}</td>
                    <td className="py-2 pr-3 tabular-nums">{r.sales}</td>
                    <td className="py-2 pr-3 font-bold tabular-nums">{money(r.cashCents)}</td>
                    <td className="py-2 pr-3 tabular-nums">{money(r.terminalCents)}</td>
                    <td className="py-2 pr-3 tabular-nums">{count(r.compTickets, "ticket")}</td>
                    <td className="py-2 tabular-nums">{r.phoneSales ? `${count(r.phoneSales, "sale")}, ${money(r.phoneCents)}` : "None"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h2 className="text-lg font-bold">Today at the door</h2>
        {recent.length === 0 ? (
          <p className="mt-2 text-muted">No door sales yet today.</p>
        ) : (
          <ul className="mt-2 grid gap-1 text-sm">
            {recent.map((r) => (
              <li key={r.ref} className="flex flex-wrap justify-between gap-2 border-t border-line py-2">
                <span><span className="font-mono text-xs">{r.ref}</span> {fmtTime(r.paid_at, event.timezone)}, {r.tickets} ticket{r.tickets === 1 ? "" : "s"}{r.buyer_name ? `, ${r.buyer_name}` : ""}</span>
                <span className="font-semibold">{PAID_BY[r.payment_provider ?? ""] ?? "Door"}{r.channel === "comp" ? "" : ` ${money(r.total_cents)}`}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
