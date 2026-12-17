import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Crumbs, CtaBand, FaqList, JsonLd, faqJsonLd } from "@/components/content-bits";
import { money } from "@/lib/fees";
import { COMPARE_DISCLAIMER, COMPARE_PAGES, COMPARE_PRICES, COMPARE_VOLUME, crossover, getComparePage, ourFee, theirFee, type ComparePage } from "@/lib/content/compare";
import { pageMeta } from "@/lib/content/meta";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return COMPARE_PAGES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = getComparePage(slug);
  return c ? pageMeta(c.title, c.description, `/compare/${c.slug}`) : {};
}

const dollars = (cents: number) => `$${cents / 100}`;

/** One plain sentence per plan, worked out from the published formulas. */
function verdict(c: ComparePage, plan: ComparePage["plans"][number]): string {
  const wp = !!c.includesProcessing;
  const ours = wp ? "Ticketbarn's fee with card processing" : "Ticketbarn's $1.00";
  const x = crossover(plan.key, wp);
  if (x === 100) return `At every ticket price from $1 up, the published ${plan.label} fee is higher than ${ours}.`;
  if (x === null) {
    const diff = ourFee(2500, wp) - theirFee(plan.key, 2500);
    if (diff === 0) return `The published ${plan.label} fee and Ticketbarn's fee are the same: $1.00 for each paid ticket, at any ticket price.`;
    return `The published ${plan.label} fee is lower than ${ours} at every ticket price, by ${money(diff)} a ticket.`;
  }
  return `Below ${dollars(x)} a ticket, the published ${plan.label} fee is the same as or lower than ${ours}. From ${dollars(x)} up, Ticketbarn's is lower, and the gap grows with the ticket price.`;
}

