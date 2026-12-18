"use server";
import { redirect } from "next/navigation";
import { getDb, q, q1 } from "@/lib/db";
import { hashPassword, startSession } from "@/lib/auth";
import { startBuyerSession } from "@/lib/buyer";
import type { ActionState } from "@/components/dashboard/action-form";

const TOKEN_RE = /^[A-Z0-9]{24,64}$/;

/** Use a one-time set-password link: save the new password, close the link, sign the person in. */
export async function setPasswordAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const token = String(fd.get("token") || "");
  const password = String(fd.get("password") || "");
  const confirm = String(fd.get("confirm") || "");
  if (!TOKEN_RE.test(token)) return { error: "This link is not valid." };
  if (password.length < 8) return { error: "Use a password of at least 8 characters." };
  if (password.length > 200) return { error: "That password is too long." };
  if (password !== confirm) return { error: "The two passwords do not match." };

  const done = await (await getDb()).tx(async (t) => {
    const [link] = await t<{ kind: "organizer" | "buyer"; account_id: string }>(
      "update ticketbarn_password_links set used_at = now() where token = $1 and used_at is null and expires_at > now() returning kind, account_id",
      [token],
    );
    if (!link) return null;
    const table = link.kind === "organizer" ? "ticketbarn_organizers" : "ticketbarn_buyers";
    const [row] = await t<{ id: string }>(`update ${table} set password_hash = $2 where id = $1 returning id`, [link.account_id, hashPassword(password)]);
    return row ? link : null;
  });
  if (!done) return { error: "This link has expired or was already used." };

  if (done.kind === "buyer") {
    await q("update ticketbarn_buyers set email_verified_at = coalesce(email_verified_at, now()) where id = $1", [done.account_id]);
    await startBuyerSession(done.account_id);
    redirect("/my-tickets");
  }
  await startSession(done.account_id);
  const admin = await q1<{ is_admin: boolean }>("select is_admin from ticketbarn_organizers where id = $1", [done.account_id]);
  redirect(admin?.is_admin ? "/admin" : "/dashboard");
}
