import articlesJson from "@/content/articles.json";
import faqJson from "@/content/faq.json";
import photosJson from "./photos.json";
import type { Article, FaqGroup } from "./types";

export const articles = articlesJson as Article[];
export const faqGroups = faqJson as FaqGroup[];
export const allFaqs = faqGroups.flatMap((g) => g.items);

const byPath = new Map(articles.map((a) => [a.path, a]));

export function getArticle(path: string): Article | undefined {
  return byPath.get(path);
}

/** Child pages of a hub, in file order. */
export function childrenOf(hub: string): Article[] {
  return articles.filter((a) => a.hub === hub);
}

export function articlesAt(paths: string[]): Article[] {
  return paths.map((p) => byPath.get(p)).filter((a): a is Article => Boolean(a));
}

const FIXED: Record<string, { label: string; summary: string }> = {
  "/": { label: "Home", summary: "Start here." },
  "/faq": { label: "FAQ", summary: "Straight answers to the questions people ask before they book." },
  "/contact": { label: "Free Quote", summary: "Tell us about the building and we will measure and price it." },
  "/gallery": { label: "Gallery", summary: "Photos of permanent lighting on homes and buildings, day and night." },
};

/** Label and one-line summary for any internal path, including pages that are not articles. */
export function linkInfo(path: string): { label: string; summary: string } {
  const a = byPath.get(path);
  if (a) return { label: a.navLabel, summary: a.summary };
  return FIXED[path] ?? { label: path, summary: "" };
}

export type Photo = { src: string; width: number; height: number; blur: string; alt: string; caption?: string; tags?: string[]; source?: string };
const photos = photosJson as Record<string, Photo>;
const fallback = Object.values(photos)[0];

export function photo(key: string | undefined): Photo {
  return (key && photos[key]) || fallback;
}

/** House and building photos for the gallery (app screenshots left out). */
export const galleryPhotos = Object.entries(photos)
  .filter(([key]) => !key.startsWith("app-"))
  .map(([key, p]) => ({ key, ...p }));

/** Splits **bold** markers into React-friendly parts. */
export function richParts(text: string): { text: string; bold: boolean }[] {
  return text
    .split(/(\*\*[^*]+\*\*)/g)
    .filter(Boolean)
    .map((t) => (t.startsWith("**") ? { text: t.slice(2, -2), bold: true } : { text: t, bold: false }));
}
