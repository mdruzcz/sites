import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentOrganizer } from "@/lib/auth";
import { ActionForm } from "@/components/dashboard/action-form";
import { signupAction } from "../login/actions";

export const metadata: Metadata = { title: "Create an organizer account", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function SignupPage() {
  if (await currentOrganizer()) redirect("/dashboard");
  return (
    <div className="wrap max-w-md py-12">
      <p className="eyebrow">Sell tickets</p>
      <h1 className="mt-1 text-3xl font-extrabold">Create your organizer account</h1>
      <p className="mt-2 text-muted">Free to set up. You pay $1 per paid ticket, and nothing on free tickets.</p>
      <div className="card mt-6 p-6">
        <ActionForm action={signupAction} submit="Create account" busy="Creating..." buttonClass="btn w-full">
          <div>
            <label className="label" htmlFor="name">Organization or event name</label>
            <input className="field" id="name" name="name" autoComplete="organization" required maxLength={120} />
          </div>
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input className="field" id="email" name="email" type="email" autoComplete="email" required />
          </div>
          <div>
            <label className="label" htmlFor="password">Password (8 characters or more)</label>
            <input className="field" id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
          </div>
        </ActionForm>
      </div>
      <p className="mt-6 text-sm">
        Already have an account? <Link href="/login" className="inline-block py-2 font-semibold text-accent underline">Sign in</Link>
      </p>
    </div>
  );
}
