"use client";

import { useSyncExternalStore } from "react";

/** The visitor's quote list, kept in localStorage so it survives page loads. */
export type QuoteItem = { sku: string; name: string; path: string; qty: number };

const KEY = "sfd-quote-v1";
const listeners = new Set<() => void>();
const EMPTY: QuoteItem[] = [];
let cache: QuoteItem[] | null = null;

function read(): QuoteItem[] {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as QuoteItem[]) : [];
    cache = Array.isArray(parsed) ? parsed.filter((i) => i && i.sku && i.qty > 0) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(items: QuoteItem[]) {
  cache = items;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* private mode: the list still works for this page view */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export function useQuote() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export const quote = {
  add(item: Omit<QuoteItem, "qty">, qty = 1) {
    const items = read();
    const found = items.find((i) => i.sku === item.sku);
    write(found ? items.map((i) => (i.sku === item.sku ? { ...i, qty: Math.min(999, i.qty + qty) } : i)) : [...items, { ...item, qty }]);
  },
  setQty(sku: string, qty: number) {
    const q = Math.max(0, Math.min(999, Math.floor(qty) || 0));
    write(q === 0 ? read().filter((i) => i.sku !== sku) : read().map((i) => (i.sku === sku ? { ...i, qty: q } : i)));
  },
  remove(sku: string) {
    write(read().filter((i) => i.sku !== sku));
  },
  clear() {
    write([]);
  },
};
