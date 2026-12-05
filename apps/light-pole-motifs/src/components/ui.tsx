import Image from "next/image";
import Link from "next/link";
import { photo as getPhoto, richParts } from "@/lib/content";
import type { Article, Faq } from "@/lib/types";
import { MotifArt } from "./motif-art";

/* ---------- headlines ---------- */

export function Eyebrow({ children, rule = true, className = "" }: { children: React.ReactNode; rule?: boolean; className?: string }) {
  return <p className={`eyebrow ${rule ? "eyebrow-rule" : ""} ${className}`}>{children}</p>;
}

/** Bold sans line + italic serif accent, the site's signature headline. */
export function Headline({ title, accent, as = "h2", size = "h2", className = "" }: { title: string; accent?: string; as?: "h1" | "h2" | "h3"; size?: "h1" | "h2"; className?: string }) {
  const Tag = as;
  return (
    <Tag className={`display ${size} ${className}`}>
      {title}
      {accent && <span className="accent mt-1">{accent}</span>}
    </Tag>
  );
}

export function Rich({ text }: { text: string }) {
  return (
    <>
      {richParts(text).map((p, i) => (p.bold ? <strong key={i}>{p.text}</strong> : <span key={i}>{p.text}</span>))}
    </>
  );
}

export function Arrow({ down = false }: { down?: boolean }) {
  return (
    <span aria-hidden className="text-[0.8em]">
      {down ? "↓" : "↗"}
    </span>
  );
}

export function TextLink({ href, children, down = false }: { href: string; children: React.ReactNode; down?: boolean }) {
  return (
    <Link href={href} className="text-link">
      {children} <Arrow down={down} />
    </Link>
  );
}

/* ---------- photos ---------- */

export function Photo({
  k,
  className = "",
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority = false,
  position = "center",
  alt,
}: {
  k: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  position?: string;
  alt?: string;
}) {
  const p = getPhoto(k);
  return (
    <div className={`shimmer relative overflow-hidden ${className}`}>
      <Image
        src={p.src}
        alt={alt ?? p.alt}
        fill
        sizes={sizes}
        priority={priority}
        quality={70}
        placeholder="blur"
        blurDataURL={p.blur}
        className="object-cover"
        style={{ objectPosition: position }}
      />
    </div>
  );
}

/* ---------- cards ---------- */

/** Encore-style card: picture on top, tan footer with title, arrow and one line. */
export function ArticleCard({ a, sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" }: { a: Article; sizes?: string }) {
  return (
    <Link href={a.path} className="group flex h-full flex-col overflow-hidden bg-[var(--page-2)] transition-shadow hover:shadow-[0_24px_40px_-30px_rgba(0,0,0,0.5)]">
      {a.illustration ? (
        <div className="grid aspect-[4/3] place-items-center bg-[var(--page-2)] text-[var(--gold-ink)]">
          <MotifArt icon={a.illustration} className="h-[82%] w-auto transition-transform duration-500 group-hover:scale-[1.04]" />
        </div>
      ) : (
        <Photo k={a.photo} className="aspect-[4/3]" sizes={sizes} />
      )}
      <div className="card-tan flex flex-1 flex-col px-4 py-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="h3">{a.navLabel}</h3>
          <span className="mt-1 text-sm text-[var(--gold-ink)]">
            <Arrow />
          </span>
        </div>
        <p className="mt-1.5 text-[0.85rem] leading-snug text-[var(--muted)]">{a.summary}</p>
      </div>
    </Link>
  );
}

export function CardGrid({ items, cols = 4 }: { items: Article[]; cols?: 3 | 4 }) {
  return (
    <ul className={`grid gap-4 sm:grid-cols-2 ${cols === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
      {items.map((a) => (
        <li key={a.path}>
          <ArticleCard a={a} />
        </li>
      ))}
    </ul>
  );
}

/* ---------- FAQ ---------- */

export function FaqList({ items }: { items: readonly Faq[] }) {
  return (
    <div className="border-t border-[var(--line)]">
      {items.map((f) => (
        <details key={f.q} className="faq-item border-b border-[var(--line)]">
          <summary className="flex min-h-[64px] items-center justify-between gap-6 py-4 text-[1.02rem] font-bold leading-snug">
            {f.q}
            <span className="faq-plus shrink-0 text-2xl font-light leading-none" aria-hidden>
              +
            </span>
          </summary>
          <p className="pb-6 pr-8 text-[var(--muted)]">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

/** Two-column FAQ block: headline left, accordion right. */
export function FaqSection({ eyebrow, title, accent, text, items, link }: { eyebrow?: string; title: string; accent: string; text?: string; items: readonly Faq[]; link?: { label: string; href: string } }) {
  return (
    <section className="section bg-[var(--page-2)]" aria-labelledby="faq-heading">
      <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div>
          {eyebrow && <Eyebrow rule={false}>{eyebrow}</Eyebrow>}
          <h2 id="faq-heading" className="display h2 mt-4">
            {title}
            <span className="accent mt-1">{accent}</span>
          </h2>
          {text && <p className="lede mt-5 max-w-sm">{text}</p>}
          {link && (
            <div className="mt-6">
              <TextLink href={link.href}>{link.label}</TextLink>
            </div>
          )}
        </div>
        <FaqList items={items} />
      </div>
    </section>
  );
}

/* ---------- breadcrumbs ---------- */

export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="font-[family-name:var(--font-ui)] text-[0.78rem] text-[var(--muted)]">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <li>
          <Link href="/" className="inline-flex min-h-[44px] items-center hover:text-[var(--ink)]">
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
              <Link href={it.path} className="inline-flex min-h-[44px] items-center hover:text-[var(--ink)]">
                {it.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
