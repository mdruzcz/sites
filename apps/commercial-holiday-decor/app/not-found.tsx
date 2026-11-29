import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PageHero } from "@/components/PageHero";
import { industries } from "@/lib/content";
import { site } from "@/lib/site";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main">
        <PageHero
          photo="own-park-trees"
          eyebrow="404 · Page not found"
          title="Lights out on this page."
          intro="The page you are looking for does not exist or has moved. Try one of the links below, or call us and we will point you the right way."
        >
          <Link href="/" className="btn-ember">Go to the home page</Link>
          <Link href="/quote" className="btn-ghost-light">{site.quote.cta}</Link>
          <a href={site.phoneHref} className="btn-ghost-light">{site.phone}</a>
        </PageHero>
        <section className="bg-[var(--color-bg)]">
          <div className="shell section">
            <h2 className="font-display h3-fluid">Looking for your kind of property?</h2>
            <ul className="mt-6 flex flex-wrap gap-2.5">
              {industries.map((i) => (
                <li key={i.slug}>
                  <Link
                    href={`/industries/${i.slug}`}
                    className="inline-flex min-h-11 items-center rounded-full border border-[var(--color-border)] bg-white px-4 text-sm font-medium text-[var(--color-text-soft)] transition hover:border-[var(--color-green)] hover:text-[var(--color-green-text)]"
                  >
                    {i.short}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
