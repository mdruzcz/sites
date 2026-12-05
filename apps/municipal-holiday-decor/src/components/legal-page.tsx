import { Breadcrumbs } from "./ui";

export function LegalPage({ title, path, updated, children }: { title: string; path: string; updated: string; children: React.ReactNode }) {
  return (
    <section className="bg-[var(--page-2)]">
      <div className="wrap pt-2">
        <Breadcrumbs items={[{ name: title, path }]} />
      </div>
      <div className="wrap max-w-3xl pb-20 pt-6">
        <h1 className="display h2">{title}</h1>
        <p className="mt-3 text-sm text-[var(--muted)]">Last updated {updated}</p>
        <div className="prose-lpm legal mt-10 [&_h2]:display [&_h2]:mt-10 [&_h2]:text-[1.5rem] [&_a]:underline [&_a]:underline-offset-4">{children}</div>
      </div>
    </section>
  );
}
