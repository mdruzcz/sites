import type { MetadataRoute } from "next";
import { listEvents } from "@/lib/store";
import { siteUrl } from "@/lib/site";
import { USE_CASES } from "@/lib/content/use-cases";
import { COMPARE_PAGES } from "@/lib/content/compare";

export const dynamic = "force-dynamic";

type Freq = "daily" | "weekly" | "monthly" | "yearly";

/** Static content pages: path, how often it changes, priority. */
const PAGES: [path: string, freq: Freq, priority: number][] = [
  ["/features", "monthly", 0.8],
  ["/how-it-works", "monthly", 0.8],
  ["/for", "monthly", 0.7],
  ["/compare", "monthly", 0.6],
  ["/help", "monthly", 0.6],
  ["/about", "monthly", 0.5],
  ["/contact", "yearly", 0.5],
  ["/refund-policy", "yearly", 0.3],
  ["/privacy", "yearly", 0.2],
  ["/terms", "yearly", 0.2],
  ["/organizer-terms", "yearly", 0.2],
  ["/accessibility", "yearly", 0.2],
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const events = await listEvents();
  return [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/events`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/pricing`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/find-tickets`, changeFrequency: "yearly", priority: 0.3 },
    ...PAGES.map(([path, changeFrequency, priority]) => ({ url: `${base}${path}`, changeFrequency, priority })),
    ...USE_CASES.map((u) => ({ url: `${base}/for/${u.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...COMPARE_PAGES.map((c) => ({ url: `${base}/compare/${c.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...events.map((e) => ({ url: `${base}/e/${e.slug}`, changeFrequency: "daily" as const, priority: 0.8 })),
  ];
}
