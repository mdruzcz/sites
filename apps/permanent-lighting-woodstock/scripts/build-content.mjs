// Merges src/content/parts/*.json into src/content/articles.json and checks the result.
//   node scripts/build-content.mjs
import fs from "node:fs";
import path from "node:path";

const dir = path.resolve("src/content");
const ORDER = ["guides-pages.json", "services-cities.json"];
const files = fs.readdirSync(path.join(dir, "parts")).filter((f) => f.endsWith(".json")).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
const articles = files.flatMap((f) => JSON.parse(fs.readFileSync(path.join(dir, "parts", f), "utf8")));
const photos = JSON.parse(fs.readFileSync(path.resolve("src/lib/photos.json"), "utf8"));
const paths = new Set(articles.map((a) => a.path));
const fixed = new Set(["/", "/faq", "/contact", "/gallery", "/privacy", "/terms", "/returns"]);

let problems = 0;
const warn = (a, msg) => { problems++; console.log(`  ${a.path}: ${msg}`); };
for (const a of articles) {
  if (!photos[a.photo]) warn(a, `unknown photo "${a.photo}"`);
  if (a.hub && !paths.has(a.hub)) warn(a, `unknown hub ${a.hub}`);
  for (const r of a.related ?? []) if (!paths.has(r) && !fixed.has(r)) warn(a, `unknown related ${r}`);
  if (a.title.length > 36) warn(a, `title ${a.title.length} chars`);
  if (a.metaDescription.length > 160 || a.metaDescription.length < 120) warn(a, `metaDescription ${a.metaDescription.length} chars`);
  if (a.table) for (const row of a.table.rows) if (row.length !== a.table.columns.length) warn(a, "table row width");
  if (/\u2014/.test(JSON.stringify(a))) warn(a, "em dash");
}
if (paths.size !== articles.length) { problems++; console.log("  duplicate paths"); }

fs.writeFileSync(path.join(dir, "articles.json"), JSON.stringify(articles, null, 1) + "\n");
const words = articles.reduce((n, a) => n + JSON.stringify(a.sections).split(/\s+/).length, 0);
console.log(`${articles.length} articles, about ${words} words in sections, ${problems} problem(s)`);
