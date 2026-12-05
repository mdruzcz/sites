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

/** Label for any internal path, including static pages. */
export function labelFor(path: string): string {
  const fixed: Record<string, string> = { "/": "Home", "/faq": "FAQ", "/contact": "Contact", "/about": "About" };
  return fixed[path] ?? byPath.get(path)?.navLabel ?? path;
}

export type Photo = { src: string; width: number; height: number; blur: string; alt: string };
const photos = photosJson as Record<string, Photo>;
const fallback = Object.values(photos)[0];

export function photo(key: string | undefined): Photo {
  return (key && photos[key]) || fallback;
}

/** Splits **bold** markers into React-friendly parts. */
export function richParts(text: string): { text: string; bold: boolean }[] {
  return text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map((t) => (t.startsWith("**") ? { text: t.slice(2, -2), bold: true } : { text: t, bold: false }));
}
