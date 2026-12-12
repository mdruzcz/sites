// Shipping + sales-tax policy for online orders. Pure functions, safe to import
// from client components (the checkout page previews the same numbers the
// server charges).
//
// SAME FILE in apps/permanent-lighting-direct and apps/forever-lights — keep the
// two copies identical, apart from FLAT_RATE_CAD (PLD ships free everywhere in
// Canada since Dec 11 2026, so it sets 0; Forever Lights still charges the flat rate).
//
// Shipping: free within FREE_RADIUS_KM of the Belmont shop (straight-line
// distance from the centre of the destination's forward sortation area, the
// first three characters of the postal code); FLAT_RATE_CAD anywhere else in
// Canada. fsa-km.json lists every FSA inside the radius with its distance,
// built from the GeoNames CA postal-code centroids (CC BY 4.0).
//
// Tax: Master Decker Inc. charges GST/HST by destination province. Provincial
// sales taxes (BC PST, SK PST, MB RST, QC QST) are not collected — add them
// here only once the company is registered in that province.

import fsaKm from "./fsa-km.json";

export const SHOP = {
  name: "Master Decker Inc.",
  town: "Belmont",
  province: "ON",
  postal: "N0L 1B0",
  address: "50432 Yorke Line, Belmont, ON N0L 1B0"
} as const;

export const FREE_RADIUS_KM = 200;
/** Shipping outside the free radius. 0 = free everywhere in Canada (PLD, Matt Dec 11 2026; was 200). */
export const FLAT_RATE_CAD = 0;
/** True when every Canadian address ships free. */
export const FREE_ACROSS_CANADA = FLAT_RATE_CAD === 0;

export const PROVINCES = [
  ["AB", "Alberta"],
  ["BC", "British Columbia"],
  ["MB", "Manitoba"],
  ["NB", "New Brunswick"],
  ["NL", "Newfoundland and Labrador"],
  ["NS", "Nova Scotia"],
  ["NT", "Northwest Territories"],
  ["NU", "Nunavut"],
  ["ON", "Ontario"],
  ["PE", "Prince Edward Island"],
  ["QC", "Quebec"],
  ["SK", "Saskatchewan"],
  ["YT", "Yukon"]
] as const;

export type ProvinceCode = (typeof PROVINCES)[number][0];

export function isProvince(code: string): code is ProvinceCode {
  return PROVINCES.some(([c]) => c === code);
}

export function provinceName(code: string): string {
  return PROVINCES.find(([c]) => c === code)?.[1] ?? code;
}

const TAX: Record<ProvinceCode, { rate: number; label: "HST" | "GST" }> = {
  ON: { rate: 13, label: "HST" },
  NB: { rate: 15, label: "HST" },
  NL: { rate: 15, label: "HST" },
  PE: { rate: 15, label: "HST" },
  NS: { rate: 14, label: "HST" },
  AB: { rate: 5, label: "GST" },
  BC: { rate: 5, label: "GST" },
  MB: { rate: 5, label: "GST" },
  SK: { rate: 5, label: "GST" },
  QC: { rate: 5, label: "GST" },
  NT: { rate: 5, label: "GST" },
  NU: { rate: 5, label: "GST" },
  YT: { rate: 5, label: "GST" }
};

export interface TaxRule {
  province: ProvinceCode;
  rate: number;
  label: "HST" | "GST";
  /** e.g. "HST 13% (ON)" */
  display: string;
}

export function taxFor(province: string): TaxRule | null {
  if (!isProvince(province)) return null;
  const t = TAX[province];
  return { province, rate: t.rate, label: t.label, display: `${t.label} ${t.rate}% (${province})` };
}

/** Canada Post's first-letter → province map, used to stop a postal code from
 *  one province being paired with an address in another. */
const POSTAL_PROVINCES: Record<string, ProvinceCode[]> = {
  A: ["NL"],
  B: ["NS"],
  C: ["PE"],
  E: ["NB"],
  G: ["QC"],
  H: ["QC"],
  J: ["QC"],
  K: ["ON"],
  L: ["ON"],
  M: ["ON"],
  N: ["ON"],
  P: ["ON"],
  R: ["MB"],
  S: ["SK"],
  T: ["AB"],
  V: ["BC"],
  X: ["NT", "NU"],
  Y: ["YT"]
};

