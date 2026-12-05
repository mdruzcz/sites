import type { Section } from "./types";

export type Link = { label: string; href: string };

/** Headline pair in the house style: bold sans line + italic serif accent. */
export type Headline = { eyebrow?: string; title: string; accent: string; text?: string };

export type SiteConfig = {
  name: string;
  /** Logo: first word in a black block, the rest beside it. */
  logo: { block: string; rest: string };
  domain: string;
  url: string;
  tagline: string;
  homeTitle: string;
  metaDescription: string;
  /** Plain-text description for JSON-LD and llms.txt. */
  description: string;
  phone: string | null;
  email: string | null;
  address: { street: string; locality: string; region: string; postalCode: string; country: string };
  geo: { lat: number; lng: number };
  areaServed: string[];
  responseTime: string;
  knowsAbout: string[];
  serviceType: string;
  gtmId: string;
  umamiWebsiteId: string;
  theme: {
    page: string;
    page2: string;
    card: string;
    ink: string;
    muted: string;
    line: string;
    gold: string;
    goldInk: string;
    link: string;
    dark: string;
    onDark: string;
    goldOnDark: string;
  };
  nav: Link[];
  cta: Link;
  /** Hubs that appear as footer link columns. */
  footerHubs: string[];
  sister: { name: string; url: string; text: string };
  home: {
    hero: Headline & { lede: string; primary: Link; secondary: Link; note: string; photo: string; caption: string };
    band: Headline & { link: Link };
    showcase: Headline & { hub: string; note: string; link: Link };
    strip: { label: string; text: string; link: Link };
    steps: Headline & { link: Link; items: { title: string; body: string; href?: string }[] };
    callout: { title: string; items: { value: string; label: string }[]; note: string };
    split: Headline & { paragraphs: string[]; links: Link[]; photo: string; photoAlt?: string };
    showcase2?: Headline & { hub: string; link: Link };
    locations: Headline & { hub: string };
    faq: Headline & { count: number };
  };
  about: { title: string; metaDescription: string; eyebrow: string; h1: string; h1Accent: string; intro: string; photo: string; sections: Section[] };
  contact: { title: string; metaDescription: string; eyebrow: string; h1: string; h1Accent: string; intro: string; interests: string[]; orgTypes: string[] };
  faqPage: { title: string; metaDescription: string; eyebrow: string; h1: string; h1Accent: string; intro: string };
  footer: { title: string; accent: string; text: string };
};
