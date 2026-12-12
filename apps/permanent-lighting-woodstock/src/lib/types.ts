/**
 * Content schema shared by permanentlightinglondon.ca and permanentlightingwoodstock.ca.
 * Every page except home, FAQ, contact, gallery and the legal pages is an Article in
 * src/content/articles.json (merged from src/content/parts/*.json by scripts/build-content.mjs)
 * and rendered by app/[...slug]/page.tsx.
 */

export type Faq = { q: string; a: string };

export type Section = {
  heading: string;
  /** Paragraphs. Plain text; **bold** is allowed. */
  body: string[];
  bullets?: string[];
};

export type Fact = { label: string; value: string };

export type ArticleKind = "hub" | "service" | "city" | "guide" | "page";

export type Article = {
  /** Full path, e.g. "/services/roofline-lighting". Hubs are one segment, e.g. "/services". */
  path: string;
  kind: ArticleKind;
  /** Parent hub path for breadcrumbs and hub listings. Omit on hubs and top-level pages. */
  hub?: string;
  /** Short label for cards, menus and breadcrumbs (2-4 words). */
  navLabel: string;
  /** <title> without the brand suffix. Keep to about 32 characters so "Title | Brand" fits in 60. */
  title: string;
  /** 150-160 characters, unique, includes the primary keyword and the city. */
  metaDescription: string;
  /** Small uppercase label above the H1 (2-5 words). */
  eyebrow: string;
  /** H1. Matches search intent; names the city where it reads naturally. */
  h1: string;
  /** Lede under the H1, 1-2 sentences. */
  intro: string;
  /** Direct 40-60 word answer to the page's main question, shown as "The short answer". */
  answer: string;
  /** One-line description for cards that link to this page (max ~110 characters). */
  summary: string;
  /** Hero photo key from src/lib/photos.json. */
  photo: string;
  /** Key facts shown as a table near the top (3-6 rows). */
  facts?: Fact[];
  sections: Section[];
  /** Numbered process, used on service pages and how-to guides. */
  steps?: { title: string; text: string }[];
  /** Comparison or price table. Every row has one cell per column. */
  table?: { caption: string; columns: string[]; rows: string[][]; note?: string };
  checklist?: { title: string; items: string[] };
  faqs: Faq[];
  /** 3-5 internal paths on this site. */
  related: string[];
  /** Only on kind "city". */
  city?: { name: string; region: string; drive: string; neighbourhoods: string[] };
  /** ISO date, guides only. */
  published?: string;
};

export type FaqGroup = { group: string; items: Faq[] };
