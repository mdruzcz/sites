import Link from "next/link";
import { ownedEvent } from "@/lib/organizer";
import { EventTabs } from "@/components/dashboard/event-tabs";

export const dynamic = "force-dynamic";

export default async function EventLayout({ children, params }: { children: React.ReactNode; params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { event } = await ownedEvent(id);
  return (
    <div className="wrap py-6">
      <Link href="/dashboard" className="inline-block py-2 text-sm font-semibold text-accent">&larr; All events</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold sm:text-3xl">{event.title}</h1>
        <div className="flex items-center gap-2">
          <span className={`chip ${event.status === "published" ? "bg-ok/10 text-ok" : "bg-warn/10 text-warn"}`}>{event.status === "published" ? "On sale" : "Draft"}</span>
          <Link href={`/e/${event.slug}`} className="btn btn-ghost !min-h-[44px] !py-2 text-sm">{event.status === "published" ? "View page" : "Preview"}</Link>
        </div>
      </div>
      <EventTabs id={event.id} />
      <div className="pt-6">{children}</div>
    </div>
  );
}
