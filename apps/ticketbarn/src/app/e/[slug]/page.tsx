import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countVisit, getEventBySlug, getSessions, stillSelling, typeRemaining } from "@/lib/store";
import { listMedia } from "@/lib/media";
import { Gallery } from "@/components/gallery";
import { currentOrganizer } from "@/lib/auth";
import { EventArt } from "@/components/event-art";
import { BookingWidget } from "@/components/booking-widget";
import { fmtDate, fmtTime } from "@/lib/util";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ ref?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await getEventBySlug((await params).slug);
  if (!data) return { title: "Event not found" };
  const { event } = data;
  const title = `${event.title} Tickets${event.city ? ` in ${event.city}` : ""}`.slice(0, 58);
  const description = `${event.tagline || event.title} Tickets for ${event.venue_name}${event.city ? `, ${event.city}` : ""} on Ticketbarn. Clear prices, instant mobile tickets.`.slice(0, 160);
  return {
    title, description, alternates: { canonical: `/e/${event.slug}` },
    robots: event.status === "published" && !event.hidden ? undefined : { index: false, follow: false },
    openGraph: { title, description, url: `/e/${event.slug}`, type: "website", images: event.cover_image ? [event.cover_image] : undefined },
    // Tracking links (?ref=) all point search engines at the one clean address.
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function EventPage({ params, searchParams }: Props) {
  const data = await getEventBySlug((await params).slug);
  if (!data) notFound();
  const { event, organizer } = data;
  // An early-bird price that has finished simply disappears; one that has not started yet shows as "Soon".
  const types = stillSelling(data.types);
  const ref = (await searchParams).ref;
  const source = ref && /^[a-z0-9_-]{1,40}$/i.test(ref) ? ref.toLowerCase() : null;
  if (source) await countVisit(event.id, source);
  const photos = await listMedia(event.id);
  const gallery = photos.filter((m) => m.url !== event.cover_image);
  if (event.status !== "published") {
    const me = await currentOrganizer();
    if (!me || me.id !== event.organizer_id) notFound();
  }
  const sessions = await getSessions(event.id);
  const initialLeft = await typeRemaining(event.id, sessions.length === 1 ? sessions[0].id : null, types);
  const tz = event.timezone;
  const first = sessions[0];
  const last = sessions[sessions.length - 1];
  const multiDay = first && last && fmtDate(first.starts_at, tz) !== fmtDate(last.starts_at, tz);
  const when = !first ? "Dates coming soon" : multiDay ? `${fmtDate(first.starts_at, tz, false)} to ${fmtDate(last.starts_at, tz, false)}` : `${fmtDate(first.starts_at, tz)}${sessions.length === 1 ? `, ${fmtTime(first.starts_at, tz)}` : ""}`;
  const place = [event.venue_name, event.address, event.city, event.province].filter(Boolean).join(", ");
  const prices = types.filter((t) => t.kind !== "addon").map((t) => t.price_cents);

  const jsonLd = {
    "@context": "https://schema.org", "@type": "Event", name: event.title, description: event.tagline || event.description.slice(0, 200),
    startDate: first ? new Date(first.starts_at).toISOString() : undefined, endDate: last ? new Date(last.ends_at ?? last.starts_at).toISOString() : undefined,
    eventStatus: "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: { "@type": "Place", name: event.venue_name, address: { "@type": "PostalAddress", streetAddress: event.address, addressLocality: event.city, addressRegion: event.province, addressCountry: "CA" } },
    organizer: { "@type": "Organization", name: organizer.name },
    offers: prices.length ? { "@type": "AggregateOffer", priceCurrency: "CAD", lowPrice: (Math.min(...prices) / 100).toFixed(2), highPrice: (Math.max(...prices) / 100).toFixed(2), url: `${siteUrl()}/e/${event.slug}`, availability: sessions.some((s) => s.remaining > 0) ? "https://schema.org/InStock" : "https://schema.org/SoldOut" } : undefined,
  };
  const faqLd = event.faqs.length ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: event.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) } : null;

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />}
      {event.status !== "published" && <p className="bg-gold text-ink text-center font-bold text-sm py-2">Draft preview. Only you can see this page until you publish it.</p>}

      <div className={`relative overflow-hidden ${event.cover_image ? "h-64 sm:h-[26rem]" : "h-56 sm:h-80"}`}>
        {event.cover_image ? (
          <Image src={event.cover_image} alt={`${event.title} at ${event.venue_name} in ${event.city}, ${event.province}`} fill priority sizes="100vw" placeholder={event.cover_blur ? "blur" : "empty"} blurDataURL={event.cover_blur || undefined} className="object-cover" />
        ) : (
          <EventArt theme={event.theme} className="w-full h-full" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
      </div>

      <div className="wrap -mt-20 sm:-mt-24 relative">
        <div className="grid gap-x-8 gap-y-6 lg:grid-cols-[1fr_420px] items-start">
            <header className="card p-5 sm:p-7 lg:col-start-1 lg:row-start-1">
              <span className="chip">{event.category}</span>
              <h1 className="text-4xl sm:text-5xl font-extrabold mt-3">{event.title}</h1>
              {event.tagline && <p className="mt-3 text-lg text-ink-soft">{event.tagline}</p>}
              <dl className="mt-5 grid gap-3 sm:grid-cols-2 text-sm">
                <div><dt className="font-bold text-muted uppercase text-xs tracking-wider">When</dt><dd className="font-semibold text-base">{when}</dd></div>
                <div><dt className="font-bold text-muted uppercase text-xs tracking-wider">Where</dt><dd className="font-semibold text-base">{event.venue_name}{event.city ? `, ${event.city}` : ""}</dd></div>
              </dl>
              <p className="mt-4 text-sm text-muted">Presented by <Link href={`/o/${organizer.slug}`} className="font-bold text-ink underline decoration-line underline-offset-4 hover:text-accent">{organizer.name}</Link></p>
              <a href="#tickets" className="btn w-full mt-4 lg:hidden">Get tickets</a>
            </header>

          <div className="lg:col-start-1 lg:row-start-2">
            <section>
              <h2 className="text-2xl font-bold">About this event</h2>
              <div className="prose-tb mt-3 text-ink-soft text-[1.05rem]">
                {event.description.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}
              </div>
            </section>

            {gallery.length > 0 && (
              <section className="mt-8">
                <h2 className="text-2xl font-bold">Photos</h2>
                <Gallery photos={gallery.map((m) => ({ id: m.id, url: m.url, blur: m.blur, alt: m.alt, width: m.width, height: m.height }))} />
              </section>
            )}

            {event.important_info && (
              <section className="mt-8">
                <h2 className="text-2xl font-bold">Good to know</h2>
                <ul className="mt-3 grid gap-2">
                  {event.important_info.split("\n").filter(Boolean).map((l, i) => (
                    <li key={i} className="flex gap-2.5"><span className="text-accent font-bold" aria-hidden="true">✓</span><span className="text-ink-soft">{l}</span></li>
                  ))}
                </ul>
              </section>
            )}

            {event.refund_policy && (
              <section className="mt-8 card p-5 bg-accent-soft border-transparent">
                <h2 className="text-lg font-bold">Refunds and changes</h2>
                <p className="mt-1 text-ink-soft">{event.refund_policy}</p>
              </section>
            )}

            <section className="mt-8">
              <h2 className="text-2xl font-bold">Getting there</h2>
              <p className="mt-2 text-ink-soft">{place}</p>
              <a className="btn btn-ghost mt-3" target="_blank" rel="noopener noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`}>Open in Maps</a>
            </section>

            {event.faqs.length > 0 && (
              <section className="mt-8">
                <h2 className="text-2xl font-bold">Questions</h2>
                <div className="mt-3 grid gap-2">
                  {event.faqs.map((f) => (
                    <details key={f.q} className="card p-4 group">
                      <summary className="font-bold cursor-pointer list-none flex justify-between gap-4 min-h-[28px]">{f.q}<span className="text-accent group-open:rotate-45 transition-transform text-xl leading-none">+</span></summary>
                      <p className="mt-2 text-ink-soft">{f.a}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            <section className="mt-8 text-sm text-muted">
              <p>Questions about the event? Contact {organizer.name}{organizer.contact_email ? <> at <a className="underline" href={`mailto:${organizer.contact_email}`}>{organizer.contact_email}</a></> : null}{organizer.contact_phone ? <> or <a className="underline" href={`tel:${organizer.contact_phone}`}>{organizer.contact_phone}</a></> : null}.</p>
              <p className="mt-1">Already booked? <Link href="/find-tickets" className="underline">Find my tickets</Link></p>
            </section>
          </div>

          <aside className="lg:sticky lg:top-20 lg:col-start-2 lg:row-start-1 lg:row-span-2 row-start-2">
            <BookingWidget
              eventId={event.id} tz={tz} feeMode={event.fee_mode} taxBp={event.tax_bp} initialLeft={initialLeft} source={source}
              types={types.map((t) => ({ id: t.id, name: t.name, description: t.description, kind: t.kind, priceCents: t.price_cents, admits: t.admits, maxPerOrder: t.max_per_order, salesStart: t.sales_start ? new Date(t.sales_start).toISOString() : null, salesEnd: t.sales_end ? new Date(t.sales_end).toISOString() : null }))}
              sessions={sessions.map((s) => ({ id: s.id, startsAt: new Date(s.starts_at).toISOString(), remaining: s.remaining, capacity: s.capacity }))}
            />
          </aside>
        </div>
      </div>
    </article>
  );
}
