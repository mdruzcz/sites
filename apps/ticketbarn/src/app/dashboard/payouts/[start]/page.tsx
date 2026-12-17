import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireOrganizer } from "@/lib/auth";
import { offlineSales, weekStatement } from "@/lib/ledger";
import { PayoutStatement } from "@/components/dashboard/payout-statement";

export const metadata: Metadata = { title: "Weekly statement", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function StatementPage({ params }: { params: Promise<{ start: string }> }) {
  const { start } = await params;
  const org = await requireOrganizer();
  const statement = await weekStatement(org, start);
  if (!statement) notFound();
  return (
    <div className="wrap max-w-5xl py-8 print:py-0">
      <Link href="/dashboard/payouts" className="inline-block py-2 text-sm font-semibold text-accent print:hidden">&larr; All payouts</Link>
      <div className="mt-2">
        <PayoutStatement orgName={org.name} payoutEmail={org.payout_email} statement={statement} csvHref={`/api/dashboard/payouts/${start}`} offline={await offlineSales(org.id, start)} />
      </div>
    </div>
  );
}
