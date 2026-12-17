import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { doorStats, eventByScanToken } from "@/lib/organizer";
import { Scanner } from "@/components/scanner";

export const metadata: Metadata = { title: "Gate scanner", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function ScanPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const event = await eventByScanToken(token);
  if (!event) notFound();
  const stats = await doorStats(event, null);
  return (
    <Scanner
      endpoint="/api/scan"
      auth={{ token }}
      title={event.title}
      timezone={event.timezone}
      initial={{ checkedToday: stats.checkedToday, expected: stats.expected, expectedIn: stats.expectedIn, sessions: stats.sessions.map((s) => ({ id: s.id, starts_at: new Date(s.starts_at).toISOString(), label: s.label })) }}
    />
  );
}
