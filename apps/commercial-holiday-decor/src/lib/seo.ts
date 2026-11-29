import { site } from "@/lib/site";
import { products, industries, type Industry } from "@/lib/content";

export interface Crumb {
  name: string;
  href: string;
}

/** Resolve a site-relative path to an absolute URL. */
export function abs(path: string): string {
  if (path.startsWith("http")) return path;
  return `${site.url}${path.startsWith("/") ? "" : "/"}${path}`;
}

/** BreadcrumbList JSON-LD. "Home" is always prepended. */
export function breadcrumbLd(crumbs: Crumb[]) {
  const items = [{ name: "Home", href: "/" }, ...crumbs];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: abs(c.href)
    }))
  };
}

/** FAQPage JSON-LD from a list of questions and answers. */
export function faqLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a }
    }))
  };
}

const ORG_ID = `${site.url}/#organization`;
const BUSINESS_ID = `${site.url}/#business`;
const WEBSITE_ID = `${site.url}/#website`;
const LOGO = `${site.url}/icon.svg`;
const HERO_IMG = `${site.url}/images/own/large-commercial-christmas-tree-shopping-plaza-night.webp`;

const postalAddress = {
  "@type": "PostalAddress",
  streetAddress: site.address.street,
  addressLocality: site.address.city,
  addressRegion: site.address.region,
  postalCode: site.address.postalCode,
  addressCountry: site.address.country
};
const geo = { "@type": "GeoCoordinates", latitude: site.geo.latitude, longitude: site.geo.longitude };

/** Service JSON-LD for one sector page, tied to the business node in the site graph. */
export function industryLd(ind: Industry) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${site.url}/industries/${ind.slug}#service`,
    name: `Holiday decor for ${ind.name.toLowerCase()}`,
    serviceType: "Commercial Christmas decor design, installation, maintenance and takedown",
    description: ind.metaDescription,
    url: `${site.url}/industries/${ind.slug}`,
    provider: { "@id": BUSINESS_ID },
    audience: { "@type": "BusinessAudience", audienceType: ind.audience },
    areaServed: [
      { "@type": "AdministrativeArea", name: "Ontario" },
      ...site.serviceAreas.map((c) => ({ "@type": "City", name: c }))
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `Typical scope for ${ind.short.toLowerCase()}`,
      itemListElement: ind.scope.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.name, description: s.text }
      }))
    }
  };
}

/**
 * The site-wide knowledge graph — Organization + LocalBusiness + WebSite.
 * Rendered once in the root layout. Rich enough for rich results and for AI
 * search engines to answer "who does commercial Christmas decor in SW Ontario".
 */
export function businessGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: site.name,
        url: site.url,
        logo: { "@type": "ImageObject", url: LOGO, width: 512, height: 512 },
        image: HERO_IMG,
        email: site.email,
        telephone: site.phone,
        slogan: site.tagline,
        address: postalAddress,
        areaServed: site.serviceAreas.map((c) => ({ "@type": "City", name: c }))
      },
      {
        "@type": ["LocalBusiness", "HomeAndConstructionBusiness"],
        "@id": BUSINESS_ID,
        name: site.name,
        description: site.tagline,
        url: site.url,
        telephone: site.phone,
        email: site.email,
        image: [HERO_IMG, `${site.url}/og.jpg`],
        logo: LOGO,
        priceRange: "$$$",
        currenciesAccepted: "CAD",
        paymentAccepted: "Invoice, Purchase Order, EFT, Cheque",
        parentOrganization: { "@id": ORG_ID },
        address: postalAddress,
        geo,
        hasMap: site.mapLink,
        areaServed: site.serviceAreas.map((c) => ({ "@type": "City", name: c })),
        serviceArea: { "@type": "GeoCircle", geoMidpoint: geo, geoRadius: 180000 },
        knowsAbout: [
          "Commercial Christmas decor",
          "Shopping mall Christmas decorations and Santa sets",
          "Corporate lobby Christmas trees",
          "Holiday decor for government and public buildings",
          "Holiday decor for embassies and consulates",
          "Municipal and BIA holiday lighting",
          "Commercial wreaths and garland",
          "Commercial roofline and tree lighting",
          "Architectural and facade lighting",
          "Pole-mounted LED motifs",
          "Custom holiday display fabrication"
        ],
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
            opens: "08:00",
            closes: "18:00"
          }
        ],
        contactPoint: {
          "@type": "ContactPoint",
          telephone: site.phoneHref.replace("tel:", ""),
          email: site.email,
          contactType: "sales",
          areaServed: "CA-ON",
          availableLanguage: "English"
        },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Commercial holiday decor",
          itemListElement: [
            ...products.map((p) => ({
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: p.name,
                description: p.summary,
                url: `${site.url}/products/${p.slug}`
              }
            })),
            ...industries.map((i) => ({
              "@type": "Offer",
              itemOffered: { "@id": `${site.url}/industries/${i.slug}#service` }
            }))
          ]
        }
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: site.url,
        name: site.name,
        inLanguage: "en-CA",
        publisher: { "@id": ORG_ID }
      }
    ]
  };
}
