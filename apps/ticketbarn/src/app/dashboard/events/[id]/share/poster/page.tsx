import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { q1 } from "@/lib/db";
import { ownedEvent } from "@/lib/organizer";
import { ensureBuiltInLinks, qrDataUrl } from "@/lib/sharekit";
import { siteUrl } from "@/lib/site";
import { dayKey } from "@/lib/util";
import { SharePrintButton } from "@/components/dashboard/share-print-button";

export const metadata: Metadata = { title: "Poster", robots: { index: false } };
export const dynamic = "force-dynamic";

function day(d: Date, tz: string, withYear: boolean): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz, month: "long", day: "numeric", year: withYear ? "numeric" : undefined }).format(new Date(d));
}

export default async function PosterPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { org, event } = await ownedEvent(id);
  await ensureBuiltInLinks(event.id);
  const tz = event.timezone;
  const span = await q1<{ first: Date | null; last: Date | null }>(
    `select coalesce(min(starts_at) filter (where starts_at > now()), min(starts_at)) as first, max(starts_at) as last
     from ticketbarn_sessions where event_id = $1 and status = 'open'`,
    [event.id],
  );
  let dates = "";
  if (span?.first && span.last) {
    const sameDay = dayKey(span.first, tz) === dayKey(span.last, tz);
    const sameYear = dayKey(span.first, tz).slice(0, 4) === dayKey(span.last, tz).slice(0, 4);
    dates = sameDay ? day(span.first, tz, true) : `${day(span.first, tz, !sameYear)} to ${day(span.last, tz, true)}`;
  }
  const url = `${siteUrl()}/e/${event.slug}`;
  const qr = await qrDataUrl(`${url}?ref=poster`);
  const place = [event.venue_name, [event.city, event.province].filter(Boolean).join(", ")].filter(Boolean).join(" · ");

  return (
    <div id="tb-poster-screen" className="fixed inset-0 z-50 overflow-auto bg-white">
      {/* Print only the sheet: one letter page, nothing from the site around it. */}
      <style>{`@page { size: letter portrait; margin: 0.4in; }
@media print {
  body * { visibility: hidden !important; }
  #tb-poster, #tb-poster * { visibility: visible !important; }
  #tb-poster-screen { position: fixed !important; inset: 0 !important; overflow: visible !important; }
  #tb-poster { width: 100% !important; max-width: none !important; height: 9.9in !important; aspect-ratio: auto !important; border: 0 !important; box-shadow: none !important; margin: 0 !important; }
}`}</style>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-page px-4 py-3 print:hidden">
        <Link href={`/dashboard/events/${event.id}/share`} className="inline-flex min-h-[44px] items-center text-sm font-semibold text-accent">&larr; Back to Share</Link>
        <p className="text-sm text-muted">Prints on one letter-size page. Turn off &quot;Headers and footers&quot; in the print window for a clean edge.</p>
        <SharePrintButton />
      </div>
      <div className="p-4 sm:p-8 print:p-0">
        <div id="tb-poster" className="mx-auto flex aspect-[8.5/11] w-full max-w-[720px] flex-col items-center justify-between border border-line bg-white p-[6%] text-center text-ink shadow-lg">
          <div className="w-full">
            <p className="text-[clamp(0.7rem,1.8vw,1rem)] font-bold uppercase tracking-[0.2em] text-accent">{org.name} presents</p>
            <h1 className="mt-[3%] font-display text-[clamp(1.7rem,6.5vw,3.6rem)] font-extrabold leading-[1.05] print:text-[46pt]">{event.title}</h1>
            {dates && <p className="mt-[4%] text-[clamp(1rem,3vw,1.7rem)] font-bold print:text-[20pt]">{dates}</p>}
            {place && <p className="mt-[1%] text-[clamp(0.85rem,2.2vw,1.25rem)] text-ink-soft print:text-[15pt]">{place}</p>}
          </div>
          <div className="flex w-full flex-col items-center">
            <Image src={qr} alt={`QR code that opens the ticket page for ${event.title}`} width={900} height={900} unoptimized priority className="h-auto w-[52%] max-w-[380px] print:w-[3.9in] print:max-w-none" />
            <p className="mt-[3%] font-display text-[clamp(1.3rem,4.5vw,2.5rem)] font-extrabold print:text-[30pt]">Scan for tickets</p>
            <p className="text-[clamp(0.8rem,2vw,1.1rem)] text-ink-soft print:text-[13pt]">Point your phone camera at the square</p>
          </div>
          <div className="w-full border-t border-line pt-[3%]">
            <p className="break-all text-[clamp(0.85rem,2.4vw,1.3rem)] font-bold print:text-[16pt]">{url.replace(/^https?:\/\//, "")}</p>
            <p className="mt-1 text-[clamp(0.6rem,1.4vw,0.8rem)] text-muted print:text-[9pt]">Tickets by Ticketbarn</p>
          </div>
        </div>
      </div>
    </div>
  );
}
