// Staged catalogue changes (src/content/catalog-pending.json).
//
// Two jobs:
//  1. Redirects. Once a listing is archived in the database, its old URL goes
//     to the page named in the change set (see the product page).
//  2. Local preview. With CATALOG_PREVIEW=1 the storefront shows the catalogue
//     as it WILL look once the change set is applied: new listings appear,
//     removed ones disappear, stock, prices and photos update. Nothing is
//     written anywhere; the live store is untouched until
//     `node scripts/catalog-update.mjs --apply --yes-live` runs.
//
// CATALOG_PREVIEW is never set on Vercel, so production always shows the
// database as it is.
import pending from "@/content/catalog-pending.json";
import type { CatalogCategory, CatalogProduct } from "@/lib/catalog";

interface PendingImage {
  url: string;
  alt: string;
}
interface PendingVariant {
  sku: string;
  name: string;
  price_cad: number;
  compare_at_price_cad?: number | null;
  attribute_type: string | null;
  attribute_value: string | null;
  on_hand: number;
  allow_backorder: boolean;
}
interface PendingProduct {
  slug: string;
  name: string;
  short_description: string;
  long_description: string;
  featured: boolean;
  categories: string[];
  meta_title: string;
  meta_description: string;
  images: PendingImage[];
  variants: PendingVariant[];
}
interface ChangeSet {
  categories: { slug: string; name: string; description: string; sort_order: number }[];
  archive: { slug: string; redirect: string }[];
  rename: { slug: string; name: string; short_description?: string }[];
  recategorize: { slug: string; remove: string; add: string[] }[];
  stock: { sku: string; on_hand: number; allow_backorder: boolean }[];
  prices: { sku: string; price_cad: number; compare_at_price_cad?: number | null }[];
  galleries: { slug: string; images: PendingImage[] }[];
  products: PendingProduct[];
}

const CS = pending as unknown as ChangeSet;

export const PREVIEW = process.env.CATALOG_PREVIEW === "1";
export const PREVIEW_PREFIX = "preview-";

/** Where an archived listing's old URL should send people. */
const REDIRECTS = new Map(CS.archive.map((a) => [a.slug, a.redirect]));
export const archivedRedirect = (slug: string) => REDIRECTS.get(slug) ?? null;

const ARCHIVED = new Set(CS.archive.map((a) => a.slug));
const STOCK = new Map(CS.stock.map((s) => [s.sku, s]));
const PRICES = new Map(CS.prices.map((p) => [p.sku, p]));
const GALLERIES = new Map(CS.galleries.map((g) => [g.slug, g.images]));
const RENAMES = new Map(CS.rename.map((r) => [r.slug, r]));

const previewImages = (slug: string, images: PendingImage[]) =>
  images.map((im, i) => ({ id: `${PREVIEW_PREFIX}img-${slug}-${i}`, public_url: im.url, alt_text: im.alt, sort_order: i, is_primary: i === 0 }));

export function previewCategories(live: CatalogCategory[]): CatalogCategory[] {
  if (!PREVIEW) return live;
  const have = new Set(live.map((c) => c.slug));
  const added = CS.categories
    .filter((c) => !have.has(c.slug))
    .map((c) => ({ id: `${PREVIEW_PREFIX}cat-${c.slug}`, slug: c.slug, name: c.name, description: c.description, sort_order: c.sort_order }));
  return [...live, ...added].sort((a, b) => a.sort_order - b.sort_order);
}

/** Stock, price, photo, name and category edits to a listing that already exists. */
function patchLive(p: CatalogProduct, catIdBySlug: Map<string, string>): CatalogProduct {
  const rename = RENAMES.get(p.slug);
  const gallery = GALLERIES.get(p.slug);
  let cats = p.ecom_product_categories;
  for (const r of CS.recategorize.filter((x) => x.slug === p.slug)) {
    const removeId = catIdBySlug.get(r.remove);
    cats = (cats ?? []).filter((j) => j.category_id !== removeId);
    for (const s of r.add) {
      const id = catIdBySlug.get(s);
      if (id && !cats.some((j) => j.category_id === id)) cats = [...cats, { category_id: id }];
    }
  }
  return {
    ...p,
    name: rename?.name ?? p.name,
    short_description: rename?.short_description ?? p.short_description,
    ecom_product_categories: cats,
    ecom_product_images: gallery ? previewImages(p.slug, gallery) : p.ecom_product_images,
    ecom_variants: p.ecom_variants.map((v) => {
      const stock = STOCK.get(v.sku);
      const price = PRICES.get(v.sku);
      return {
        ...v,
        price_cad: price ? price.price_cad : v.price_cad,
        compare_at_price_cad: price ? price.compare_at_price_cad ?? null : v.compare_at_price_cad,
        ecom_inventory: stock ? { on_hand: stock.on_hand, allow_backorder: stock.allow_backorder } : v.ecom_inventory
      };
    })
  };
}

function fromPending(p: PendingProduct, catIdBySlug: Map<string, string>): CatalogProduct {
  return {
    id: `${PREVIEW_PREFIX}${p.slug}`,
    slug: p.slug,
    name: p.name,
    short_description: p.short_description,
    long_description: p.long_description,
    status: "active",
    featured: p.featured,
    meta_title: p.meta_title,
    meta_description: p.meta_description,
    created_at: new Date().toISOString(),
    ecom_variants: p.variants.map((v) => ({
      id: `${PREVIEW_PREFIX}${v.sku}`,
      sku: v.sku,
      name: v.name,
      price_cad: v.price_cad,
      compare_at_price_cad: v.compare_at_price_cad ?? null,
      attribute_type: v.attribute_type,
      attribute_value: v.attribute_value,
      is_active: true,
      ecom_inventory: { on_hand: v.on_hand, allow_backorder: v.allow_backorder }
    })),
    ecom_product_images: previewImages(p.slug, p.images),
    ecom_product_categories: p.categories.map((s) => ({ category_id: catIdBySlug.get(s) ?? `${PREVIEW_PREFIX}cat-${s}` }))
  };
}

export function previewProducts(live: CatalogProduct[], categories: CatalogCategory[]): CatalogProduct[] {
  if (!PREVIEW) return live;
  const catIdBySlug = new Map(categories.map((c) => [c.slug, c.id]));
  const have = new Set(live.map((p) => p.slug));
  const kept = live.filter((p) => !ARCHIVED.has(p.slug)).map((p) => patchLive(p, catIdBySlug));
  const added = CS.products.filter((p) => !have.has(p.slug)).map((p) => fromPending(p, catIdBySlug));
  return [...kept, ...added].sort((a, b) => a.name.localeCompare(b.name));
}

/** Preview of one listing: a staged new one, a patched live one, or null when it is being removed. */
export function previewProduct(slug: string, live: CatalogProduct | null, categories: CatalogCategory[]): CatalogProduct | null {
  if (!PREVIEW) return live;
  if (ARCHIVED.has(slug)) return live ? { ...live, status: "archived" } : null;
  const catIdBySlug = new Map(categories.map((c) => [c.slug, c.id]));
  if (live) return patchLive(live, catIdBySlug);
  const staged = CS.products.find((p) => p.slug === slug);
  return staged ? fromPending(staged, catIdBySlug) : null;
}
