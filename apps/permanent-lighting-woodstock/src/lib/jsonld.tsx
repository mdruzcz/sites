import { site } from "./site";
import type { Article, Faq } from "./types";

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export const abs = (path: string) => `${site.url}${path === "/" ? "" : path}`;
const ORG = { "@id": `${site.url}/#business` };
const BRAND = { "@type": "Brand", name: site.system.brand, url: site.system.url };

/** LocalBusiness + WebSite graph, on every page from the root layout. */
export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["LocalBusiness", "HomeAndConstructionBusiness"],
        "@id": ORG["@id"],
        name: site.name,
        alternateName: `${site.system.brand} Certified Contractor, ${site.city}`,
        url: site.url,
        description: site.description,
        slogan: site.tagline,
        logo: `${site.url}/icon.svg`,
        image: `${site.url}/og.jpg`,
        ...(site.phone ? { telephone: `+1-${site.phone}` } : {}),
        ...(site.email ? { email: site.email } : {}),
        priceRange: "$$",
        address: { "@type": "PostalAddress", addressLocality: site.address.locality, addressRegion: site.address.region, addressCountry: site.address.country },
        geo: { "@type": "GeoCoordinates", latitude: site.geo.lat, longitude: site.geo.lng },
        openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: site.hoursLd.days, opens: site.hoursLd.opens, closes: site.hoursLd.closes }],
        areaServed: site.areaServed.map((name) => ({ "@type": "City", name, containedInPlace: { "@type": "AdministrativeArea", name: "Ontario, Canada" } })),
        knowsAbout: site.knowsAbout,
        brand: BRAND,
        hasCredential: {
          "@type": "EducationalOccupationalCredential",
          name: `${site.system.brand} Certified Contractor`,
          credentialCategory: "Installer certification",
          recognizedBy: { "@type": "Organization", name: site.system.brand, url: site.system.url },
        },
        makesOffer: {
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: `${site.system.brand} permanent lighting installation in ${site.cityLong}`, serviceType: site.serviceType },
        },
      },
      { "@type": "WebSite", "@id": `${site.url}/#website`, url: site.url, name: site.name, inLanguage: "en-CA", publisher: ORG },
    ],
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...items].map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

export function faqLd(items: readonly Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

/** Service schema for service and city pages; city pages carry their own areaServed. */
export function serviceLd(a: Article) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: a.h1,
    serviceType: site.serviceType,
    description: a.metaDescription,
    url: abs(a.path),
    provider: ORG,
    brand: BRAND,
    areaServed: a.city
      ? { "@type": "City", name: a.city.name, containedInPlace: { "@type": "AdministrativeArea", name: `${a.city.region}, Ontario` } }
      : site.areaServed.map((name) => ({ "@type": "City", name })),
  };
}

export function articleLd(a: Article, imagePath: string) {
  const published = a.published ?? "2026-12-11";
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.h1,
    description: a.metaDescription,
    image: `${site.url}${imagePath}`,
    mainEntityOfPage: abs(a.path),
    author: ORG,
    publisher: ORG,
    datePublished: published,
    dateModified: published,
    inLanguage: "en-CA",
  };
}

export function howToLd(a: Article) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: a.h1,
    step: (a.steps ?? []).map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.title, text: s.text })),
  };
}

export function itemListLd(list: Article[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: list.map((a, i) => ({ "@type": "ListItem", position: i + 1, name: a.navLabel, url: abs(a.path) })),
  };
}
