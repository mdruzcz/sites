export const site = {
  name: "Ticketbarn",
  domain: "ticketbarn.ca",
  tagline: "Tickets for light shows, light trails and holiday nights out.",
  description: "Ticketing for light shows, light trails, festivals of lights and holiday events. A flat $1 per ticket, timed entry, weather tools, phone scanning and weekly Stripe payouts. Free events are free.",
  supportEmail: "hello@ticketbarn.ca",
};

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3170").replace(/\/$/, "");
}

/** Leave the site header and footer off these routes (embedded widget, door scanner, staff screens). */
export const BARE_PREFIXES = ["/embed", "/scan", "/staff"];

/**
 * "stripe" once STRIPE_SECRET_KEY is set.
 * "test" = simulated card form: only on this computer or a demo server (TICKETBARN_DEMO=1).
 * "off" = a live server with no Stripe key yet: free tickets work, paid ones cannot be bought.
 */
export function paymentMode(): "test" | "stripe" | "off" {
  if (process.env.STRIPE_SECRET_KEY) return "stripe";
  if (process.env.TICKETBARN_DEMO === "1" || !process.env.VERCEL) return "test";
  return "off";
}

export const PAYMENTS_OFF_MESSAGE = "Online card payments on Ticketbarn open soon, so paid tickets cannot be bought here yet. Free tickets work now.";
