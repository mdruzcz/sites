import type { Metadata } from "next";
import Link from "next/link";
import { eventStats, ownedEvent, salesByDay, salesByType } from "@/lib/organizer";
import { money } from "@/lib/fees";
import { ActionButton } from "@/components/dashboard/action-form";
import { publishAction } from "../../actions";

export const metadata: Metadata = { title: "Event overview", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function OverviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { event } = await ownedEvent(id);
  const [stats, byType, byDay] = await Promise.all([eventStats(event.id), salesByType(event.id), salesByDay(event.id, event.timezone)]);
  const maxDay = Math.max(1, ...byDay.map((d) => d.cents));
  const live = event.status === "published";
  const tiles: [string, string, string?][] = [
    ["Tickets sold", String(stats.tickets), `${stats.orders} order${stats.orders === 1 ? "" : "s"}`],
    ["Gross sales", money(stats.gross), stats.tax ? `includes ${money(stats.tax)} HST` : undefined],
    ["Ticketbarn fees", money(stats.platform), "$1 per paid ticket"],
    ["Card processing", money(stats.processing), "2.9% + 30 cents per order"],
    ["Your payout", money(stats.payout), event.fee_mode === "pass" ? "buyers pay the fees" : "fees come out of your share"],
    ["Checked in", `${stats.checked_in} / ${stats.tickets}`],
  ];
  return (
    <div className="grid gap-6">
      <section className="card flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <h2 className="text-lg font-bold">{live ? "This event is on sale" : "This event is a draft"}</h2>
          <p className="text-sm text-muted">{live ? "Anyone with the link can buy tickets." : "Only you can see it. Publish when the tickets and dates are ready."}</p>
        </div>
        <ActionButton action={publishAction} fields={{ event_id: event.id, to: live ? "draft" : "published" }} label={live ? "Unpublish" : "Publish event"} busy="Saving..." className={live ? "btn btn-ghost" : "btn"} confirm={live ? "Stop selling?" : undefined} />
      </section>

      <section aria-label="Sales totals" className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {tiles.map(([label, value, note]) => (
          <div key={label} className="card p-4">
            <p className="text-sm text-muted">{label}</p>
            <p className="font-display text-2xl font-extrabold">{value}</p>
            {note && <p className="text-xs text-muted">{note}</p>}
          </div>
        ))}
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="card p-5">
          <h2 className="text-lg font-bold">Sales by ticket type</h2>
          {byType.length === 0 ? (
            <p className="mt-2 text-sm text-muted">No ticket types yet. <Link className="font-semibold text-accent underline" href={`/dashboard/events/${event.id}/tickets`}>Add tickets</Link></p>
          ) : (
            <table className="mt-3 w-full text-sm">
              <thead><tr className="text-left text-muted"><th className="py-1 font-semibold">Ticket</th><th className="py-1 text-right font-semibold">Sold</th><th className="py-1 text-right font-semibold">Sales</th></tr></thead>
              <tbody>
                {byType.map((t) => (
                  <tr key={t.name} className="border-t border-line"><td className="py-2">{t.name}</td><td className="py-2 text-right font-semibold">{t.qty}</td><td className="py-2 text-right">{money(t.cents)}</td></tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="card p-5">
          <h2 className="text-lg font-bold">Sales in the last 14 days</h2>
          <ol className="mt-4 flex h-40 items-end gap-1" aria-label="Daily sales, oldest first">
            {byDay.map((d) => (
              <li key={d.day} className="flex h-full flex-1 flex-col justify-end" title={`${d.day}: ${money(d.cents)} from ${d.orders} orders`}>
                <span className="sr-only">{d.day}: {money(d.cents)}</span>
                <span aria-hidden="true" className="block rounded-t bg-accent" style={{ height: `${Math.max(d.cents ? 4 : 1, (d.cents / maxDay) * 100)}%`, opacity: d.cents ? 1 : 0.2 }} />
              </li>
            ))}
          </ol>
          <div className="mt-1 flex justify-between text-xs text-muted"><span>{byDay[0].day.slice(5)}</span><span>today</span></div>
          <p className="mt-2 text-sm text-muted">Total: {money(byDay.reduce((s, d) => s + d.cents, 0))}</p>
        </section>
      </div>
    </div>
  );
}
