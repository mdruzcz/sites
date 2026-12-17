import { currentOrganizer } from "@/lib/auth";
import { statementCsv, weekStatement } from "@/lib/ledger";

/** CSV of the signed-in organizer's weekly statement for one settlement week. */
export async function GET(_req: Request, { params }: { params: Promise<{ start: string }> }) {
  const { start } = await params;
  const org = await currentOrganizer();
  if (!org) return new Response("Please sign in.", { status: 401 });
  const statement = await weekStatement(org, start);
  if (!statement) return new Response("Not found", { status: 404 });
  return new Response(statementCsv(org.name, statement), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="ticketbarn-${statement.direct ? "statement" : "remittance"}-${start}.csv"`, "Cache-Control": "no-store" },
  });
}
