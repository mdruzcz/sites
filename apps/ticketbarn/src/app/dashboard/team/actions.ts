"use server";
import { revalidatePath } from "next/cache";
import { currentOrganizer } from "@/lib/auth";
import { q, q1 } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { UUID } from "@/lib/organizer";
import { siteUrl } from "@/lib/site";
import { uuidArray, type StaffMember } from "@/lib/staff";
import { esc, isEmail, randomCode } from "@/lib/util";
import type { Organizer } from "@/lib/types";
import type { ActionState } from "@/components/dashboard/action-form";

const s = (fd: FormData, k: string, max = 200) => String(fd.get(k) ?? "").trim().slice(0, max);
const SIGN_IN = "Please sign in again.";

/** Role, comp permission and events from the form, limited to this organizer's own events. */
async function scopeFrom(org: Organizer, fd: FormData): Promise<{ role: "gate" | "box_office"; canComp: boolean; all: boolean; ids: string[] } | { error: string }> {
  const role = s(fd, "role") === "box_office" ? "box_office" : "gate";
  const all = s(fd, "events") !== "pick";
  const wanted = fd.getAll("event_id").map(String).filter((x) => UUID.test(x));
  const mine = wanted.length
    ? await q<{ id: string }>("select id from ticketbarn_events where organizer_id = $1 and id = any($2::uuid[])", [org.id, uuidArray(wanted)])
    : [];
  if (!all && !mine.length) return { error: "Pick at least one event, or choose All my events." };
  return { role, canComp: role === "box_office" && fd.get("can_comp") === "on", all, ids: all ? [] : mine.map((m) => m.id) };
}

async function sendInvite(org: Organizer, member: { id: string; name: string; email: string; role: string }): Promise<string> {
  const token = randomCode(32);
  await q("update ticketbarn_staff set invite_token = $2, invite_expires_at = now() + interval '7 days' where id = $1", [member.id, token]);
  const link = `${siteUrl()}/staff/invite/${token}`;
  const what = member.role === "box_office" ? "sell tickets at the gate and scan them" : "scan tickets at the gate";
  await sendEmail(
    member.email,
    `${org.name} added you to their gate team on Ticketbarn`,
    `<div style="font-family:system-ui,Segoe UI,Arial,sans-serif;max-width:520px;margin:0 auto;color:#111a2e">
      <h1 style="font-size:22px">Hi ${esc(member.name.split(" ")[0])}</h1>
      <p>${esc(org.name)} has set you up to ${what} with Ticketbarn. You use your own phone: no app to install.</p>
      <p><a href="${link}" style="display:inline-block;padding:14px 22px;border-radius:10px;background:#0f1a2e;color:#fff;font-weight:700;text-decoration:none">Choose your password</a></p>
      <p style="font-size:13px;color:#667">This link works once and expires in 7 days. After that, sign in at ${siteUrl()}/staff/login.</p>
    </div>`,
  );
  return link;
}

async function ownMember(org: Organizer, id: string): Promise<StaffMember | null> {
  if (!UUID.test(id)) return null;
  return q1<StaffMember>("select * from ticketbarn_staff where id = $1 and organizer_id = $2", [id, org.id]);
}

export async function addStaffAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const org = await currentOrganizer();
  if (!org) return { error: SIGN_IN };
  const name = s(fd, "name", 120);
  const email = s(fd, "email").toLowerCase();
  if (name.length < 2) return { error: "Enter their name." };
  if (!isEmail(email)) return { error: "Enter a valid email address for them." };
  const scope = await scopeFrom(org, fd);
  if ("error" in scope) return scope;
  const taken = await q1<{ organizer_id: string }>("select organizer_id from ticketbarn_staff where lower(email) = $1", [email]);
  if (taken) return { error: taken.organizer_id === org.id ? "That person is already on your team." : "That email is already on another organizer's team. Ask them to use a different email address with you." };
  let member: { id: string; name: string; email: string; role: string } | null;
  try {
    member = await q1("insert into ticketbarn_staff (organizer_id, name, email, role, can_comp, all_events, event_ids) values ($1,$2,$3,$4,$5,$6,$7::uuid[]) returning id, name, email, role",
      [org.id, name, email, scope.role, scope.canComp, scope.all, uuidArray(scope.ids)]);
  } catch {
    return { error: "That email is already in use for a team member. Use a different email address." };
  }
  if (!member) return { error: "We could not add them. Please try again." };
  const link = await sendInvite(org, member);
  revalidatePath("/dashboard/team");
  return { ok: `Invite sent to ${email}. You can also text them this link: ${link}` };
}

export async function updateStaffAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const org = await currentOrganizer();
  if (!org) return { error: SIGN_IN };
  const member = await ownMember(org, s(fd, "id"));
  if (!member) return { error: "We could not find that team member." };
  const scope = await scopeFrom(org, fd);
  if ("error" in scope) return scope;
  await q("update ticketbarn_staff set role = $2, can_comp = $3, all_events = $4, event_ids = $5::uuid[] where id = $1",
    [member.id, scope.role, scope.canComp, scope.all, uuidArray(scope.ids)]);
  revalidatePath("/dashboard/team");
  return { ok: "Saved. It applies the next time they open a screen." };
}

export async function resendInviteAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const org = await currentOrganizer();
  if (!org) return { error: SIGN_IN };
  const member = await ownMember(org, s(fd, "id"));
  if (!member) return { error: "We could not find that team member." };
  if (!member.active) return { error: "Turn their access back on first." };
  await sendInvite(org, member);
  revalidatePath("/dashboard/team");
  return { ok: member.password_hash ? "Sent a link to set a new password." : "Invite sent again." };
}

export async function toggleStaffAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const org = await currentOrganizer();
  if (!org) return { error: SIGN_IN };
  const member = await ownMember(org, s(fd, "id"));
  if (!member) return { error: "We could not find that team member." };
  // Turning someone off also kills any invite link they still hold.
  await q("update ticketbarn_staff set active = not active, invite_token = case when active then null else invite_token end where id = $1", [member.id]);
  revalidatePath("/dashboard/team");
  return { ok: member.active ? "Access turned off. They are signed out on their next tap." : "Access turned back on." };
}

export async function removeStaffAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const org = await currentOrganizer();
  if (!org) return { error: SIGN_IN };
  const member = await ownMember(org, s(fd, "id"));
  if (!member) return { error: "We could not find that team member." };
  await q("delete from ticketbarn_staff where id = $1 and organizer_id = $2", [member.id, org.id]);
  revalidatePath("/dashboard/team");
  return { ok: "Removed. Their past scans and sales stay in your reports." };
}
