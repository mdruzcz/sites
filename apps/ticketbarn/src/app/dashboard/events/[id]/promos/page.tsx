import type { Metadata } from "next";
import { listPromos, ownedEvent } from "@/lib/organizer";
import { money } from "@/lib/fees";
import { fmtDate } from "@/lib/util";
import { ActionButton, ActionForm } from "@/components/dashboard/action-form";
import { savePromoAction, togglePromoAction } from "../../../actions";

export const metadata: Metadata = { title: "Promo codes", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function PromosPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { event } = await ownedEvent(id);
  const promos = await listPromos(event.id);
  return (
    <div className="grid max-w-3xl gap-6">
      <section>
        <h2 className="text-lg font-bold">Your codes</h2>
        {promos.length === 0 ? (
          <p className="mt-2 text-muted">No promo codes yet.</p>
        ) : (
          <ul className="mt-3 grid gap-2">
            {promos.map((p) => (
              <li key={p.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className={`font-display text-lg font-extrabold ${p.active ? "" : "text-muted line-through"}`}>{p.code}</p>
                  <p className="text-sm text-muted">
                    {p.kind === "percent" ? `${p.value}% off` : `${money(p.value)} off`} the tickets. Used {p.used}{p.max_uses != null ? ` of ${p.max_uses}` : ""} time{p.used === 1 && p.max_uses == null ? "" : "s"}.
                    {p.expires_at ? ` Expires ${fmtDate(p.expires_at, event.timezone, false)}.` : ""}
                  </p>
                </div>
                <ActionButton action={togglePromoAction} fields={{ event_id: event.id, promo_id: p.id }} label={p.active ? "Switch off" : "Switch on"} />
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="card p-5">
        <h2 className="mb-4 text-lg font-bold">Create a promo code</h2>
        <ActionForm action={savePromoAction} submit="Create code">
          <input type="hidden" name="event_id" value={event.id} />
          <div className="grid gap-4 sm:grid-cols-3">
            <div><label className="label" htmlFor="code">Code</label><input className="field uppercase" id="code" name="code" required minLength={3} maxLength={30} placeholder="EARLYBIRD" autoCapitalize="characters" /></div>
            <div><label className="label" htmlFor="kind">Type</label><select className="field" id="kind" name="kind"><option value="percent">Percent off</option><option value="fixed">Dollars off the order</option></select></div>
            <div><label className="label" htmlFor="value">Amount</label><input className="field" id="value" name="value" inputMode="decimal" required placeholder="15" /><p className="mt-1 text-xs text-muted">15 means 15% or $15.</p></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="max_uses">Most times it can be used (optional)</label><input className="field" id="max_uses" name="max_uses" type="number" inputMode="numeric" min={1} /></div>
            <div><label className="label" htmlFor="expires">Last day it works (optional)</label><input className="field" id="expires" name="expires" type="date" /></div>
          </div>
        </ActionForm>
      </section>
    </div>
  );
}
