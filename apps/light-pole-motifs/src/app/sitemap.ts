import type { MetadataRoute } from "next";
import { articles } from "@/lib/content";
import { site } from "@/lib/site";

const PRIORITY: Record<string, number> = { hub: 0.9, motif: 0.8, article: 0.8, guide: 0.7, city: 0.7 };

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({ url: `${site.url}${path}`, lastModified: now, changeFrequency: "weekly", priority });
  return [
    page("", 1),
    ...articles.map((a) => page(a.path, a.hub ? PRIORITY[a.kind] ?? 0.7 : a.kind === "hub" ? 0.9 : 0.85)),
    page("/faq", 0.6),
    page("/about", 0.5),
    page("/contact", 0.6),
    page("/privacy", 0.2),
    page("/terms", 0.2),
  ];
}
