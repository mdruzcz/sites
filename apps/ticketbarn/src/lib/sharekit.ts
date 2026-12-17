import "server-only";
import QRCode from "qrcode";
import { q } from "./db";

/** Links every event gets so the share buttons and the poster can be measured. They cannot be deleted. */
export const BUILT_IN: [code: string, label: string][] = [
  ["facebook", "Facebook share button"],
  ["x", "X share button"],
  ["email", "Email share button"],
  ["poster", "Printed poster QR code"],
];
const BUILT_IN_CODES = new Set(BUILT_IN.map(([c]) => c));

export async function ensureBuiltInLinks(eventId: string): Promise<void> {
  for (const [code, label] of BUILT_IN) {
    await q("insert into ticketbarn_tracking_links (event_id, code, label) values ($1,$2,$3) on conflict (event_id, code) do nothing", [eventId, code, label]);
  }
}

export interface SourceRow { id: string | null; code: string; label: string; visits: number | null; orders: number; tickets: number; revenue: number; builtIn: boolean }

/**
 * Paid online sales per tracking link. The last row ("") is everything that came with no link,
 * or with a ?ref= code that does not match one of this event's links.
 */
export async function sourceStats(eventId: string): Promise<SourceRow[]> {
  const links = await q<{ id: string; code: string; label: string; visits: number }>("select id, code, label, visits from ticketbarn_tracking_links where event_id = $1 order by created_at, code", [eventId]);
  const sales = await q<{ source: string; orders: number; revenue: number; tickets: number }>(
    `select coalesce(lower(o.source), '') as source, count(*)::int as orders, coalesce(sum(o.total_cents), 0)::int as revenue,
       coalesce(sum((select coalesce(sum(oi.qty), 0) from ticketbarn_order_items oi where oi.order_id = o.id)), 0)::int as tickets
     from ticketbarn_orders o where o.event_id = $1 and o.status = 'paid' and o.channel = 'online' group by 1`,
    [eventId],
  );
  const by = new Map(sales.map((s) => [s.source, s]));
  const rows: SourceRow[] = links.map((l) => {
    const s = by.get(l.code.toLowerCase());
    by.delete(l.code.toLowerCase());
    return { id: l.id, code: l.code, label: l.label || l.code, visits: l.visits, orders: s?.orders ?? 0, tickets: s?.tickets ?? 0, revenue: s?.revenue ?? 0, builtIn: BUILT_IN_CODES.has(l.code) };
  });
  const rest = [...by.values()].reduce((a, s) => ({ orders: a.orders + s.orders, tickets: a.tickets + s.tickets, revenue: a.revenue + s.revenue }), { orders: 0, tickets: 0, revenue: 0 });
  rows.push({ id: null, code: "", label: "Direct, or no tracking link", visits: null, ...rest, builtIn: true });
  return rows;
}

export function isBuiltInCode(code: string): boolean {
  return BUILT_IN_CODES.has(code);
}

/** A PNG data URL of a QR code, sized for print. */
export async function qrDataUrl(text: string, width = 900): Promise<string> {
  return QRCode.toDataURL(text, { errorCorrectionLevel: "M", margin: 1, width, color: { dark: "#231a15", light: "#ffffff" } });
}
