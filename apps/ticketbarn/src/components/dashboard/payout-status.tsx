import { dayLabel, stripePaidOut, type WeekSummary } from "@/lib/ledger";
import { todayKey } from "@/lib/util";

const CHIP: Record<string, string> = {
  open: "bg-line text-ink-soft",
  scheduled: "bg-warn/10 text-warn",
  paid: "bg-ok/10 text-ok",
  carried: "bg-line text-muted",
  settled: "bg-line text-muted",
  empty: "bg-line text-muted",
  direct: "bg-ok/10 text-ok",
};

export function statusText(w: WeekSummary): string {
  if (w.status === "open") return "Week in progress";
  if (w.status === "paid") return "Paid";
  if (w.status === "direct") {
    // Stripe nets refunds against the balance itself, so a negative week simply lowers the next payout.
    if (w.net <= 0) return w.net < 0 ? "Comes off your next Stripe payout" : "Nothing to pay";
    return stripePaidOut(w) ? `Paid by Stripe ${dayLabel(w.scheduled_for)}` : `Stripe pays ${dayLabel(w.scheduled_for)}`;
  }
  if (w.status === "carried") return "Carried forward";
  if (w.status === "settled") return "Taken off a later payout";
  if (w.status === "empty") return "Nothing to pay";
  // Past its date and not yet marked as sent: say so plainly instead of showing a date that has gone by.
  if (String(w.scheduled_for) < todayKey("America/Toronto")) return `Being sent, was due ${dayLabel(w.scheduled_for)}`;
  return `Scheduled for ${dayLabel(w.scheduled_for)}`;
}

export function PayoutStatus({ week }: { week: WeekSummary }) {
  const tone = week.status === "direct" && week.net > 0 && !stripePaidOut(week) ? CHIP.scheduled : CHIP[week.status] ?? "";
  return <span className={`chip whitespace-nowrap ${tone}`}>{statusText(week)}</span>;
}
