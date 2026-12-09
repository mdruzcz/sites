/**
 * Converts the dealer-supplied Barco photos into web-sized WebP files with blur placeholders.
 * Usage: node scripts/build-images.cjs <path-to-barco-research>
 * Writes public/images/** and src/content/images.json.
 */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const SRC = process.argv[2];
const APP = path.resolve(__dirname, "..");
const OUT = path.join(APP, "public", "images");
const PICK = { "double-side-load-recycling-container-with-side-access-doors": [2] };
const manifest = { products: {}, settings: {}, categories: {} };

async function convert(from, toRel, maxW, { flatten = false, trim = false } = {}) {
  const to = path.join(OUT, toRel);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  let img = sharp(from).rotate();
  if (trim) img = sharp(await img.trim({ threshold: 12 }).toBuffer());
  if (flatten) img = img.flatten({ background: "#ffffff" });
  const buf = await img.resize({ width: maxW, height: maxW, fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
  fs.writeFileSync(to, buf);
  const meta = await sharp(buf).metadata();
  const blurBuf = await sharp(buf).resize(16).webp({ quality: 40 }).toBuffer();
  return { src: `/images/${toRel.replace(/\\/g, "/")}`, w: meta.width, h: meta.height, blur: `data:image/webp;base64,${blurBuf.toString("base64")}` };
}

(async () => {
  const data = JSON.parse(fs.readFileSync(path.join(SRC, "products.json"), "utf8"));
  for (const p of data.products) {
    manifest.products[p.slug] = [];
    // These sample shots show a customer's mascot artwork; keep only the clean close-up.
    const picks = PICK[p.slug] ? PICK[p.slug].map((n) => p.local_images[n]) : p.local_images;
    for (const [i, rel] of picks.entries()) {
      manifest.products[p.slug].push(await convert(path.join(SRC, rel), `products/${p.slug}-${i + 1}.webp`, 1400));
    }
  }
  const settings = { "parks-recreation": "parks-recreation.jpg", "schools-campuses": "schools-campuses.jpg", "commercial-facilities": "commercial-facilities.jpg", "condos-communities": "hoas-communities.jpg", "campgrounds-resorts": "campgrounds-outdoor-hospitality.jpg", "outdoor-dining": "outdoor-dining-hospitality.jpg" };
  for (const [slug, file] of Object.entries(settings)) manifest.settings[slug] = await convert(path.join(SRC, "images", "settings", file), `settings/${slug}.webp`, 1400);
  const cats = { benches: "park-benches", "picnic-tables": "picnic-tables", "trash-receptacles": "trash-cans", "bike-racks": "bike-racks" };
  for (const [slug, file] of Object.entries(cats)) {
    manifest.categories[slug] = {
      hero: await convert(path.join(SRC, "images", "categories", `${file}-hero.jpg`), `categories/${slug}-hero.webp`, 1600),
      tile: await convert(path.join(SRC, "images", "categories", `${file}-tile.png`), `categories/${slug}-tile.webp`, 960, { flatten: true }),
    };
  }
  fs.writeFileSync(path.join(APP, "src", "content", "images.json"), JSON.stringify(manifest, null, 1));
  let total = 0;
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : (total += fs.statSync(path.join(d, e.name)).size)));
  walk(OUT);
  console.log("images written:", (total / 1e6).toFixed(1), "MB");
})();
