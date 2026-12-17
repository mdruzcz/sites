"use client";
import { useState } from "react";
import { COMPETITORS, computeTotals, money } from "@/lib/fees";

export function FeeCalculator() {
  const [price, setPrice] = useState(25);
  const [qty, setQty] = useState(500);
  const cents = Math.max(0, Math.round(price * 100));
  const pass = computeTotals([{ priceCents: cents, qty: 1 }], { feeMode: "pass", taxBp: 0 });
  const absorb = computeTotals([{ priceCents: cents, qty: 1 }], { feeMode: "absorb", taxBp: 0 });
  const rows = COMPETITORS.map((c) => ({ ...c, each: cents > 0 ? c.fee(cents) : 0 }));
  const ours = rows[0].each;
  const max = Math.max(...rows.map((r) => r.each), 1);

  return (
    <div className="card p-5 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="calc-price">Your ticket price: <strong>{money(cents)}</strong></label>
          <input id="calc-price" type="range" min={0} max={150} step={1} value={price} onChange={(e) => setPrice(Number(e.target.value))} className="w-full h-11 accent-[var(--accent)]" />
        </div>
        <div>
          <label className="label" htmlFor="calc-qty">Tickets you expect to sell</label>
          <input id="calc-qty" type="number" inputMode="numeric" min={1} max={100000} value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))} className="field" />
        </div>
      </div>

      <div className="mt-7 overflow-x-auto">
        <table className="w-full text-sm min-w-[520px]">
          <thead>
            <tr className="text-left text-muted">
              <th className="py-2 font-semibold">Platform</th>
              <th className="py-2 font-semibold">Fee per ticket</th>
              <th className="py-2 font-semibold text-right">On {qty.toLocaleString("en-CA")} tickets</th>
              <th className="py-2 font-semibold text-right">Versus Ticketbarn</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.name} className={`border-t border-line ${i === 0 ? "font-bold text-accent" : ""}`}>
                <td className="py-3 pr-3">
                  {r.name}
                  {r.note && <span className="block text-xs font-normal text-muted">{r.note}</span>}
                </td>
                <td className="py-3 pr-3">
                  <span className="flex items-center gap-2">
                    <span className="tabular-nums w-14">{money(r.each)}</span>
                    <span className="hidden sm:block h-3 flex-1 rounded-full bg-page overflow-hidden">
                      <span className={`block h-full rounded-full ${i === 0 ? "bg-accent" : "bg-ink-soft/40"}`} style={{ width: `${(r.each / max) * 100}%` }} />
                    </span>
                  </span>
                </td>
                <td className="py-3 text-right tabular-nums">{money(r.each * qty)}</td>
                <td className="py-3 text-right tabular-nums">{i === 0 ? "" : r.each === ours ? "same" : `${r.each > ours ? "+" : "-"}${money(Math.abs(r.each - ours) * qty)}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-muted">Published platform fees in CAD, before card processing, as listed by each company at the time of writing. Check their sites for current rates.</p>

      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-line p-4">
          <p className="font-bold">If your buyer pays the fees</p>
          <p className="text-sm text-muted">The usual choice.</p>
          <dl className="mt-3 text-sm grid grid-cols-[1fr_auto] gap-y-1">
            <dt>Buyer pays</dt><dd className="font-bold tabular-nums">{money(pass.totalCents)}</dd>
            <dt className="text-muted pl-3">Ticketbarn fee</dt><dd className="text-muted tabular-nums">{money(pass.platformFeeCents)}</dd>
            <dt className="text-muted pl-3">Card processing</dt><dd className="text-muted tabular-nums">{money(pass.processingFeeCents)}</dd>
            <dt>You keep</dt><dd className="font-bold text-ok tabular-nums">{money(pass.payoutCents)}</dd>
          </dl>
        </div>
        <div className="rounded-xl border border-line p-4">
          <p className="font-bold">If you absorb the fees</p>
          <p className="text-sm text-muted">The price on the poster is the price at checkout.</p>
          <dl className="mt-3 text-sm grid grid-cols-[1fr_auto] gap-y-1">
            <dt>Buyer pays</dt><dd className="font-bold tabular-nums">{money(absorb.totalCents)}</dd>
            <dt className="text-muted pl-3">Ticketbarn fee</dt><dd className="text-muted tabular-nums">{money(absorb.platformFeeCents)}</dd>
            <dt className="text-muted pl-3">Card processing</dt><dd className="text-muted tabular-nums">{money(absorb.processingFeeCents)}</dd>
            <dt>You keep</dt><dd className="font-bold text-ok tabular-nums">{money(absorb.payoutCents)}</dd>
          </dl>
        </div>
      </div>
    </div>
  );
}
