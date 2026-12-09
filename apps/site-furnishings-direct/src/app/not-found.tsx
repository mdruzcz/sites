import Link from "next/link";
import { Headline } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="bg-[var(--soft)]">
      <div className="wrap py-24 md:py-32">
        <p className="eyebrow">Page not found</p>
        <Headline as="h1" size="h1" title="That page isn't here." accent="The benches are still where you left them." className="mt-4" />
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/products" className="btn btn-accent">
            Browse products
          </Link>
          <Link href="/" className="btn btn-outline">
            Back to home
          </Link>
        </div>
      </div>
    </section>
  );
}
