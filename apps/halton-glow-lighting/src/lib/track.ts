/**
 * Client-side conversion signals. Fired only after the server confirms a lead.
 * - Google Ads: gtag('event', 'generate_lead', …) — the tag is loaded in layout.tsx.
 * - Umami: window.umami.track(…) — the script is loaded in layout.tsx.
 */

type GtagFn = (...args: unknown[]) => void;
type Umami = { track: (event: string, data?: Record<string, unknown>) => void };

declare global {
  interface Window {
    gtag?: GtagFn;
    dataLayer?: unknown[];
    umami?: Umami;
  }
}

export type LeadSource = "instant_estimate" | "consultation_popup";

export function trackLead(source: LeadSource, data: Record<string, string | number | boolean> = {}) {
  if (typeof window === "undefined") return;
  const params = { lead_source: source, currency: "CAD", ...data };
  try {
    window.gtag?.("event", "generate_lead", params);
    // Counted in Google Ads as the shared "Website lead (all sites)" conversion.
    window.gtag?.("event", "conversion", { send_to: "AW-925089341/GDG-CJzG56wdEL38jrkD", value: 300, currency: "CAD" });
  } catch {
    /* never block the UI on analytics */
  }
  try {
    window.umami?.track("generate_lead", params);
  } catch {
    /* ignore */
  }
}

export function trackEvent(name: string, data: Record<string, string | number | boolean> = {}) {
  if (typeof window === "undefined") return;
  try {
    window.umami?.track(name, data);
  } catch {
    /* ignore */
  }
}
