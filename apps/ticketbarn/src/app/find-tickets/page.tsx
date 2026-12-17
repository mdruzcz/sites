import type { Metadata } from "next";
import Link from "next/link";
import { FindTicketsForm } from "@/components/find-tickets-form";

export const metadata: Metadata = {
  title: "Find My Tickets",
  description: "Lost your Ticketbarn tickets? Enter the email you booked with and we will send your ticket links again within a minute.",
  alternates: { canonical: "/find-tickets" },
  openGraph: { title: "Find My Tickets | Ticketbarn", description: "Enter the email you booked with and we will send your ticket links again.", url: "/find-tickets" },
};

export default function FindTicketsPage() {
  return (
    <div className="wrap py-12 max-w-lg">
      <h1 className="text-4xl font-extrabold">Find my tickets</h1>
      <p className="mt-3 text-ink-soft">Enter the email you booked with. We will send your ticket links there.</p>
      <FindTicketsForm />
      <p className="mt-6 text-sm">
        Have an account? <Link href="/my-tickets" className="inline-block py-2 font-semibold text-accent underline">Sign in to My tickets</Link> to see them all in one place.
      </p>
    </div>
  );
}
