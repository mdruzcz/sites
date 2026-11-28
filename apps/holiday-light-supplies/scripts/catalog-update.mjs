/**
 * Plan / stage / apply a catalogue change set (see catalog-update-2026-11.config.mjs).
 *
 *   node scripts/catalog-update.mjs                 # PLAN: compare with the live catalogue, change nothing
 *   node scripts/catalog-update.mjs --emit          # write src/content/catalog-pending.json (local preview + redirects)
 *   node scripts/catalog-update.mjs --apply --yes-live   # write to the LIVE database
 *
 * --apply is idempotent: anything already in place is skipped, so it is safe to
 * run twice. Deploy the code (images, redirects) BEFORE applying, so new
 * listings never point at photos that are not on the server yet.
 *
 * Reads NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY from .env.local.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CHANGESET } from "./catalog-update-2026-11.config.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const EMIT = process.argv.includes("--emit");
const APPLY = process.argv.includes("--apply");
const YES = process.argv.includes("--yes-live");
const STORE_ID = "54798af3-1268-4a77-8cec-944332f1f437";
const PENDING = path.join(ROOT, "src", "content", "catalog-pending.json");

// ---- sanity checks on the change set itself --------------------------------
const problems = [];
const skus = new Set();
for (const p of CHANGESET.products) {
  if (!p.variants.length) problems.push(`${p.slug}: no variants`);
  for (const v of p.variants) {
    if (skus.has(v.sku)) problems.push(`duplicate SKU ${v.sku}`);
    skus.add(v.sku);
  }
}
for (const im of [...CHANGESET.products.flatMap((p) => p.images), ...CHANGESET.galleries.flatMap((g) => g.images)]) {
  if (im.url.startsWith("/") && !fs.existsSync(path.join(ROOT, "public", im.url))) problems.push(`missing image file public${im.url}`);
}
if (problems.length) {
  console.error("Change set problems:\n  " + problems.join("\n  "));
  process.exit(1);
}

if (EMIT) {
  fs.writeFileSync(PENDING, JSON.stringify(CHANGESET, null, 2) + "\n");
  console.log(`Wrote ${path.relative(ROOT, PENDING)}: ${CHANGESET.products.length} new listings, ${skus.size} new SKUs.`);
  if (!APPLY) process.exit(0);
}

// ---- database ---------------------------------------------------------------
const env = Object.fromEntries(
  fs
    .readFileSync(path.join(ROOT, ".env.local"), "utf8")
    .split(/\r?\n/)
    .filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()])
);
const URL_ = env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = env.SUPABASE_SERVICE_ROLE_KEY;
if (!URL_ || !KEY) throw new Error("Missing Supabase env in .env.local");
if (APPLY && !YES) {
  console.error("--apply writes to the LIVE store. Re-run with --apply --yes-live once the change list is approved.");
  process.exit(1);
}

async function rest(method, table, { query = "", body, prefer } = {}) {
  if (method !== "GET" && !APPLY) throw new Error("refusing to write outside --apply");
  const res = await fetch(`${URL_}/rest/v1/${table}${query ? `?${query}` : ""}`, {
    method,
    headers: {
      apikey: KEY,
      Authorization: `Bearer ${KEY}`,
      "Content-Type": "application/json",
      Prefer: prefer ?? (method === "POST" ? "return=representation" : "return=minimal")
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${table} ${res.status}: ${text.slice(0, 400)}`);
  return text ? JSON.parse(text) : null;
}
const enc = encodeURIComponent;
const money = (n) => (n > 0 ? `$${Number(n).toFixed(2)}` : "quote");

const categories = await rest("GET", "ecom_categories", { query: `store_id=eq.${STORE_ID}&select=id,slug,name` });
const catId = new Map(categories.map((c) => [c.slug, c.id]));
const live = [];
for (let offset = 0; ; offset += 500) {
  const page = await rest("GET", "ecom_products", {
    query: `store_id=eq.${STORE_ID}&select=id,slug,name,status,short_description,ecom_variants(id,sku,price_cad,compare_at_price_cad,ecom_inventory(on_hand,allow_backorder)),ecom_product_images(id,public_url,sort_order),ecom_product_categories(category_id)&order=slug&limit=500&offset=${offset}`
  });
  live.push(...page);
  if (page.length < 500) break;
}
const bySlug = new Map(live.map((p) => [p.slug, p]));
const variantBySku = new Map(live.flatMap((p) => p.ecom_variants.map((v) => [v.sku, { ...v, product: p }])));
const inv = (v) => (Array.isArray(v.ecom_inventory) ? v.ecom_inventory[0] : v.ecom_inventory) ?? null;

let pending = 0;
let done = 0;
const say = (state, msg) => {
  if (state === "todo") pending++;
  else if (state === "done") done++;
  console.log(`  ${state === "todo" ? (APPLY ? "APPLY" : "TODO ") : state === "done" ? "done " : "WARN "} ${msg}`);
};

// 1) categories
console.log("\nCategories");
for (const c of CHANGESET.categories) {
  if (catId.has(c.slug)) say("done", `${c.name} exists`);
  else {
    say("todo", `add category "${c.name}" (/product-category/${c.slug})`);
    if (APPLY) {
      const [row] = await rest("POST", "ecom_categories", { body: { store_id: STORE_ID, slug: c.slug, name: c.name, description: c.description, sort_order: c.sort_order, is_active: true } });
      catId.set(c.slug, row.id);
    }
  }
}

// 2) new listings
console.log("\nNew listings");
for (const p of CHANGESET.products) {
  const clash = p.variants.find((v) => variantBySku.has(v.sku));
  if (bySlug.has(p.slug)) {
    say("done", `${p.slug} exists`);
    continue;
  }
  if (clash) {
    say("warn", `${p.slug}: SKU ${clash.sku} already belongs to ${clash && variantBySku.get(clash.sku).product.slug}; skipped`);
    continue;
  }
  const prices = [...new Set(p.variants.map((v) => v.price_cad))];
  say("todo", `${p.name}  [${p.categories.join(", ")}]  ${p.variants.length} SKU${p.variants.length > 1 ? "s" : ""}  ${prices.map(money).join(" / ")}`);
  for (const v of p.variants) console.log(`           ${v.sku.padEnd(30)} ${v.name.padEnd(22)} ${money(v.price_cad)}`);
  if (!APPLY) continue;
  const missingCat = p.categories.find((s) => !catId.has(s));
  if (missingCat) throw new Error(`${p.slug}: unknown category ${missingCat}`);
  const now = new Date().toISOString();
  const [row] = await rest("POST", "ecom_products", {
    body: {
      store_id: STORE_ID,
      slug: p.slug,
      name: p.name,
      short_description: p.short_description,
      long_description: p.long_description,
      status: "active",
      featured: !!p.featured,
      meta_title: p.meta_title,
      meta_description: p.meta_description,
      search_keywords: p.search_keywords,
      published_at: now
    }
  });
  const variants = await rest("POST", "ecom_variants", {
    body: p.variants.map((v, i) => ({
      product_id: row.id,
      sku: v.sku,
      name: v.name,
      position: i,
      price_cad: v.price_cad,
      compare_at_price_cad: v.compare_at_price_cad ?? null,
      attribute_type: v.attribute_type,
      attribute_value: v.attribute_value,
      attributes_json: v.price_cad > 0 ? {} : { quote_only: true },
      is_active: true
    }))
  });
  const idBySku = new Map(variants.map((v) => [v.sku, v.id]));
  await rest("POST", "ecom_inventory", {
    prefer: "resolution=merge-duplicates,return=minimal",
    body: p.variants.map((v) => ({ variant_id: idBySku.get(v.sku), on_hand: v.on_hand, allow_backorder: !!v.allow_backorder, track_inventory: true }))
  });
  if (p.images.length) {
    await rest("POST", "ecom_product_images", {
      prefer: "return=minimal",
      body: p.images.map((im, i) => ({
        product_id: row.id,
        storage_path: `local/holiday-light-supplies/${p.slug}/${path.basename(im.url)}`,
        public_url: im.url,
        alt_text: im.alt,
        sort_order: i,
        is_primary: i === 0
      }))
    });
  }
  await rest("POST", "ecom_product_categories", { prefer: "return=minimal", body: p.categories.map((s) => ({ product_id: row.id, category_id: catId.get(s) })) });
}

// 3) renames
console.log("\nRenamed listings");
for (const r of CHANGESET.rename) {
  const p = bySlug.get(r.slug);
  if (!p) say("warn", `${r.slug} not found`);
  else if (p.name === r.name) say("done", `${r.slug} already "${r.name}"`);
  else {
    say("todo", `"${p.name}"  ->  "${r.name}"`);
    if (APPLY) await rest("PATCH", "ecom_products", { query: `id=eq.${p.id}`, body: { name: r.name, ...(r.short_description ? { short_description: r.short_description } : {}), meta_title: `${r.name} | Holiday Light Supplies` } });
  }
}

// 4) category clean-up
console.log("\nCategory clean-up");
for (const r of CHANGESET.recategorize) {
  const p = bySlug.get(r.slug);
  if (!p) {
    say("warn", `${r.slug} not found`);
    continue;
  }
  const has = new Set(p.ecom_product_categories.map((j) => j.category_id));
  const removeId = catId.get(r.remove);
  const adds = r.add.filter((s) => catId.has(s) && !has.has(catId.get(s)));
  if (!has.has(removeId) && !adds.length) {
    say("done", `${p.name} already out of ${r.remove}`);
    continue;
  }
  say("todo", `${p.name}: remove from ${r.remove}${adds.length ? `, add to ${adds.join(", ")}` : ""}`);
  if (!APPLY) continue;
  if (adds.length) await rest("POST", "ecom_product_categories", { prefer: "return=minimal", body: adds.map((s) => ({ product_id: p.id, category_id: catId.get(s) })) });
  if (has.has(removeId)) await rest("DELETE", "ecom_product_categories", { query: `product_id=eq.${p.id}&category_id=eq.${removeId}` });
}

// 5) stock
console.log("\nStock");
for (const s of CHANGESET.stock) {
  const v = variantBySku.get(s.sku);
  if (!v) {
    say("warn", `SKU ${s.sku} not found`);
    continue;
  }
  const cur = inv(v);
  if (cur && cur.on_hand === s.on_hand && !!cur.allow_backorder === !!s.allow_backorder) say("done", `${s.sku} already ${s.on_hand} on hand`);
  else {
    say("todo", `${v.product.name} (${s.sku}): ${cur ? `${cur.on_hand} on hand${cur.allow_backorder ? ", special order" : ""}` : "no stock row"}  ->  sold out`);
    if (APPLY)
      await rest("POST", "ecom_inventory", {
        prefer: "resolution=merge-duplicates,return=minimal",
        body: [{ variant_id: v.id, on_hand: s.on_hand, allow_backorder: !!s.allow_backorder, track_inventory: true, updated_at: new Date().toISOString() }]
      });
  }
}

// 6) prices
console.log("\nPrices");
for (const pr of CHANGESET.prices) {
  const v = variantBySku.get(pr.sku);
  if (!v) {
    say("warn", `SKU ${pr.sku} not found`);
    continue;
  }
  if (Number(v.price_cad) === pr.price_cad && Number(v.compare_at_price_cad ?? 0) === Number(pr.compare_at_price_cad ?? 0)) say("done", `${pr.sku} already ${money(pr.price_cad)}`);
  else {
    say("todo", `${pr.sku}: ${money(v.price_cad)}  ->  ${money(pr.price_cad)}${pr.compare_at_price_cad ? ` (was ${money(pr.compare_at_price_cad)} shown struck through)` : ""}`);
    if (APPLY) await rest("PATCH", "ecom_variants", { query: `id=eq.${v.id}`, body: { price_cad: pr.price_cad, compare_at_price_cad: pr.compare_at_price_cad ?? null } });
  }
}

// 7) photo galleries
console.log("\nPhotos");
for (const g of CHANGESET.galleries) {
  const p = bySlug.get(g.slug);
  if (!p) {
    say("warn", `${g.slug} not found`);
    continue;
  }
  const cur = [...p.ecom_product_images].sort((a, b) => a.sort_order - b.sort_order).map((i) => i.public_url);
  const want = g.images.map((i) => i.url);
  if (cur.join("|") === want.join("|")) say("done", `${g.slug} photos already set`);
  else {
    say("todo", `${p.name}: lead photo ${path.basename(cur[0] ?? "none")}  ->  ${path.basename(want[0])} (+${want.length - 1} more)`);
    if (!APPLY) continue;
    await rest("DELETE", "ecom_product_images", { query: `product_id=eq.${p.id}` });
    await rest("POST", "ecom_product_images", {
      prefer: "return=minimal",
      body: g.images.map((im, i) => ({
        product_id: p.id,
        storage_path: `local/holiday-light-supplies/${g.slug}/${path.basename(im.url)}`,
        public_url: im.url,
        alt_text: im.alt,
        sort_order: i,
        is_primary: i === 0
      }))
    });
  }
}

// 8) removals (last, so a replaced listing never disappears before its replacement exists)
console.log("\nRemoved listings");
for (const a of CHANGESET.archive) {
  const p = bySlug.get(a.slug);
  if (!p) say("warn", `${a.slug} not found`);
  else if (p.status !== "active") say("done", `${a.slug} already ${p.status}`);
  else {
    say("todo", `${p.name}  ->  archived, old link goes to ${a.redirect}`);
    if (APPLY) await rest("PATCH", "ecom_products", { query: `id=eq.${p.id}`, body: { status: "archived" } });
  }
}

console.log(`\n${APPLY ? "Applied" : "Pending"}: ${pending} change${pending === 1 ? "" : "s"}; already in place: ${done}.`);
if (!APPLY && pending) console.log("Nothing was written. Apply with: node scripts/catalog-update.mjs --apply --yes-live");
if (APPLY) console.log(`Now refresh the storefront cache: POST ${env.NEXT_PUBLIC_SITE_URL ?? "https://holidaylightsupplies.ca"}/api/revalidate?secret=<REVALIDATE_SECRET> or wait up to an hour.`);
void enc;
