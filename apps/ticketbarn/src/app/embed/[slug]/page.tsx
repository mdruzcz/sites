import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getEventBySlug, getSessions, stillSelling, typeRemaining } from "@/lib/store";
import { BookingWidget } from "@/components/booking-widget";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Tickets", description: "Embedded Ticketbarn ticket widget for an organizer's own website.", robots: { index: false } };

/** The booking widget on its own, for an <iframe> on the organizer's website. Checkout continues on ticketbarn.ca. */
export default async function EmbedPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ ref?: string }> }) {
  const data = await getEventBySlug((await params).slug);
  if (!data || data.event.status !== "published") notFound();
  const { event } = data;
  const types = stillSelling(data.types);
  const sessions = await getSessions(event.id);
  const initialLeft = await typeRemaining(event.id, sessions.length === 1 ? sessions[0].id : null, types);
  const ref = (await searchParams).ref;
  return (
    <div className="mx-auto max-w-xl p-2">
      <BookingWidget
        embed eventId={event.id} tz={event.timezone} feeMode={event.fee_mode} taxBp={event.tax_bp} initialLeft={initialLeft}
        source={ref && /^[a-z0-9_-]{1,40}$/i.test(ref) ? ref.toLowerCase() : "embed"}
        types={types.map((t) => ({ id: t.id, name: t.name, description: t.description, kind: t.kind, priceCents: t.price_cents, admits: t.admits, maxPerOrder: t.max_per_order, salesStart: t.sales_start ? new Date(t.sales_start).toISOString() : null, salesEnd: t.sales_end ? new Date(t.sales_end).toISOString() : null }))}
        sessions={sessions.map((s) => ({ id: s.id, startsAt: new Date(s.starts_at).toISOString(), remaining: s.remaining, capacity: s.capacity }))}
      />
      <p className="mt-2 text-center text-xs text-muted">Tickets by <a className="underline" href={siteUrl()} target="_blank" rel="noopener noreferrer">Ticketbarn</a></p>
    </div>
  );
}
