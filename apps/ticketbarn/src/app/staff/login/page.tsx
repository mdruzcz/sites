import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isLocalTesting } from "@/lib/buyer";
import { currentStaff } from "@/lib/staff";
import { TestLogins } from "@/components/test-logins";
import { ActionForm } from "@/components/dashboard/action-form";
import { staffLoginAction } from "../actions";

export const metadata: Metadata = { title: "Team sign in", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function StaffLoginPage() {
  if (await currentStaff()) redirect("/staff");
  const local = await isLocalTesting();
  return (
    <div className="wrap max-w-md py-10">
      <p className="eyebrow">Gate and box office team</p>
      <h1 className="mt-1 text-3xl font-extrabold">Sign in to work the gate</h1>
      <p className="mt-2 text-muted">Use the email your organizer invited and the password you chose.</p>
      <div className="card mt-6 p-6">
        <ActionForm action={staffLoginAction} submit="Sign in" busy="Signing in..." buttonClass="btn w-full !min-h-[52px]">
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input className="field !min-h-[52px]" id="email" name="email" type="email" inputMode="email" autoComplete="email" required />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input className="field !min-h-[52px]" id="password" name="password" type="password" autoComplete="current-password" required />
          </div>
        </ActionForm>
      </div>
      {local && <TestLogins only="staff" />}
      <p className="mt-6 text-sm">
        Organizer? <Link href="/login" className="inline-block py-2 font-semibold text-accent underline">Sign in here</Link>
      </p>
    </div>
  );
}
