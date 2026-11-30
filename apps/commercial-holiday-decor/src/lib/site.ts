/**
 * Single source of truth for business facts.
 */
export const site = {
  name: "Commercial Holiday Decor",
  shortName: "CHD",
  tagline: "Commercial Christmas Decor & Installation for Southwestern Ontario",
  phone: "519-914-4628",
  phoneHref: "tel:+15199144628",
  email: "sales@commercialholidaydecor.ca",
  emailHref: "mailto:sales@commercialholidaydecor.ca",
  url: "https://commercialholidaydecor.ca",

  address: {
    street: "105 George Street",
    city: "Thamesford",
    region: "ON",
    postalCode: "N0M 2M0",
    country: "CA"
  },
  addressLine: "105 George Street, Thamesford, Ontario",
  addressShort: "Thamesford, Ontario",
  /** Approximate centre of Thamesford — used for schema geo and the service radius. */
  geo: { latitude: 43.0593, longitude: -80.9966 },
  mapEmbed: "https://www.google.com/maps?q=105+George+Street,+Thamesford,+ON&output=embed",
  mapLink: "https://www.google.com/maps/search/?api=1&query=105+George+Street+Thamesford+ON",

  hours: "Mon–Fri 8 AM–6 PM · Peak season 7 days",
  responseTime: "1 business day",

  /** Booking reality — commercial installs are scheduled well ahead of the season. */
  season: {
    bookingOpens: "June",
    installWindow: "September through late November",
    takedownWindow: "January"
  },

  /** The offer. Every CTA points back to this. */
  quote: {
    cta: "Request a Quote",
    ctaLong: "Request a Commercial Quote",
    promise: "Priced per property, not per catalogue page.",
    detail:
      "Send us the property and what you want lit. We come back with a line-item quote covering the decor, the install, the seasonal maintenance and the January takedown — one number, one contractor, one invoice."
  },

  /** Southwestern Ontario service area. */
  serviceAreas: [
    "London",
    "Woodstock",
    "Ingersoll",
    "Kitchener-Waterloo",
    "Windsor",
    "Sarnia",
    "Chatham",
    "Stratford",
    "St. Thomas",
    "Brantford",
    "Cambridge",
    "Guelph",
    "Tillsonburg"
  ]
} as const;

export type Site = typeof site;
