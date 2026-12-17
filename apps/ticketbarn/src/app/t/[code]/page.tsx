import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { q1 } from "@/lib/db";
import { getTicket } from "@/lib/store";
import { fmtDate, fmtTime } from "@/lib/util";
import type { EventRow, SessionRow } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your Ticket", description: "A mobile ticket issued by Ticketbarn. Show the QR code at the gate.", robots: { index: false } };

export default async function TicketPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const tk = /^[A-Za-z0-9]{8,20}$/.test(code) ? await getTicket(code) : null;
  if (!tk) notFound();
  const event = (await q1<EventRow>("select * from ticketbarn_events where id = $1", [tk.event_id]))!;
  const session = tk.session_id ? await q1<SessionRow>("select * from ticketbarn_sessions where id = $1", [tk.session_id]) : null;
  const valid = tk.status === "valid" && tk.order_status === "paid";
  return (
    <div className="wrap py-8 max-w-sm">
      <div className="card overflow-hidden shadow-xl">
        <div className={`${valid ? "bg-accent" : "bg-ink"} text-white p-5`}>
          <p className="text-sm font-bold uppercase tracking-wider text-white/80">{valid ? tk.type : "Not valid"}</p>
          <h1 className="text-2xl font-extrabold mt-1">{event.title}</h1>
        </div>
        <div className="p-6 grid place-items-center border-b-2 border-dashed border-line">
          <Image src={`/api/qr/${tk.code}.svg`} alt={`QR code for ${tk.type} ticket ${tk.code}, ${event.title} in ${event.city}`} width={240} height={240} unoptimized priority className={valid ? "" : "opacity-20"} />
          <p className="font-mono tracking-widest mt-3">{tk.code}</p>
        </div>
        <dl className="p-5 grid grid-cols-2 gap-4 text-sm">
          <div><dt className="text-xs font-bold uppercase text-muted">When</dt><dd className="font-bold">{session ? <>{fmtDate(session.starts_at, event.timezone, false)}<br />{fmtTime(session.starts_at, event.timezone)}</> : "Any open night"}</dd></div>
          <div><dt className="text-xs font-bold uppercase text-muted">Admits</dt><dd className="font-bold">{tk.admits}</dd></div>
          <div className="col-span-2"><dt className="text-xs font-bold uppercase text-muted">Where</dt><dd className="font-bold">{event.venue_name}{event.city ? `, ${event.city}` : ""}</dd></div>
          <div className="col-span-2"><dt className="text-xs font-bold uppercase text-muted">Booked by</dt><dd className="font-bold">{tk.buyer} · {tk.ref}</dd></div>
          {tk.holder_name && <div className="col-span-2"><dt className="text-xs font-bold uppercase text-muted">Ticket holder</dt><dd className="font-bold">{tk.holder_name}</dd></div>}
        </dl>
        {tk.checkin_count > 0 && <p className="bg-page text-center text-sm font-bold py-2">Scanned{tk.last_checkin_at ? ` ${fmtDate(tk.last_checkin_at, event.timezone, false)} at ${fmtTime(tk.last_checkin_at, event.timezone)}` : ""}</p>}
      </div>
      <p className="text-center text-xs text-muted mt-4">Turn your screen brightness up at the gate.</p>
    </div>
  );
}
