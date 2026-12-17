import Link from "next/link";
import { Logo } from "./header";
import { site } from "@/lib/site";
import { USE_CASES } from "@/lib/content/use-cases";

type Col = { title: string; links: [label: string, href: string][] };

const COLS: Col[] = [
  { title: "Product", links: [["Features", "/features"], ["How it works", "/how-it-works"], ["Pricing", "/pricing"], ["Browse events", "/events"]] },
  { title: "Who it's for", links: USE_CASES.map((u) => [u.nav, `/for/${u.slug}`] as [string, string]) },
  { title: "Support", links: [["Help centre", "/help"], ["Find my tickets", "/find-tickets"], ["Contact", "/contact"], ["Accessibility", "/accessibility"]] },
  { title: "Legal", links: [["Privacy", "/privacy"], ["Terms", "/terms"], ["Organizer terms", "/organizer-terms"], ["Refund policy", "/refund-policy"]] },
];

// 44px tall on phones for an easy tap; tighter on larger screens where a pointer is used.
const linkCls = "inline-flex min-h-[44px] items-center hover:text-white hover:underline md:min-h-[34px]";

export function Footer() {
  return (
    <footer className="bg-night text-white/80 mt-20">
      <div className="wrap py-12 grid gap-10 lg:grid-cols-[1.1fr_3fr]">
        <div>
          <Logo light />
          <p className="mt-3 text-sm max-w-xs">Tickets for light shows, light trails and holiday nights out. Flat $1 a ticket. Built in Ontario.</p>
          <p className="mt-4 text-sm font-semibold text-white">Need a hand?</p>
          <a className={`${linkCls} text-sm underline`} href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
          {COLS.map((col) => (
            <nav key={col.title} aria-label={col.title} className="text-sm">
              <p className="font-semibold text-white mb-1">{col.title}</p>
              <ul>
                {col.links.map(([label, href]) => (
                  <li key={href}><Link className={linkCls} href={href}>{label}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="wrap py-4 flex flex-wrap items-center justify-between gap-x-6 text-sm text-white/60">
          <p className="py-2">© {new Date().getFullYear()} Ticketbarn. Prices in Canadian dollars.</p>
          <ul className="flex flex-wrap gap-x-5">
            <li><Link className={linkCls} href="/about">About</Link></li>
            <li><Link className={linkCls} href="/compare">Compare fees</Link></li>
            <li><Link className={linkCls} href="/dashboard">Organizer dashboard</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
