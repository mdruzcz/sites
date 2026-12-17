import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap py-20 text-center">
      <h1 className="text-4xl font-extrabold">We could not find that page</h1>
      <p className="mt-3 text-ink-soft">The link may be old, or the lights may be off for the season.</p>
      <div className="mt-6 flex flex-wrap gap-3 justify-center">
        <Link href="/events" className="btn">Browse events</Link>
        <Link href="/find-tickets" className="btn btn-ghost">Find my tickets</Link>
      </div>
    </div>
  );
}