/** "n0l1b0" / "N0L-1B0" → "N0L 1B0"; null when it isn't a Canadian postal code. */
export function normalizePostal(raw: string | null | undefined): string | null {
  const s = String(raw ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!/^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z]\d[ABCEGHJ-NPRSTV-Z]\d$/.test(s)) return null;
  return `${s.slice(0, 3)} ${s.slice(3)}`;
}

export function postalMatchesProvince(postal: string, province: string): boolean {
  const allowed = POSTAL_PROVINCES[postal.charAt(0).toUpperCase()];
  return !!allowed && allowed.includes(province as ProvinceCode);
}

export interface ShippingQuote {
  postal: string;
  fsa: string;
  /** Distance from the shop when the FSA is inside the free radius, else null. */
  km: number | null;
  free: boolean;
  amountCad: number;
  /** Stored on the order as shipping_service_code. */
  code: "FREE_LOCAL" | "FREE_CANADA" | "FLAT_CANADA";
  label: string;
}

const KM = fsaKm as Record<string, number>;

export function quoteShipping(rawPostal: string): ShippingQuote | null {
  const postal = normalizePostal(rawPostal);
  if (!postal) return null;
  const fsa = postal.slice(0, 3);
  const km = KM[fsa];
  if (typeof km === "number") {
    return {
      postal,
      fsa,
      km,
      free: true,
      amountCad: 0,
      code: "FREE_LOCAL",
      label: `Free local delivery (about ${km} km from our ${SHOP.town} shop)`
    };
  }
  if (FREE_ACROSS_CANADA) {
    return { postal, fsa, km: null, free: true, amountCad: 0, code: "FREE_CANADA", label: "Free shipping across Canada" };
  }
  return {
    postal,
    fsa,
    km: null,
    free: false,
    amountCad: FLAT_RATE_CAD,
    code: "FLAT_CANADA",
    label: "Flat-rate shipping across Canada"
  };
}

/** Label for an order already saved with shipping_service_code. */
export function shippingLabelFor(code: string | null | undefined, postal?: string | null): string {
  if (code === "FREE_LOCAL") {
    const q = postal ? quoteShipping(postal) : null;
    return q?.km != null ? `Free local delivery (about ${q.km} km)` : "Free local delivery";
  }
  if (code === "FREE_CANADA") return "Free shipping across Canada";
  if (code === "FLAT_CANADA") return "Flat-rate shipping across Canada";
  return "Shipping";
}

export const SHIPPING_POLICY_SHORT = FREE_ACROSS_CANADA
  ? "Free shipping anywhere in Canada"
  : `Free shipping within ${FREE_RADIUS_KM} km of our ${SHOP.town}, ON shop · $${FLAT_RATE_CAD} flat rate elsewhere in Canada`;

const round2 = (n: number) => Math.round(n * 100) / 100;

// ---------------------------------------------------------------------------
// Local kit promotion (PLD only; Matt, 2026-11-28): complete permanent lighting
// kits delivered inside the free-shipping radius (same FSA list) get LOCAL_KIT_PROMO.pct off (5%; was 10% for a few hours).
// Parts are never discounted. Shown on kit pages and applied at checkout as a
// discount on the order (invoice/email "Discount" row), not as a lower list price.
// ---------------------------------------------------------------------------
export const LOCAL_KIT_PROMO = {
  pct: 5,
  /** Last moment the offer applies (Eastern). Change this to extend or end it.
   *  Ended Dec 11 2026: replaced by the Christmas scratch card (every prize is 5% or more). */
  endsAt: "2026-12-11T00:00:00-05:00",
  endsLabel: "December 31",
  label: "Southwestern Ontario 5% off kits"
} as const;

export function localKitPromoActive(now: Date = new Date()): boolean {
  return now.getTime() <= new Date(LOCAL_KIT_PROMO.endsAt).getTime();
}

/** A complete kit (not a part). Kit SKUs are PLD-LED-HOUSING-PACKAGE-* / PLD-KIT-*; names start "Permanent Lighting Kit". */
export function isKitLine(productName: string, sku?: string | null): boolean {
  return /^permanent lighting kit/i.test(productName.trim()) || /^PLD-(LED-HOUSING-PACKAGE|KIT)-/i.test(sku ?? "");
}

