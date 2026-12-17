"use server";
import { revalidatePath } from "next/cache";
import { actionEvent } from "@/lib/organizer";
import { cancelPhoneSale, checkInGateSale, emailGateSale, phoneHoldView, phoneSaleStatus, sellAtDoor, startPhoneSale, type DoorPayment } from "@/lib/boxoffice";
import { orderView } from "@/lib/store";
import { sendOrderConfirmation } from "@/lib/email";
import { isEmail } from "@/lib/util";
import type { BoxOfficeState } from "@/components/dashboard/box-office-form";
import type { ActionState } from "@/components/dashboard/action-form";
import type { PhoneStatus } from "@/components/dashboard/phone-pay";

const s = (fd: FormData, k: string, max = 200) => String(fd.get(k) ?? "").trim().slice(0, max);

function saleLines(fd: FormData): { typeId: string; qty: number }[] {
  const lines: { typeId: string; qty: number }[] = [];
  for (const [k, v] of fd.entries()) {
    if (!k.startsWith("qty_")) continue;
    const qty = Math.floor(Number(v));
    if (Number.isFinite(qty) && qty > 0) lines.push({ typeId: k.slice(4), qty });
  }
  return lines;
}

export async function doorSaleAction(_p: BoxOfficeState, fd: FormData): Promise<BoxOfficeState> {
  const event = await actionEvent(s(fd, "event_id"));
  if (!event) return { error: "Please sign in again. We could not find that event on your account." };
  const lines = saleLines(fd);
  const payment = s(fd, "payment");

  if (payment === "phone") {
    const r = await startPhoneSale({ eventId: event.id, sessionId: s(fd, "session_id") || null, lines, staffId: null });
    if (!r.ok) return { error: r.error };
    return { phone: await phoneHoldView(r.order) };
  }

  const email = s(fd, "buyer_email", 200).toLowerCase();
  if (email && !isEmail(email)) return { error: "That email does not look right. Fix it or leave it blank." };
  const r = await sellAtDoor({ eventId: event.id, sessionId: s(fd, "session_id") || null, lines, payment: payment as DoorPayment, buyer: { name: s(fd, "buyer_name", 120), email, phone: s(fd, "buyer_phone", 40) }, staffId: null });
  if (!r.ok) return { error: r.error };

  let emailed = false;
  if (email) {
    try { await sendOrderConfirmation(await orderView(r.order)); emailed = true; } catch { /* the tickets are on screen either way */ }
  }
  revalidatePath(`/dashboard/events/${event.id}`, "layout");
  return { sale: { ref: r.order.ref, token: r.order.access_token, totalCents: r.order.total_cents, taxCents: r.order.tax_cents, payment: payment as DoorPayment, tickets: r.tickets, email: emailed ? email : "" } };
}

/** Admit everyone on a sale that was just made at the gate. */
export async function checkInSaleAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const event = await actionEvent(s(fd, "event_id"));
  if (!event) return { error: "Please sign in again." };
  const r = await checkInGateSale(event.id, s(fd, "ref", 20), null, { via: "organizer" });
  revalidatePath(`/dashboard/events/${event.id}`, "layout");
  return r;
}

export async function emailSaleAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const event = await actionEvent(s(fd, "event_id"));
  if (!event) return { error: "Please sign in again." };
  return emailGateSale(event.id, s(fd, "ref", 20), null, s(fd, "email"));
}

export async function phoneStatusAction(eventId: string, ref: string): Promise<PhoneStatus | null> {
  const event = await actionEvent(String(eventId));
  if (!event) return null;
  return phoneSaleStatus(event.id, String(ref), null);
}

export async function phoneCancelAction(eventId: string, ref: string): Promise<ActionState> {
  const event = await actionEvent(String(eventId));
  if (!event) return { error: "Please sign in again." };
  return (await cancelPhoneSale(event.id, String(ref), null)) ? { ok: "Cancelled." } : { error: "That sale was already paid or closed." };
}
