/**
 * Builds public/og.jpg (1200 x 630 share card) from one of the site's photos.
 *   node scripts/build-og.cjs <app dir> <photo key> "<line 1>" "<line 2>" <accent hex> <panel hex> <text hex>
 */
const path = require("path");
const sharp = require("sharp");

const [appDir, key, line1, line2, accent, panel, text] = process.argv.slice(2);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

(async () => {
  const photo = await sharp(path.join(appDir, "public", "images", `${key}.webp`)).resize(1200, 630, { fit: "cover", position: "attention" }).toBuffer();
  const overlay = Buffer.from(`
  <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0.25" stop-color="${panel}" stop-opacity="0"/><stop offset="0.82" stop-color="${panel}" stop-opacity="0.96"/></linearGradient></defs>
    <rect width="1200" height="630" fill="url(#g)"/>
    <rect x="60" y="392" width="92" height="6" fill="${accent}"/>
    <text x="60" y="462" font-family="Arial, Helvetica, sans-serif" font-size="58" font-weight="700" fill="${text}">${esc(line1)}</text>
    <text x="60" y="520" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="600" fill="${accent}">${esc(line2)}</text>
    <text x="60" y="574" font-family="Arial, Helvetica, sans-serif" font-size="24" fill="${text}" opacity="0.85">Permanent LED roofline lighting, app controlled, 5-year parts warranty</text>
  </svg>`);
  await sharp(photo).composite([{ input: overlay }]).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(appDir, "public", "og.jpg"));
  console.log("og.jpg written for", appDir);
})();
