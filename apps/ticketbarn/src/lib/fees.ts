/**
 * Ticketbarn's whole fee model lives here. Safe to import on the client.
 *
 *  - Platform fee: $1.00 per PAID ticket. Free tickets cost nothing.
 *  - Card processing: passed through at cost (Stripe Canada: 2.9% + $0.30 per order).
 *  - Organizer picks who pays: "pass" adds both to the buyer's total,
 *    "absorb" takes them out of the organizer's payout.
 */
export const PLATFORM_FEE_CENTS = 100;
export const PROCESSING_BP = 290; // 2.9%
export const PROCESSING_FIXED_CENTS = 30;

/** Ticketbarn fee on tickets sold in person from the dashboard (cash, card terminal). Comps are always free. */
export const BOX_OFFICE_FEE_CENTS = 0;

export type FeeMode = "pass" | "absorb";
export interface Line { priceCents: number; qty: number }
export interface Totals {
  subtotalCents: number;
  discountCents: number;
  taxCents: number;
  buyerFeeCents: number;      // service fee line the buyer sees (0 when absorbed)
  totalCents: number;         // charged to the card
  platformFeeCents: number;   // Ticketbarn revenue
  processingFeeCents: number; // goes to the card processor
  payoutCents: number;        // organizer keeps (ticket money + tax they collected)
  paidTickets: number;
}

export function computeTotals(lines: Line[], opts: { feeMode: FeeMode; taxBp: number; discountCents?: number }): Totals {
  const subtotalCents = lines.reduce((s, l) => s + l.priceCents * l.qty, 0);
  const discountCents = Math.min(opts.discountCents ?? 0, subtotalCents);
  const net = subtotalCents - discountCents;
  const paidTickets = net > 0 ? lines.reduce((s, l) => s + (l.priceCents > 0 ? l.qty : 0), 0) : 0;
  const zero = { subtotalCents, discountCents, taxCents: 0, buyerFeeCents: 0, totalCents: 0, platformFeeCents: 0, processingFeeCents: 0, payoutCents: 0, paidTickets };
  if (net <= 0) return zero;

  const taxCents = Math.round((net * opts.taxBp) / 10000);
  const platformFeeCents = PLATFORM_FEE_CENTS * paidTickets;

  if (opts.feeMode === "pass") {
    const base = net + taxCents + platformFeeCents;
    // Gross up so the processor's cut of the larger total is covered exactly.
    const totalCents = Math.ceil((base + PROCESSING_FIXED_CENTS) / (1 - PROCESSING_BP / 10000));
    const processingFeeCents = totalCents - base;
    return { ...zero, taxCents, platformFeeCents, processingFeeCents, buyerFeeCents: platformFeeCents + processingFeeCents, totalCents, payoutCents: net + taxCents };
  }
  const totalCents = net + taxCents;
  const processingFeeCents = Math.round((totalCents * PROCESSING_BP) / 10000) + PROCESSING_FIXED_CENTS;
  return { ...zero, taxCents, platformFeeCents, processingFeeCents, buyerFeeCents: 0, totalCents, payoutCents: Math.max(0, totalCents - processingFeeCents - platformFeeCents) };
}

/** Per-ticket fee shown beside a price before the cart exists (excludes the one-off 30 cents). */
export function perTicketFeeCents(priceCents: number, feeMode: FeeMode): number {
  if (priceCents <= 0 || feeMode === "absorb") return 0;
  return Math.ceil((priceCents + PLATFORM_FEE_CENTS) / (1 - PROCESSING_BP / 10000)) - priceCents;
}

export function money(cents: number): string {
  // Thousands separators added by hand so the server and the browser always print the same text.
  return (cents < 0 ? "-" : "") + "$" + (Math.abs(cents) / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** Published platform fees (excluding card processing), used on the pricing page calculator. */
export const COMPETITORS: { name: string; note?: string; fee: (priceCents: number) => number }[] = [
  { name: "Ticketbarn", fee: () => 100 },
  { name: "Eventist (GA tier)", fee: () => 85 },
  { name: "Ticket Tailor (pay as you go)", note: "less with prepaid credits", fee: () => 100 },
  { name: "Showpass Essential", fee: (p) => Math.round(p * 0.01) + 59 },
  { name: "Showpass Professional", fee: (p) => Math.round(p * 0.025) + 169 },
  { name: "Eventbrite Canada", fee: (p) => Math.round(p * 0.035) + 129 },
  { name: "Brown Paper Tickets", note: "includes card processing", fee: (p) => Math.round(p * 0.06) + 199 },
];
