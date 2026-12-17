import type { Metadata } from "next";
import Link from "next/link";
import { q1 } from "@/lib/db";
import { ActionForm } from "@/components/dashboard/action-form";
import { acceptInviteAction } from "../../actions";

export const metadata: Metadata = { title: "Join the team", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const invite = /^[A-Z0-9]{16,64}$/.test(token)
    ? await q1<{ name: string; email: string; role: string; organizer: string }>(
        `select s.name, s.email, s.role, o.name as organizer from ticketbarn_staff s join ticketbarn_organizers o on o.id = s.organizer_id
         where s.invite_token = $1 and s.invite_expires_at > now() and s.active`,
        [token],
      )
    : null;

  if (!invite) {
    return (
      <div className="wrap max-w-md py-12">
        <p className="eyebrow">Team invite</p>
        <h1 className="mt-1 text-3xl font-extrabold">This invite link has expired or was already used</h1>
        <p className="mt-3 text-muted">Invite links work once and last 7 days. Ask the organizer to send you a new one from their Team page.</p>
        <p className="mt-6">Already set a password? <Link href="/staff/login" className="inline-block py-2 font-semibold text-accent underline">Sign in</Link></p>
      </div>
    );
  }

  return (
    <div className="wrap max-w-md py-10">
      <p className="eyebrow">{invite.organizer}</p>
      <h1 className="mt-1 text-3xl font-extrabold">Hi {invite.name.split(" ")[0]}, choose a password</h1>
      <p className="mt-2 text-muted">
        You are joining {invite.organizer} as {invite.role === "box_office" ? "box office: you can sell tickets and scan them" : "gate staff: you can scan tickets"}.
        You will sign in with <strong>{invite.email}</strong>.
      </p>
      <div className="card mt-6 p-6">
        <ActionForm action={acceptInviteAction} submit="Save and sign in" busy="Saving..." buttonClass="btn w-full !min-h-[52px]">
          <input type="hidden" name="token" value={token} />
          <input type="text" name="username" autoComplete="username" value={invite.email} readOnly hidden />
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
