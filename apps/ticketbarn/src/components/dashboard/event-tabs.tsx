"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [["", "Overview"], ["/details", "Details"], ["/tickets", "Tickets"], ["/dates", "Dates and times"], ["/promos", "Promo codes"], ["/questions", "Questions"], ["/orders", "Orders"], ["/box-office", "Box office"], ["/messages", "Messages"], ["/waitlist", "Waitlist"], ["/share", "Share"], ["/door", "Door"]];

export function EventTabs({ id }: { id: string }) {
  const path = usePathname();
  const base = `/dashboard/events/${id}`;
  return (
    <nav aria-label="Event sections" className="-mx-5 mt-4 overflow-x-auto border-b border-line px-5">
      <ul className="flex min-w-max gap-1">
        {TABS.map(([href, label]) => {
          const on = href === "" ? path === base : path.startsWith(base + href);
          return (
            <li key={href}>
              <Link href={base + href} aria-current={on ? "page" : undefined} className={`inline-flex min-h-[48px] items-center border-b-[3px] px-3 text-sm font-bold ${on ? "border-accent text-accent" : "border-transparent text-ink-soft hover:text-accent"}`}>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
