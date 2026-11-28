/**
 * Draws the listing image for each 5mm mini-light colour:
 *   public/images/products/mini-5mm-<key>.webp
 *
 * These are illustrations, not photographs. We have one studio photo of the
 * strand (green wire, unlit), so each colour gets a drawn strand that shows the
 * LED colour and the wire colour, and the real photo follows it in the gallery.
 * Replace any of them with a real photo by saving it over the same file name.
 *
 *   node scripts/build-mini-light-art.mjs        (needs `sharp`, already a Next.js dependency)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(__dirname, "..", "public", "images", "products");
const require = createRequire(import.meta.url);
const sharp = require(process.env.SHARP_PATH || "sharp");

const WIRE = {
  green: { body: "#1f5a42", dark: "#143d2c", light: "#2f7a5b", edge: "none" },
  white: { body: "#f1eee7", dark: "#d5d0c4", light: "#ffffff", edge: "#a9a498" }
};

const LIGHTS = [
  { key: "warm-white", wire: "green", lens: "#fff0c4", core: "#fffaf0", glow: "#ffc95e", label: "Warm White" },
  { key: "cool-white", wire: "green", lens: "#e6f4ff", core: "#ffffff", glow: "#9fd4ff", label: "Cool White" },
  { key: "red", wire: "green", lens: "#ff4136", core: "#ffd0cc", glow: "#ff2a1f", label: "Red" },
  { key: "green", wire: "green", lens: "#27d864", core: "#d6ffe3", glow: "#12c452", label: "Green" },
  { key: "orange", wire: "green", lens: "#ff8f26", core: "#ffe6cc", glow: "#ff7a00", label: "Orange" },
  { key: "pink", wire: "green", lens: "#ff62b4", core: "#ffe0f0", glow: "#ff3fa4", label: "Pink" },
  { key: "purple", wire: "green", lens: "#a15bff", core: "#ecdcff", glow: "#8a3dff", label: "Purple" },
  { key: "yellow", wire: "green", lens: "#ffe14a", core: "#fff8cc", glow: "#ffd000", label: "Yellow" },
  { key: "blue", wire: "green", lens: "#3d7bff", core: "#d6e4ff", glow: "#1f5cff", label: "Blue" },
  { key: "warm-white-white-wire", wire: "white", lens: "#fff0c4", core: "#fffaf0", glow: "#ffc95e", label: "Warm White, white wire" }
];

const W = 1200;
const WIRE_Y = 800;

/** Two strands twisted together, drawn as offset sine waves. */
function wirePaths(w) {
  const strand = (phase) => {
    let d = "";
    for (let x = -20; x <= W + 20; x += 10) {
      const y = WIRE_Y + Math.sin(x / 46 + phase) * 13;
      d += `${x === -20 ? "M" : "L"}${x},${y.toFixed(1)} `;
    }
    return d;
  };
  const stroke = (d, colour, width) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round"/>`;
  const a = strand(0);
  const b = strand(Math.PI);
  return [
    w.edge !== "none" ? stroke(a, w.edge, 27) + stroke(b, w.edge, 27) : "",
    stroke(a, w.dark, 24),
    stroke(b, w.body, 24),
    stroke(b, w.light, 6).replace("<path", '<path opacity="0.55" transform="translate(0,-6)"')
  ].join("");
}

function light(x, l, w, i) {
  const huskTop = 470;
  const huskH = 300;
  const huskW = 96;
  const lensW = 54;
  const lensH = 86;
  const lensTop = huskTop - lensH + 12;
  const edge = w.edge !== "none" ? ` stroke="${w.edge}" stroke-width="3"` : "";
  return `
  <circle cx="${x}" cy="${lensTop + 30}" r="170" fill="url(#glow)"/>
  <rect x="${x - huskW / 2}" y="${huskTop}" width="${huskW}" height="${huskH}" rx="40" fill="${w.body}"${edge}/>
  <rect x="${x - huskW / 2 + 12}" y="${huskTop + 26}" width="16" height="${huskH - 70}" rx="8" fill="${w.light}" opacity="0.55"/>
  <rect x="${x + huskW / 2 - 30}" y="${huskTop + 20}" width="20" height="${huskH - 50}" rx="10" fill="${w.dark}" opacity="0.5"/>
  <path d="M${x - lensW / 2},${huskTop + 14} L${x - lensW / 2},${lensTop + 14} Q${x - lensW / 2},${lensTop} ${x - lensW / 2 + 12},${lensTop} L${x - 6},${lensTop + 20} L${x + 6},${lensTop + 20} L${x + lensW / 2 - 12},${lensTop} Q${x + lensW / 2},${lensTop} ${x + lensW / 2},${lensTop + 14} L${x + lensW / 2},${huskTop + 14} Z" fill="url(#lens${i})" stroke="${l.glow}" stroke-opacity="0.55" stroke-width="2"/>
  <ellipse cx="${x}" cy="${lensTop + 46}" rx="13" ry="22" fill="${l.core}" opacity="0.95"/>`;
}

function svg(l) {
  const w = WIRE[l.wire];
  const xs = [150, 375, 600, 825, 1050];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}" viewBox="0 0 ${W} ${W}">
  <defs>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${l.glow}" stop-opacity="0.62"/>
      <stop offset="45%" stop-color="${l.glow}" stop-opacity="0.2"/>
      <stop offset="100%" stop-color="${l.glow}" stop-opacity="0"/>
    </radialGradient>
    ${xs.map((_, i) => `<linearGradient id="lens${i}" x1="0" x2="1" y1="0" y2="0"><stop offset="0%" stop-color="${l.lens}"/><stop offset="50%" stop-color="${l.core}"/><stop offset="100%" stop-color="${l.lens}"/></linearGradient>`).join("")}
  </defs>
  <rect width="${W}" height="${W}" fill="#ffffff"/>
  ${wirePaths(w)}
  ${xs.map((x, i) => light(x, l, w, i)).join("")}
  <circle cx="92" cy="1090" r="20" fill="${l.lens}" stroke="${l.glow}" stroke-width="4"/>
  <text x="128" y="1101" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="700" fill="#1f1d1b">${l.label}</text>
  <text x="1108" y="1101" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="24" fill="#9a958c">Illustration: 5mm LED, 100 per 25 ft strand</text>
</svg>`;
}

fs.mkdirSync(OUT, { recursive: true });
for (const l of LIGHTS) {
  const file = path.join(OUT, `mini-5mm-${l.key}.webp`);
  await sharp(Buffer.from(svg(l))).webp({ quality: 88 }).toFile(file);
  console.log("wrote", path.relative(path.resolve(__dirname, ".."), file));
}
