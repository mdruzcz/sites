import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/header";
import { StaffChrome } from "@/components/staff-chrome";

/** Team member pages are private working screens: never indexed, and no public site header or footer. */
export const metadata: Metadata = { title: "Team", robots: { index: false, follow: false } };

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  const bar = (
    <header className="border-b border-line bg-white">
      <div className="wrap flex min-h-[56px] items-center justify-between gap-3">
        <Link href="/staff" className="inline-flex min-h-[44px] items-center" aria-label="Ticketbarn team home">
          <Logo />
        </Link>
        <span className="rounded-full bg-accent-soft px-3 py-1 text-sm font-bold text-accent">Team</span>
      </div>
    </header>
  );
  return <StaffChrome bar={bar}>{children}</StaffChrome>;
}
