import { site } from "./site";
import type { Article, Faq } from "./types";

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export const abs = (path: string) => `${site.url}${path === "/" ? "" : path}`;
const ORG = { "@id": `${site.url}/#business` };

export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["LocalBusiness", "Organization"],
        "@id": ORG["@id"],
        name: site.name,
        url: site.url,
        description: site.description,
        logo: `${site.url}/icon.svg`,
        image: `${site.url}/og.jpg`,
        ...(site.phone ? { telephone: `+1-${site.phone}` } : {}),
        ...(site.email ? { email: site.email } : {}),
        address: {
          "@type": "PostalAddress",
          streetAddress: site.address.street,
          addressLocality: site.address.locality,
          addressRegion: site.address.region,
          postalCode: site.address.postalCode,
          addressCountry: site.address.country,
        },
        geo: { "@type": "GeoCoordinates", latitude: site.geo.lat, longitude: site.geo.lng },
        areaServed: site.areaServed.map((name) => ({ "@type": "Place", name })),
        knowsAbout: site.knowsAbout,
      },
      {
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        url: site.url,
        name: site.name,
        inLanguage: "en-CA",
        publisher: ORG,
      },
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

/** Service schema for motif, service and city pages; city pages carry their own areaServed. */
export function serviceLd(a: Article) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${a.h1} ${a.h1Accent}`.trim(),
    serviceType: site.serviceType,
    description: a.metaDescription,
    url: abs(a.path),
    provider: ORG,
    areaServed: a.city
      ? { "@type": "City", name: a.city.name, containedInPlace: { "@type": "AdministrativeArea", name: "Ontario" } }
      : site.areaServed.map((name) => ({ "@type": "Place", name })),
  };
}

export function articleLd(a: Article, published: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `${a.h1} ${a.h1Accent}`,
    description: a.metaDescription,
    image: `${site.url}/og.jpg`,
    mainEntityOfPage: abs(a.path),
    author: ORG,
    publisher: ORG,
    datePublished: published,
    dateModified: published,
    inLanguage: "en-CA",
  };
}

export function itemListLd(list: Article[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: list.map((a, i) => ({ "@type": "ListItem", position: i + 1, name: a.navLabel, url: abs(a.path) })),
  };
}
