/**
 * Builds public/images/*.webp and src/lib/photos.json for one site.
 *   node scripts/build-images.cjs <manifest.json> <app dir>
 * The manifest lists { key, src, alt, focus? } where src is an absolute path to the master photo.
 * Masters live outside the repo (Website Building/media and outdoor-lighting-scrape).
 */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const [manifestPath, appDir] = process.argv.slice(2);
if (!manifestPath || !appDir) {
  console.error("usage: node build-images.cjs <manifest.json> <app dir>");
  process.exit(1);
}

const MAX_W = 2000;

(async () => {
  const items = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const outDir = path.join(appDir, "public", "images");
  fs.mkdirSync(outDir, { recursive: true });
  const photos = {};
  // Short prefixes in the manifest: M = Matt's install library, O = outdoor-lighting.ca photos, A = app store screens.
  const ROOT = "C:/Users/Matt/Documents/Claude/Projects/Website Building/";
  const PREFIX = { "M/": ROOT + "media/tracked-led-lights/", "O/": ROOT + "outdoor-lighting-scrape/photos/", "A/": ROOT + "outdoor-lighting-scrape/app-screens/" };
  for (const it of items) {
    for (const [p, dir] of Object.entries(PREFIX)) if (it.src.startsWith(p)) it.src = dir + it.src.slice(p.length);
    const input = sharp(it.src, { failOn: "none" }).rotate();
    const meta = await input.metadata();
    let pipeline = input;
    if (it.crop) pipeline = pipeline.extract(it.crop);
    pipeline = pipeline.resize({ width: MAX_W, withoutEnlargement: true });
    const file = `${it.key}.webp`;
    const info = await pipeline.webp({ quality: 80, effort: 5 }).toFile(path.join(outDir, file));
    const blurBuf = await sharp(path.join(outDir, file)).resize(16).webp({ quality: 40 }).toBuffer();
    photos[it.key] = {
      src: `/images/${file}`,
      width: info.width,
      height: info.height,
      blur: `data:image/webp;base64,${blurBuf.toString("base64")}`,
      alt: it.alt,
      ...(it.caption ? { caption: it.caption } : {}),
      ...(it.tags ? { tags: it.tags } : {}),
      ...(it.source ? { source: it.source } : {}),
    };
    console.log(file, `${meta.width}x${meta.height} -> ${info.width}x${info.height}`, Math.round(info.size / 1024) + " kB");
  }
  fs.writeFileSync(path.join(appDir, "src", "lib", "photos.json"), JSON.stringify(photos, null, 2) + "\n");
  console.log(Object.keys(photos).length, "photos written");
})();
