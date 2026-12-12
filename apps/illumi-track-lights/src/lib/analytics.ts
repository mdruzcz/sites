// Umami custom events. The tracker script (website id edace73f-…) is loaded in
// the root layout; until it has loaded, or if a blocker removes it, every call
// here is a silent no-op.

type EventData = Record<string, string | number | boolean>;

declare global {
  interface Window {
    umami?: { track: (event: string, data?: EventData) => void };
  }
}

export function trackEvent(event: string, data?: EventData): void {
  if (typeof window === "undefined") return;
  try {
    window.umami?.track(event, data);
  } catch {
    /* analytics must never break the page */
  }
}
