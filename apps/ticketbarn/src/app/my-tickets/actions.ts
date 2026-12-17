"use server";
import { redirect } from "next/navigation";
import { q1 } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { currentBuyer, endBuyerSession, sendBuyerConfirmation, startBuyerSession } from "@/lib/buyer";
import { allow } from "@/lib/rate";
import { isEmail } from "@/lib/util";
import type { ActionState } from "@/components/dashboard/action-form";

export async function buyerLoginAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const password = String(fd.get("password") || "");
  if (!isEmail(email) || !password) return { error: "Enter your email and password." };
  if (!allow("buyer-login:" + email, 10, 10 * 60 * 1000)) return { error: "Too many tries. Please wait a few minutes." };
  const row = await q1<{ id: string; password_hash: string }>("select id, password_hash from ticketbarn_buyers where lower(email) = $1", [email]);
  if (!row || !verifyPassword(password, row.password_hash)) return { error: "That email and password do not match." };
  await startBuyerSession(row.id);
  redirect("/my-tickets");
}

export async function buyerSignupAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const name = String(fd.get("name") || "").trim().slice(0, 120);
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const password = String(fd.get("password") || "");
  if (name.length < 2) return { error: "Enter your name." };
  if (!isEmail(email)) return { error: "Enter a valid email address." };
  if (password.length < 8) return { error: "Use a password of at least 8 characters." };
  if (!allow("buyer-signup:" + email, 5, 60 * 60 * 1000)) return { error: "Too many tries. Please wait a while." };
  if (await q1("select 1 as x from ticketbarn_buyers where lower(email) = $1", [email])) return { error: "There is already an account with that email. Try signing in." };
  const row = await q1<{ id: string; email: string; name: string }>("insert into ticketbarn_buyers (email, password_hash, name) values ($1,$2,$3) returning id, email, name", [email, hashPassword(password), name]);
  if (!row) return { error: "We could not create the account. Please try again." };
  await sendBuyerConfirmation(row);
  await startBuyerSession(row.id);
  redirect("/my-tickets");
}

export async function resendConfirmAction(): Promise<ActionState> {
  const b = await currentBuyer();
  if (!b) return { error: "Please sign in again." };
  if (b.email_verified_at) return { ok: "Your email is already confirmed." };
  if (!allow("buyer-resend:" + b.id, 3, 60 * 60 * 1000)) return { error: "We already sent a few. Please check your spam folder or wait a while." };
  await sendBuyerConfirmation(b);
  return { ok: "Sent. Check your inbox." };
}

export async function buyerLogoutAction(): Promise<void> {
  await endBuyerSession();
  redirect("/my-tickets");
}
