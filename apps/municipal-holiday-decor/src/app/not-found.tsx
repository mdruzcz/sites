import Link from "next/link";
import { Arrow, Eyebrow, Headline } from "@/components/ui";
import { site } from "@/lib/site";

export default function NotFound() {
  return (
    <section className="bg-[var(--page-2)]">
      <div className="wrap py-24 md:py-32">
        <Eyebrow>Page not found</Eyebrow>
        <Headline as="h1" size="h1" title="That page is off the grid." accent="The rest is still lit." className="mt-6" />
        <p className="lede mt-6 max-w-xl">The link may be old or mistyped. Everything else is where you left it.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={site.nav[0].href} className="btn btn-gold">
            {site.nav[0].label} <Arrow />
          </Link>
          <Link href="/" className="btn btn-dark">
            Back to home
          </Link>
        </div>
      </div>
    </section>
  );
}
