import type { Metadata } from "next";
import { ownedEvent } from "@/lib/organizer";
import { getTicketTypes } from "@/lib/store";
import { money } from "@/lib/fees";
import { ActionButton } from "@/components/dashboard/action-form";
import { TicketTypeForm } from "@/components/dashboard/ticket-type-form";
import { deleteTicketTypeAction, saveTicketTypeAction } from "../../../actions";

export const metadata: Metadata = { title: "Ticket types", robots: { index: false } };
export const dynamic = "force-dynamic";

const KIND: Record<string, string> = { timed: "Date and time ticket", pass: "Season pass", addon: "Add-on" };

export default async function TicketsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { event } = await ownedEvent(id);
  const types = await getTicketTypes(event.id, false);
  return (
    <div className="grid max-w-4xl gap-4">
      {types.length === 0 && <p className="text-muted">No tickets yet. Add your first one below.</p>}
      {types.map((t) => (
        <details key={t.id} className="card p-5">
          <summary className="flex min-h-[44px] cursor-pointer flex-wrap items-center justify-between gap-2">
            <span>
              <span className="text-lg font-bold">{t.name}</span>
              <span className="ml-2 text-sm text-muted">{KIND[t.kind]}{t.admits > 1 ? `, admits ${t.admits}` : ""}</span>
            </span>
            <span className="flex items-center gap-2">
              {!t.active && <span className="chip bg-line text-muted">Off</span>}
              <span className="font-display text-lg font-extrabold">{t.price_cents ? money(t.price_cents) : "Free"}</span>
            </span>
          </summary>
          <div className="mt-4 border-t border-line pt-4">
            <TicketTypeForm action={saveTicketTypeAction} eventId={event.id} type={t} tz={event.timezone} />
            <div className="mt-4 border-t border-line pt-4">
              <ActionButton action={deleteTicketTypeAction} fields={{ event_id: event.id, type_id: t.id }} label="Delete ticket" confirm="Delete this ticket type?" />
            </div>
          </div>
        </details>
      ))}
      <section className="card p-5">
        <h2 className="mb-4 text-lg font-bold">Add a ticket type</h2>
        <TicketTypeForm action={saveTicketTypeAction} eventId={event.id} tz={event.timezone} />
      </section>
    </div>
  );
}
