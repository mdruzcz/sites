/**
 * Typical installed prices for the Forever Lights system, by lit length.
 * Same anchors as the estimator on foreverlights.ca. Tax extra. Shown as estimates only.
 */
export const PRICE_ROWS: { feet: number; low: number; high: number; fits: string }[] = [
  { feet: 50, low: 1665, high: 1998, fits: "A front porch and garage, or one feature gable" },
  { feet: 75, low: 1785, high: 2142, fits: "The front of a smaller bungalow" },
  { feet: 100, low: 2129, high: 2555, fits: "The front of a typical two-storey home" },
  { feet: 150, low: 2841, high: 3409, fits: "Front and both sides" },
  { feet: 200, low: 3449, high: 4139, fits: "A full wrap on a mid-size home" },
  { feet: 250, low: 4157, high: 4988, fits: "A large home, or a house plus a shop" },
];

export const money = (n: number) => `$${n.toLocaleString("en-CA")}`;
