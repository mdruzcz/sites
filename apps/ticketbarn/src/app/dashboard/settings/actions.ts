"use server";
import { revalidatePath } from "next/cache";
import { q } from "@/lib/db";
import { currentOrganizer } from "@/lib/auth";
import { isEmail } from "@/lib/util";
import type { ActionState } from "@/components/dashboard/action-form";

const s = (fd: FormData, k: string, max = 2000) => String(fd.get(k) ?? "").trim().slice(0, max);

export async function saveProfileAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const org = await currentOrganizer();
  if (!org) return { error: "Please sign in again." };
  const name = s(fd, "name", 120);
  const contactEmail = s(fd, "contact_email", 200);
  let website = s(fd, "website", 200);
  if (name.length < 2) return { error: "Enter the name buyers should see." };
  if (contactEmail && !isEmail(contactEmail)) return { error: "That contact email does not look right." };
  if (website && !/^https?:\/\//i.test(website)) website = "https://" + website;
  if (website && !/^https?:\/\/[^\s.]+\.[^\s]{2,}$/i.test(website)) return { error: "That website address does not look right." };
  await q("update ticketbarn_organizers set name = $2, bio = $3, contact_email = $4, contact_phone = $5, website = $6 where id = $1", [
    org.id, name, s(fd, "bio", 1500), contactEmail || null, s(fd, "contact_phone", 40) || null, website || null,
  ]);
  revalidatePath("/dashboard", "layout");
  return { ok: "Profile saved." };
}

export async function savePayoutAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const org = await currentOrganizer();
  if (!org) return { error: "Please sign in again." };
  // Only the staff-arranged fallback is paid by e-Transfer. Stripe Connect organizers set their bank with Stripe.
  if (org.payout_mode !== "weekly") return { error: "You are paid by Stripe. Change where your money goes in your Stripe dashboard." };
  const email = s(fd, "payout_email", 200).toLowerCase();
  if (email && !isEmail(email)) return { error: "That email does not look right." };
  await q("update ticketbarn_organizers set payout_email = $2 where id = $1", [org.id, email || null]);
  revalidatePath("/dashboard", "layout");
  return { ok: email ? `Payouts and remittance advice will go to ${email}.` : "Payout email cleared." };
}
