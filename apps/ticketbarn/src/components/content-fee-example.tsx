import { computeTotals, money, type FeeMode } from "@/lib/fees";

/** A worked order priced by the same function the checkout uses, so the numbers always match the product. */
export function FeeExample(props: { lines: { name: string; priceCents: number; qty: number }[]; feeMode: FeeMode; taxBp: number }) {
  const t = computeTotals(props.lines, { feeMode: props.feeMode, taxBp: props.taxBp });
  const row = "flex justify-between gap-4 py-2 border-b border-line";
  return (
    <div className="card p-5 sm:p-6">
      <dl className="text-ink-soft">
        {props.lines.map((l) => (
          <div key={l.name} className={row}>
            <dt>{l.qty} × {l.name} at {money(l.priceCents)}</dt>
            <dd className="tabular-nums">{money(l.priceCents * l.qty)}</dd>
          </div>
        ))}
        {t.taxCents > 0 && (
          <div className={row}><dt>HST ({props.taxBp / 100}%)</dt><dd className="tabular-nums">{money(t.taxCents)}</dd></div>
        )}
        {props.feeMode === "pass" && (
          <div className={row}><dt>Service fee paid by the buyer</dt><dd className="tabular-nums">{money(t.buyerFeeCents)}</dd></div>
        )}
        <div className={`${row} font-bold text-ink`}><dt>Buyer pays</dt><dd className="tabular-nums">{money(t.totalCents)}</dd></div>
        <div className={row}>
          <dt>Ticketbarn fee ({t.paidTickets} paid ticket{t.paidTickets === 1 ? "" : "s"} × $1.00)</dt>
          <dd className="tabular-nums">{money(-t.platformFeeCents)}</dd>
        </div>
        <div className={row}><dt>Card processing (2.9% + 30¢, to the processor)</dt><dd className="tabular-nums">{money(-t.processingFeeCents)}</dd></div>
        <div className="flex justify-between gap-4 pt-3 text-lg font-bold text-ink"><dt>You receive</dt><dd className="tabular-nums text-ok">{money(t.payoutCents)}</dd></div>
      </dl>
    </div>
  );
}
