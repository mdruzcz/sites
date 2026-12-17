"use server";
import { revalidatePath } from "next/cache";
import { q, q1 } from "@/lib/db";
import { money } from "@/lib/fees";
import { freezeStripeWeeks, handPaidOutstanding, isWeekStart, markRemittanceSent } from "@/lib/ledger";
import { UUID } from "@/lib/organizer";
import type { ActionState } from "@/components/dashboard/action-form";
import { adminOrNull } from "./guard";

const s = (fd: FormData, k: string, max = 500) => String(fd.get(k) ?? "").trim().slice(0, max);
const METHODS = ["Interac e-Transfer", "EFT", "Cheque", "Other"];
const NOPE: ActionState = { error: "Please sign in again with a Ticketbarn staff account." };

export async function markSentAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  if (!(await adminOrNull())) return NOPE;
  const organizerId = s(fd, "organizer_id"), start = s(fd, "start"), method = s(fd, "method", 40);
  if (!UUID.test(organizerId) || !isWeekStart(start)) return { error: "That remittance could not be found." };
  if (!METHODS.includes(method)) return { error: "Choose how the payment was sent." };
  const r = await markRemittanceSent(organizerId, start, method, s(fd, "reference", 120), s(fd, "note", 500));
  if (!r.ok) return { error: r.error };
  revalidatePath("/admin", "layout");
  revalidatePath("/dashboard/payouts", "layout");
  return { ok: `Marked ${money(r.sent)} as sent.` };
}

export async function setPayoutModeAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  if (!(await adminOrNull())) return NOPE;
  const organizerId = s(fd, "organizer_id"), mode = s(fd, "mode");
  if (!UUID.test(organizerId) || (mode !== "weekly" && mode !== "direct")) return { error: "That change could not be made." };
  const current = await q1<{ payout_mode: string }>("select payout_mode from ticketbarn_organizers where id = $1", [organizerId]);
  if (!current) return { error: "Organizer not found." };
  if (current.payout_mode === mode) return { ok: "No change." };
  if (mode === "direct") {
    // Money Ticketbarn collected for them must be settled first, or it would vanish from the ledger.
    const open = await handPaidOutstanding(organizerId);
    if (open) return { error: `Send the ${open} outstanding hand-paid week${open === 1 ? "" : "s"} first (or let the carried balance clear), then switch.` };
  } else {
    await freezeStripeWeeks(organizerId);
  }
  await q("update ticketbarn_organizers set payout_mode = $2 where id = $1", [organizerId, mode]);
  revalidatePath("/admin", "layout");
  revalidatePath("/dashboard", "layout");
  return { ok: mode === "direct" ? "Now paid by Stripe Connect. Their paid tickets need a connected Stripe account." : "Now paid by hand by Ticketbarn (fallback). Their card sales will come to the Ticketbarn account." };
}