export default async function CompareDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = getComparePage(slug);
  if (!c) notFound();
  const wp = !!c.includesProcessing;
  const oursLabel = wp ? "Ticketbarn ($1 + card processing)" : "Ticketbarn";
  const verdicts = c.plans.map((p) => verdict(c, p));

  const faq: [string, string][] = [
    [`How does Ticketbarn's fee compare with ${c.name}'s?`, `${verdicts.join(" ")} ${COMPARE_DISCLAIMER}`],
    wp
      ? ["Does this comparison include card processing?", `Yes, on both sides. ${c.name}'s published fee includes card processing, so we add Ticketbarn's card processing of 2.9% plus 30 cents per order to our $1 fee. The Ticketbarn figure assumes one ticket per order. With several tickets in one order, the 30 cents is shared between them.`]
      : ["Does this comparison include card processing?", "No. It compares platform fees only. Card processing is charged separately by most ticketing services and the rate varies by provider. Ticketbarn passes it through at cost: 2.9% plus 30 cents per order."],
    ["What does Ticketbarn charge on free tickets?", "Nothing. A free ticket has no Ticketbarn fee and no processing fee."],
    [`Can I move my events from ${c.name} to Ticketbarn?`, "You can start selling your next event on Ticketbarn at any time. There is no import tool, so you set up your dates and ticket types in the dashboard. Tickets you have already sold elsewhere stay with that provider."],
  ];

  return (
    <div className="wrap py-8">
      <JsonLd data={faqJsonLd(faq)} />
      <Crumbs trail={[["Compare fees", "/compare"], [c.name, `/compare/${c.slug}`]]} />
      <p className="eyebrow mt-4">Compare fees</p>
      <h1 className="text-4xl sm:text-6xl font-extrabold mt-2 max-w-3xl">Ticketbarn and {c.name}: fees compared</h1>
      <p className="mt-4 text-lg text-ink-soft max-w-2xl">
        This page compares one thing: the fee each service publishes for selling a paid ticket. It is worked out from the published rates below, at four ticket prices and on {COMPARE_VOLUME} tickets.
      </p>

      <section aria-labelledby="rates-h" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <h2 id="rates-h" className="sr-only">Published rates used on this page</h2>
        <div className="card p-5 border-accent">
          <p className="font-bold text-accent">Ticketbarn</p>
          <p className="mt-1 text-ink-soft">$1.00 per paid ticket, at any ticket price. Card processing is 2.9% plus 30 cents per order, passed through at cost.</p>
        </div>
        {c.plans.map((p) => (
          <div key={p.key} className="card p-5">
            <p className="font-bold">{p.label}</p>
            <p className="mt-1 text-ink-soft">Published platform fee: {p.formula}.</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="per-ticket-h" className="mt-12">
        <h2 id="per-ticket-h" className="text-3xl font-bold">Fee on one ticket</h2>
        {wp && (
          <p className="mt-2 text-ink-soft max-w-3xl">
            {c.name}&apos;s published fee includes card processing. To compare like with like, the Ticketbarn column adds card processing of 2.9% plus 30 cents to the $1 fee, for an order of one ticket.
          </p>
        )}
        <div className="mt-5 overflow-x-auto card">
          <table className="w-full min-w-[520px] text-left">
            <caption className="sr-only">Published fee on one ticket at four ticket prices</caption>
            <thead>
              <tr className="border-b border-line text-sm text-muted">
                <th scope="col" className="p-4 font-semibold">Ticket price</th>
                <th scope="col" className="p-4 font-semibold text-right text-accent">{oursLabel}</th>
                {c.plans.map((p) => <th key={p.key} scope="col" className="p-4 font-semibold text-right">{p.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {COMPARE_PRICES.map((price) => (
                <tr key={price} className="border-b border-line last:border-0">
                  <th scope="row" className="p-4 font-bold">{money(price)}</th>
                  <td className="p-4 text-right tabular-nums font-bold text-accent">{money(ourFee(price, wp))}</td>
                  {c.plans.map((p) => <td key={p.key} className="p-4 text-right tabular-nums">{money(theirFee(p.key, price))}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="volume-h" className="mt-12">
        <h2 id="volume-h" className="text-3xl font-bold">Fees on {COMPARE_VOLUME} tickets</h2>
        <p className="mt-2 text-ink-soft max-w-3xl">The same published rates, multiplied by {COMPARE_VOLUME} paid tickets{wp ? ", each bought in its own order" : ""}.</p>
        <div className="mt-5 overflow-x-auto card">
          <table className="w-full min-w-[520px] text-left">
            <caption className="sr-only">Published fees on {COMPARE_VOLUME} tickets at four ticket prices</caption>
            <thead>
              <tr className="border-b border-line text-sm text-muted">
                <th scope="col" className="p-4 font-semibold">Ticket price</th>
                <th scope="col" className="p-4 font-semibold text-right text-accent">{oursLabel}</th>
                {c.plans.map((p) => <th key={p.key} scope="col" className="p-4 font-semibold text-right">{p.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {COMPARE_PRICES.map((price) => (
                <tr key={price} className="border-b border-line last:border-0">
                  <th scope="row" className="p-4 font-bold">{COMPARE_VOLUME} × {money(price)}</th>
                  <td className="p-4 text-right tabular-nums font-bold text-accent">{money(ourFee(price, wp) * COMPARE_VOLUME)}</td>
                  {c.plans.map((p) => <td key={p.key} className="p-4 text-right tabular-nums">{money(theirFee(p.key, price) * COMPARE_VOLUME)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p role="note" className="mt-3 text-sm text-muted max-w-3xl">{COMPARE_DISCLAIMER}</p>
      </section>

      <section aria-labelledby="reading-h" className="mt-12 max-w-3xl">
        <h2 id="reading-h" className="text-3xl font-bold">What the numbers say</h2>
        <ul className="mt-4 grid gap-3">
          {verdicts.map((v) => <li key={v} className="card p-5 text-ink-soft">{v}</li>)}
        </ul>
        <h3 className="text-xl font-bold mt-8">How a flat fee behaves</h3>
        <p className="mt-2 text-ink-soft">
          A flat fee stays the same when the ticket price changes. A fee with a percentage in it grows as the ticket price grows. So a flat fee makes the most difference on higher-priced tickets such as family passes, dinners and season passes, and the least difference on low-priced tickets, where a percentage of a small number is also small. If most of your tickets are under about ten dollars, compare the numbers above carefully before you decide.
        </p>
        <h3 className="text-xl font-bold mt-8">What a fee comparison leaves out</h3>
        <p className="mt-2 text-ink-soft">
          Price is one part of choosing a ticketing service. Features, card processing rates, how and when you are paid, and the help you get all matter, and they differ between providers. We only compare published platform fees here because that is the part we can state accurately. For everything else about {c.name}, their own website is the right source.
        </p>
        <p className="mt-3 text-ink-soft">
          For what Ticketbarn includes for the dollar, see the <Link href="/features" className="font-semibold text-accent underline">features page</Link>, or put your own ticket price into the <Link href="/pricing" className="font-semibold text-accent underline">fee calculator</Link>.
        </p>
      </section>

      <section aria-labelledby="cmp-faq" className="mt-12 max-w-3xl">
        <h2 id="cmp-faq" className="text-3xl font-bold mb-5">Questions</h2>
        <FaqList items={faq} />
      </section>

      <p className="mt-10 text-xs text-muted max-w-3xl">
        {c.name} is a trademark of its owner. Ticketbarn is not affiliated with, endorsed by or connected to {c.name}. {COMPARE_DISCLAIMER}
      </p>

      <CtaBand title="One dollar a ticket. That is the price list." text="No percentage of your sales, no monthly plan, and free events are free." />

      <nav aria-label="Other comparisons" className="mt-12">
        <h2 className="text-xl font-bold">Other fee comparisons</h2>
        <ul className="mt-2 flex flex-wrap gap-x-5">
          {COMPARE_PAGES.filter((o) => o.slug !== c.slug).map((o) => (
            <li key={o.slug}><Link href={`/compare/${o.slug}`} className="inline-block py-3 font-semibold text-accent underline">Ticketbarn and {o.name}</Link></li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
