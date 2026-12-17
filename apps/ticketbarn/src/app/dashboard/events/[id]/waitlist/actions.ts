"use server";
import { revalidatePath } from "next/cache";
import { q, q1 } from "@/lib/db";
import { UUID, actionEvent } from "@/lib/organizer";
import { notifyWaitlist } from "@/lib/waitlist";
import type { ActionState } from "@/components/dashboard/action-form";

const NOT_YOURS: ActionState = { error: "Please sign in again. We could not find that event on your account." };
const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim().slice(0, 100);

export async function notifyWaitlistAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const event = await actionEvent(s(fd, "event_id"));
  if (!event) return NOT_YOURS;
  const sessionId = s(fd, "session_id");
  if (!UUID.test(sessionId) || !(await q1("select 1 as x from ticketbarn_sessions where id = $1 and event_id = $2", [sessionId, event.id]))) return { error: "That time is not part of this event." };
  const n = await notifyWaitlist(sessionId);
  revalidatePath(`/dashboard/events/${event.id}`, "layout");
  if (n === 0) return { error: "Nobody was emailed. Everyone waiting has already been told, or this time has passed or been cancelled." };
  return { ok: `Emailed ${n} ${n === 1 ? "person" : "people"}.` };
}

export async function removeWaitlistAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const event = await actionEvent(s(fd, "event_id"));
  if (!event) return NOT_YOURS;
  const entryId = s(fd, "entry_id");
  if (!UUID.test(entryId)) return { error: "That entry could not be found." };
  await q("delete from ticketbarn_waitlist where id = $1 and event_id = $2", [entryId, event.id]);
  revalidatePath(`/dashboard/events/${event.id}`, "layout");
  return { ok: "Removed." };
}
