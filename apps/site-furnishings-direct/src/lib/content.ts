import catalog from "@/content/catalog.json";
import locationsData from "@/content/locations.json";
import faqData from "@/content/faq.json";

export type Faq = { q: string; a: string };
export type Category = (typeof catalog.categories)[number];
export type Product = (typeof catalog.products)[number] & { capacity?: string; weight: string | null; seats?: string };
export type Location = (typeof locationsData)[number];

export const categories: Category[] = catalog.categories;
export const products = catalog.products as Product[];
export const locations: Location[] = locationsData;
export const faqGroups: { group: string; items: Faq[] }[] = faqData;
export const allFaqs: Faq[] = faqGroups.flatMap((g) => g.items);

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
export const productsIn = (slug: string) => products.filter((p) => p.category === slug).sort((a, b) => a.rank - b.rank);
export const getProduct = (cat: string, slug: string) => products.find((p) => p.category === cat && p.slug === slug);
export const productPath = (p: Product) => `/${p.category}/${p.slug}`;
export const getLocation = (slug: string) => locations.find((l) => l.slug === slug);

/** Best sellers across the catalogue: the top picks of each category, interleaved. */
export function bestSellers(n = 8): Product[] {
  const lists = categories.map((c) => productsIn(c.slug));
  const out: Product[] = [];
  for (let i = 0; out.length < n && i < 10; i++) for (const l of lists) if (l[i] && out.length < n) out.push(l[i]);
  return out;
}
