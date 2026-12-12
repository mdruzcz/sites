import Image from "next/image";
import Link from "next/link";
import { linkInfo, photo, richParts } from "@/lib/content";
import { phoneDisplay, phoneHref, site } from "@/lib/site";
import type { Faq } from "@/lib/types";

/* ---------- icons ---------- */
const PATHS: Record<string, string> = {
  phone: "M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.58 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.58 3.6a1 1 0 0 1-.25 1L6.6 10.8Z",
  chat: "M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-7.6L7 21v-4H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm3 4.5v1.8h10V8.5H7Zm0 3.4v1.8h7v-1.8H7Z",
  check: "M9.2 16.6 4.8 12.2l1.6-1.6 2.8 2.8 8.4-8.4 1.6 1.6-10 10Z",
  arrow: "M13.2 5.2 20 12l-6.8 6.8-1.5-1.5 4.2-4.2H4v-2.2h11.9l-4.2-4.2 1.5-1.5Z",
  shield: "M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Zm-1.2 14.2-3.4-3.4 1.5-1.5 1.9 1.9 4.4-4.4 1.5 1.5-5.9 5.9Z",
  calendar: "M7 2h2v2h6V2h2v2h3a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3V2Zm12 8H5v9h14v-9Z",
  palette: "M12 3a9 9 0 0 0 0 18c1.4 0 2-.9 2-1.8 0-.5-.2-.9-.5-1.3-.3-.4-.5-.7-.5-1.2 0-.9.8-1.7 1.8-1.7H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8ZM7 12.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm2.5-4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm2.5 4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Z",
  snow: "M11 2h2v4.1l2.5-1.5 1 1.8L13 8.5v2.4l2.1-1.2.1-3.3h2.1l-.1 2.1 3.5-2 1 1.7-3.5 2 1.8 1-1 1.8-2.9-1.6L14 12l2.1 1.2 2.9-1.6 1 1.8-1.8 1 3.5 2-1 1.7-3.5-2 .1 2.1h-2.1l-.1-3.3L13 13.1v2.4l3.5 2.1-1 1.8-2.5-1.5V22h-2v-4.1l-2.5 1.5-1-1.8 3.5-2.1v-2.4l-2.1 1.2-.1 3.3H6.700l.1-2.1-3.5 2-1-1.7 3.5-2-1.8-1 1-1.8 2.900 1.600L10 12l-2.100-1.200-2.900 1.600-1-1.8 1.8-1-3.500-2 1-1.700 3.500 2-.1-2.100h2.100l.1 3.300L11 10.900V8.500L7.500 6.400l1-1.800L11 6.100V2Z",
  wifi: "M12 18.5a1.8 1.8 0 1 1 0 3.600 1.800 1.800 0 0 1 0-3.600ZM2 9.300a14.500 14.500 0 0 1 20 0l-1.600 1.600a12.200 12.200 0 0 0-16.800 0L2 9.300Zm3.600 3.600a9.400 9.400 0 0 1 12.800 0l-1.600 1.600a7.100 7.100 0 0 0-9.600 0l-1.600-1.600Zm3.500 3.500a4.400 4.400 0 0 1 5.800 0l-2.900 2.900-2.900-2.900Z",
  ruler: "M3 16.200 16.200 3 21 7.800 7.800 21 3 16.200Zm3.100 0 1.700 1.700 1.300-1.300-1-1 1.200-1.200 1 1 1.400-1.400-1.700-1.700 1.200-1.200 1.700 1.700 1.400-1.400-1-1 1.200-1.200 1 1 1.300-1.300-1.700-1.700L6.100 16.200Z",
  home: "m12 3 9 7.500-1.400 1.600L18 10.800V20a1 1 0 0 1-1 1h-3.500v-6h-3v6H7a1 1 0 0 1-1-1v-9.200l-1.600 1.300L3 10.500 12 3Z",
  bolt: "M13 2 4 13.500h6.300L9 22l10-12.500h-6.300L13 2Z",
  clock: "M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Zm0 2.200a7.800 7.800 0 1 0 0 15.600 7.800 7.800 0 0 0 0-15.600Zm-1.100 3.300h2.200v4.100l3.200 1.900-1.100 1.900-4.300-2.600V7.500Z",
  music: "M9 3h11v13.500a3.500 3.500 0 1 1-2.200-3.250V7.400H11.200v11.100A3.500 3.500 0 1 1 9 15.250V3Z",
  layers: "m12 2 10 5.500-10 5.500L2 7.500 12 2Zm-7.400 9.600L12 15.700l7.400-4.100L22 13l-10 5.500L2 13l2.600-1.400Zm0 4.500L12 20.200l7.400-4.100L22 17.500 12 23 2 17.500l2.600-1.400Z",
};

