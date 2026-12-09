import catalog from "@/content/catalog.json";
import categoriesData from "@/content/categories.json";
import faqData from "@/content/faq.json";
import imagesData from "@/content/images.json";
import locationsData from "@/content/locations.json";
import resourcesData from "@/content/resources.json";
import settingsData from "@/content/settings.json";

export type Faq = { q: string; a: string };
export type Img = { src: string; w: number; h: number; blur: string };
export type Category = (typeof categoriesData)[number];
export type Product = (typeof catalog.products)[number];
export type Location = (typeof locationsData)[number];
export type Setting = (typeof settingsData)[number];
export type Resource = (typeof resourcesData)[number];
export type Tag = "best-seller" | "quick-ship" | "value" | "eco" | "ships-assembled";

export const categories: Category[] = categoriesData;
export const products: Product[] = catalog.products;
export const locations: Location[] = locationsData;
export const settings: Setting[] = settingsData;
export const resources: Resource[] = resourcesData;
export const faqGroups: { group: string; items: Faq[] }[] = faqData;
export const allFaqs: Faq[] = faqGroups.flatMap((g) => g.items);

const images = imagesData as {
  products: Record<string, Img[]>;
  settings: Record<string, Img>;
  categories: Record<string, { hero: Img; tile: Img }>;
};
export const productImages = (slug: string): Img[] => images.products[slug] ?? [];
export const settingImage = (slug: string): Img => images.settings[slug];
export const categoryImages = (slug: string) => images.categories[slug];

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
export const productsIn = (slug: string) => products.filter((p) => p.category === slug).sort((a, b) => a.rank - b.rank);
export const getProduct = (cat: string, slug: string) => products.find((p) => p.category === cat && p.slug === slug);
export const productBySlug = (slug: string) => products.find((p) => p.slug === slug);
export const productPath = (p: Product) => `/${p.category}/${p.slug}`;
export const getLocation = (slug: string) => locations.find((l) => l.slug === slug);
export const getSetting = (slug: string) => settings.find((s) => s.slug === slug);
export const getResource = (slug: string) => resources.find((r) => r.slug === slug);
export const money = (n: number) => "$" + n.toLocaleString("en-CA");
export const hasTag = (p: Product, t: Tag) => p.tags.includes(t);

/** Featured collections shown under "Featured & Deals". */
export const collections = [
  {
    slug: "best-sellers",
    tag: "best-seller" as Tag,
    name: "Best Sellers",
    blurb: "The products customers order most in each category.",
    metaDescription: "Best-selling commercial site furnishings: the most-ordered park benches, picnic tables, trash receptacles and bike racks, delivered across Canada with a fast quote.",
    intro: "These are the most-ordered products in each category. If you are not sure where to start, start here.",
  },
  {
    slug: "value-picks",
    tag: "value" as Tag,
    name: "Value Picks",
    blurb: "The lowest-cost commercial-grade option in each category.",
    metaDescription: "Value-priced commercial site furnishings: budget-friendly benches, picnic tables and trash receptacles built for public use, with volume pricing on larger orders.",
    intro: "Commercial-grade furnishings at the lowest price point in each category. They are the right choice when you need to furnish a whole park or school on one budget, and volume pricing applies to larger orders.",
  },
  {
    slug: "quick-ship",
    tag: "quick-ship" as Tag,
    name: "Quick Ship",
    blurb: "Stocked items that leave the factory sooner.",
    metaDescription: "Quick-ship commercial site furnishings: stocked benches, receptacles and bike racks that leave the factory sooner. Ask for current lead times to your Canadian site.",
    intro: "Quick Ship products are stocked by the manufacturer in popular colours, so they leave the factory sooner than made-to-order items. Transit and customs time to Canada is on top, and your quote states the expected delivery date.",
  },
  {
    slug: "recycled",
    tag: "eco" as Tag,
    name: "Recycled Materials",
    blurb: "Made with recycled plastic. No painting or staining.",
    metaDescription: "Recycled plastic site furnishings: benches, picnic tables, receptacles and bike racks that never need painting or staining, with long manufacturer guarantees.",
    intro: "Furnishings made with recycled plastic. They do not rot, splinter or need refinishing, and most carry a 50-year manufacturer guarantee against breakage.",
  },
];
export const getCollection = (slug: string) => collections.find((c) => c.slug === slug);
export const productsTagged = (t: Tag) => products.filter((p) => hasTag(p, t));

/** Best sellers across the catalogue: the top picks of each category, interleaved. */
export function bestSellers(n = 8): Product[] {
  const lists = categories.map((c) => productsIn(c.slug));
  const out: Product[] = [];
  for (let i = 0; out.length < n && i < 10; i++) for (const l of lists) if (l[i] && out.length < n) out.push(l[i]);
  return out;
}