// ---------------------------------------------------------------------------
// Christmas scratch card (PLD only; Matt, 2026-12-11): a visitor scratches a card
// on the kit pages and wins SCRATCH_PROMO.prizes[] percent off complete kits. The
// prize is rolled once on the server and kept in a signed cookie (lib/promo/scratch.ts),
// so refreshing never re-rolls. It does not stack with the local promo: the bigger
// of the two applies to each kit line.
// ---------------------------------------------------------------------------
export const SCRATCH_PROMO = {
  /** Percent off kits and the share of visitors who win it (weights sum to 100). */
  prizes: [
    { pct: 5, weight: 70 },
    { pct: 7, weight: 22 },
    { pct: 10, weight: 8 }
  ],
  endsAt: "2026-12-31T23:59:59-05:00",
  endsLabel: "December 31",
  label: "Christmas scratch card"
} as const;

export function scratchPromoActive(now: Date = new Date()): boolean {
  return now.getTime() <= new Date(SCRATCH_PROMO.endsAt).getTime();
}

export function isScratchPct(n: unknown): n is number {
  return typeof n === "number" && SCRATCH_PROMO.prizes.some((p) => p.pct === n);
}

/** Which kit promo applies and at what percent: the bigger of local and scratch. */
export function kitPromo(
  shipping: ShippingQuote | null,
  scratchPct = 0,
  now: Date = new Date()
): { pct: number; kind: "local" | "scratch" } | null {
  const local = shipping?.km != null && localKitPromoActive(now) ? LOCAL_KIT_PROMO.pct : 0;
  const scratch = isScratchPct(scratchPct) && scratchPromoActive(now) ? scratchPct : 0;
  if (!local && !scratch) return null;
  return scratch > local ? { pct: scratch, kind: "scratch" } : { pct: local, kind: "local" };
}

/** Wording on the Stripe line and invoice, e.g. "7% Christmas scratch discount". */
export function kitPromoLabel(p: { pct: number; kind: "local" | "scratch" }): string {
  return p.kind === "scratch" ? `${p.pct}% Christmas scratch discount` : `${p.pct}% local discount`;
}

/** Per-unit discount for one line (0 when no promo applies). */
export function localKitUnitDiscount(
  line: { productName: string; sku?: string | null; unitPriceCad: number },
  shipping: ShippingQuote | null,
  now: Date = new Date(),
  scratchPct = 0
): number {
  const promo = kitPromo(shipping, scratchPct, now);
  if (!promo || !isKitLine(line.productName, line.sku)) return 0;
  return round2((line.unitPriceCad * promo.pct) / 100);
}

/** Total promo discount for an order. */
export function localKitDiscount(
  lines: { productName: string; sku?: string | null; unitPriceCad: number; quantity: number }[],
  shipping: ShippingQuote | null,
  now: Date = new Date(),
  scratchPct = 0
): number {
  return round2(lines.reduce((n, l) => n + localKitUnitDiscount(l, shipping, now, scratchPct) * l.quantity, 0));
}

export interface OrderTotals {
  subtotal: number;
  /** Promo discount already taken off before shipping and tax. */
  discount: number;
  shipping: ShippingQuote | null;
  tax: TaxRule | null;
  taxCad: number;
  total: number;
}

/** Totals as the checkout page shows them. Stripe computes the final tax per line,
 *  so the charged figure can differ from this by a cent; the webhook stores Stripe's.
 *  `discount` is the local kit promo (see localKitDiscount), taken off before tax. */
export function estimateTotals(subtotal: number, postal: string, province: string, discount = 0): OrderTotals {
  const shipping = quoteShipping(postal);
  const tax = taxFor(province);
  const shippingCad = shipping?.amountCad ?? 0;
  const net = Math.max(0, subtotal - discount);
  const taxCad = tax ? round2(((net + shippingCad) * tax.rate) / 100) : 0;
  return { subtotal: round2(subtotal), discount: round2(discount), shipping, tax, taxCad, total: round2(net + shippingCad + taxCad) };
}
