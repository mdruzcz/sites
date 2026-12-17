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

/** "test" = simulated card form for local testing. "stripe" once STRIPE_SECRET_KEY is set. */
export function paymentMode(): "test" | "stripe" {
  return process.env.STRIPE_SECRET_KEY ? "stripe" : "test";
}
