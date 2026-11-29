import type { Metadata } from "next";
import { site } from "@/lib/site";

interface PageMetaInput {
  /** Full title, used as written (no site-name suffix is added). Keep it to 60 characters. */
  title: string;
  description: string;
  /** Site-relative path of this page, e.g. "/industries/shopping-malls". */
  path: string;
  /** Share image; defaults to the site-wide /og.jpg. */
  image?: { src: string; width: number; height: number; alt: string };
  /** Canonical target when it differs from `path` (ad landing pages point at the sector page). */
  canonicalPath?: string;
  noindex?: boolean;
}

/** Trim a description to search-result length, at a sentence end where one fits. */
export function clip(text: string, max = 160): string {
  const t = text.trim();
  if (t.length <= max) return t;
  const head = t.slice(0, max);
  const sentence = Math.max(head.lastIndexOf(". "), head.lastIndexOf("? "));
  if (sentence >= 110) return head.slice(0, sentence + 1);
  return `${head.slice(0, head.lastIndexOf(" ")).replace(/[,;:—-]+$/, "")}…`;
}

/**
 * Complete metadata for one page.
 *
 * Next replaces (does not merge) `openGraph` and `twitter` when a page sets
 * them, so a page that only passed a title and URL used to lose the share
 * image and card. Building every page's metadata here keeps title,
 * description, canonical, Open Graph and Twitter in step.
 */
export function pageMeta({ title, description, path, image, canonicalPath, noindex }: PageMetaInput): Metadata {
  const url = `${site.url}${path === "/" ? "" : path}`;
  const desc = clip(description);
  const img = image
    ? { url: image.src, width: image.width, height: image.height, alt: image.alt }
    : { url: "/og.jpg", width: 1200, height: 630, alt: `${site.name}: commercial Christmas decor, installed and serviced in Southwestern Ontario` };

  return {
    title: { absolute: title },
    description: desc,
    alternates: { canonical: `${site.url}${canonicalPath ?? (path === "/" ? "" : path)}` },
    openGraph: {
      type: "website",
      locale: "en_CA",
      siteName: site.name,
      url,
      title,
      description: desc,
      images: [img]
    },
    twitter: { card: "summary_large_image", title, description: desc, images: [img.url] },
    ...(noindex ? { robots: { index: false, follow: true } } : {})
  };
}
