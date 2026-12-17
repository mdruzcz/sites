import "server-only";
import { notFound } from "next/navigation";
import { currentOrganizer, requireOrganizer } from "@/lib/auth";
import type { Organizer } from "@/lib/types";

/** Pages: Ticketbarn staff only. Everyone else gets a plain 404. */
export async function requireAdmin(): Promise<Organizer> {
  const org = await requireOrganizer();
  if (!org.is_admin) notFound();
  return org;
}
/** Actions and routes: null unless the signed-in account is Ticketbarn staff. */
export async function adminOrNull(): Promise<Organizer | null> {
  const org = await currentOrganizer();
  return org?.is_admin ? org : null;
}
