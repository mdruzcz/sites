import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { industries, products, serviceAreas } from "@/lib/content";

/** /lp/* ad landing pages are deliberately left out: they are noindex. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const statics = ["", "/industries", "/products", "/installation", "/service-areas", "/gallery", "/about", "/faq", "/quote", "/contact", "/privacy-policy", "/terms-of-service"];
  return [
    ...statics.map((path) => ({
      url: `${site.url}${path}`,
      lastModified: now,
      changeFrequency: (path === "" ? "weekly" : "monthly") as "weekly" | "monthly",
      priority: path === "" ? 1 : path === "/quote" || path === "/industries" ? 0.9 : 0.7
    })),
    ...industries.map((i) => ({
      url: `${site.url}/industries/${i.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.9
    })),
    ...products.map((p) => ({
      url: `${site.url}/products/${p.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8
    })),
    ...serviceAreas.map((a) => ({
      url: `${site.url}/service-areas/${a.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7
    }))
  ];
}
