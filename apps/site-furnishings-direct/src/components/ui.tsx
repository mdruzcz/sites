import Link from "next/link";
import { productPath, productsIn, type Category, type Faq, type Product } from "@/lib/content";
import { phoneHref, site } from "@/lib/site";
import { ProductArt } from "./product-art";

export function Headline({ title, accent, as = "h2", size = "h2", className = "" }: { title: string; accent?: string; as?: "h1" | "h2" | "h3"; size?: "h1" | "h2"; className?: string }) {
  const Tag = as;
  return (
    <Tag className={`display ${size} ${className}`}>
      {title}
      {accent && <span className="accent mt-2 text-[0.72em]">{accent}</span>}
    </Tag>
  );
}

export function SectionHead({ eyebrow, title, accent, text, center = true }: { eyebrow?: string; title: string; accent?: string; text?: string; center?: boolean }) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <Headline title={title} accent={accent} className="mt-3" />
      {center && (
        <div className="dots mt-5">
          <span />
        </div>
      )}
      {text && <p className="lede mt-5">{text}</p>}
    </div>
  );
}

export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-[0.8rem] text-[var(--muted)]">
      <ol className="flex flex-wrap items-center gap-x-2">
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

/** Square catalogue tile with drawing, name and model number, like a product grid card. */
export function ProductCard({ p, badge, onSoft = false }: { p: Product; badge?: string; onSoft?: boolean }) {
  return (
    <Link href={productPath(p)} className="group flex h-full flex-col">
      <div className={`relative grid aspect-square place-items-center transition-colors ${onSoft ? "bg-white group-hover:bg-[#fbfbfc]" : "bg-[var(--soft)] group-hover:bg-[#efeef2]"}`}>
        <ProductArt art={p.art} label={`${p.name} drawing`} className="w-[86%] transition-transform duration-500 group-hover:scale-[1.04]" />
        {badge && <span className="absolute left-3 top-3 bg-[var(--accent)] px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-white">{badge}</span>}
        {p.ada && <span className="absolute right-3 top-3 border border-[var(--ink)] bg-white px-2 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-[var(--ink)]">Accessible</span>}
      </div>
      <div className="flex flex-1 flex-col pt-4">
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">{p.sku}</p>
        <h3 className="h3 mt-1 group-hover:text-[var(--accent-ink)]">{p.name}</h3>
        <p className="mt-1.5 text-[0.88rem] leading-snug text-[var(--muted)]">{p.short}</p>
        <span className="mt-3 text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-[var(--ink)] underline decoration-[var(--accent)] decoration-2 underline-offset-[6px]">View details</span>
      </div>
    </Link>
  );
}

export function ProductGrid({ items, badgeFirst = false, onSoft = false }: { items: Product[]; badgeFirst?: boolean; onSoft?: boolean }) {
  return (
    <ul className="grid grid-cols-1 gap-x-6 gap-y-10 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((p) => (
        <li key={p.sku}>
          <ProductCard p={p} onSoft={onSoft} badge={badgeFirst && p.rank === 1 ? "Best seller" : undefined} />
        </li>
      ))}
    </ul>
  );
}

/** Category tile: the lead product drawing over a name band. */
export function CategoryTile({ c }: { c: Category }) {
  const lead = productsIn(c.slug)[0];
  return (
    <Link href={`/${c.slug}`} className="group block">
      <div className="grid aspect-[3/2] place-items-center bg-[var(--soft)] transition-colors group-hover:bg-[#efeef2]">
        {lead && <ProductArt art={lead.art} label={`${c.name} category`} className="w-[78%] transition-transform duration-500 group-hover:scale-[1.05]" />}
      </div>
      <div className="flex items-center justify-between gap-3 border-b-2 border-transparent py-3 group-hover:border-[var(--accent)]">
        <h3 className="text-[1.05rem] font-semibold uppercase tracking-[0.08em] text-[var(--ink)]">{c.name}</h3>
        <span className="text-[var(--accent)]" aria-hidden>
          →
        </span>
      </div>
      <p className="text-[0.88rem] text-[var(--muted)]">{c.card}</p>
    </Link>
  );
}

export function FaqList({ items }: { items: readonly Faq[] }) {
  return (
    <div className="border-t border-[var(--line)]">
      {items.map((f) => (
        <details key={f.q} className="faq-item border-b border-[var(--line)]">
          <summary className="flex min-h-[60px] items-center justify-between gap-6 py-4 font-semibold leading-snug text-[var(--ink)]">
            {f.q}
            <span className="faq-plus shrink-0 text-2xl font-light leading-none text-[var(--accent)]" aria-hidden>
              +
            </span>
          </summary>
          <p className="pb-5 pr-8 text-[var(--muted)]">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

/** Dark closing call to action, same on every page. */
export function CtaBand() {
  return (
    <section className="on-dark">
      <div className="wrap flex flex-col gap-8 py-14 md:flex-row md:items-center md:justify-between md:py-16">
        <div className="max-w-xl">
          <p className="display h2">
            Start your project.
            <span className="accent mt-2 text-[0.72em]">Delivered pricing in one business day.</span>
          </p>
          <p className="muted mt-4">Send us your list, a site plan or a photo of the space. We quote freight to your door and include spec sheets for every product.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/quote" className="btn btn-light">
            Request a quote
          </Link>
          {phoneHref && (
            <a href={phoneHref} className="btn border-white/50 text-white hover:bg-white/10">
              Call {site.phone}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

export function Check() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.4" aria-hidden className="mt-[3px] shrink-0">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}
