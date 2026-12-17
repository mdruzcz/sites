"use server";
import { revalidatePath } from "next/cache";
import { q, q1 } from "@/lib/db";
import { UUID, actionEvent } from "@/lib/organizer";
import { isBuiltInCode } from "@/lib/sharekit";
import { slugify } from "@/lib/util";
import type { ActionState } from "@/components/dashboard/action-form";

const NOT_YOURS: ActionState = { error: "Please sign in again. We could not find that event on your account." };
const s = (fd: FormData, k: string, max = 100) => String(fd.get(k) ?? "").trim().slice(0, max);

export async function createLinkAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const event = await actionEvent(s(fd, "event_id"));
  if (!event) return NOT_YOURS;
  const label = s(fd, "label", 60);
  if (label.length < 2) return { error: "Give the link a name, like Newsletter or Radio ad." };
  if (!/[a-z0-9]/i.test(label)) return { error: "Use letters or numbers in the name." };
  const code = slugify(label).slice(0, 40).replace(/-+$/, "");
  if (await q1("select 1 as x from ticketbarn_tracking_links where event_id = $1 and code = $2", [event.id, code])) return { error: `You already have a link called "${code}". Pick a different name.` };
  const n = (await q1<{ n: number }>("select count(*)::int as n from ticketbarn_tracking_links where event_id = $1", [event.id]))!.n;
  if (n >= 60) return { error: "That is the most tracking links one event can have. Delete one you no longer use." };
  await q("insert into ticketbarn_tracking_links (event_id, code, label) values ($1,$2,$3) on conflict (event_id, code) do nothing", [event.id, code, label]);
  revalidatePath(`/dashboard/events/${event.id}`, "layout");
  return { ok: `Created. Your link ends in ?ref=${code}` };
}

export async function deleteLinkAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const event = await actionEvent(s(fd, "event_id"));
  if (!event) return NOT_YOURS;
  const linkId = s(fd, "link_id");
  if (!UUID.test(linkId)) return { error: "That link could not be found." };
  const link = await q1<{ code: string }>("select code from ticketbarn_tracking_links where id = $1 and event_id = $2", [linkId, event.id]);
  if (!link) return { error: "That link could not be found." };
  if (isBuiltInCode(link.code)) return { error: "This link belongs to the share buttons and the poster, so it stays." };
  await q("delete from ticketbarn_tracking_links where id = $1 and event_id = $2", [linkId, event.id]);
  revalidatePath(`/dashboard/events/${event.id}`, "layout");
  return { ok: "Deleted." };
}
