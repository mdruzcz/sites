import Link from "next/link";
import Image from "next/image";
import { EventArt } from "./event-art";
import { money } from "@/lib/fees";
import { fmtDate } from "@/lib/util";
import type { EventCard as Card } from "@/lib/store";

export function whenLabel(e: Card): string {
  if (!e.next_at) return e.last_at ? "Season finished" : "Dates coming soon";
  if (e.session_count > 1 && e.last_at && fmtDate(e.next_at, e.timezone, false) !== fmtDate(e.last_at, e.timezone, false)) {
    return `${fmtDate(e.next_at, e.timezone, false)} to ${fmtDate(e.last_at, e.timezone, false)}`;
  }
  return fmtDate(e.next_at, e.timezone, false);
}

export function EventCard({ e }: { e: Card }) {
  return (
    <Link href={`/e/${e.slug}`} className="card overflow-hidden group flex flex-col hover:shadow-lg transition-shadow">
      <div className="relative aspect-[16/9] overflow-hidden">
        {e.cover_image ? (
          <Image src={e.cover_image} alt={`${e.title} at ${e.venue_name} in ${e.city}, ${e.province}`} fill sizes="(max-width: 640px) 100vw, 360px" placeholder={e.cover_blur ? "blur" : "empty"} blurDataURL={e.cover_blur || undefined} className="object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <EventArt theme={e.theme} className="w-full h-full group-hover:scale-105 transition-transform duration-500" />
        )}
        <span className="chip absolute top-3 left-3 !bg-white/95">{e.category}</span>
      </div>
      <div className="p-4 flex-1 flex flex-col">
        <p className="text-sm font-bold text-accent">{whenLabel(e)}</p>
        <h3 className="text-xl font-bold mt-1">{e.title}</h3>
        <p className="text-sm text-muted mt-1">{e.venue_name}{e.city ? `, ${e.city}` : ""}</p>
        <p className="mt-auto pt-3 text-sm font-semibold">
          {e.from_cents == null ? "" : e.from_cents === 0 ? "Free" : `From ${money(e.from_cents)}`}
        </p>
      </div>
    </Link>
  );
}
