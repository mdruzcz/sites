import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { q1 } from "@/lib/db";
import { money } from "@/lib/fees";
import { offlineSales, weekStatement } from "@/lib/ledger";
import { UUID } from "@/lib/organizer";
import { PayoutStatement } from "@/components/dashboard/payout-statement";
import { MarkSentForm } from "@/components/dashboard/admin-mark-sent-form";
import { markSentAction } from "../../../actions";
import { requireAdmin } from "../../../guard";

export const metadata: Metadata = { title: "Weekly statement", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminStatementPage({ params }: { params: Promise<{ id: string; start: string }> }) {
  const { id, start } = await params;
  await requireAdmin();
  const org = UUID.test(id) ? await q1<{ id: string; name: string; payout_mode: string; payout_email: string | null }>("select id, name, payout_mode, payout_email from ticketbarn_organizers where id = $1", [id]) : null;
  const statement = org ? await weekStatement(org, start) : null;
  if (!org || !statement) notFound();
  return (
    <div className="wrap max-w-5xl py-8 print:py-0">
      <Link href={`/admin/organizers/${org.id}`} className="inline-block py-2 text-sm font-semibold text-accent print:hidden">&larr; {org.name}</Link>
      {statement.week.status === "scheduled" && (
        <div className="card mt-2 flex flex-wrap items-center justify-between gap-3 p-4 print:hidden">
          <p className="font-semibold">{money(statement.week.due)} is owing for this week.</p>
          <MarkSentForm action={markSentAction} organizerId={org.id} start={start} amount={money(statement.week.due)} />
        </div>
      )}
      <div className="mt-3">
        <PayoutStatement orgName={org.name} payoutEmail={org.payout_email} statement={statement} csvHref={`/api/admin/payouts/${org.id}/${start}`} offline={await offlineSales(org.id, start)} />
      </div>
    </div>
  );
}
