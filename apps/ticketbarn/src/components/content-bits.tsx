import Link from "next/link";
import { siteUrl } from "@/lib/site";

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

/** Visible breadcrumb trail plus BreadcrumbList structured data. Trail excludes Home. */
export function Crumbs({ trail }: { trail: [label: string, path: string][] }) {
  const base = siteUrl();
  const all: [string, string][] = [["Home", "/"], ...trail];
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${base}${path === "/" ? "" : path}` })),
  };
  return (
    <>
      <JsonLd data={data} />
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-x-1">
          {all.map(([label, path], i) => (
            <li key={path} className="flex items-center gap-x-1">
              {i > 0 && <span aria-hidden="true">/</span>}
              {i === all.length - 1 ? (
                <span aria-current="page" className="py-2 font-semibold text-ink-soft">{label}</span>
              ) : (
                <Link href={path} className="py-2 underline hover:text-accent">{label}</Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

/** Accessible accordion of questions. Add FAQPage structured data with faqJsonLd(). */
export function FaqList({ items }: { items: [q: string, a: string][] }) {
  return (
    <div className="grid gap-3">
      {items.map(([q, a]) => (
        <details key={q} className="card p-5 group">
          <summary className="font-bold cursor-pointer list-none flex justify-between gap-4 min-h-[28px]">
            {q}
            <span aria-hidden="true" className="text-accent group-open:rotate-45 transition-transform text-xl leading-none">+</span>
          </summary>
          <p className="mt-3 text-ink-soft">{a}</p>
        </details>
      ))}
    </div>
  );
}

export function faqJsonLd(items: [q: string, a: string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
}

export function CtaBand({ title, text }: { title: string; text: string }) {
  return (
    <section className="mt-14 rounded-3xl bg-accent text-white p-8 sm:p-12 grid gap-6 lg:grid-cols-[1.4fr_1fr] items-center">
      <div>
        <h2 className="text-3xl sm:text-4xl font-bold">{title}</h2>
        <p className="mt-3 text-white/85 max-w-lg">{text}</p>
      </div>
      <div className="flex flex-wrap gap-3 lg:justify-end">
        <Link href="/signup" className="btn btn-gold">Create your event</Link>
        <Link href="/pricing" className="btn !bg-white/10 hover:!bg-white/20">See pricing</Link>
      </div>
    </section>
  );
}
