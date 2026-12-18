import type { Metadata } from "next";
import Link from "next/link";
import { q1 } from "@/lib/db";
import { ActionForm } from "@/components/dashboard/action-form";
import { setPasswordAction } from "../actions";

export const metadata: Metadata = { title: "Choose a password", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

type Link_ = { kind: "organizer" | "buyer"; email: string; name: string; is_admin: boolean };

export default async function SetPasswordPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const link = /^[A-Z0-9]{24,64}$/.test(token)
    ? await q1<Link_>(
        `select l.kind, coalesce(o.email, b.email) as email, coalesce(o.name, b.name) as name, coalesce(o.is_admin, false) as is_admin
           from ticketbarn_password_links l
           left join ticketbarn_organizers o on l.kind = 'organizer' and o.id = l.account_id
           left join ticketbarn_buyers b on l.kind = 'buyer' and b.id = l.account_id
          where l.token = $1 and l.used_at is null and l.expires_at > now()`,
        [token],
      )
    : null;

  if (!link?.email) {
    return (
      <div className="wrap max-w-md py-12">
        <p className="eyebrow">Choose a password</p>
        <h1 className="mt-1 text-3xl font-extrabold">This link has expired or was already used</h1>
        <p className="mt-3 text-muted">Password links work once. If you already chose a password, sign in.</p>
        <p className="mt-6 flex flex-wrap gap-4">
          <Link href="/login" className="inline-block py-2 font-semibold text-accent underline">Organizer sign in</Link>
          <Link href="/my-tickets" className="inline-block py-2 font-semibold text-accent underline">Find my tickets</Link>
        </p>
      </div>
    );
  }

  const what = link.kind === "buyer" ? "your tickets" : link.is_admin ? "the Ticketbarn admin" : "your organizer dashboard";
  return (
    <div className="wrap max-w-md py-10">
      <p className="eyebrow">{link.name || "Your account"}</p>
      <h1 className="mt-1 text-3xl font-extrabold">Choose a password</h1>
      <p className="mt-2 text-muted">
        This opens {what}. You will sign in with <strong>{link.email}</strong>. The link works once.
      </p>
      <div className="card mt-6 p-6">
        <ActionForm action={setPasswordAction} submit="Save and sign in" busy="Saving..." buttonClass="btn w-full !min-h-[52px]">
          <input type="hidden" name="token" value={token} />
          <input type="text" name="username" autoComplete="username" value={link.email} readOnly hidden />
          <div>
            <label className="label" htmlFor="password">New password (8 characters or more)</label>
            <input className="field !min-h-[52px]" id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
          </div>
          <div>
            <label className="label" htmlFor="confirm">Type it again</label>
            <input className="field !min-h-[52px]" id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required />
          </div>
        </ActionForm>
      </div>
    </div>
  );
}
