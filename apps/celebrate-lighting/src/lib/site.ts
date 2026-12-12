export const site = {
  name: "Celebrate Lighting",
  tagline: "Permanent Outdoor LED Lighting in Southwestern Ontario",
  address: {
    street: "631 Peel Street",
    city: "Woodstock",
    region: "ON",
    postal: "N4S 1K1",
    country: "CA",
  },
  addressLine: "631 Peel Street, Woodstock, ON",
  geo: { lat: 43.1304, lng: -80.7467 },
  hours: "Mon–Fri 8 AM–8 PM · Sat 9 AM–6 PM · Sun 10 AM–4 PM",
  hoursShort: "Mon–Fri 8–8 · Sat 9–6 · Sun 10–4",
  hoursDetailed: [
    { day: "Monday – Friday", hours: "8:00 AM – 8:00 PM" },
    { day: "Saturday", hours: "9:00 AM – 6:00 PM" },
    { day: "Sunday", hours: "10:00 AM – 4:00 PM" },
  ],
  /* Headline cities for schema + footer. The full 16-city list with
     local content lives in src/content/cities.json. */
  serviceAreas: [
    "Woodstock",
    "London",
    "Kitchener",
    "Waterloo",
    "Cambridge",
    "Guelph",
    "Brantford",
    "Stratford",
    "St. Thomas",
    "Tillsonburg",
    "Ingersoll",
    "Paris",
    "St. Marys",
    "Strathroy",
    "Simcoe",
    "Norwich",
  ],
  regionLabel: "Southwestern Ontario",
  url: "https://celebratelighting.ca",
  instagram: "https://www.instagram.com/celebratelighting/",

  /* Click-to-call number. Deliberately EMPTY until Matt confirms which
     number to publish. The header, footer and mobile action bar only
     render a Call button when this is set (display format, e.g.
     "519-555-0123"; tel: links are built from the digits). */
  phone: "" as string,
  responseTime: "24 hours",
  yearsExperience: 5,

  /* Season banner — update each year. */
  bookingBanner: "Now booking fall 2026 installs",

  /* ---------------------------------------------------------------
     The permanent-line offer. Every CTA, H1 and FAQ points back to
     it, so the promise can never drift page to page.
     --------------------------------------------------------------- */
  demo: {
    cta: "Book a Free Demo",
    ctaLong: "Book My Free On-Site Demo",
    promise: "See it lit up on your own home before you pay a cent.",
    detail:
      "We come to you, measure your rooflines, colour-match your soffit, and mount a live sample section right on your house so you can see exactly how it looks, lit up, at night, on your home. Not a render. Not a catalogue photo. Then you decide.",
    short: "Free on-site demo",
  },

  /* ---------------------------------------------------------------
     The seasonal line's offer: deadline-driven, never a "demo".
     --------------------------------------------------------------- */
  seasonal: {
    cta: "Get a Seasonal Quote",
    ctaLong: "Get My Early-Bird Seasonal Quote",
    promise: "Book early, lock your price, and get first pick of install dates.",
    detail:
      "Our install calendar fills from the outside in. The earliest bookings get the best dates and the season's lowest pricing. Reserve now and your price is locked before the fall rush, with your install slot held for you.",
    short: "Early-bird booking",
    deadline: "September 30",
    installWindow: "October and November",
    takedownWindow: "January",
    discountNote: "",
  },

  /* ---------------------------------------------------------------
     Free AI Home Preview — the popup offer. A visitor uploads a photo
     of their house and gets back a preview of it with permanent
     lighting. Turnaround is a promise, so keep it honest.
     --------------------------------------------------------------- */
  aiPreview: {
    cta: "Get My Free AI Preview",
    ctaShort: "Free AI Preview",
    title: "See Your Home Lit Up, Free",
    promise: "Upload one photo of your house. We send back a preview of it with permanent lighting.",
    turnaround: "within 1 business day",
    detail:
      "Snap a photo of the front of your home from the street, upload it here, and our team will email you an AI-generated preview showing how permanent roofline lighting would look on your actual house. Free, no obligation, and a great first step before booking your on-site demo.",
    href: "/ai-preview",
  },

  /* ---------------------------------------------------------------
     Instant price estimator (homepage, AI preview form, popup modal).
     Installed price ranges in CAD by linear feet of roofline.
     STARTING POINT for Matt to adjust: change the numbers here and the
     estimator, the lead message and the homepage FAQ all follow.
     Between tiers the range is interpolated; above the last tier it
     extends at perFtAbove dollars per foot.
     --------------------------------------------------------------- */
  pricing: {
    tiers: [
      { ft: 50, low: 1665, high: 1998 },
      { ft: 75, low: 1785, high: 2142 },
      { ft: 100, low: 2129, high: 2555 },
      { ft: 150, low: 2841, high: 3409 },
      { ft: 200, low: 3449, high: 4139 },
      { ft: 250, low: 4157, high: 4988 },
    ],
    perFtAbove: 15.58,
    /* Slider range on the form; typed values outside it are still priced. */
    sliderMin: 50,
    sliderMax: 400,
    defaultFt: 100,
    note: "Ballpark for permanent roofline lighting, installed. Your exact itemized price comes from measuring at the free on-site demo.",
  },

  trustBadges: [
    { label: "Licensed & Insured", value: "Fully Certified" },
    { label: "Lifetime Warranty", value: "All Installations" },
    { label: "LED Lifespan", value: "50,000+ Hours" },
    { label: "Service Area", value: "SW Ontario" },
  ],

  proofPoints: [
    { stat: "Lifetime", label: "Warranty on parts, hardware & workmanship" },
    { stat: "−40°C", label: "Cold-rated, IP67 sealed for Ontario winters" },
    { stat: "1–2 days", label: "Typical install, start to lights-on" },
    { stat: "24 hrs", label: "Response time on every request" },
  ],

  nav: {
    services: [
      { label: "Permanent Lighting", href: "/permanent-lighting", desc: "Colour-matched LED track, installed once" },
      { label: "Seasonal C9 Christmas Lights", href: "/seasonal-lighting", desc: "Classic big-bulb look, hung and taken down for you" },
      { label: "Commercial Lighting", href: "/commercial", desc: "Storefronts, plazas, churches, municipal" },
      { label: "Repairs & Maintenance", href: "/services", desc: "Service for any permanent system" },
    ],
    main: [
      { label: "Service Area", href: "/service-areas" },
      { label: "Gallery", href: "/gallery" },
      { label: "Occasions", href: "/occasions" },
      { label: "Guides", href: "/guides" },
      { label: "FAQ", href: "/faq" },
      { label: "About", href: "/about" },
    ],
  },
} as const;

/** tel: href for a display phone number ("519-555-0123" -> "tel:+15195550123"). */
export function telHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return `tel:${digits.length === 10 ? `+1${digits}` : digits.length === 11 && digits.startsWith("1") ? `+${digits}` : digits}`;
}
