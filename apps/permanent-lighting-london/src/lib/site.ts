import type { Site } from "./site-types";

/** permanentlightinglondon.ca: dark "aurora" layout, aqua and violet. */
export const site: Site = {
  layout: "aurora",
  name: "Permanent Lighting London",
  domain: "permanentlightinglondon.ca",
  url: "https://permanentlightinglondon.ca",
  city: "London",
  cityLong: "London, Ontario",
  county: "Middlesex County",
  tagline: "Forever Lights Certified Contractor and installer in London, Ontario",
  description:
    "Permanent Lighting London is the Forever Lights Certified Contractor and installer for London, Ontario. We fit colour-matched permanent LED track lighting under your roofline, controlled from an app, with a 5-year parts warranty.",
  homeTitle: "Permanent Lighting London | Certified Contractor & Installer",
  metaDescription:
    "London, Ontario's Forever Lights Certified Contractor and installer. Permanent LED roofline lighting, app controlled, most homes done in a day. Free quote.",
  // Shared with foreverlights.ca until this site has its own line.
  phone: "519-914-3404",
  email: "sales@permanentlightinglondon.ca",
  address: { locality: "London", region: "ON", country: "CA" },
  geo: { lat: 42.9849, lng: -81.2453 },
  hours: "Monday to Friday, 8 am to 5 pm",
  hoursLd: { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:00", closes: "17:00" },
  responseTime: "one business day",
  areaServed: ["London", "St. Thomas", "Strathroy", "Komoka-Kilworth", "Dorchester", "Ilderton", "Lambeth", "Mount Brydges", "Thorndale", "Middlesex County"],
  neighbourhoods: ["Byron", "Masonville", "Oakridge", "Hyde Park", "Old North", "Wortley Village", "Lambeth", "Westmount", "White Oaks", "Riverbend", "Summerside", "Stoney Creek", "Sunningdale"],
  knowsAbout: [
    "Permanent LED roofline lighting",
    "Permanent Christmas lights",
    "Forever Lights track lighting system",
    "Certified permanent lighting installation",
    "App-controlled outdoor lighting",
    "Soffit and fascia track mounting",
    "Commercial permanent lighting",
  ],
  serviceType: "Permanent outdoor LED lighting installation",
  system: {
    brand: "Forever Lights",
    url: "https://foreverlights.ca",
    app: "My Home Lighting",
    appStore: "https://apps.apple.com/ca/app/my-home-lighting/id6737965657",
    playStore: "https://play.google.com/store/apps/details?id=com.home.homelighting",
    warranty: "5-year parts, 1-year workmanship",
    financing: "24 months at 10% APR, on approved credit",
  },
  interests: [
    "Roofline lighting for my home",
    "Permanent Christmas lights",
    "Security and accent lighting",
    "Deck, patio or pergola lighting",
    "Fence or yard lighting",
    "Commercial building",
    "Service on an existing system",
  ],
  nav: [
    {
      label: "Services",
      href: "/services",
      children: [
        { label: "Roofline Lighting", href: "/services/permanent-lighting-installation", note: "The flagship install" },
        { label: "Permanent Christmas Lights", href: "/services/permanent-christmas-lights", note: "Never hang lights again" },
        { label: "Security & Accent Lighting", href: "/services/security-and-accent-lighting", note: "Warm white every evening" },
        { label: "Deck & Pergola Lighting", href: "/services/deck-patio-and-pergola-lighting", note: "Outdoor rooms" },
        { label: "Fence & Yard Lighting", href: "/services/fence-and-landscape-lighting", note: "Fence lines, sheds, garages" },
        { label: "Commercial Lighting", href: "/services/commercial-permanent-lighting", note: "Storefronts and plazas" },
      ],
    },
    { label: "Certified", href: "/certified-contractor" },
    { label: "The App", href: "/app" },
    { label: "Gallery", href: "/gallery" },
    { label: "Pricing", href: "/pricing" },
    {
      label: "Resources",
      href: "/resources",
      children: [
        { label: "Cost Guide", href: "/resources/permanent-lighting-cost-london-ontario" },
        { label: "Permanent vs Seasonal", href: "/resources/permanent-vs-seasonal-christmas-lights" },
        { label: "Questions to Ask an Installer", href: "/resources/questions-to-ask-a-permanent-lighting-installer" },
        { label: "Soffit & Fascia Guide", href: "/resources/soffit-and-fascia-installation-guide" },
        { label: "Condo & Heritage Approval", href: "/resources/condo-and-heritage-approval-london" },
        { label: "Electricity Use", href: "/resources/permanent-lighting-electricity-use" },
        { label: "FAQ", href: "/faq" },
      ],
    },
  ],
  footer: [
    {
      title: "Install",
      links: [
        { label: "Roofline Lighting", href: "/services/permanent-lighting-installation" },
        { label: "Permanent Christmas Lights", href: "/services/permanent-christmas-lights" },
        { label: "Security & Accent", href: "/services/security-and-accent-lighting" },
        { label: "Deck & Pergola", href: "/services/deck-patio-and-pergola-lighting" },
        { label: "Fence & Yard", href: "/services/fence-and-landscape-lighting" },
        { label: "Commercial", href: "/services/commercial-permanent-lighting" },
      ],
    },
    {
      title: "Near London",
      links: [
        { label: "St. Thomas", href: "/services/permanent-lighting-installation/st-thomas" },
        { label: "Strathroy", href: "/services/permanent-lighting-installation/strathroy" },
        { label: "Komoka-Kilworth", href: "/services/permanent-lighting-installation/komoka-kilworth" },
        { label: "Dorchester", href: "/services/permanent-lighting-installation/dorchester" },
        { label: "Ilderton", href: "/services/permanent-lighting-installation/ilderton" },
        { label: "All service areas", href: "/service-areas" },
      ],
    },
    {
      title: "Learn",
      links: [
        { label: "Certified Contractor", href: "/certified-contractor" },
        { label: "The App", href: "/app" },
        { label: "Pricing", href: "/pricing" },
        { label: "Warranty", href: "/warranty" },
        { label: "Resources", href: "/resources" },
        { label: "FAQ", href: "/faq" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About", href: "/about" },
        { label: "Gallery", href: "/gallery" },
        { label: "Contact", href: "/contact" },
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Terms of Service", href: "/terms" },
        { label: "Return & Cancellation Policy", href: "/returns" },
      ],
    },
  ],
  theme: {
    page: "#070b1a",
    page2: "#0c1229",
    card: "#121a3a",
    ink: "#f3f6ff",
    muted: "#aab3d4",
    line: "rgba(255,255,255,0.13)",
    accent: "#2de0cf",
    onAccent: "#04211e",
    accent2: "#a56bff",
    link: "#6ff0e2",
    dark: "#04060f",
    onDark: "#f3f6ff",
    mutedOnDark: "#aab3d4",
    accentOnDark: "#6ff0e2",
    radius: "22px",
    radiusBtn: "999px",
  },
  gtmId: process.env.NEXT_PUBLIC_GTM_ID || null,
  umamiWebsiteId: "02324393-3556-4edc-aed4-a19da631a311",
};

export const phoneHref = site.phone ? `tel:+1${site.phone.replace(/\D/g, "")}` : null;
export const smsHref = site.phone ? `sms:+1${site.phone.replace(/\D/g, "")}` : null;
/** "519-914-3404" -> "(519) 914-3404" */
export const phoneDisplay = site.phone ? site.phone.replace(/^(\d{3})-(\d{3})-(\d{4})$/, "($1) $2-$3") : null;
