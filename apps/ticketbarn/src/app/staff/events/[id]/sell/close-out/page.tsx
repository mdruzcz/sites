import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { money } from "@/lib/fees";
import { canSell, requireStaff, saleKind, staffCanWork, staffShift } from "@/lib/staff";
import { fmtTime, todayKey } from "@/lib/util";
import { StaffPrintButton } from "@/components/staff-print-button";

export const metadata: Metadata = { title: "Close out my shift", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const PAID: Record<string, string> = { cash: "Cash", terminal: "Card terminal", comp: "Complimentary", phone: "Paid on phone" };

export default async function CloseOutPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const staff = await requireStaff();
  if (!canSell(staff)) notFound();
  const event = await staffCanWork(staff, id);
  if (!event) notFound();
  const shift = await staffShift(staff, event);
  const day = todayKey(event.timezone);

  return (
    <div className="wrap max-w-2xl py-6">
      <Link href={`/staff/events/${event.id}/sell`} className="inline-flex min-h-[44px] items-center text-sm font-semibold text-accent print:hidden">&larr; Back to selling</Link>
      <p className="eyebrow mt-2">Shift close-out</p>
      <h1 className="text-2xl font-extrabold sm:text-3xl">{event.title}</h1>
      <p className="mt-1 text-muted">{staff.name}, {staff.organizer_name}. {day}.</p>

      <table className="mt-6 w-full text-left text-sm">
        <thead><tr className="border-b-2 border-line"><th className="py-2 pr-3">Time</th><th className="py-2 pr-3">Order</th><th className="py-2 pr-3">Tickets</th><th className="py-2 pr-3">Paid by</th><th className="py-2 text-right">Amount</th></tr></thead>
        <tbody>
          {shift.sales.length === 0 && <tr><td colSpan={5} className="py-3 text-muted">No sales yet this shift.</td></tr>}
          {shift.sales.map((s) => {
            const k = saleKind(s);
            return (
              <tr key={s.ref} className="border-b border-line">
                <td className="py-2 pr-3 tabular-nums">{fmtTime(s.paid_at, event.timezone)}</td>
                <td className="py-2 pr-3 font-mono text-xs">{s.ref}</td>
                <td className="py-2 pr-3 tabular-nums">{s.tickets}</td>
                <td className="py-2 pr-3">{PAID[k]}</td>
                <td className="py-2 text-right tabular-nums">{k === "comp" ? "Free" : money(s.total_cents)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <dl className="mt-6 grid gap-2 text-base">
        <div className="flex justify-between border-b border-line py-1"><dt>Sales</dt><dd className="font-semibold tabular-nums">{shift.count}</dd></div>
        <div className="flex justify-between border-b border-line py-1"><dt>Cash collected ({shift.cash.sales})</dt><dd className="font-semibold tabular-nums">{money(shift.cash.cents)}</dd></div>
        <div className="flex justify-between border-b border-line py-1"><dt>Card terminal ({shift.terminal.sales}), check against the terminal&apos;s own report</dt><dd className="font-semibold tabular-nums">{money(shift.terminal.cents)}</dd></div>
        <div className="flex justify-between border-b border-line py-1"><dt>Paid on their phone ({shift.phone.sales}), nothing to hand in</dt><dd className="font-semibold tabular-nums">{money(shift.phone.cents)}</dd></div>
        <div className="flex justify-between border-b border-line py-1"><dt>Complimentary tickets</dt><dd className="font-semibold tabular-nums">{shift.comps.tickets}</dd></div>
      </dl>

      <p className="mt-6 rounded-xl bg-accent-soft p-4 text-xl font-extrabold">Hand {money(shift.cash.cents)} in cash to the organizer.</p>
      <p className="mt-8 text-sm">Signed: ______________________ &nbsp; Received by: ______________________</p>
      <div className="mt-6"><StaffPrintButton label="Print this close-out" /></div>
    </div>
  );
}
