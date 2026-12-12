/**
 * Instant price ranges shown in the quote form.
 *
 * PERMANENT LED pricing below is a STARTING POINT FOR MATT TO ADJUST.
 * Installed price, CAD, by front roofline footage. Between tiers the range is
 * interpolated; above the last tier it extends at about EXTEND_PER_FT.
 *
 * CLASSIC seasonal installs have no published price on this site, so the form
 * says "quoted after a quick measure" instead of showing numbers. If Matt wants
 * a classic range shown, add tiers to `classicTiers` and the form will use them.
 */

export type PriceTier = { ft: number; low: number; high: number };

export const permanentTiers: PriceTier[] = [
  { ft: 50, low: 1665, high: 1998 },
  { ft: 75, low: 1785, high: 2142 },
  { ft: 100, low: 2129, high: 2555 },
  { ft: 150, low: 2841, high: 3409 },
  { ft: 200, low: 3449, high: 4139 },
  { ft: 250, low: 4157, high: 4988 },
];

/** Approximate $/ft added above the largest tier (applied to the middle of the range). */
export const EXTEND_PER_FT = 15.58;

/** Leave empty until Matt sets real classic seasonal pricing. */
export const classicTiers: PriceTier[] = [];

export const FOOTAGE_MIN = 20;
export const FOOTAGE_MAX = 500;
export const FOOTAGE_CHIPS = [50, 75, 100, 150, 200, 250];

const round10 = (n: number) => Math.round(n / 10) * 10;

export function rangeFor(tiers: PriceTier[], feet: number): { low: number; high: number } | null {
  if (!tiers.length || !Number.isFinite(feet) || feet <= 0) return null;
  const first = tiers[0];
  const last = tiers[tiers.length - 1];
  if (feet <= first.ft) return { low: first.low, high: first.high };
  if (feet >= last.ft) {
    if (feet === last.ft) return { low: last.low, high: last.high };
    const spread = last.high / last.low;
    const mid = (last.low + last.high) / 2 + EXTEND_PER_FT * (feet - last.ft);
    const low = (2 * mid) / (1 + spread);
    return { low: round10(low), high: round10(low * spread) };
  }
  for (let i = 1; i < tiers.length; i++) {
    const a = tiers[i - 1];
    const b = tiers[i];
    if (feet === b.ft) return { low: b.low, high: b.high };
    if (feet < b.ft) {
      const t = (feet - a.ft) / (b.ft - a.ft);
      return { low: round10(a.low + t * (b.low - a.low)), high: round10(a.high + t * (b.high - a.high)) };
    }
  }
  return null;
}

export const permanentRange = (feet: number) => rangeFor(permanentTiers, feet);
export const classicRange = (feet: number) => rangeFor(classicTiers, feet);

export const money = (n: number) => `$${n.toLocaleString("en-CA", { maximumFractionDigits: 0 })}`;
