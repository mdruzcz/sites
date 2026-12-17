import { currentOrganizer } from "@/lib/auth";
import { q1 } from "@/lib/db";
import { statementCsv, weekStatement } from "@/lib/ledger";
import { UUID } from "@/lib/organizer";

/** Ticketbarn staff only: CSV of any organizer's remittance statement. */
export async function GET(_req: Request, { params }: { params: Promise<{ organizer: string; start: string }> }) {
  const { organizer, start } = await params;
  const me = await currentOrganizer();
  if (!me?.is_admin) return new Response("Not found", { status: 404 });
  const org = UUID.test(organizer) ? await q1<{ id: string; name: string; slug: string; payout_mode: string }>("select id, name, slug, payout_mode from ticketbarn_organizers where id = $1", [organizer]) : null;
  const statement = org ? await weekStatement(org, start) : null;
  if (!org || !statement) return new Response("Not found", { status: 404 });
  return new Response(statementCsv(org.name, statement), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="ticketbarn-${statement.direct ? "statement" : "remittance"}-${org.slug}-${start}.csv"`, "Cache-Control": "no-store" },
  });
}
