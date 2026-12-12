/** Shared lead-capture constants and small browser helpers. */

/** Value of the `source` field the next-season popup sends to /api/contact. */
export const NEXT_SEASON_SOURCE = "next-season-list";
export const NEXT_SEASON_SERVICE = "Next-season install list (email reminder)";

/** CASL express-consent wording. The server stores this exact text with the lead. */
export const CASL_CONSENT_TEXT =
  "Yes, Festive Holiday Lighting may email me when next season's install booking opens, plus occasional seasonal reminders. I can unsubscribe at any time.";

const LEAD_DONE_KEY = "fhl-lead-sent";

type Umami = { track: (event: string, data?: Record<string, string | number>) => void };

/** Fire an event on the site's existing Umami analytics, if it has loaded. */
export function track(event: string, data?: Record<string, string | number>) {
  try {
    (window as unknown as { umami?: Umami }).umami?.track(event, data);
  } catch {
    /* analytics must never break a form */
  }
}

export function markLeadSent() {
  try {
    localStorage.setItem(LEAD_DONE_KEY, String(Date.now()));
  } catch {}
}

export function leadAlreadySent(): boolean {
  try {
    return !!localStorage.getItem(LEAD_DONE_KEY);
  } catch {
    return false;
  }
}

/** Split a single "phone or email" answer into the two lead columns. */
export function splitContact(raw: string): { email: string; phone: string } {
  const v = raw.trim();
  if (v.includes("@")) return { email: v, phone: "" };
  return { email: "", phone: v };
}

export const isEmail = (v: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.trim());
export const isPhone = (v: string) => v.replace(/\D/g, "").length >= 10;
