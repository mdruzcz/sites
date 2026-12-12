import { pricing } from "./site";

export type Estimate = { feet: number; low: number; high: number };

/** Clamp + round a footage value into the estimator's supported range. */
export function normalizeFeet(raw: number): number {
  if (!Number.isFinite(raw)) return pricing.defaultFeet;
  return Math.round(Math.min(pricing.maxFeet, Math.max(pricing.minFeet, raw)));
}

/**
 * Typical installed investment for a given roofline footage.
 * - Below the first tier: the first tier's range (a floor, not a discount).
 * - Between tiers: linear interpolation of low and high.
 * - Above the last tier: midpoint extends at `perFootAboveMax`, same ±% band.
 */
export function estimateFor(rawFeet: number): Estimate {
  const feet = normalizeFeet(rawFeet);
  const tiers = pricing.tiers;
  const first = tiers[0];
  const last = tiers[tiers.length - 1];

  if (feet <= first.feet) return { feet, low: first.low, high: first.high };

  if (feet >= last.feet) {
    const lastMid = (last.low + last.high) / 2;
    const mid = lastMid + (feet - last.feet) * pricing.perFootAboveMax;
    return {
      feet,
      low: Math.round(mid * (last.low / lastMid)),
      high: Math.round(mid * (last.high / lastMid)),
    };
  }

  for (let i = 1; i < tiers.length; i++) {
    const a = tiers[i - 1];
    const b = tiers[i];
    if (feet <= b.feet) {
      const t = (feet - a.feet) / (b.feet - a.feet);
      return {
        feet,
        low: Math.round(a.low + (b.low - a.low) * t),
        high: Math.round(a.high + (b.high - a.high) * t),
      };
    }
  }
  return { feet, low: last.low, high: last.high };
}

export function formatCAD(n: number): string {
  return `$${Math.round(n).toLocaleString("en-CA")}`;
}

export function formatRange(e: Estimate): string {
  return `${formatCAD(e.low)} – ${formatCAD(e.high)}`;
}
