/**
 * Shape of src/lib/site.ts. permanent-lighting-london and permanent-lighting-woodstock share
 * every component and page; only site.ts, fonts.ts, src/content, photos.json and /public differ.
 * `layout` picks the header, hero, home page and article template each site uses.
 */
export type NavItem = { label: string; href: string; children?: { label: string; href: string; note?: string }[] };

export type Theme = {
  page: string;
  page2: string;
  card: string;
  ink: string;
  muted: string;
  line: string;
  /** Brand colour. Fills buttons and highlights. */
  accent: string;
  /** Text colour that sits on `accent`. */
  onAccent: string;
  /** Second colour: glows on the dark layout, deep sections on the light one. */
  accent2: string;
  /** Accent that is readable as text on `page`. */
  link: string;
  dark: string;
  onDark: string;
  mutedOnDark: string;
  /** Accent that is readable as text on `dark`. */
  accentOnDark: string;
  radius: string;
  radiusBtn: string;
};

export type Site = {
  layout: "aurora" | "hearth";
  name: string;
  domain: string;
  url: string;
  city: string;
  cityLong: string;
  county: string;
  tagline: string;
  description: string;
  homeTitle: string;
  metaDescription: string;
  phone: string | null;
  /** Shown only once its Cloudflare forwarding rule exists. */
  email: string | null;
  address: { locality: string; region: string; country: string };
  geo: { lat: number; lng: number };
  hours: string;
  hoursLd: { days: string[]; opens: string; closes: string };
  responseTime: string;
  areaServed: string[];
  neighbourhoods: string[];
  knowsAbout: string[];
  serviceType: string;
  system: {
    brand: string;
    url: string;
    app: string;
    appStore: string;
    playStore: string;
    warranty: string;
    financing: string;
  };
  /** Options in the quote form's "What are you interested in?" list. */
  interests: string[];
  nav: NavItem[];
  footer: { title: string; links: { label: string; href: string }[] }[];
  theme: Theme;
  gtmId: string | null;
  umamiWebsiteId: string | null;
};
