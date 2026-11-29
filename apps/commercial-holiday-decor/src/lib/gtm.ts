/**
 * Conversion tracking + ad click attribution.
 *
 * `rememberAttribution()` stores the ad click parameters from the first page a
 * visitor lands on, so they are still available when the form is submitted on
 * a different page. `trackLead()` fires on a successful quote request.
 */

type DataLayerWindow = Window & {
  dataLayer?: Record<string, unknown>[];
  umami?: { track: (event: string, data?: Record<string, unknown>) => void };
};

const KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "gbraid", "wbraid", "msclkid"] as const;
const STORE_KEY = "chd_attribution";

export type Attribution = Partial<Record<(typeof KEYS)[number] | "landing_page" | "referrer", string>>;

export function rememberAttribution(): Attribution {
  if (typeof window === "undefined") return {};
  let saved: Attribution = {};
  try {
    saved = JSON.parse(window.sessionStorage.getItem(STORE_KEY) ?? "{}") as Attribution;
  } catch {
    saved = {};
  }

  const params = new URLSearchParams(window.location.search);
  const fresh: Attribution = {};
  for (const k of KEYS) {
    const v = params.get(k);
    if (v) fresh[k] = v.slice(0, 200);
  }

  // A new ad click replaces the stored one; otherwise keep the first touch.
  const next: Attribution =
    Object.keys(fresh).length > 0
      ? { ...fresh, landing_page: window.location.pathname, referrer: document.referrer.slice(0, 200) }
      : Object.keys(saved).length > 0
        ? saved
        : { landing_page: window.location.pathname, referrer: document.referrer.slice(0, 200) };

  try {
    window.sessionStorage.setItem(STORE_KEY, JSON.stringify(next));
  } catch {
    /* private mode: attribution is simply not persisted */
  }
  return next;
}

export function trackLead(detail: { source: string; propertyType?: string }) {
  if (typeof window === "undefined") return;
  const w = window as DataLayerWindow;
  w.dataLayer = w.dataLayer ?? [];
  w.dataLayer.push({ event: "generate_lead", form: "commercial_quote", lead_source: detail.source, property_type: detail.propertyType ?? "" });
  try {
    w.umami?.track("quote-request", { source: detail.source });
  } catch {
    /* analytics must never break the form */
  }
}
