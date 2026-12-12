import type { MetadataRoute } from "next";
import { articles } from "@/lib/content";
import { site } from "@/lib/site";

const PRIORITY: Record<string, number> = { hub: 0.9, service: 0.9, city: 0.8, page: 0.8, guide: 0.7 };

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({ url: `${site.url}${path}`, lastModified: now, changeFrequency: "weekly", priority });
  return [
    page("", 1),
    ...articles.map((a) => page(a.path, a.path === "/certified-contractor" ? 0.95 : PRIORITY[a.kind] ?? 0.7)),
    page("/gallery", 0.6),
    page("/faq", 0.7),
    page("/contact", 0.7),
    page("/privacy", 0.2),
    page("/terms", 0.2),
    page("/returns", 0.2),
  ];
}
