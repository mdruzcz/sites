import { site } from "./site";

/*
 * Instant price estimate from roofline footage. Pure and dependency-free so
 * the form (client) and the lead route (edge) compute the same numbers; the
 * route recomputes from the footage rather than trusting the browser.
 * Tiers live in site.pricing.
 */

export interface Estimate {
  ft: number;
  low: number;
  high: number;
}

const MAX_FT = 2000;

/** Sanitise a footage value: whole feet, 1–2000. Returns null when unusable. */
export function parseFootage(input: unknown): number | null {
  const n = typeof input === "number" ? input : Number(String(input ?? "").replace(/[^\d.]/g, ""));
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.min(MAX_FT, Math.max(1, Math.round(n)));
}

export function estimateFor(feet: number): Estimate {
  const { tiers, perFtAbove } = site.pricing;
  const ft = Math.max(1, Math.round(feet));
  const first = tiers[0];
  const last = tiers[tiers.length - 1];

  // Below the smallest tier the smallest tier's price applies (minimum job).
  if (ft <= first.ft) return { ft, low: first.low, high: first.high };

  if (ft >= last.ft) {
    const extra = (ft - last.ft) * perFtAbove;
    return { ft, low: Math.round(last.low + extra), high: Math.round(last.high + extra) };
  }

  for (let i = 1; i < tiers.length; i++) {
    const a = tiers[i - 1];
    const b = tiers[i];
    if (ft <= b.ft) {
      const t = (ft - a.ft) / (b.ft - a.ft);
      return { ft, low: Math.round(a.low + (b.low - a.low) * t), high: Math.round(a.high + (b.high - a.high) * t) };
    }
  }
  return { ft, low: last.low, high: last.high };
}

/** "$2,129" without relying on Intl (identical on server, edge and browser). */
export function cad(n: number): string {
  return `$${Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
}

export function rangeText(e: Estimate): string {
  return `${cad(e.low)}–${cad(e.high)}`;
}

/** One line for the lead message / notification email. */
export function estimateLine(e: Estimate): string {
  const min = site.pricing.tiers[0].ft;
  return `Instant estimate: ${e.ft} ft of roofline${e.ft < min ? ` (priced at the ${min} ft minimum)` : ""} = ${rangeText(e)} installed, CAD (website ballpark)`;
}
