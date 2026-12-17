"use server";
import { revalidatePath } from "next/cache";
import { currentOrganizer } from "@/lib/auth";
import { actionEvent } from "@/lib/organizer";
import { cancelSessions, parseAudience, sendBroadcast, slotIdsFor } from "@/lib/comms";
import { money } from "@/lib/fees";
import type { ActionState } from "@/components/dashboard/action-form";

const NOT_YOURS: ActionState = { error: "Please sign in again. We could not find that event on your account." };
const s = (fd: FormData, k: string, max = 5000) => String(fd.get(k) ?? "").trim().slice(0, max);
const plural = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;

export async function sendMessageAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const event = await actionEvent(s(fd, "event_id"));
  const org = await currentOrganizer();
  if (!event || !org) return NOT_YOURS;
  const audience = parseAudience(s(fd, "audience", 60));
  if (!audience) return { error: "Choose who should get this message." };
  const subject = s(fd, "subject", 150);
  const body = s(fd, "body", 5000);
  if (subject.length < 3) return { error: "Add a subject line." };
  if (body.length < 5) return { error: "Write your message first." };
  const r = await sendBroadcast(event, org, audience, subject, body);
  if (!r) return { error: "That date or time is not part of this event. Refresh the page and try again." };
  revalidatePath(`/dashboard/events/${event.id}`, "layout");
  if (r.recipients === 0) return { error: "Nobody holds a ticket for that choice yet, so nothing was sent." };
  if (r.sent === 0) return { ok: `Saved for ${plural(r.recipients, "person", "people")}. Email sending is not switched on here, so nothing left the building.` };
  if (r.sent < r.recipients) return { ok: `Sent to ${r.sent} of ${plural(r.recipients, "person", "people")}. The rest could not be delivered.` };
  return { ok: `Sent to ${plural(r.recipients, "person", "people")}.` };
}

export async function cancelNightAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const event = await actionEvent(s(fd, "event_id"));
  const org = await currentOrganizer();
  if (!event || !org) return NOT_YOURS;
  const scope = parseAudience(s(fd, "scope", 60));
  if (!scope || scope.kind === "all") return { error: "Choose the day or time to cancel." };
  const reason = s(fd, "reason", 240);
  if (reason.length < 5) return { error: "Add a short reason. Your ticket holders will see it." };
  if (s(fd, "confirm", 20) !== "CANCEL") return { error: "Type CANCEL in capital letters to confirm." };
  const ids = await slotIdsFor(event, scope);
  if (!ids.length) return { error: "There is nothing open to cancel for that choice. It may already be cancelled." };
  const r = await cancelSessions(event, org, ids, reason);
  revalidatePath(`/dashboard/events/${event.id}`, "layout");
  const parts = [
    `Cancelled ${plural(r.sessions, "time slot")}.`,
    r.refunded ? `Refunded ${plural(r.refunded, "order")} (${money(r.refundedCents)}).` : "There were no paid orders to refund.",
    r.notified ? `Emailed ${plural(r.notified, "person", "people")}.` : "",
    r.holdsReleased ? `Released ${plural(r.holdsReleased, "unfinished basket")}.` : "",
    r.failed.length ? `The card refund did not go through for ${r.failed.join(", ")}. Retry ${r.failed.length === 1 ? "it" : "them"} from the Orders tab.` : "",
  ];
  return { ok: parts.filter(Boolean).join(" ") };
}
