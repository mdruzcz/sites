import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import QRCode from "qrcode";
import { doorStats, ownedEvent } from "@/lib/organizer";
import { siteUrl } from "@/lib/site";
import { checkedInBy, recentScans } from "@/lib/scan";
import { fmtTime } from "@/lib/util";
import { ActionButton, CopyButton } from "@/components/dashboard/action-form";
import { rotateScanTokenAction } from "../../../actions";

export const metadata: Metadata = { title: "Door and check-in", robots: { index: false } };
export const dynamic = "force-dynamic";

const RESULT: Record<string, [string, string]> = {
  ok: ["Admitted", "text-ok"], already: ["Already used", "text-warn"], wrong_day: ["Wrong day", "text-warn"], void: ["Not valid", "text-accent"], not_found: ["Not found", "text-accent"],
};

export default async function DoorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { event } = await ownedEvent(id);
  const link = `${siteUrl()}/scan/${event.scan_token}`;
  const [qr, stats, by, scans] = await Promise.all([QRCode.toDataURL(link, { width: 480, margin: 1 }), doorStats(event, null), checkedInBy(event), recentScans(event, 25)]);
  return (
    <div className="grid max-w-3xl gap-6">
      <section className="grid grid-cols-2 gap-3">
        <div className="card p-4"><p className="text-sm text-muted">Checked in today</p><p className="font-display text-3xl font-extrabold">{stats.checkedToday}</p></div>
        <div className="card p-4"><p className="text-sm text-muted">Expected today</p><p className="font-display text-3xl font-extrabold">{stats.expected}</p><p className="text-xs text-muted">tickets for today&apos;s times, passes not counted</p></div>
      </section>
      <section className="card p-5">
        <h2 className="text-lg font-bold">Checked in today by</h2>
        {by.length === 0 ? <p className="mt-1 text-sm text-muted">No one has been checked in yet today.</p> : (
          <ul className="mt-2 grid gap-1 text-sm">
            {by.map((b) => (
              <li key={b.key} className="flex justify-between gap-3 border-t border-line py-2">
                <span className="font-semibold">{b.who}</span>
                <span className="tabular-nums">{b.admitted} admitted{b.offline ? `, ${b.offline} while offline` : ""}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-sm text-muted">Want each person&apos;s scans under their own name? <Link href="/dashboard/team" className="inline-block py-2 font-semibold text-accent underline">Give your gate team their own sign-ins</Link></p>
      </section>
      <section className="card p-5">
        <h2 className="text-lg font-bold">Recent scans</h2>
        {scans.length === 0 ? <p className="mt-1 text-sm text-muted">Nothing scanned yet.</p> : (
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead><tr className="border-b border-line text-muted"><th className="py-2 pr-3 font-semibold">Time</th><th className="py-2 pr-3 font-semibold">Result</th><th className="py-2 pr-3 font-semibold">Ticket</th><th className="py-2 font-semibold">Who</th></tr></thead>
              <tbody>
                {scans.map((sc, i) => {
                  const [label, tone] = RESULT[sc.result] ?? [sc.result, ""];
                  return (
                    <tr key={`${sc.code}-${i}`} className="border-b border-line">
                      <td className="py-2 pr-3 tabular-nums">{fmtTime(sc.scanned_at, event.timezone)}</td>
                      <td className={`py-2 pr-3 font-semibold ${tone}`}>{label}{sc.forced ? " (admitted anyway)" : ""}{sc.offline ? <span className="chip ml-1 bg-line text-muted">Offline</span> : null}</td>
                      <td className="py-2 pr-3">{sc.buyer ? `${sc.buyer}, ${sc.type}` : <span className="font-mono text-xs">{sc.code}</span>}</td>
                      <td className="py-2">{sc.who}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <section className="card p-5">
        <h2 className="text-lg font-bold">Staff scanning link</h2>
        <p className="mt-1 text-sm text-muted">Open this link on any phone to scan tickets at the gate, with no sign-in. Anyone with the link can check people in, so only share it with your team. For named sign-ins and a box office, use the <Link href="/dashboard/team" className="font-semibold text-accent underline">Team page</Link>.</p>
        <div className="mt-4 grid items-center gap-5 sm:grid-cols-[200px_1fr]">
          <Image src={qr} alt={`QR code that opens the door scanner for ${event.title}`} width={200} height={200} unoptimized className="rounded-xl border border-line" />
          <div className="grid gap-3">
            <p className="break-all rounded-xl bg-page p-3 font-mono text-sm">{link}</p>
            <div className="flex flex-wrap gap-2">
              <a className="btn" href={link} target="_blank" rel="noopener">Open scanner</a>
              <CopyButton text={link} />
            </div>
          </div>
        </div>
      </section>
      <section className="card p-5">
        <h2 className="text-lg font-bold">Make a new link</h2>
        <p className="mb-3 mt-1 text-sm text-muted">Do this if the link got shared with someone it should not have. The old link stops working right away.</p>
        <ActionButton action={rotateScanTokenAction} fields={{ event_id: event.id }} label="Make a new link" confirm="Replace the scanning link?" />
      </section>
    </div>
  );
}
