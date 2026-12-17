import type { Metadata } from "next";
import Link from "next/link";
import { ownedEvent } from "@/lib/organizer";
import { ensureBuiltInLinks, sourceStats } from "@/lib/sharekit";
import { money } from "@/lib/fees";
import { siteUrl } from "@/lib/site";
import { ActionButton, ActionForm } from "@/components/dashboard/action-form";
import { ShareCopyField } from "@/components/dashboard/share-copy-field";
import { createLinkAction, deleteLinkAction } from "./actions";

export const metadata: Metadata = { title: "Share", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function SharePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { event } = await ownedEvent(id);
  await ensureBuiltInLinks(event.id);
  const sources = await sourceStats(event.id);
  const url = `${siteUrl()}/e/${event.slug}`;
  const withRef = (code: string) => `${url}?ref=${code}`;
  const line = `Tickets for ${event.title}`;
  const embed = `<iframe src="${siteUrl()}/embed/${event.slug}" style="width:100%;min-height:760px;border:0" title="Tickets for ${event.title.replace(/"/g, "&quot;")}" loading="lazy"></iframe>`;
  const share: [string, string][] = [
    ["Share on Facebook", `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(withRef("facebook"))}`],
    ["Share on X", `https://x.com/intent/post?text=${encodeURIComponent(line)}&url=${encodeURIComponent(withRef("x"))}`],
    ["Share by email", `mailto:?subject=${encodeURIComponent(line)}&body=${encodeURIComponent(`${line}:\n${withRef("email")}`)}`],
  ];
  const totals = sources.reduce((a, r) => ({ orders: a.orders + r.orders, tickets: a.tickets + r.tickets, revenue: a.revenue + r.revenue }), { orders: 0, tickets: 0, revenue: 0 });

  return (
    <div className="grid max-w-4xl gap-6">
      {event.status !== "published" && (
        <p className="rounded-xl bg-warn/10 p-3 text-sm font-semibold text-warn">This event is still a draft. The links below will only work for buyers once you put it on sale.</p>
      )}

      <section className="card grid gap-4 p-5">
        <div>
          <h2 className="text-lg font-bold">Your event page</h2>
          <p className="mt-1 text-sm text-muted">Send people here to buy tickets.</p>
        </div>
        <ShareCopyField id="public-link" label="Link" value={url} copyLabel="Copy link" />
        <div className="flex flex-wrap gap-2">
          {share.map(([label, href]) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">{label}</a>
          ))}
        </div>
      </section>

      <section className="card grid gap-4 p-5">
        <div>
          <h2 className="text-lg font-bold">Tracking links</h2>
          <p className="mt-1 text-sm text-muted">Make one link for each place you promote, then see which ones actually sell tickets.</p>
        </div>
        <div className="-mx-5 overflow-x-auto px-5">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-muted">
                <th className="py-2 pr-3 font-semibold">Where it is used</th>
                <th className="py-2 pr-3 text-right font-semibold">Visits</th>
                <th className="py-2 pr-3 text-right font-semibold">Orders</th>
                <th className="py-2 pr-3 text-right font-semibold">Tickets</th>
                <th className="py-2 pr-3 text-right font-semibold">Sales</th>
                <th className="py-2 text-right font-semibold">Visits that bought</th>
              </tr>
            </thead>
            <tbody>
              {sources.map((r) => (
                <tr key={r.code || "direct"} className="border-b border-line align-top">
                  <td className="py-3 pr-3">
                    <p className="font-semibold">{r.label}</p>
                    {r.code && <p className="break-all font-mono text-xs text-muted">?ref={r.code}</p>}
                  </td>
                  <td className="py-3 pr-3 text-right">{r.visits ?? "Not counted"}</td>
                  <td className="py-3 pr-3 text-right">{r.orders}</td>
                  <td className="py-3 pr-3 text-right">{r.tickets}</td>
                  <td className="py-3 pr-3 text-right font-semibold">{money(r.revenue)}</td>
                  <td className="py-3 text-right">{r.visits ? `${Math.min(100, Math.round((r.orders / r.visits) * 1000) / 10)}%` : "-"}</td>
                </tr>
              ))}
              <tr>
                <td className="py-3 pr-3 font-bold">All online orders</td>
                <td className="py-3 pr-3" />
                <td className="py-3 pr-3 text-right font-bold">{totals.orders}</td>
                <td className="py-3 pr-3 text-right font-bold">{totals.tickets}</td>
                <td className="py-3 pr-3 text-right font-bold">{money(totals.revenue)}</td>
                <td className="py-3" />
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted">Counts paid online orders. Box office and complimentary tickets are left out because nobody clicked a link for them. Sales is what buyers paid, including tax and fees.</p>

        <div className="grid gap-3 border-t border-line pt-4">
          <h3 className="font-bold">Copy a link</h3>
          {sources.filter((r) => r.id).map((r) => (
            <div key={r.code} className="grid gap-2">
              <ShareCopyField id={`link-${r.code}`} label={r.label} value={withRef(r.code)} copyLabel="Copy link" />
              {!r.builtIn && r.id && (
                <div><ActionButton action={deleteLinkAction} fields={{ event_id: event.id, link_id: r.id }} label="Delete this link" busy="Deleting..." confirm="Delete it? Past sales stay counted under Direct." /></div>
              )}
            </div>
          ))}
        </div>

        <div className="border-t border-line pt-4">
          <h3 className="mb-3 font-bold">Make a new tracking link</h3>
          <ActionForm action={createLinkAction} submit="Create link" busy="Creating...">
            <input type="hidden" name="event_id" value={event.id} />
            <div className="max-w-sm">
              <label className="label" htmlFor="label">Name</label>
              <input className="field" id="label" name="label" required minLength={2} maxLength={60} placeholder="Newsletter, Radio ad, Chamber of Commerce" />
              <p className="mt-1 text-xs text-muted">Only you see the name. Buyers see a short code at the end of the link.</p>
            </div>
          </ActionForm>
        </div>
      </section>

      <section className="card grid gap-4 p-5">
        <div>
          <h2 className="text-lg font-bold">Sell tickets on your own website</h2>
          <p className="mt-1 text-sm text-muted">Paste this code into any page of your site and the ticket picker shows up there. Buyers never have to leave your website to choose their tickets.</p>
        </div>
        <ShareCopyField id="embed-code" label="Embed code" value={embed} rows={4} copyLabel="Copy code" />
      </section>

      <section className="card flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="max-w-xl">
          <h2 className="text-lg font-bold">Printable poster</h2>
          <p className="mt-1 text-sm text-muted">A letter-size poster with a QR code that opens your ticket page. Put it in shop windows, on the community board and at the gate. Scans are counted under &quot;Printed poster QR code&quot; above.</p>
        </div>
        <Link href={`/dashboard/events/${event.id}/share/poster`} className="btn">Open poster</Link>
      </section>
    </div>
  );
}
