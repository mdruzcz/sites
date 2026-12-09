import type { MetadataRoute } from "next";
import { categories, collections, locations, productPath, products, resources, settings } from "@/lib/content";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({ url: `${site.url}${path}`, lastModified: now, changeFrequency: "weekly", priority });
  return [
    page("", 1),
    page("/products", 0.9),
    ...categories.map((c) => page(`/${c.slug}`, 0.9)),
    ...products.map((p) => page(productPath(p), 0.8)),
    page("/settings", 0.7),
    ...settings.map((s) => page(`/settings/${s.slug}`, 0.7)),
    page("/featured", 0.7),
    ...collections.map((c) => page(`/featured/${c.slug}`, 0.6)),
    page("/resources", 0.6),
    ...resources.map((r) => page(`/resources/${r.slug}`, 0.6)),
    page("/resources/shipping-and-warranty", 0.4),
    page("/locations", 0.6),
    ...locations.map((l) => page(`/locations/${l.slug}`, 0.7)),
    page("/quote", 0.6),
    page("/faq", 0.6),
    page("/about", 0.5),
    page("/contact", 0.5),
    page("/privacy", 0.2),
    page("/terms", 0.2),
  ];
}
