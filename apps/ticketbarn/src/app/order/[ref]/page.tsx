import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrder, getSessions, beforeMoveCutoff } from "@/lib/store";
import { Reschedule } from "@/components/reschedule";
import { SendTicket } from "@/components/send-ticket";
import { money } from "@/lib/fees";
import { fmtDate, fmtTime } from "@/lib/util";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your Tickets", description: "Your Ticketbarn order and mobile tickets.", robots: { index: false } };

function gcal(title: string, start: Date, end: Date, where: string): string {
  const f = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${f(start)}/${f(end)}&location=${encodeURIComponent(where)}`;
}

export default async function OrderPage({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ t?: string }> }) {
  const { ref } = await params;
  const { t } = await searchParams;
  const view = t ? await getOrder(ref, t) : null;
  if (!view) notFound();
  const { order, items, tickets, event, organizer, session } = view;
  const tz = event.timezone;
  const place = [event.venue_name, event.address, event.city].filter(Boolean).join(", ");

  if (order.status === "pending") {
    return (
      <div className="wrap py-16 max-w-xl text-center">
        <h1 className="text-3xl font-extrabold">Finishing your payment...</h1>
        <p className="mt-3 text-ink-soft">This can take a few seconds. Refresh this page in a moment. If you have not paid yet, <Link className="underline text-accent font-semibold" href={`/checkout/${order.ref}?t=${order.access_token}`}>go back to checkout</Link>.</p>
      </div>
    );
  }
  const refunded = order.status === "refunded";
  const used = tickets.some((x) => x.session_id && x.checkin_count > 0);
  const canMove = order.status === "paid" && session && !used && beforeMoveCutoff(session.starts_at);
  const others = canMove ? await getSessions(event.id) : [];
  const seats = items.reduce((s, i) => s + (i.kind === "timed" ? i.qty * i.admits : 0), 0);

  return (
    <div className="wrap py-8 max-w-3xl">
      {order.status === "paid" ? (
        <div className="rounded-2xl bg-ok text-white p-5 sm:p-6">
          <p className="font-display text-2xl sm:text-3xl font-extrabold">You&apos;re in, {order.buyer_name.split(" ")[0]}!</p>
          <p className="mt-1 text-white/90">We emailed these tickets to {order.buyer_email}. Show the QR codes at the gate, on your phone or printed.</p>
        </div>
      ) : (
        <div className="rounded-2xl bg-ink text-white p-5"><p className="font-display text-2xl font-extrabold">{refunded ? "This order was refunded" : "This order is not active"}</p><p className="text-white/80 mt-1">The tickets below are no longer valid.</p></div>
      )}

      <div className="card p-5 mt-5">
        <p className="text-sm text-muted">{organizer.name}</p>
        <h1 className="text-3xl font-extrabold">{event.title}</h1>
        <p className="mt-2 text-lg font-bold text-accent">{session ? `${fmtDate(session.starts_at, tz)} at ${fmtTime(session.starts_at, tz)}` : "Valid all season"}</p>
        <p className="text-ink-soft">{place}</p>
        <div className="mt-4 flex flex-wrap gap-2 print:hidden">
          {session && <a className="btn btn-ghost w-full sm:w-auto" target="_blank" rel="noopener noreferrer" href={gcal(event.title, new Date(session.starts_at), new Date(session.ends_at ?? new Date(session.starts_at).getTime() + 3600000), place)}>Add to calendar</a>}
          <a className="btn btn-ghost w-full sm:w-auto" target="_blank" rel="noopener noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`}>Directions</a>
          {canMove && session && (
            <Reschedule orderRef={order.ref} token={order.access_token} tz={tz} currentId={session.id} seats={seats} sessions={others.map((s) => ({ id: s.id, startsAt: new Date(s.starts_at).toISOString(), remaining: s.remaining }))} />
          )}
        </div>
      </div>

      <h2 className="text-2xl font-bold mt-8">{tickets.length} ticket{tickets.length === 1 ? "" : "s"}</h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {tickets.map((tk, i) => (
          <li key={tk.id} className={`card overflow-hidden ${order.status !== "paid" ? "opacity-50" : ""}`}>
            <div className="bg-accent text-white px-4 py-2 flex justify-between text-sm font-bold"><span>{tk.type_name}</span><span>{i + 1} of {tickets.length}</span></div>
            <div className="p-4 flex gap-4 items-center">
              <Image src={`/api/qr/${tk.code}.svg`} alt={`QR code for ${tk.type_name} ticket ${tk.code}, ${event.title} in ${event.city}`} width={132} height={132} unoptimized loading="eager" className="rounded-lg border border-line" />
              <div className="min-w-0">
                <p className="font-bold">{tk.admits > 1 ? `Admits ${tk.admits}` : tk.kind === "pass" ? "Season pass" : tk.kind === "addon" ? "Add-on" : "Admits one"}</p>
                <p className="text-sm text-muted">{tk.session_id && session ? `${fmtDate(session.starts_at, tz, false)}, ${fmtTime(session.starts_at, tz)}` : "Any open night"}</p>
                <p className="font-mono text-sm mt-2 tracking-wider">{tk.code}</p>
                {tk.checkin_count > 0 && <p className="chip mt-2">Scanned</p>}
                {tk.holder_name && <p className="text-sm text-muted">Sent to {tk.holder_name}</p>}
                <Link href={`/t/${tk.code}`} className="block text-sm underline text-accent font-semibold py-2 print:hidden">Open this ticket</Link>
                {order.status === "paid" && tk.checkin_count === 0 && <SendTicket code={tk.code} token={order.access_token} />}
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="card p-5 mt-8">
        <h2 className="text-lg font-bold">Receipt</h2>
        <dl className="mt-3 text-sm grid grid-cols-[1fr_auto] gap-y-1.5">
          {items.map((i) => (<div key={i.id} className="contents"><dt>{i.qty} × {i.name}</dt><dd className="tabular-nums">{money(i.qty * i.unit_price_cents)}</dd></div>))}
          {order.discount_cents > 0 && (<><dt className="text-ok">Discount ({order.promo_code})</dt><dd className="tabular-nums text-ok">-{money(order.discount_cents)}</dd></>)}
          {order.tax_cents > 0 && (<><dt>HST</dt><dd className="tabular-nums">{money(order.tax_cents)}</dd></>)}
          {order.buyer_fee_cents > 0 && (<><dt>Service fee</dt><dd className="tabular-nums">{money(order.buyer_fee_cents)}</dd></>)}
          <dt className="font-bold pt-2 border-t border-line">Total paid</dt><dd className="font-bold pt-2 border-t border-line tabular-nums">{money(order.total_cents)} CAD</dd>
        </dl>
        <p className="mt-3 text-xs text-muted">Order {order.ref}{order.paid_at ? `, paid ${fmtDate(order.paid_at, tz, false)}` : ""}. {event.refund_policy}</p>
      </div>
      <p className="mt-6 text-sm text-muted">Questions about the event? Contact {organizer.name}{organizer.contact_email ? ` at ${organizer.contact_email}` : ""}.</p>
    </div>
  );
}
