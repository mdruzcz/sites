"use server";
import { revalidatePath } from "next/cache";
import { cancelPhoneSale, checkInGateSale, emailGateSale, phoneHoldView, phoneSaleStatus, sellAtDoor, startPhoneSale, type DoorPayment } from "@/lib/boxoffice";
import { sendOrderConfirmation } from "@/lib/email";
import { canSell, currentStaff, staffCanWork, type Staff } from "@/lib/staff";
import { orderView } from "@/lib/store";
import { isEmail } from "@/lib/util";
import type { EventRow } from "@/lib/types";
import type { BoxOfficeState } from "@/components/dashboard/box-office-form";
import type { ActionState } from "@/components/dashboard/action-form";
import type { PhoneStatus } from "@/components/dashboard/phone-pay";

const s = (fd: FormData, k: string, max = 200) => String(fd.get(k) ?? "").trim().slice(0, max);

/** Every staff sale action re-checks the cookie, the box office role and the event. */
async function seller(eventId: string): Promise<{ staff: Staff; event: EventRow } | null> {
  const staff = await currentStaff();
  if (!staff || !canSell(staff)) return null;
  const event = await staffCanWork(staff, String(eventId));
  return event ? { staff, event } : null;
}

const SIGN_IN = "Please sign in again. You may have been signed out, or this event is no longer yours to sell.";

export async function staffSaleAction(_p: BoxOfficeState, fd: FormData): Promise<BoxOfficeState> {
  const ctx = await seller(s(fd, "event_id"));
  if (!ctx) return { error: SIGN_IN };
  const { staff, event } = ctx;
  const lines: { typeId: string; qty: number }[] = [];
  for (const [k, v] of fd.entries()) {
    if (!k.startsWith("qty_")) continue;
    const qty = Math.floor(Number(v));
    if (Number.isFinite(qty) && qty > 0) lines.push({ typeId: k.slice(4), qty });
  }
  const payment = s(fd, "payment");
  if (payment === "comp" && !staff.can_comp) return { error: "You are not set up to give free tickets. Ask the organizer." };
  if (!["cash", "terminal", "comp", "phone"].includes(payment)) return { error: "Choose how they are paying." };

  if (payment === "phone") {
    const r = await startPhoneSale({ eventId: event.id, sessionId: s(fd, "session_id") || null, lines, staffId: staff.id });
    if (!r.ok) return { error: r.error };
    return { phone: await phoneHoldView(r.order) };
  }

  const email = s(fd, "buyer_email").toLowerCase();
  if (email && !isEmail(email)) return { error: "That email does not look right. Fix it or leave it blank." };
  const r = await sellAtDoor({ eventId: event.id, sessionId: s(fd, "session_id") || null, lines, payment: payment as DoorPayment, buyer: { name: s(fd, "buyer_name", 120), email, phone: s(fd, "buyer_phone", 40) }, staffId: staff.id });
  if (!r.ok) return { error: r.error };
  let emailed = false;
  if (email) {
    try { await sendOrderConfirmation(await orderView(r.order)); emailed = true; } catch { /* the codes are on screen either way */ }
  }
  revalidatePath(`/staff/events/${event.id}/sell`);
  return { sale: { ref: r.order.ref, token: r.order.access_token, totalCents: r.order.total_cents, taxCents: r.order.tax_cents, payment: payment as DoorPayment, tickets: r.tickets, email: emailed ? email : "" } };
}

export async function staffCheckInAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await seller(s(fd, "event_id"));
  if (!ctx) return { error: SIGN_IN };
  return checkInGateSale(ctx.event.id, s(fd, "ref", 20), ctx.staff.id, { via: "staff", staffId: ctx.staff.id, label: ctx.staff.name });
}

export async function staffEmailAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await seller(s(fd, "event_id"));
  if (!ctx) return { error: SIGN_IN };
  return emailGateSale(ctx.event.id, s(fd, "ref", 20), ctx.staff.id, s(fd, "email"));
}

export async function staffPhoneStatus(eventId: string, ref: string): Promise<PhoneStatus | null> {
  const ctx = await seller(eventId);
  if (!ctx) return null;
  return phoneSaleStatus(ctx.event.id, String(ref), ctx.staff.id);
}

export async function staffPhoneCancel(eventId: string, ref: string): Promise<ActionState> {
  const ctx = await seller(eventId);
  if (!ctx) return { error: SIGN_IN };
  return (await cancelPhoneSale(ctx.event.id, String(ref), ctx.staff.id)) ? { ok: "Cancelled." } : { error: "That sale was already paid or closed." };
}
