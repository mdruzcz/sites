import { site } from "./site";
import { productImages, productPath, type Category, type Faq, type Location, type Product } from "./content";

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
        telephone: `+1-${site.phone}`,
        email: site.email,
        openingHours: "Mo-Fr 08:30-17:00",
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

/** Product schema with the starting price; the final price and freight are confirmed by quote. */
export function productLd(p: Product, c: Category) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: p.sku,
    mpn: p.sku,
    category: c.title,
    description: [p.short, ...p.description].join(" "),
    image: productImages(p.slug).map((i) => `${site.url}${i.src}`),
    url: abs(productPath(p)),
    brand: { "@type": "Brand", name: "Barco Products" },
    material: p.material,
    offers: { "@type": "AggregateOffer", priceCurrency: "CAD", lowPrice: p.priceFrom, url: abs(productPath(p)), seller: ORG },
    additionalProperty: [
      ...(p.sizes.length ? [{ "@type": "PropertyValue", name: "Sizes", value: p.sizes.join("; ") }] : []),
      ...(p.weight ? [{ "@type": "PropertyValue", name: "Weight", value: p.weight }] : []),
      { "@type": "PropertyValue", name: "Mounting", value: p.mounting.join(", ") },
    ],
  };
}

export function itemListLd(list: Product[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: list.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: abs(productPath(p)) })),
  };
}

export function serviceLd(l: Location) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `Commercial site furnishings in ${l.city}`,
    serviceType: "Commercial site furnishings supply",
    description: l.metaDescription,
    url: abs(`/locations/${l.slug}`),
    provider: ORG,
    areaServed: { "@type": "City", name: l.city, containedInPlace: { "@type": "AdministrativeArea", name: l.region } },
  };
}
