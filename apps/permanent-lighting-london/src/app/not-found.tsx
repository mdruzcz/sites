import Link from "next/link";
import { LinkCards } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="section">
      <div className="wrap pt-24 text-center md:pt-28">
        <p className="eyebrow mb-3">Page not found</p>
        <h1 className="display !text-[clamp(2rem,5vw,3.4rem)]">That page is not here.</h1>
        <p className="lede mx-auto mt-4 max-w-xl">It may have moved. These are the pages most people are looking for.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="btn btn-primary">
            Back to the home page
          </Link>
          <Link href="/contact" className="btn btn-ghost">
            Get a free quote
          </Link>
        </div>
        <div className="mt-12 text-left">
          <LinkCards paths={["/services", "/certified-contractor", "/pricing"]} />
        </div>
      </div>
    </section>
  );
}
