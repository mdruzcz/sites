/** Brand settings. Catalogue content lives in src/content/catalog.json. */
export const site = {
  name: "Site Furnishings Direct",
  domain: "sitefurnishingsdirect.ca",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://sitefurnishingsdirect.ca",
  tagline: "Commercial outdoor benches, picnic tables, receptacles and bike racks",
  homeTitle: "Commercial Site Furnishings | Benches, Tables & Bins",
  metaDescription:
    "Commercial site furnishings shipped across Canada: park benches, picnic tables, trash receptacles and bike racks in recycled plastic and coated steel. Fast quotes.",
  description:
    "Site Furnishings Direct supplies commercial outdoor furniture to municipalities, schools, property managers, landscape architects and contractors across Canada: park benches, picnic tables, trash receptacles and bike racks built from recycled plastic lumber, thermoplastic-coated steel and powder-coated steel. It is an authorized Barco Products dealer. Every product is quoted with freight to the site, and spec sheets are supplied for tenders and approvals.",
  phone: "519-914-4628",
  email: "sales@sitefurnishingsdirect.ca",
  address: { street: "105 George Street", locality: "Thamesford", region: "ON", postalCode: "N0M 2M0", country: "CA" },
  geo: { lat: 43.0592, lng: -81.0019 },
  hours: "Monday to Friday, 8:30 AM to 5:00 PM",
  areaServed: ["Ontario", "Quebec", "British Columbia", "Alberta", "Manitoba", "Saskatchewan", "Nova Scotia", "New Brunswick", "Canada"],
  responseTime: "one business day",
  knowsAbout: [
    "Commercial outdoor benches",
    "Park benches",
    "Picnic tables",
    "Wheelchair-accessible picnic tables",
    "Outdoor trash receptacles",
    "Commercial bike racks",
    "Recycled plastic lumber",
    "Thermoplastic-coated steel",
    "Site furnishings specifications",
  ],
  gtmId: process.env.NEXT_PUBLIC_GTM_ID || "",
  umamiWebsiteId: process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID || "",
  nav: [
    { label: "Benches", href: "/benches" },
    { label: "Picnic Tables", href: "/picnic-tables" },
    { label: "Receptacles", href: "/trash-receptacles" },
    { label: "Bike Racks", href: "/bike-racks" },
    { label: "About", href: "/about" },
    { label: "FAQ", href: "/faq" },
  ],
};

export const phoneHref = site.phone ? `tel:+1${site.phone.replace(/\D/g, "")}` : null;
