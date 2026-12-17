import type { Metadata } from "next";
import Link from "next/link";
import { listOrders, ownedEvent } from "@/lib/organizer";
import { money } from "@/lib/fees";
import { fmtDateTime } from "@/lib/util";

export const metadata: Metadata = { title: "Orders", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function OrdersPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ q?: string }> }) {
  const { id } = await params;
  const search = ((await searchParams).q ?? "").slice(0, 80);
  const { event } = await ownedEvent(id);
  const orders = await listOrders(event.id, search);
  const base = `/dashboard/events/${event.id}`;
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <form className="flex w-full max-w-md gap-2" role="search">
          <div className="flex-1">
            <label className="label" htmlFor="q">Search by name, email or order number</label>
            <input className="field" id="q" name="q" type="search" defaultValue={search} />
          </div>
          <button className="btn self-end" type="submit">Search</button>
        </form>
        <a className="btn btn-ghost" href={`/api/dashboard/events/${event.id}/attendees`} download>Download attendee list (CSV)</a>
      </div>
      {orders.length === 0 ? (
        <p className="text-muted">{search ? "No orders match that search." : "No orders yet. They will show here as soon as someone buys."}</p>
      ) : (
        <ul className="grid gap-2">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`${base}/orders/${o.ref}`} className="card flex min-h-[56px] flex-wrap items-center justify-between gap-x-4 gap-y-1 p-4 hover:border-ink-soft">
                <span>
                  <span className="font-bold">{o.buyer_name || "(no name)"}</span>
                  <span className="ml-2 text-sm text-muted">{o.ref}</span>
                  <span className="block text-sm text-muted">{o.buyer_email} · {fmtDateTime(o.paid_at ?? o.created_at, event.timezone)}</span>
                </span>
                <span className="flex items-center gap-3">
                  {o.status === "refunded" && <span className="chip bg-line text-muted">Refunded</span>}
                  <span className="text-sm">{o.tickets} ticket{o.tickets === 1 ? "" : "s"}</span>
                  <span className="font-display text-lg font-extrabold">{money(o.total_cents)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {orders.length === 300 && <p className="text-sm text-muted">Showing the newest 300 orders. Search to find older ones.</p>}
    </div>
  );
}