export function Icon({ name, size = 20, className }: { name: keyof typeof PATHS | string; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d={PATHS[name] ?? PATHS.check} />
    </svg>
  );
}

/* ---------- logo ---------- */
export function Logo({ onDark = false }: { onDark?: boolean }) {
  const aurora = site.layout === "aurora";
  return (
    <Link href="/" className="inline-flex min-h-[44px] items-center gap-2.5" aria-label={`${site.name} home`}>
      <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden className="flex-none">
        {aurora ? (
          <>
            <rect width="36" height="36" rx="11" fill="var(--accent)" />
            <path d="M6 22 18 11l12 11" fill="none" stroke="var(--on-accent)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            {[
              [9, 24.500],
              [13.500, 20.300],
              [18, 16.200],
              [22.500, 20.300],
              [27, 24.500],
            ].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="1.700" fill="var(--on-accent)" />
            ))}
          </>
        ) : (
          <>
            <path d="M4 18 18 6l14 12v13H4V18Z" fill="var(--accent-2)" />
            <path d="M4 18 18 6l14 12" fill="none" stroke="var(--accent)" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round" />
            {[
              [8, 17.800],
              [13, 13.500],
              [18, 9.300],
              [23, 13.500],
              [28, 17.800],
            ].map(([x, y]) => (
              <circle key={x} cx={x} cy={y + 3.200} r="1.500" fill="#ffd9a8" />
            ))}
            <rect x="15" y="22" width="6" height="9" fill="#ffd9a8" opacity="0.900" />
          </>
        )}
      </svg>
      <span className="leading-none">
        <span className="block text-[0.62rem] font-bold uppercase tracking-[0.2em]" style={{ color: onDark ? "var(--accent-on-dark)" : "var(--link)" }}>
          Permanent Lighting
        </span>
        <span className="block text-[1.18rem] font-bold tracking-tight" style={{ fontFamily: "var(--font-head)" }}>
          {site.city}
        </span>
      </span>
    </Link>
  );
}

/* ---------- photo ---------- */
export function Pic({
  k,
  sizes,
  priority,
  className,
  fill = true,
  alt,
}: {
  k: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  fill?: boolean;
  alt?: string;
}) {
  const p = photo(k);
  return fill ? (
    <Image src={p.src} alt={alt ?? p.alt} fill sizes={sizes} priority={priority} placeholder="blur" blurDataURL={p.blur} quality={70} className={`object-cover ${className ?? ""}`} />
  ) : (
    <Image src={p.src} alt={alt ?? p.alt} width={p.width} height={p.height} sizes={sizes} priority={priority} placeholder="blur" blurDataURL={p.blur} quality={70} className={className} />
  );
}

/* ---------- certified seal ---------- */
export function Seal({ size = 132, className }: { size?: number; className?: string }) {
  const id = "seal-arc";
  return (
    <svg width={size} height={size} viewBox="0 0 140 140" role="img" aria-label={`${site.system.brand} Certified Contractor, ${site.cityLong}`} className={className}>
      <defs>
        <path id={id} d="M70 70 m-52 0 a52 52 0 1 1 104 0 a52 52 0 1 1 -104 0" />
      </defs>
      <circle cx="70" cy="70" r="68" fill="var(--accent)" />
      <circle cx="70" cy="70" r="62" fill="none" stroke="var(--on-accent)" strokeWidth="1" strokeDasharray="2 4" />
      <circle cx="70" cy="70" r="40" fill="var(--on-accent)" />
      <text fontSize="8.6" fontWeight="700" fill="var(--on-accent)" style={{ fontFamily: "var(--font-body)" }}>
        <textPath href={`#${id}`} startOffset="0" textLength="322" lengthAdjust="spacing">
          {`${site.system.brand.toUpperCase()} · CERTIFIED CONTRACTOR · ${site.city.toUpperCase()} ·`}
        </textPath>
      </text>
      <path d="m53 71 11 11 23-24" fill="none" stroke="var(--accent)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------- text ---------- */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {richParts(text).map((p, i) => (p.bold ? <strong key={i}>{p.text}</strong> : <span key={i}>{p.text}</span>))}
    </>
  );
}

