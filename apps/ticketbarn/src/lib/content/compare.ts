import { COMPETITORS, PLATFORM_FEE_CENTS, computeTotals } from "@/lib/fees";

/**
 * Fee-only comparisons. Every number comes from the COMPETITORS formulas in fees.ts, which hold each
 * provider's published platform fee. We make no claims about anyone's features, support or payouts.
 */
export interface ComparePage {
  slug: string;
  /** How the provider is named in running text. */
  name: string;
  /** Names in COMPETITORS to show, with the label and the published formula in words. */
  plans: { key: string; label: string; formula: string }[];
  /** Their published fee already includes card processing, so Ticketbarn's is added for a fair comparison. */
  includesProcessing?: boolean;
  title: string;
  description: string;
}

export const COMPARE_PAGES: ComparePage[] = [
  {
    slug: "eventbrite", name: "Eventbrite",
    plans: [{ key: "Eventbrite Canada", label: "Eventbrite Canada", formula: "3.5% of the ticket price plus $1.29 per paid ticket" }],
    title: "Ticketbarn vs Eventbrite: Fees Compared",
    description: "Compare Ticketbarn's flat $1 per ticket with Eventbrite Canada's published platform fee on $10, $25, $50 and $100 tickets and across 500 tickets sold.",
  },
  {
    slug: "ticket-tailor", name: "Ticket Tailor",
    plans: [{ key: "Ticket Tailor (pay as you go)", label: "Ticket Tailor (pay as you go)", formula: "C$1.00 per paid ticket on pay as you go, and less with prepaid credits" }],
    title: "Ticketbarn vs Ticket Tailor: Fees Compared",
    description: "Compare Ticketbarn's flat $1 per ticket with Ticket Tailor's published pay-as-you-go fee on $10, $25, $50 and $100 tickets and across 500 tickets sold.",
  },
  {
    slug: "showpass", name: "Showpass",
    plans: [
      { key: "Showpass Essential", label: "Showpass Essential", formula: "1% of the ticket price plus $0.59 per paid ticket" },
      { key: "Showpass Professional", label: "Showpass Professional", formula: "2.5% of the ticket price plus $1.69 per paid ticket" },
    ],
    title: "Ticketbarn vs Showpass: Fees Compared",
    description: "Compare Ticketbarn's flat $1 per ticket with the published Showpass Essential and Professional platform fees on $10 to $100 tickets and 500 tickets sold.",
  },
  {
    slug: "brown-paper-tickets", name: "Brown Paper Tickets",
    plans: [{ key: "Brown Paper Tickets", label: "Brown Paper Tickets", formula: "6% of the ticket price plus CA$1.99 per paid ticket, with card processing included" }],
    includesProcessing: true,
    title: "Ticketbarn vs Brown Paper Tickets: Fees",
    description: "Compare Ticketbarn's $1 per ticket plus card processing with Brown Paper Tickets' published all-in fee on $10, $25, $50 and $100 tickets and 500 sold.",
  },
  {
    slug: "eventist", name: "Eventist",
    plans: [{ key: "Eventist (GA tier)", label: "Eventist (GA tier)", formula: "$0.85 per paid ticket on the general admission tier" }],
    title: "Ticketbarn vs Eventist: Fees Compared",
    description: "Compare Ticketbarn's flat $1 per ticket with Eventist's published general admission fee on $10, $25, $50 and $100 tickets and across 500 tickets sold.",
  },
];

export const COMPARE_PRICES = [1000, 2500, 5000, 10000];
export const COMPARE_VOLUME = 500;

export const COMPARE_DISCLAIMER =
  "Figures are each provider's published platform fee, before card processing, at the time of writing; check their site for current rates.";

export function getComparePage(slug: string): ComparePage | undefined {
  return COMPARE_PAGES.find((c) => c.slug === slug);
}

/** Published platform fee for one ticket at this price, from the formula in fees.ts. */
export function theirFee(key: string, priceCents: number): number {
  const c = COMPETITORS.find((x) => x.name === key);
  if (!c) throw new Error(`No published fee formula for ${key}`);
  return c.fee(priceCents);
}

/** Ticketbarn's fee for one ticket. With processing: $1 plus 2.9% + 30 cents on a one-ticket order. */
export function ourFee(priceCents: number, withProcessing = false): number {
  if (!withProcessing) return PLATFORM_FEE_CENTS;
  const t = computeTotals([{ priceCents, qty: 1 }], { feeMode: "absorb", taxBp: 0 });
  return t.platformFeeCents + t.processingFeeCents;
}

/** Lowest whole-dollar ticket price (up to $500) at which their fee is higher than ours, or null if never. */
export function crossover(key: string, withProcessing = false): number | null {
  for (let p = 100; p <= 50000; p += 100) if (theirFee(key, p) > ourFee(p, withProcessing)) return p;
  return null;
}
