import { q } from "@/lib/db";
import { actionEvent } from "@/lib/organizer";
import { dayKey, fmtTime } from "@/lib/util";
import { isTicked } from "@/lib/comms";
import type { Question } from "@/lib/types";

const CHANNEL: Record<string, string> = { online: "Online", door: "Door", comp: "Complimentary" };

export const dynamic = "force-dynamic";

/** Quote a CSV cell, and defuse values a spreadsheet would run as a formula. */
function cell(v: unknown): string {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await actionEvent(id);
  if (!event) return new Response("Not found", { status: 404 });
  const rows = await q<{ code: string; type: string; status: string; session_at: Date | null; buyer_name: string; buyer_email: string; buyer_phone: string; ref: string; order_status: string; checkin_count: number; last_checkin_at: Date | null; marketing_opt_in: boolean; channel: string; source: string | null; holder_name: string | null; holder_email: string | null; answers: Record<string, unknown> | null }>(
    `select tk.code, tt.name as type, tk.status, s.starts_at as session_at, o.buyer_name, o.buyer_email, o.buyer_phone, o.ref, o.status as order_status,
       tk.checkin_count, tk.last_checkin_at, o.marketing_opt_in, o.channel, o.source, tk.holder_name, tk.holder_email, o.answers
     from ticketbarn_tickets tk join ticketbarn_orders o on o.id = tk.order_id
     join ticketbarn_ticket_types tt on tt.id = tk.ticket_type_id
     left join ticketbarn_sessions s on s.id = tk.session_id
     where tk.event_id = $1 order by s.starts_at nulls last, o.buyer_name, tk.code`,
    [event.id],
  );
  const tz = event.timezone;
  const questions: Question[] = Array.isArray(event.questions) ? event.questions : [];
  const answer = (a: Record<string, unknown> | null, x: Question): string => {
    if (!a || typeof a !== "object" || !(x.id in a)) return "";
    return x.type === "checkbox" ? (isTicked(a[x.id]) ? "Yes" : "No") : String(a[x.id] ?? "");
  };
  const head = ["Ticket code", "Ticket type", "Date", "Time", "Buyer name", "Email", "Phone", "Order", "Ticket status", "Checked in", "Checked in at", "Marketing opt-in", "Channel", "Source", "Sent to", "Sent to email", ...questions.map((x) => x.label)];
  const lines = rows.map((r) =>
    [
      r.code, r.type, r.session_at ? dayKey(r.session_at, tz) : "All season", r.session_at ? fmtTime(r.session_at, tz) : "", r.buyer_name, r.buyer_email, r.buyer_phone, r.ref,
      r.status === "valid" && r.order_status === "paid" ? "Valid" : r.order_status === "refunded" ? "Refunded" : "Void",
      r.checkin_count > 0 ? "Yes" : "No", r.last_checkin_at ? `${dayKey(r.last_checkin_at, tz)} ${fmtTime(r.last_checkin_at, tz)}` : "", r.marketing_opt_in ? "Yes" : "No",
      CHANNEL[r.channel] ?? "Online", r.source ?? "", r.holder_name ?? "", r.holder_email ?? "", ...questions.map((x) => answer(r.answers, x)),
    ].map(cell).join(","),
  );
  const csv = "﻿" + [head.map(cell).join(","), ...lines].join("\r\n") + "\r\n";
  return new Response(csv, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${event.slug}-attendees.csv"`, "Cache-Control": "no-store" },
  });
}
