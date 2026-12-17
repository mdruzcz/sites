import Link from "next/link";
import { TEST_LOGINS, TEST_PASSWORD } from "@/lib/seed";

/** Shown on this computer and on a demo server only: the seeded test accounts and the test inbox. */
export function TestLogins({ only }: { only?: "organizer" | "buyer" | "staff" }) {
  const start = { organizer: "/login", buyer: "/my-tickets", staff: "/staff/login" } as const;
  const rows = TEST_LOGINS.filter((l) => !only || l.start === start[only]);
  return (
    <aside className="mt-6 rounded-xl border border-line bg-white p-4 text-sm" aria-label="Test accounts">
      <p className="font-bold">Test accounts</p>
      <p className="mt-1 text-muted">Every one uses the password <code className="rounded bg-accent-soft px-1.5 py-0.5 font-bold text-ink">{TEST_PASSWORD}</code></p>
      <ul className="mt-3 grid gap-2">
        {rows.map((l) => (
          <li key={l.email} className="flex flex-wrap items-baseline justify-between gap-x-3">
            <span><strong>{l.role}</strong> <span className="text-muted">({l.what})</span></span>
            <code className="font-semibold">{l.email}</code>
          </li>
        ))}
      </ul>
      <p className="mt-3">
        Emails to these test addresses are never delivered. Read them in the <Link href="/test-inbox" className="inline-block py-2 font-semibold text-accent underline">test inbox</Link> (on the test server, sign in as staff@ticketbarn.ca first).
      </p>
    </aside>
  );
}
