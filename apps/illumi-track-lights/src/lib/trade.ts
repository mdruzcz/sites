// Trade-desk contact details and the option lists the trade forms share.
// Client-safe: no server-only imports.
//
// PHONE and EMAIL are deliberately blank until Matt chooses a public trade
// line and inbox for this store. Set NEXT_PUBLIC_TRADE_PHONE and
// NEXT_PUBLIC_TRADE_EMAIL in the Vercel project (or fill the fallbacks below)
// and the Call / Email buttons appear in the phone action bar, the footer and
// the trade page. While they are blank those buttons are not rendered at all.

const clean = (v: string | undefined) => (v ?? "").trim();

export const TRADE_CONTACT = {
  /** Display form, e.g. "(519) 555-0100". Blank hides every Call button. */
  phone: clean(process.env.NEXT_PUBLIC_TRADE_PHONE) || "",
  /** Public trade inbox. Blank hides every Email button. */
  email: clean(process.env.NEXT_PUBLIC_TRADE_EMAIL) || ""
} as const;

/** tel: href from a display number, or null when no phone is configured. */
export function telHref(phone: string = TRADE_CONTACT.phone): string | null {
  const digits = phone.replace(/[^\d+]/g, "");
  return digits.length >= 7 ? `tel:${digits}` : null;
}

export function mailHref(email: string = TRADE_CONTACT.email, subject = "Trade enquiry"): string | null {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? `mailto:${email}?subject=${encodeURIComponent(subject)}` : null;
}

export const TRADE_PAGE = "/trade-account";

export const TRADE_TYPES = [
  "Roofing",
  "Eavestrough, soffit & fascia",
  "Electrical contractor",
  "Landscape lighting",
  "Holiday / Christmas lighting",
  "Exterior renovation / general contractor",
  "Property management",
  "Other trade"
] as const;

/** Expected volume, in homes or buildings fitted per year. No prices. */
export const TRADE_VOLUMES = [
  "Just starting: 1 to 5 jobs a year",
  "6 to 20 jobs a year",
  "21 to 50 jobs a year",
  "More than 50 jobs a year"
] as const;

/**
 * Pages where the trade price-list popup must never open: the cart, checkout
 * and any page that already carries a form.
 */
export const NO_POPUP_PATHS = ["/cart", "/checkout", "/trade-account", "/contact-us", "/professional-installer", "/track-order"];

export const isNoPopupPath = (path: string) => NO_POPUP_PATHS.some((p) => path === p || path.startsWith(`${p}/`));
