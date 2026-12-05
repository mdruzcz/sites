/**
 * Content schema shared by lightpolemotifs.ca and municipalholidaydecor.ca.
 * Every page except home, FAQ, contact, about and the legal pages is an
 * Article in src/content/articles.json, rendered by app/[...slug]/page.tsx.
 */

export type Faq = { q: string; a: string };

export type Section = {
  heading: string;
  /** Paragraphs. Plain text; **bold** is allowed. */
  body: string[];
  bullets?: string[];
};

export type Fact = { label: string; value: string };

/** Line drawings in components/motif-art.tsx. */
export type MotifIcon =
  | "snowflake"
  | "star"
  | "wreath"
  | "candle"
  | "tree"
  | "maple-leaf"
  | "bell"
  | "ornament"
  | "lantern"
  | "garland"
  | "banner"
  | "crest";

export type ArticleKind = "hub" | "article" | "motif" | "city" | "guide";

export type Article = {
  /** Full path, e.g. "/safety/wind-load-ratings". Hubs are one segment, e.g. "/safety". */
  path: string;
  kind: ArticleKind;
  /** Parent hub path for breadcrumbs and hub listings, e.g. "/safety". Omit on hubs and top-level pages. */
  hub?: string;
  /** Short label for cards, menus and breadcrumbs (2-4 words). */
  navLabel: string;
  /** <title> without the brand suffix. Max 60 characters minus " | Brand". */
  title: string;
  /** 150-160 characters, unique, includes the primary keyword. */
  metaDescription: string;
  /** Small uppercase label above the H1 (3-6 words). */
  eyebrow: string;
  /** H1, first line: bold sans, short and plain (2-6 words). */
  h1: string;
  /** H1, second line: italic serif accent, a short follow-up phrase ending in a full stop. */
  h1Accent: string;
  /** Lede under the H1, 1-2 sentences. */
  intro: string;
  /** Direct 40-60 word answer to the page's main question, shown as "The short answer". */
  answer: string;
  /** One-line description used on cards that link to this page (max ~110 characters). */
  summary: string;
  /** Hero photo key from src/lib/photos.json. */
  photo: string;
  /** Line drawing for motif pages and cards. */
  illustration?: MotifIcon;
  /** Key facts or spec rows shown in a table near the top. */
  facts?: Fact[];
  sections: Section[];
  checklist?: { title: string; items: string[] };
  faqs: Faq[];
  /** 3-5 internal paths on this site. */
  related: string[];
  /** Only on kind "city". */
  city?: { name: string; region: string; poleOwners: string; mainStreet?: string };
};

export type FaqGroup = { group: string; items: Faq[] };
