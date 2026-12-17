import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentOrganizer } from "@/lib/auth";
import { isLocalTesting } from "@/lib/buyer";
import { TestLogins } from "@/components/test-logins";
import { ActionForm } from "@/components/dashboard/action-form";
import { loginAction } from "./actions";

export const metadata: Metadata = { title: "Organizer sign in", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await currentOrganizer()) redirect("/dashboard");
  const local = await isLocalTesting();
  return (
    <div className="wrap max-w-md py-12">
      <p className="eyebrow">Organizers</p>
      <h1 className="mt-1 text-3xl font-extrabold">Sign in</h1>
      <div className="card mt-6 p-6">
        <ActionForm action={loginAction} submit="Sign in" busy="Signing in..." buttonClass="btn w-full">
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input className="field" id="email" name="email" type="email" autoComplete="email" required />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input className="field" id="password" name="password" type="password" autoComplete="current-password" required />
          </div>
        </ActionForm>
      </div>
      {local && <TestLogins only="organizer" />}
      <p className="mt-6 text-sm">
        New here? <Link href="/signup" className="inline-block py-2 font-semibold text-accent underline">Create an organizer account</Link>
      </p>
      <p className="text-sm">
        Bought tickets? <Link href="/my-tickets" className="inline-block py-2 font-semibold text-accent underline">Go to My tickets</Link>
      </p>
    </div>
  );
}
