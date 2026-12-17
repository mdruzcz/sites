import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { doorStats } from "@/lib/organizer";
import { requireStaff, staffCanWork } from "@/lib/staff";
import { Scanner } from "@/components/scanner";

export const metadata: Metadata = { title: "Scan tickets", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function StaffScanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const staff = await requireStaff();
  const event = await staffCanWork(staff, id);
  if (!event) notFound();
  const stats = await doorStats(event, null);
  return (
    <Scanner
      endpoint="/api/staff/scan"
      auth={{ eventId: event.id }}
      title={event.title}
      timezone={event.timezone}
      backHref="/staff"
      staffName={staff.name}
      initial={{ checkedToday: stats.checkedToday, expected: stats.expected, expectedIn: stats.expectedIn, sessions: stats.sessions.map((s) => ({ id: s.id, starts_at: new Date(s.starts_at).toISOString(), label: s.label })) }}
    />
  );
}
