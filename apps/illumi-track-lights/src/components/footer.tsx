import Link from "next/link";
import { Logo } from "@/components/logo";
import { FOOTER_COLUMNS } from "@/lib/nav";
import { TRADE_CONTACT, telHref } from "@/lib/trade";
import { BRAND } from "@/lib/utils";

export function Footer() {
  const tel = telHref();
  const email = TRADE_CONTACT.email || BRAND.email;
  return (
    <footer className="on-dark mt-20 bg-[var(--color-ink)] text-white/85">
      <div className="hazard" aria-hidden />
      <div className="border-b border-white/15">
        <div className="shell flex flex-col gap-4 py-8 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-display text-[1.6rem] text-white">Fitting permanent lighting this season?</p>
            <p className="mt-1 text-sm text-white/80">Open a trade account and get the contractor price list. One business day, no obligation.</p>
          </div>
          <Link href="/trade-account" className="btn-primary shrink-0">Get trade pricing</Link>
        </div>
      </div>
      <div className="shell grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.35fr_repeat(4,1fr)]">
        <div>
          <Logo onDark />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/80">
            Permanent 12V LED track lighting for the trades: kits by run length and every component, from the counter in {BRAND.city}, Ontario.
          </p>
          <address className="mt-4 text-sm not-italic leading-relaxed text-white/85">
            {BRAND.street}
            <br />
            {BRAND.city}, {BRAND.regionCode} {BRAND.postal}
          </address>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/70">
            Counter pickup by appointment, once we email that your order is ready.{" "}
            <a href={BRAND.mapsUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">Map</a>
          </p>
          {tel && (
            <p className="mt-3 text-sm">
              <a href={tel} className="font-semibold text-white underline underline-offset-2">Trade desk: {TRADE_CONTACT.phone}</a>
            </p>
          )}
          <p className="mt-2 text-sm">
            <a href={`mailto:${email}`} className="underline underline-offset-2 hover:text-white">{email}</a>
          </p>
        </div>
        {FOOTER_COLUMNS.map((col) => (
          <div key={col.title}>
            <h2 className="eyebrow text-[var(--color-accent-bright)]">{col.title}</h2>
            <ul className="mt-4 text-sm">
              {col.links.map((l) => (
                <li key={l.href + l.label}>
                  <Link href={l.href} className="inline-flex min-h-[34px] items-center transition hover:text-white hover:underline">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/15">
        <div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-5 text-xs text-white/70">
          <p>© {new Date().getFullYear()} Illumi Track Lights · {BRAND.city}, {BRAND.region}, Canada</p>
          <p>Listed prices are retail, in Canadian dollars, and ship free in Canada. Trade pricing by account. Orders are invoiced by Master Decker Inc.</p>
        </div>
      </div>
    </footer>
  );
}
