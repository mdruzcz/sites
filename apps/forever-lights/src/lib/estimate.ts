// Installed-price model shared by the cost estimator, the homepage instant
// price card and the lead form (which writes the estimate into the lead).
//
// PRICE ANCHORS supplied by Matt 2026-09-04, installed price in CAD. The high
// end is exactly 1.2x the low end at every length, and the effective per-foot
// rate falls as the roofline gets longer (fixed setup costs spread further).
// We interpolate BETWEEN these anchors rather than fit a formula, so the
// estimator reproduces the quoting sheet exactly at 50/75/100/150/200/250 ft.
//
//   ft     low        high
//   50   1,831.50   2,197.80
//   75   1,963.50   2,356.20
//  100   2,342.12   2,810.54
//  150   3,124.77   3,749.72
//  200   3,793.68   4,552.42
//  250   4,572.70   5,487.24
//
// Below 50 ft the 50 ft price is the floor (minimum job). Above 250 ft we
// continue at the final segment's slope (about $15.58 per foot).
export const priceAnchors = [
  { feet: 50, low: 1831.5 },
  { feet: 75, low: 1963.5 },
  { feet: 100, low: 2342.12 },
  { feet: 150, low: 3124.77 },
  { feet: 200, low: 3793.68 },
  { feet: 250, low: 4572.7 },
] as const;

export const HIGH_MULTIPLIER = 1.2;
export const MIN_FEET = 50;
export const MAX_FEET = 500;
export const MINIMUM_JOB_CAD = priceAnchors[0].low;

/** Installed base price (low end) for a given roofline length, in CAD. */
export function baseLowForFeet(feet: number): number {
  const first = priceAnchors[0];
  const last = priceAnchors[priceAnchors.length - 1];
  if (feet <= first.feet) return first.low;
  if (feet >= last.feet) {
    const prev = priceAnchors[priceAnchors.length - 2];
    const slope = (last.low - prev.low) / (last.feet - prev.feet);
    return last.low + (feet - last.feet) * slope;
  }
  for (let i = 1; i < priceAnchors.length; i++) {
    const a = priceAnchors[i - 1];
    const b = priceAnchors[i];
    if (feet <= b.feet) {
      const t = (feet - a.feet) / (b.feet - a.feet);
      return a.low + t * (b.low - a.low);
    }
  }
  return last.low;
}

// Financing: 10% APR over a 24-month term, on approved credit. Standard
// amortized monthly payment per dollar financed = r / (1 - (1 + r)^-24),
// r = 0.10/12, which is about 0.046145.
export const FIN_MONTHLY_FACTOR = 0.046145;
export const FIN_TERM_LABEL = '24 months at 10% APR (on approved credit)';

export interface Estimate {
  feet: number;
  low: number;
  high: number;
  monthlyLow: number;
  monthlyHigh: number;
  /** Labels of any add-on options that were switched on. */
  options: string[];
}

/** Low/high installed range plus monthly payments for a roofline length. */
export function estimateFor(feet: number, extraPerFoot = 0, options: string[] = []): Estimate {
  const baseLow = baseLowForFeet(feet);
  const low = baseLow + feet * extraPerFoot;
  const high = baseLow * HIGH_MULTIPLIER + feet * extraPerFoot;
  return {
    feet,
    low,
    high,
    monthlyLow: Math.round(low * FIN_MONTHLY_FACTOR),
    monthlyHigh: Math.round(high * FIN_MONTHLY_FACTOR),
    options,
  };
}

export function formatCad(n: number): string {
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: 0,
  }).format(n);
}

/** One-line plain-text summary written into the lead's message. */
export function estimateSummary(e: Estimate): string {
  const lines = [
    `Instant estimate: ${e.feet} linear ft, ${formatCad(e.low)} to ${formatCad(e.high)} installed`,
    `Monthly: about ${formatCad(e.monthlyLow)} to ${formatCad(e.monthlyHigh)}/mo over ${FIN_TERM_LABEL}`,
  ];
  if (e.options.length) lines.push(`Options: ${e.options.join(', ')}`);
  return lines.join('\n');
}
