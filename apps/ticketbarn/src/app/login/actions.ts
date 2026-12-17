"use server";
import { redirect } from "next/navigation";
import { q1 } from "@/lib/db";
import { endSession, hashPassword, startSession, verifyPassword } from "@/lib/auth";
import { uniqueSlug } from "@/lib/organizer";
import { isEmail } from "@/lib/util";
import type { ActionState } from "@/components/dashboard/action-form";

export async function loginAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const password = String(fd.get("password") || "");
  if (!isEmail(email) || !password) return { error: "Enter your email and password." };
  const row = await q1<{ id: string; password_hash: string }>("select id, password_hash from ticketbarn_organizers where lower(email) = $1", [email]);
  if (!row || !verifyPassword(password, row.password_hash)) return { error: "That email and password do not match." };
  await startSession(row.id);
  redirect("/dashboard");
}

export async function signupAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const name = String(fd.get("name") || "").trim().slice(0, 120);
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const password = String(fd.get("password") || "");
  if (name.length < 2) return { error: "Enter your organization's name." };
  if (!isEmail(email)) return { error: "Enter a valid email address." };
  if (password.length < 8) return { error: "Use a password of at least 8 characters." };
  if (await q1("select 1 as x from ticketbarn_organizers where lower(email) = $1", [email])) return { error: "There is already an account with that email. Try signing in." };
  const slug = await uniqueSlug("ticketbarn_organizers", name);
  const row = await q1<{ id: string }>(
    "insert into ticketbarn_organizers (email, password_hash, name, slug, contact_email) values ($1,$2,$3,$4,$1) returning id",
    [email, hashPassword(password), name, slug],
  );
  if (!row) return { error: "We could not create the account. Please try again." };
  await startSession(row.id);
  redirect("/dashboard");
}

export async function logoutAction(): Promise<void> {
  await endSession();
  redirect("/login");
}
