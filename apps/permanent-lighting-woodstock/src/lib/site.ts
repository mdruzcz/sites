import type { Site } from "./site-types";

/** permanentlightingwoodstock.ca: light "hearth" layout, cream, copper and evergreen. */
export const site: Site = {
  layout: "hearth",
  name: "Permanent Lighting Woodstock",
  domain: "permanentlightingwoodstock.ca",
  url: "https://permanentlightingwoodstock.ca",
  city: "Woodstock",
  cityLong: "Woodstock, Ontario",
  county: "Oxford County",
  tagline: "Woodstock's Forever Lights Certified Contractor and installer",
  description:
    "Permanent Lighting Woodstock is the Forever Lights Certified Contractor and installer for Woodstock and Oxford County, Ontario. Permanent LED lighting fitted under the eaves of homes, farms and businesses, run from an app, with a 5-year parts warranty.",
  homeTitle: "Permanent Lighting Woodstock | Certified Installer",
  metaDescription:
    "Woodstock's Forever Lights Certified Contractor and installer. Permanent LED lighting for homes, farms and shops across Oxford County. Free on-site quote.",
  // Shared with foreverlights.ca until this site has its own line.
  phone: "519-914-3404",
  email: "sales@permanentlightingwoodstock.ca",
  address: { locality: "Woodstock", region: "ON", country: "CA" },
  geo: { lat: 43.1315, lng: -80.7472 },
  hours: "Monday to Friday, 8 am to 5 pm",
  hoursLd: { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:00", closes: "17:00" },
  responseTime: "one business day",
  areaServed: ["Woodstock", "Ingersoll", "Tillsonburg", "Norwich", "Tavistock", "Thamesford", "Beachville", "Embro", "Innerkip", "Oxford County"],
  neighbourhoods: ["Ingersoll", "Tillsonburg", "Norwich", "Tavistock", "Thamesford", "Beachville", "Embro", "Innerkip", "Sweaburg", "Hickson"],
  knowsAbout: [
    "Permanent LED roofline lighting",
    "Permanent holiday lighting",
    "Forever Lights track lighting system",
    "Certified permanent lighting installation",
    "Warm white architectural lighting",
    "Farm, shop and outbuilding lighting",
    "App-controlled outdoor lighting",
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
    "Holiday lighting",
    "Everyday warm white lighting",
    "Porch, deck or gazebo",
    "Farm, shop or outbuilding",
    "Business or storefront",
    "Service on an existing system",
  ],
  nav: [
    {
      label: "What We Install",
      href: "/services",
      children: [
        { label: "Roofline Lighting", href: "/services/permanent-lighting-installation", note: "Under the eaves, all the way round" },
        { label: "Holiday Lighting", href: "/services/permanent-holiday-lighting", note: "Christmas and every date after it" },
        { label: "Warm White Lighting", href: "/services/warm-white-architectural-lighting", note: "Quiet light for brick and stone" },
        { label: "Porch & Deck Lighting", href: "/services/porch-deck-and-gazebo-lighting", note: "Porches, decks, gazebos" },
        { label: "Farm & Shop Lighting", href: "/services/farm-shop-and-outbuilding-lighting", note: "Long eaves and outbuildings" },
        { label: "Business Lighting", href: "/services/business-and-storefront-lighting", note: "Storefronts, halls, offices" },
      ],
    },
    { label: "Certified Installer", href: "/certified-contractor" },
    { label: "Pricing", href: "/pricing" },
    { label: "Photos", href: "/gallery" },
    {
      label: "Guides",
      href: "/resources",
      children: [
        { label: "Ontario Winters", href: "/resources/permanent-lights-in-ontario-winters" },
        { label: "Colour Ideas & Calendar", href: "/resources/colour-ideas-and-holiday-calendar" },
        { label: "DIY Kit or Installer", href: "/resources/diy-kit-vs-certified-installer" },
        { label: "Century Homes", href: "/resources/lighting-brick-and-century-homes" },
        { label: "Rural Properties", href: "/resources/rural-property-lighting-guide" },
        { label: "Care & Troubleshooting", href: "/resources/permanent-lighting-care-and-troubleshooting" },
        { label: "The App", href: "/app" },
        { label: "Common Questions", href: "/faq" },
      ],
    },
    { label: "About", href: "/about" },
  ],
  footer: [
    {
      title: "What we install",
      links: [
        { label: "Roofline Lighting", href: "/services/permanent-lighting-installation" },
        { label: "Holiday Lighting", href: "/services/permanent-holiday-lighting" },
        { label: "Warm White Lighting", href: "/services/warm-white-architectural-lighting" },
        { label: "Porch & Deck Lighting", href: "/services/porch-deck-and-gazebo-lighting" },
        { label: "Farm & Shop Lighting", href: "/services/farm-shop-and-outbuilding-lighting" },
        { label: "Business Lighting", href: "/services/business-and-storefront-lighting" },
      ],
    },
    {
      title: "Oxford County",
      links: [
        { label: "Ingersoll", href: "/services/permanent-lighting-installation/ingersoll" },
        { label: "Tillsonburg", href: "/services/permanent-lighting-installation/tillsonburg" },
        { label: "Norwich", href: "/services/permanent-lighting-installation/norwich" },
        { label: "Tavistock", href: "/services/permanent-lighting-installation/tavistock" },
        { label: "Thamesford", href: "/services/permanent-lighting-installation/thamesford" },
        { label: "Everywhere we go", href: "/service-areas" },
      ],
    },
    {
      title: "Good to know",
      links: [
        { label: "Certified Installer", href: "/certified-contractor" },
        { label: "Pricing", href: "/pricing" },
        { label: "Warranty", href: "/warranty" },
        { label: "The App", href: "/app" },
        { label: "Guides", href: "/resources" },
        { label: "Common Questions", href: "/faq" },
      ],
    },
    {
      title: "The business",
      links: [
        { label: "About Us", href: "/about" },
        { label: "Photos", href: "/gallery" },
        { label: "Contact", href: "/contact" },
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Terms of Service", href: "/terms" },
        { label: "Return & Cancellation Policy", href: "/returns" },
      ],
    },
  ],
  theme: {
    page: "#faf6ee",
    page2: "#ffffff",
    card: "#f1e9db",
    ink: "#1c2721",
    muted: "#55615a",
    line: "#dfd5c3",
    accent: "#b04e10",
    onAccent: "#ffffff",
    accent2: "#1f4a38",
    link: "#96400b",
    dark: "#18382b",
    onDark: "#f8f3e9",
    mutedOnDark: "#c3d1c8",
    accentOnDark: "#f2b27d",
    radius: "6px",
    radiusBtn: "4px",
  },
  gtmId: process.env.NEXT_PUBLIC_GTM_ID || null,
  umamiWebsiteId: "915b58dd-dee2-42d7-8647-459c8ec91b27",
};

export const phoneHref = site.phone ? `tel:+1${site.phone.replace(/\D/g, "")}` : null;
export const smsHref = site.phone ? `sms:+1${site.phone.replace(/\D/g, "")}` : null;
/** "519-914-3404" -> "(519) 914-3404" */
export const phoneDisplay = site.phone ? site.phone.replace(/^(\d{3})-(\d{3})-(\d{4})$/, "($1) $2-$3") : null;
