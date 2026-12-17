"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { q1 } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { allow } from "@/lib/rate";
import { endStaffSession, startStaffSession } from "@/lib/staff";
import { isEmail } from "@/lib/util";
import type { ActionState } from "@/components/dashboard/action-form";

async function ip(): Promise<string> {
  return (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
}

export async function staffLoginAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const email = String(fd.get("email") || "").trim().toLowerCase().slice(0, 200);
  const password = String(fd.get("password") || "");
  if (!isEmail(email) || !password) return { error: "Enter your email and password." };
  if (!allow(`staff-login:${await ip()}`, 10, 15 * 60000)) return { error: "Too many tries. Wait 15 minutes and try again." };
  const row = await q1<{ id: string; password_hash: string | null; active: boolean }>("select id, password_hash, active from ticketbarn_staff where lower(email) = $1", [email]);
  if (!row || !row.password_hash || !verifyPassword(password, row.password_hash)) {
    return { error: row && !row.password_hash ? "Finish setting up first: open the invite link in your email." : "That email and password do not match." };
  }
  if (!row.active) return { error: "Your access has been turned off. Ask the organizer." };
  await startStaffSession(row.id);
  redirect("/staff");
}

export async function staffLogoutAction(): Promise<void> {
  await endStaffSession();
  redirect("/staff/login");
}

/** Set a password from an invite link. The link works once, then it is cleared. */
export async function acceptInviteAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const token = String(fd.get("token") || "");
  const password = String(fd.get("password") || "");
  const confirm = String(fd.get("confirm") || "");
  if (!/^[A-Z0-9]{16,64}$/.test(token)) return { error: "This invite link is not valid." };
  if (password.length < 8) return { error: "Use a password of at least 8 characters." };
  if (password.length > 200) return { error: "That password is too long." };
  if (password !== confirm) return { error: "The two passwords do not match." };
  const row = await q1<{ id: string }>(
    `update ticketbarn_staff set password_hash = $2, invite_token = null, invite_expires_at = null
     where invite_token = $1 and invite_expires_at > now() and active returning id`,
    [token, hashPassword(password)],
  );
  if (!row) return { error: "This invite link has expired or was already used. Ask the organizer to send a new one." };
  await startStaffSession(row.id);
  redirect("/staff");
}