export function SectionHead({ eyebrow, title, intro, center = false, as: Tag = "h2" }: { eyebrow?: string; title: React.ReactNode; intro?: React.ReactNode; center?: boolean; as?: "h1" | "h2" }) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <Tag className="h2">{title}</Tag>
      {intro && <p className="lede mt-4">{intro}</p>}
    </div>
  );
}

export function Crumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-[var(--muted)]">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <li>
          <Link href="/" className="inline-flex min-h-[44px] min-w-[44px] items-center hover:text-[var(--link)]">
            Home
          </Link>
        </li>
        {items.map((it, i) => (
          <li key={it.path} className="flex items-center gap-2">
            <span aria-hidden>/</span>
            {i === items.length - 1 ? (
              <span aria-current="page" className="text-[var(--ink)]">
                {it.name}
              </span>
            ) : (
              <Link href={it.path} className="inline-flex min-h-[44px] min-w-[44px] items-center hover:text-[var(--link)]">
                {it.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function FaqList({ items, openFirst = false }: { items: readonly Faq[]; openFirst?: boolean }) {
  return (
    <div className="faq border-t border-[var(--line)]">
      {items.map((f, i) => (
        <details key={f.q} open={openFirst && i === 0}>
          <summary>{f.q}</summary>
          <p className="answer">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

/** Cards that link to other pages on the site, labelled from the content index. */
export function LinkCards({ paths, cols = 3 }: { paths: string[]; cols?: 2 | 3 }) {
  return (
    <ul className={`grid gap-4 ${cols === 3 ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2"}`}>
      {paths.map((p) => {
        const info = linkInfo(p);
        return (
          <li key={p}>
            <Link href={p} className="card card-link h-full p-5">
              <span className="h3 flex items-center justify-between gap-3">
                {info.label}
                <Icon name="arrow" size={18} className="flex-none text-[var(--link)]" />
              </span>
              {info.summary && <span className="mt-2 block text-[0.95rem] text-[var(--muted)]">{info.summary}</span>}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function StoreButtons({ className }: { className?: string }) {
  return (
    <div className={`flex flex-wrap gap-3 ${className ?? ""}`}>
      <a href={site.system.appStore} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
        Get it for iPhone
      </a>
      <a href={site.system.playStore} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
        Get it for Android
      </a>
    </div>
  );
}

/** Closing call to action used at the bottom of most pages. */
export function CtaBand({ title, text }: { title?: string; text?: string }) {
  return (
    <section className="on-dark relative overflow-hidden">
      {site.layout === "aurora" && (
        <>
          <span className="glow" style={{ background: "var(--accent)", width: 420, height: 420, left: "-8%", top: "-40%" }} />
          <span className="glow" style={{ background: "var(--accent-2)", width: 460, height: 460, right: "-10%", bottom: "-55%" }} />
        </>
      )}
      <div className="wrap relative flex flex-col items-start gap-8 py-16 md:flex-row md:items-center md:justify-between md:py-20">
        <div className="max-w-2xl">
          <p className="eyebrow mb-3">
            {site.system.brand} Certified Contractor · {site.city}
          </p>
          <h2 className="h2">{title ?? `Ready to see a price for your ${site.layout === "hearth" ? "place" : "home"}?`}</h2>
          <p className="lede mt-4">
            {text ?? `Quotes are free and there is no pressure. We measure the roofline, show you where the track goes and give you a firm number. We reply within ${site.responseTime}.`}
          </p>
        </div>
        <div className="flex flex-none flex-col gap-3 sm:flex-row md:flex-col">
          <Link href="/contact" className="btn btn-primary">
            Get a free quote <Icon name="arrow" size={18} />
          </Link>
          {phoneHref && (
            <a href={phoneHref} className="btn btn-ghost">
              <Icon name="phone" size={18} /> {phoneDisplay}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
