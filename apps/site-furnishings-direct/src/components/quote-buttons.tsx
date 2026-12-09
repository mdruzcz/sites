"use client";

import Link from "next/link";
import { useState } from "react";
import { quote, useQuote } from "@/lib/quote-store";

type Item = { sku: string; name: string; path: string };

/** Quantity picker + Add to quote, used on product pages. */
export function AddToQuote({ item, large = false }: { item: Item; large?: boolean }) {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const inList = useQuote().find((i) => i.sku === item.sku);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-stretch gap-3">
        {large && (
          <div className="flex items-stretch border border-[var(--line)]">
            <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid w-11 place-items-center text-lg">
              −
            </button>
            <label className="sr-only" htmlFor={`qty-${item.sku}`}>
              Quantity
            </label>
            <input
              id={`qty-${item.sku}`}
              inputMode="numeric"
              value={qty}
              onChange={(e) => setQty(Math.max(1, Math.min(999, Number(e.target.value.replace(/\D/g, "")) || 1)))}
              className="w-14 text-center text-[1rem] font-semibold outline-none"
            />
            <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(999, q + 1))} className="grid w-11 place-items-center text-lg">
              +
            </button>
          </div>
        )}
        <button
          type="button"
          onClick={() => {
            quote.add(item, qty);
            setAdded(true);
          }}
          className={`btn btn-accent ${large ? "flex-1" : "w-full"}`}
        >
          Add to quote
        </button>
      </div>
      {(added || inList) && large && (
        <p className="text-sm text-[var(--muted)]" role="status">
          {inList ? `${inList.qty} in your quote list.` : "Added."}{" "}
          <Link href="/quote" className="font-semibold text-[var(--accent-ink)] underline underline-offset-4">
            View quote list
          </Link>
        </p>
      )}
    </div>
  );
}

/** Header badge showing how many line items are in the quote list. */
export function QuoteBadge() {
  const n = useQuote().reduce((s, i) => s + i.qty, 0);
  return (
    <Link href="/quote" className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 font-[family-name:var(--font-ui)] text-[0.82rem] font-semibold uppercase tracking-[0.08em]" aria-label={`Quote list, ${n} items`}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
        <path d="M7 3h7l5 5v13H7z" />
        <path d="M14 3v5h5M10 13h6M10 17h6" />
      </svg>
      <span className="hidden xl:inline">Quote</span>
      {n > 0 && <span className="absolute -right-1 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-[var(--accent)] px-1 text-[0.7rem] text-white xl:static">{n}</span>}
    </Link>
  );
}
