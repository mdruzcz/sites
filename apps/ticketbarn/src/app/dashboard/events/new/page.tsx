import type { Metadata } from "next";
import Link from "next/link";
import { requireOrganizer } from "@/lib/auth";
import { NewEventForm } from "@/components/dashboard/new-event-form";
import { createEventAction } from "../../actions";

export const metadata: Metadata = { title: "Create an event", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function NewEventPage() {
  await requireOrganizer();
  return (
    <div className="wrap max-w-2xl py-8">
      <Link href="/dashboard" className="inline-block py-2 text-sm font-semibold text-accent">&larr; All events</Link>
      <h1 className="mt-1 text-3xl font-extrabold">Create an event</h1>
      <p className="mt-2 text-muted">Start with the basics. Your event stays a private draft until you publish it.</p>
      <div className="card mt-6 p-6">
        <NewEventForm action={createEventAction} />
      </div>
    </div>
  );
}
