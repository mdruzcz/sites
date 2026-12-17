import Link from "next/link";
import { Crumbs, CtaBand, JsonLd } from "@/components/content-bits";
import { COMPETITORS, money } from "@/lib/fees";
import { COMPARE_DISCLAIMER, COMPARE_PAGES, COMPARE_PRICES } from "@/lib/content/compare";
import { pageMeta } from "@/lib/content/meta";
import { siteUrl } from "@/lib/site";

export const revalidate = 3600;
export const metadata = pageMeta(
  "Compare Ticketing Fees in Canada",
  "See Ticketbarn's flat $1 per ticket beside the published platform fees of other event ticketing services in Canada, on $10, $25, $50 and $100 ticket prices.",
  "/compare",
);

export default function CompareIndexPage() {
  const base = siteUrl();
  return (
    <div className="wrap py-8">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: "Ticketing fee comparisons", itemListElement: COMPARE_PAGES.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.title, url: `${base}/compare/${c.slug}` })) }} />
      <Crumbs trail={[["Compare fees", "/compare"]]} />
      <p className="eyebrow mt-4">Compare fees</p>
      <h1 className="text-4xl sm:text-6xl font-extrabold mt-2 max-w-3xl">Ticketing fees, side by side.</h1>
      <p className="mt-4 text-lg text-ink-soft max-w-2xl">
        The published platform fee on one ticket, at four ticket prices. We compare fees only, because that is the part we can state accurately.
      </p>

      <div className="mt-8 overflow-x-auto card">
        <table className="w-full min-w-[640px] text-left">
          <caption className="sr-only">Published platform fee on one ticket, by provider and ticket price</caption>
          <thead>
            <tr className="border-b border-line text-sm text-muted">
              <th scope="col" className="p-4 font-semibold">Service</th>
              {COMPARE_PRICES.map((p) => <th key={p} scope="col" className="p-4 font-semibold text-right">{money(p)} ticket</th>)}
            </tr>
          </thead>
          <tbody>
            {COMPETITORS.map((c) => (
              <tr key={c.name} className={`border-b border-line last:border-0 ${c.name === "Ticketbarn" ? "bg-accent-soft" : ""}`}>
                <th scope="row" className={`p-4 font-bold ${c.name === "Ticketbarn" ? "text-accent" : ""}`}>
                  {c.name}
                  {c.note && <span className="block text-xs font-normal text-muted">{c.note}</span>}
                </th>
                {COMPARE_PRICES.map((p) => <td key={p} className="p-4 text-right tabular-nums">{money(c.fee(p))}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p role="note" className="mt-3 text-sm text-muted max-w-3xl">
        {COMPARE_DISCLAIMER} Brown Paper Tickets&apos; published fee includes card processing; the others, including Ticketbarn, do not. Ticketbarn&apos;s card processing is 2.9% plus 30 cents per order.
      </p>

      <h2 className="text-3xl font-bold mt-12">One at a time</h2>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {COMPARE_PAGES.map((c) => (
          <li key={c.slug}>
            <Link href={`/compare/${c.slug}`} className="card p-5 block h-full hover:shadow-lg transition-shadow">
              <span className="text-lg font-bold text-accent">Ticketbarn and {c.name}</span>
              <span className="block mt-1 text-ink-soft">Fees on one ticket and on 500 tickets, from the published rates.</span>
            </Link>
          </li>
        ))}
      </ul>

      <section className="mt-12 max-w-3xl">
        <h2 className="text-3xl font-bold">Reading the table</h2>
        <p className="mt-3 text-ink-soft">
          Ticketbarn is not the lowest number in every cell. A flat dollar is close to other flat fees, and on low-priced tickets a small percentage can work out to less than a dollar. The flat fee makes its difference as the ticket price goes up, because it does not go up with it.
        </p>
        <p className="mt-3 text-ink-soft">
          Put your own ticket price and volume into the <Link href="/pricing" className="font-semibold text-accent underline">fee calculator</Link> to see what it means for your event.
        </p>
      </section>

      <p className="mt-10 text-xs text-muted max-w-3xl">
        Product names are trademarks of their owners. Ticketbarn is not affiliated with, endorsed by or connected to any of the services listed.
      </p>

      <CtaBand title="One dollar a ticket. That is the price list." text="No percentage of your sales, no monthly plan, and free events are free." />
    </div>
  );
}
