// Analytics and ad-click attribution for resonatelighting.com.
//
// Umami (self-hosted at analytics.masterdecker.com) stays off until the site is
// created in Umami: paste its website id into UMAMI_WEBSITE_ID (or set
// NEXT_PUBLIC_UMAMI_WEBSITE_ID on the Vercel project) and redeploy.
//
// Google Ads tag AW-925089341 (Master Decker Inc. account) loads on every page.
// Form successes fire a `generate_lead` event. To count them as a Google Ads
// conversion, create a lead conversion action for this site and paste its label
// into ADS_LEAD_CONVERSION_LABEL; until then no `conversion` event is sent.

export const UMAMI_SRC = "https://analytics.masterdecker.com/script.js";
// Paste the Umami website id here, or set NEXT_PUBLIC_UMAMI_WEBSITE_ID. Empty = no Umami script.
const UMAMI_WEBSITE_ID_CONST: string = "";
export const UMAMI_WEBSITE_ID: string = UMAMI_WEBSITE_ID_CONST || (process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID ?? "").trim();

export const GOOGLE_ADS_ID = "AW-925089341";
// Shared "Website lead (all sites)" conversion action (Master Decker Inc. account).
export const ADS_LEAD_CONVERSION_LABEL: string = "GDG-CJzG56wdEL38jrkD";

type Gtag = (...args: unknown[]) => void;
type Umami = { track: (event: string, data?: Record<string, string | number | boolean>) => void };

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
    umami?: Umami;
  }
}

/** Which form produced the lead. Also written to the lead row as its source. */
export type LeadKind = "plan-my-show" | "show-checklist" | "quote";

/** Fire a custom Umami event (no-op until Umami is loaded). */
export function trackEvent(event: string, data?: Record<string, string | number | boolean>) {
  if (typeof window === "undefined") return;
  try {
    window.umami?.track(event, data);
  } catch {
    /* analytics must never break the page */
  }
}

function toE164(phone: string): string | undefined {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return undefined;
}

/**
 * A form was submitted successfully: Google `generate_lead` (plus the Ads
 * conversion once a label exists, with enhanced-conversion user data) and an
 * Umami event named after the form.
 */
export function trackLead(kind: LeadKind, user?: { email?: string; phone?: string }) {
  if (typeof window === "undefined") return;
  try {
    const gtag = window.gtag;
    if (typeof gtag === "function") {
      const email = user?.email?.trim().toLowerCase() || "";
      const phone = user?.phone ? toE164(user.phone) : undefined;
      if (email || phone) {
        gtag("set", "user_data", { ...(email ? { email } : {}), ...(phone ? { phone_number: phone } : {}) });
      }
      gtag("event", "generate_lead", { lead_source: kind, form_name: kind });
      if (ADS_LEAD_CONVERSION_LABEL && kind !== "show-checklist") {
        gtag("event", "conversion", { send_to: `${GOOGLE_ADS_ID}/${ADS_LEAD_CONVERSION_LABEL}`, value: 300, currency: "CAD" });
      }
    }
    window.dataLayer?.push({ event: "generate_lead", lead_source: kind });
  } catch {
    /* ignore */
  }
  trackEvent(`lead-${kind}`);
}

// ── Ad click attribution ────────────────────────────────────────────────
// gclid / utm tags from the landing URL are kept for 90 days and sent with the
// lead, written into the row's message as "key: value" lines under an
// "Ad source" heading, so the CRM can credit the click.
const ATTR_KEY = "rl_attribution";
const ATTR_PARAMS = ["gclid", "gbraid", "wbraid", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
const NINETY_DAYS = 90 * 24 * 60 * 60 * 1000;

export function captureAttribution() {
  try {
    const params = new URLSearchParams(window.location.search);
    const found: Record<string, string> = {};
    for (const k of ATTR_PARAMS) {
      const v = params.get(k);
      if (v) found[k] = v.slice(0, 200);
    }
    if (Object.keys(found).length) {
      found.landing_page = window.location.pathname;
      if (document.referrer) found.referrer = document.referrer.slice(0, 200);
      localStorage.setItem(ATTR_KEY, JSON.stringify({ ...found, ts: Date.now() }));
      return;
    }
    // No tags: remember the first external referrer of the visit, if any.
    if (!sessionStorage.getItem(ATTR_KEY) && document.referrer && !document.referrer.includes(window.location.hostname)) {
      sessionStorage.setItem(
        ATTR_KEY,
        JSON.stringify({ referrer: document.referrer.slice(0, 200), landing_page: window.location.pathname }),
      );
    }
  } catch {
    /* storage blocked */
  }
}

export function getAttribution(): Record<string, string> | undefined {
  try {
    const raw = localStorage.getItem(ATTR_KEY);
    if (raw) {
      const { ts, ...rest } = JSON.parse(raw) as Record<string, string> & { ts: number };
      if (Date.now() - ts <= NINETY_DAYS) return rest;
    }
    const session = sessionStorage.getItem(ATTR_KEY);
    return session ? (JSON.parse(session) as Record<string, string>) : undefined;
  } catch {
    return undefined;
  }
}

// ── Popup / lead memory ─────────────────────────────────────────────────
const LEAD_DONE_KEY = "rl_lead_done";

/** Remember that this visitor already sent us their details (popup stays away). */
export function rememberLead() {
  try {
    localStorage.setItem(LEAD_DONE_KEY, String(Date.now()));
  } catch {
    /* ignore */
  }
}

export function hasSentLead(): boolean {
  try {
    return Boolean(localStorage.getItem(LEAD_DONE_KEY));
  } catch {
    return false;
  }
}
