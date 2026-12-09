import Image from "next/image";
import Link from "next/link";
import { categoryImages, hasTag, money, productImages, productPath, settingImage, type Category, type Faq, type Img, type Product, type Setting } from "@/lib/content";
import { phoneHref, site } from "@/lib/site";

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

/** next/image with the blur-up placeholder and a shimmer behind it while loading. */
export function Photo({ img, alt, sizes, priority = false, fit = "cover", className = "" }: { img: Img; alt: string; sizes: string; priority?: boolean; fit?: "cover" | "contain"; className?: string }) {
  return (
    <div className={`relative overflow-hidden ${fit === "cover" ? "shimmer" : ""} ${className}`}>
      <Image src={img.src} alt={alt} fill sizes={sizes} priority={priority} quality={75} placeholder="blur" blurDataURL={img.blur} className={fit === "cover" ? "object-cover" : "object-contain"} />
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

const BADGES: { tag: Parameters<typeof hasTag>[1]; label: string; cls: string }[] = [
  { tag: "best-seller", label: "Best seller", cls: "bg-[var(--accent)] text-white" },
  { tag: "quick-ship", label: "Quick ship", cls: "bg-[var(--ink)] text-white" },
  { tag: "value", label: "Value pick", cls: "bg-[#2f6b4f] text-white" },
];

export function Badges({ p, max = 2 }: { p: Product; max?: number }) {
  const list = BADGES.filter((b) => hasTag(p, b.tag)).slice(0, max);
  if (!list.length) return null;
  return (
    <span className="flex flex-wrap gap-1.5">
      {list.map((b) => (
        <span key={b.tag} className={`px-2 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.12em] ${b.cls}`}>
          {b.label}
        </span>
      ))}
    </span>
  );
}

/** Square catalogue card: product photo on white, model number, name and one line. */
export function ProductCard({ p }: { p: Product }) {
  const img = productImages(p.slug)[0];
  return (
    <Link href={productPath(p)} className="group flex h-full flex-col">
      <div className="relative aspect-square border border-[var(--line)] bg-white transition-colors group-hover:border-[var(--ink)]">
        {img && (
          <div className="absolute inset-3">
            <Photo img={img} alt={`${p.name} (${p.sku}), ${p.material.toLowerCase()}`} sizes="(min-width: 1280px) 290px, (min-width: 1024px) 31vw, (min-width: 480px) 46vw, 92vw" fit="contain" className="h-full w-full" />
          </div>
        )}
        <span className="absolute left-3 top-3">
          <Badges p={p} />
        </span>
      </div>
      <div className="flex flex-1 flex-col pt-4">
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">Model {p.sku}</p>
        <h3 className="h3 mt-1 group-hover:text-[var(--accent-ink)]">{p.name}</h3>
        <p className="mt-1.5 text-[0.88rem] leading-snug text-[var(--muted)]">{p.short}</p>
        <p className="mt-3 text-[0.95rem] text-[var(--ink)]">
          <span className="text-[0.8rem] text-[var(--muted)]">From</span> <strong className="font-semibold">{money(p.priceFrom)}</strong> <span className="text-[0.75rem] text-[var(--muted)]">CAD</span>
        </p>
        <span className="mt-2 text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-[var(--ink)] underline decoration-[var(--accent)] decoration-2 underline-offset-[6px]">View details</span>
      </div>
    </Link>
  );
}

export function ProductGrid({ items }: { items: Product[] }) {
  return (
    <ul className="grid grid-cols-1 gap-x-6 gap-y-10 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((p) => (
        <li key={p.sku}>
          <ProductCard p={p} />
        </li>
      ))}
    </ul>
  );
}

/** Shop by Category tile: cut-out product photo over the category name. */
export function CategoryTile({ c }: { c: Category }) {
  const img = categoryImages(c.slug).tile;
  return (
    <Link href={`/${c.slug}`} className="group block">
      <div className="bg-[var(--soft)] p-4 transition-colors group-hover:bg-[#ececf0]">
        <Photo img={img} alt={`${c.title} category`} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" fit="contain" className="aspect-[2/1] mix-blend-multiply" />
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

/** Shop by Setting tile: lifestyle photo with the setting name over a dark gradient. */
export function SettingTile({ s }: { s: Setting }) {
  return (
    <Link href={`/settings/${s.slug}`} className="group relative block overflow-hidden">
      <Photo img={settingImage(s.slug)} alt={`Site furnishings for ${s.name.toLowerCase()}`} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="aspect-[4/3] transition-transform duration-700 group-hover:scale-[1.04]" />
      <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" aria-hidden />
      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
        <span className="text-[1.15rem] font-medium leading-tight text-white">{s.name}</span>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-[var(--ink)] transition-colors group-hover:bg-[var(--accent)] group-hover:text-white" aria-hidden>
          →
        </span>
      </span>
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
