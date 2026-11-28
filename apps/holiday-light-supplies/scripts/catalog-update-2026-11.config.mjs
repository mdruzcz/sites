/**
 * Catalogue change set, November 2026 (Matt's list).
 *
 *   node scripts/catalog-update.mjs            # compare with the live catalogue, change nothing
 *   node scripts/catalog-update.mjs --emit     # rewrite src/content/catalog-pending.json from this file
 *   node scripts/catalog-update.mjs --apply    # write to the live database (asks for --yes-live)
 *
 * This file is the single source of truth. `--emit` turns it into
 * src/content/catalog-pending.json, which the storefront overlays on the live
 * catalogue when CATALOG_PREVIEW=1 (local review) and which `--apply` writes to
 * the database at go-live.
 *
 * Where the prices come from:
 *  - 5mm mini lights: $29.25, the price already on this store and on Holiday Lights Direct.
 *  - Snowfall tubes: each base/length keeps the price it has today.
 *  - Clips and vampire plugs: Matt's prices, 2026-11-28.
 *  - Permanent lighting parts: showhomelighting.com list prices in CAD, read 2026-11-27.
 *    Their puck lights are $55 per 10, so strands are $5.50 a puck. They sell no
 *    "My Home Lighting" controller or Mean Well supply by name: the controller uses
 *    the kit-controller price from permanentlightingdirect.ca, the supply uses
 *    ShowHome's 150 W supply price.
 *  - 150 ft kit: 10% off $2,579.
 */

const STOCK = 100; // same placeholder count the rest of the catalogue carries
const img = (url, alt) => ({ url, alt });

// ---------------------------------------------------------------------------
// 5mm mini lights: one listing per colour, each its own SKU.

const MINI_PRICE = 29.25;
const MINI = [
  { key: "warm-white", colour: "Warm White", code: "WW", wire: "green" },
  { key: "cool-white", colour: "Cool White", code: "CW", wire: "green" },
  { key: "red", colour: "Red", code: "RED", wire: "green" },
  { key: "green", colour: "Green", code: "GRN", wire: "green" },
  { key: "orange", colour: "Orange", code: "ORG", wire: "green" },
  { key: "pink", colour: "Pink", code: "PNK", wire: "green" },
  { key: "purple", colour: "Purple", code: "PUR", wire: "green" },
  { key: "yellow", colour: "Yellow", code: "YEL", wire: "green" },
  { key: "blue", colour: "Blue", code: "BLU", wire: "green" },
  { key: "warm-white-white-wire", colour: "Warm White", code: "WW", wire: "white" }
];

function miniProduct(m, i) {
  const whiteWire = m.wire === "white";
  const name = `5mm Mini Lights, ${m.colour}${whiteWire ? " on White Wire" : ""} (100 LEDs, 25 ft)`;
  const lower = m.colour.toLowerCase();
  const short = `100 ${lower} 5mm LEDs on a 25 ft ${m.wire}-wire strand. Commercial grade, for tree wraps, shrubs, railings and garland.`;
  return {
    slug: `5mm-mini-lights-${m.key}`,
    name,
    short_description: short,
    long_description: [
      "## Description",
      `A 25 ft strand of 100 wide-angle 5mm LEDs in ${lower} on ${m.wire} wire. The 5mm lens is the installer's standard for wrapping trunks and branches: the cone-shaped tip throws light in every direction, so a wrapped tree reads evenly from any side.${whiteWire ? " White wire disappears against white trim, birch bark, railings and indoor displays where green wire would show." : ""}`,
      "",
      "## Features",
      "- 100 LEDs on a 25 ft strand, about 3 inches apart",
      `- ${m.colour} LEDs on ${m.wire} wire`,
      "- Wide-angle 5mm cone lens",
      "- Standard US two-prong plug, so it runs from any household outlet or extension cord (not the commercial coaxial connector)",
      "- Commercial-grade construction for outdoor use",
      "- Sold by the strand. Ask for case and contract pricing on larger jobs",
      "",
      "## Good for",
      "- Tree and trunk wraps, shrubs and hedges",
      "- Railings, garland and wreaths",
      "- Storefronts, patios and streetscapes"
    ].join("\n"),
    featured: false,
    categories: ["mini-lights"],
    meta_title: `5mm Mini Lights ${m.colour}${whiteWire ? " White Wire" : ""}, 100 LED 25 ft | Holiday Light Supplies`,
    meta_description: `Commercial 5mm LED mini lights in ${lower}: 100 LEDs on a 25 ft ${m.wire}-wire strand for tree wraps, shrubs and railings. Shipped across Canada from Ontario.`.slice(0, 160),
    search_keywords: `mini lights, 5mm, ${lower}, ${m.wire} wire, tree wrap, M5`,
    images: [
      img(`/images/products/mini-5mm-${m.key}.webp`, `5mm LED mini light strand in ${lower} on ${m.wire} wire, 100 LEDs over 25 ft, from Holiday Light Supplies`)
    ],
    variants: [
      {
        sku: `HLS-MINI5-100-${m.code}-${whiteWire ? "WHT" : "GRN"}`,
        name: "100 LEDs, 25 ft",
        price_cad: MINI_PRICE,
        attribute_type: null,
        attribute_value: null,
        on_hand: STOCK,
        allow_backorder: false
      }
    ]
  };
}

// ---------------------------------------------------------------------------
// Snowfall tubes: one listing per base and length, one SKU per colour.

const SNOW_COLOURS = [
  ["Pure White", "PUREWHITE"],
  ["Warm White", "WARMWHITE"],
  ["Cool White", "COOLWHITE"],
  ["Blue", "BLUE"],
  ["Red", "RED"],
  ["Green", "GREEN"],
  ["Orange", "ORANGE"],
  ["Pink", "PINK"],
  ["Purple", "PURPLE"],
  ["Yellow", "YELLOW"]
];

const SNOW_IMG = "/images/Commercial-Grade-LED-Christmas-Pure-White-";
const SNOW_BASES = {
  E12: {
    label: "E12 Base",
    fits: "an E12 (C7) base that threads into C7 socket wire",
    shortFit: "an E12 (C7) base",
    prices: { 12: 180, 24: 265, 36: 265 },
    hero: `${SNOW_IMG}C7-Base-Snow-Fall-Lights-24-Inch-Close-Up-Thumbnail-1080_2.webp`,
    box: (len) => `${SNOW_IMG}C9-Base-Snow-Fall-Light-${len}-Inch-Wide-Box-Open-Closed.webp`
  },
  E17: {
    label: "E17 Base",
    fits: "an E17 (C9) base that threads into C9 socket wire",
    shortFit: "an E17 (C9) base",
    prices: { 12: 93.97, 24: 223, 36: 265 },
    hero: `${SNOW_IMG}C9-Base-Snow-Fall-Lights-Close-Up-2-1.webp`,
    box: (len) => `${SNOW_IMG}C9-Base-Snow-Fall-Light-${len}-Inch-Wide-Box-Open-Closed.webp`
  },
  PLUG: {
    label: "with Plugs",
    fits: "moulded plugs, so the tubes run without socket wire",
    shortFit: "moulded plugs",
    prices: { 12: 90, 24: 180, 36: 265 },
    hero: `${SNOW_IMG}Plug-Base-Snow-Fall-Lights-12-Inch-Close-Up-Thumbnail-1080.webp`,
    box: (len) =>
      len === 36
        ? `${SNOW_IMG}Plug-Base-Snow-Fall-Light-36-Inch-Wide-Box-Open-Closed-1080.webp`
        : `${SNOW_IMG}Plug-Base-Snow-Fall-Light-${len}-Inch-Wide-Box-Open-Closed.webp`
  }
};

const snowSlug = (base, len) => `snowfall-tube-lights-${base.toLowerCase()}-${len}-inch-5-pack`;
const snowName = (base, len) => `Snowfall Tube Lights, ${SNOW_BASES[base].label}, ${len} inch (5-Pack)`;

function snowProduct(base, len) {
  const b = SNOW_BASES[base];
  const name = snowName(base, len);
  return {
    slug: snowSlug(base, len),
    name,
    short_description: `Five ${len} inch LED snowfall tubes with ${b.shortFit}. Ten colours, each its own SKU.${len === 12 ? "" : " Sold out this season."}`,
    long_description: [
      "## Description",
      `Snowfall tubes run a bead of light down the tube again and again, like snow or a slow meteor shower falling through a tree. This is a 5-pack of ${len} inch tubes with ${b.fits}.`,
      "",
      "## Features",
      `- Pack of 5 tubes, ${len} inches long`,
      `- ${base === "PLUG" ? "Moulded plugs" : `${base} screw base`}`,
      "- Ten colours: pure white, warm white, cool white, blue, red, green, orange, pink, purple and yellow",
      "- Suitable for indoor and outdoor use",
      "",
      "## Good for",
      "- Hanging in street trees and canopies",
      "- Entrances, eaves and patios",
      "- Mixing with warm white mini lights for depth"
    ].join("\n"),
    featured: false,
    categories: ["snowfall-lights"],
    meta_title: `${len} in Snowfall Tube Lights ${b.label} (5-Pack) | Holiday Light Supplies`,
    meta_description: `${len} inch LED snowfall tube lights ${base === "PLUG" ? "with moulded plugs" : `on an ${base} base`}, sold in 5-packs in ten colours. Commercial-grade meteor lights shipped across Canada.`.slice(0, 160),
    search_keywords: `snowfall, meteor, tube lights, ${base === "PLUG" ? "plug" : base}, ${len} inch`,
    images: [
      img(b.hero, `LED snowfall tube lights ${base === "PLUG" ? "with moulded plugs" : `with ${base} base`}, close up, from Holiday Light Supplies`),
      img(b.box(len), `${len} inch LED snowfall tube lights, 5-pack shown with its box`)
    ],
    variants: SNOW_COLOURS.map(([label, code]) => ({
      sku: `HLS-SNOW-${base}-${len}-${code}`,
      name: `Color: ${label}`,
      price_cad: b.prices[len],
      attribute_type: "color",
      attribute_value: label,
      on_hand: len === 12 ? STOCK : 0, // only the 12 inch tubes are in stock
      allow_backorder: false
    }))
  };
}

// E17 / 12 inch already exists with a SKU per colour; it is kept and renamed to match.
const SNOW_NEW = [
  ["E12", 12], ["E12", 24], ["E12", 36],
  ["E17", 24], ["E17", 36],
  ["PLUG", 12], ["PLUG", 24], ["PLUG", 36]
].map(([base, len]) => snowProduct(base, len));

// ---------------------------------------------------------------------------
// Clips

const one = (sku, price) => [{ sku, name: "Standard", price_cad: price, attribute_type: null, attribute_value: null }];
const CLIPS = [
  {
    slug: "all-in-one-clips-100-pack",
    name: "All-in-One Clips (100-Pack)",
    cats: ["accessories"],
    short: "The everyday roofline clip: holds C7, C9 and mini lights on gutters or shingles. Bag of 100.",
    bullets: ["Bag of 100", "Works with C7 and C9 sockets and mini lights", "Clips to a gutter lip or slides under a shingle", "Holds light line straight in wind and cold"],
    images: [img("/images/products/clip-all-in-one.webp", "All-in-one Christmas light clip for gutters and shingles")],
    variants: one("HLS-CLIP-AIO-100", 28.55)
  },
  {
    slug: "s-clips-100-pack",
    name: "S Clips (100-Pack)",
    cats: ["accessories"],
    short: "S-shaped clips with a centre screw hole that hold light line on fascia, trim and other flat surfaces. Bag of 100.",
    bullets: ["Bag of 100", "S-shaped clip grips the wire on both sides", "Centre hole for a screw or nail", "For fascia, trim, fences and other flat surfaces"],
    images: [img("/images/products/clip-s.webp", "S clip with centre screw hole for mounting Christmas light line")],
    variants: one("HLS-CLIP-S-100", 31)
  },
  {
    slug: "shingle-clips-100-pack",
    name: "Shingle Clips (100-Pack)",
    cats: ["accessories"],
    short: "Tabs that slide under the shingle edge to hold C7 and C9 light line along a roofline. Bag of 100.",
    bullets: ["Bag of 100", "Slides under the shingle tab, no fasteners", "Use alone on shingles or pair with parapet clips", "Keeps bulbs pointing the same way along the run"],
    images: [img("/images/products/clip-shingle.webp", "Shingle tab clips for C7 and C9 Christmas light line")],
    variants: one("HLS-CLIP-SHINGLE-100", 31)
  },
  {
    slug: "parapet-clips-100-pack",
    name: "Parapet Clips (100-Pack)",
    cats: ["accessories"],
    short: "Clear mounting plates for parapet walls and flat-roof edges on commercial buildings. Bag of 100.",
    bullets: ["Bag of 100", "For parapet caps and flat-roof edges", "Designed to stay fixed in place season after season", "Pairs with shingle clips to hold the light line"],
    images: [img("/images/products/clip-parapet.webp", "Clear parapet clip mounting plate for commercial Christmas lighting")],
    variants: one("HLS-CLIP-PARAPET-100", 26)
  },
  {
    slug: "surface-mount-clips",
    name: "Surface Mount Clips",
    cats: ["accessories"],
    short: "Clips that fasten to a flat surface such as fascia, trim or masonry to carry light line. Packs of 25 or 100.",
    bullets: ["Pack of 25 or pack of 100", "Fastens to a flat surface", "For fascia, trim and masonry"],
    images: [],
    variants: [
      { sku: "HLS-CLIP-SURFACE-25", name: "25-Pack", price_cad: 20, attribute_type: "Pack", attribute_value: "25-Pack" },
      { sku: "HLS-CLIP-SURFACE-100", name: "100-Pack", price_cad: 50, attribute_type: "Pack", attribute_value: "100-Pack" }
    ]
  },
  {
    slug: "spt-2-vampire-plug-kit-male-female",
    name: "SPT-2 Vampire Plug Kit, Male and Female",
    cats: ["extension-cords-and-wire", "accessories"],
    short: "Male and female slide-on vampire plugs for SPT-2 wire. Cut the wire to length, slide the plug on, and the run is terminated with no splice.",
    bullets: ["Male and female plugs in one kit", "For SPT-2 wire", "Slide-on vampire contacts, no stripping or splicing", "Green"],
    images: [
      img("/images/products/vampire-plug-kit-male-female.webp", "Male and female green SPT vampire plugs for Christmas light wire"),
      img("/images/products/vampire-plug-on-wire.webp", "Vampire plug fitted to green SPT wire")
    ],
    variants: one("HLS-VAMP-SPT2-KIT-MF", 35)
  },
  {
    slug: "spt-1-vampire-plug-kit-male-female",
    name: "SPT-1 Vampire Plug Kit, Male and Female",
    cats: ["extension-cords-and-wire", "accessories"],
    short: "Male and female slide-on vampire plugs for SPT-1 wire. Cut the wire to length, slide the plug on, and the run is terminated with no splice.",
    bullets: ["Male and female plugs in one kit", "For SPT-1 wire", "Slide-on vampire contacts, no stripping or splicing", "Green"],
    images: [
      img("/images/products/vampire-plug-kit-male-female.webp", "Male and female green SPT vampire plugs for Christmas light wire"),
      img("/images/products/vampire-plug-on-wire.webp", "Vampire plug fitted to green SPT wire")
    ],
    variants: one("HLS-VAMP-SPT1-KIT-MF", 35)
  },
  {
    slug: "spt-2-vampire-plugs-5-pack",
    name: "SPT-2 Vampire Plugs (5-Pack), Male or Female",
    cats: ["extension-cords-and-wire", "accessories"],
    short: "Five slide-on vampire plugs for SPT-2 wire, all male or all female.",
    bullets: ["Pack of 5", "Choose male or female", "For SPT-2 wire", "Slide-on vampire contacts, no stripping or splicing"],
    images: [
      img("/images/products/vampire-plug-5-pack-male.webp", "Five male SPT-2 vampire plugs with slide-on backs"),
      img("/images/products/vampire-plug-on-wire.webp", "Vampire plug fitted to green SPT wire")
    ],
    variants: [
      { sku: "HLS-VAMP-SPT2-5-MALE", name: "Male, 5-Pack", price_cad: 25, attribute_type: "Type", attribute_value: "Male" },
      { sku: "HLS-VAMP-SPT2-5-FEMALE", name: "Female, 5-Pack", price_cad: 25, attribute_type: "Type", attribute_value: "Female" }
    ]
  }
].map((c) => ({
  slug: c.slug,
  name: c.name,
  short_description: c.short,
  long_description: ["## Description", c.short, "", "## Features", ...c.bullets.map((b) => `- ${b}`)].join("\n"),
  featured: false,
  categories: c.cats,
  meta_title: `${c.name.replace(/,.*$/, "")} for Christmas Lights | Holiday Light Supplies`,
  meta_description: `${c.short} Shipped across Canada from Ontario.`.slice(0, 160),
  search_keywords: "clips, plugs, vampire plug, light clips, roofline, installer",
  images: c.images,
  variants: c.variants.map((v) => ({ ...v, on_hand: STOCK, allow_backorder: false }))
}));

// ---------------------------------------------------------------------------
// Permanent lighting parts (new category)

const TRACK_COLOURS = ["Black", "White", "Wicker", "Brown"];
const PARTS = [
  {
    slug: "permanent-lighting-track-2-pack",
    name: "Aluminum Track for Permanent Lighting, 2-Pack (42 in, 5-hole)",
    short_description: "Two 42 inch lengths of aluminum track, punched for 5 pucks each. Black, white, wicker or brown to match your soffit.",
    long_description: [
      "## Description",
      "Extra track for a 12V permanent lighting system: two 42 inch aluminum lengths, each punched with 5 holes for puck lights. It screws flush to the soffit or fascia, hides the wiring and is the only part of the system you see in daylight, so pick the colour that matches your soffit.",
      "",
      "## Features",
      "- 2 lengths per pack, 42 inches each (7 ft of track)",
      "- 5 puck holes per length",
      "- Black, white, wicker or brown",
      "- The same track supplied in our permanent lighting kits"
    ].join("\n"),
    images: [img("/images/kits/aluminum-track.webp", "Aluminum track for 12V permanent LED puck lighting, 42 inch 5-hole length")],
    variants: TRACK_COLOURS.map((c) => ({ sku: `HLS-PERM-TRACK2-${c.toUpperCase()}`, name: `Color: ${c}`, price_cad: 34, attribute_type: "color", attribute_value: c }))
  },
  {
    slug: "permanent-lighting-puck-strand",
    name: "12V RGBW Puck Light Strand (1 to 5 Pucks)",
    short_description: "RGBW puck light strands for a 12V permanent lighting system, in 1, 2, 3, 4 and 5 puck lengths to finish a run exactly.",
    long_description: [
      "## Description",
      "Puck light strands for a 12V permanent lighting system. A full strand has 5 pucks; the shorter strands finish a run at a corner, a peak or the end of a wall without leaving spare pucks hanging. The leads snap together with sealed connectors, so a run is built strand by strand with no cutting.",
      "",
      "## Features",
      "- 1, 2, 3, 4 or 5 pucks per strand",
      "- 12V RGBW: full colour plus a dedicated white",
      "- Sealed plug-together connectors",
      "- The same pucks supplied in our permanent lighting kits"
    ].join("\n"),
    images: [img("/images/kits/rgbw-light-strand.webp", "12V RGBW puck light strand for permanent roofline lighting")],
    variants: [1, 2, 3, 4, 5].map((n) => ({
      sku: `HLS-PERM-STRAND-${n}PUCK`,
      name: `${n} puck${n > 1 ? "s" : ""}`,
      price_cad: Math.round(n * 5.5 * 100) / 100,
      attribute_type: "Strand",
      attribute_value: `${n} puck${n > 1 ? "s" : ""}`
    }))
  },
  {
    slug: "my-home-lighting-controller",
    name: "My Home Lighting Controller",
    short_description: "WiFi controller for a 12V permanent lighting system. Sets colours, scenes and schedules from your phone.",
    long_description: [
      "## Description",
      "The My Home Lighting controller runs a 12V RGBW permanent lighting system from your phone: pick colours, scenes and schedules, and change them whenever you like.",
      "",
      "## Features",
      "- WiFi control from your phone",
      "- Colours, scenes and schedules",
      "- For 12V RGBW puck lighting"
    ].join("\n"),
    images: [], // needs a photo of the actual controller
    variants: [{ sku: "HLS-PERM-CTRL-MYHOME", name: "Standard", price_cad: 149, attribute_type: null, attribute_value: null }]
  },
  {
    slug: "mean-well-power-supply-150w",
    name: "Mean Well 12V 150 W Power Supply",
    short_description: "Mean Well 150 W power supply for a 12V permanent lighting system.",
    long_description: [
      "## Description",
      "A Mean Well 150 W supply for a 12V permanent lighting system. Add one when a run grows past what the first supply can feed.",
      "",
      "## Features",
      "- Mean Well, 12V, 150 W",
      "- For 12V RGBW puck lighting"
    ].join("\n"),
    images: [], // the supply photo on file is a different brand; needs a photo of the Mean Well
    variants: [{ sku: "HLS-PERM-PSU-MW150", name: "Standard", price_cad: 105, attribute_type: null, attribute_value: null }]
  },
  {
    slug: "permanent-lighting-extension-cord",
    name: "Extension Cord for 12V Permanent Lights (5, 10 or 20 ft)",
    short_description: "Plug-together extension cords in 5, 10 and 20 ft lengths to jump a gap between sections of track.",
    long_description: [
      "## Description",
      "Extension cords for a 12V permanent lighting system. Use one to carry the run across a gap with no lights: around a downspout, over a garage door, between roof sections or back to the controller.",
      "",
      "## Features",
      "- 5 ft, 10 ft or 20 ft",
      "- Sealed plug-together connectors, no cutting",
      "- The same cords supplied in our permanent lighting kits"
    ].join("\n"),
    images: [
      img("/images/kits/connector-5ft.webp", "5 ft extension cord for 12V permanent LED lighting"),
      img("/images/kits/connector-10ft.webp", "10 ft extension cord for 12V permanent LED lighting"),
      img("/images/kits/connector-20ft.webp", "20 ft extension cord for 12V permanent LED lighting")
    ],
    variants: [
      [5, 11],
      [10, 14],
      [20, 26]
    ].map(([ft, price]) => ({ sku: `HLS-PERM-EXT-${ft}FT`, name: `${ft} ft`, price_cad: price, attribute_type: "Length", attribute_value: `${ft} ft` }))
  }
].map((p) => ({
  ...p,
  featured: false,
  categories: ["permanent-lighting-parts"],
  meta_title: `${p.name.replace(/ \(.*\)$/, "")} | Holiday Light Supplies`,
  meta_description: `${p.short_description} Shipped across Canada from Ontario.`.slice(0, 160),
  search_keywords: "permanent lighting, parts, track, puck, 12V, roofline",
  variants: p.variants.map((v) => ({ ...v, on_hand: STOCK, allow_backorder: false }))
}));

// ---------------------------------------------------------------------------
// Kits: 150 ft is 10% off; every kit leads with the same photos as permanentlightingdirect.ca.

const KIT_PHOTO = {
  50: ["home-blue-app-control", "Home with blue permanent LED roofline lighting set from a phone app"],
  75: ["home-warm-white-twilight", "Home with warm white permanent LED roofline lighting at twilight"],
  100: ["hero-blue-porch", "Home with blue permanent LED lighting along the porch and roofline"],
  150: ["home-green-roofline", "Home with green permanent LED roofline lighting at night"],
  200: ["home-blue-night", "Two-storey home with blue permanent LED roofline lighting at night"],
  250: ["home-warm-white-christmas", "Home with warm white permanent LED roofline lighting at Christmas"]
};
const KIT_PARTS = [
  ["aluminum-track", "Aluminum track supplied in the permanent lighting kit"],
  ["puck-lights", "RGBW puck light strands supplied in the permanent lighting kit"],
  ["controller-2ch", "WiFi controller supplied in the permanent lighting kit"],
  ["power-supply-150w", "150 W power supply supplied in the permanent lighting kit"],
  ["connector-20ft", "Extension connector supplied in the permanent lighting kit"]
];
const KIT_150_WAS = 2579;
const KIT_150_NOW = Math.round(KIT_150_WAS * 0.9 * 100) / 100; // 2321.10

export const CHANGESET = {
  id: "2026-11-catalog",
  categories: [
    {
      slug: "permanent-lighting-parts",
      name: "Permanent Lighting Parts",
      sort_order: 1,
      description: "Track, puck light strands, controllers, power supplies and extension cords for 12V permanent roofline lighting."
    }
  ],
  // Gone from the store; the old URL sends people somewhere useful.
  archive: [
    { slug: "artificial-snow-blanket-roll", redirect: "/product-category/accessories" },
    { slug: "christmas-light-timer", redirect: "/product-category/accessories" },
    { slug: "easy-peasy-hook-10-pack", redirect: "/product/all-in-one-clips-100-pack" },
    { slug: "par38-led-flood-light-bulb", redirect: "/product-category/accessories" },
    // Replaced by the per-colour and per-length listings below.
    { slug: "mini-lights-5mm-warm-and-pure-white", redirect: "/product/5mm-mini-lights-warm-white" },
    { slug: "snowfall-light-e12-base-pure-white-5-pack", redirect: `/product/${snowSlug("E12", 12)}` },
    { slug: "snowfall-light-e17-base-pure-white-5-pack", redirect: `/product/${snowSlug("E17", 24)}` },
    { slug: "snowfall-light-w-plugs-pure-white-5-pack-2", redirect: `/product/${snowSlug("PLUG", 12)}` }
  ],
  rename: [
    {
      slug: "snowfall-light-e17-base-5-pack-12-inch",
      name: snowName("E17", 12),
      short_description: "Five 12 inch LED snowfall tubes with an E17 (C9) base. Ten colours, each its own SKU."
    }
  ],
  // "5mm mini lights" lists only mini lights.
  recategorize: [
    { slug: "11-ornament-ring", remove: "mini-lights", add: ["ornaments"] },
    { slug: "11-3d-led-candy-cane-red-and-warm-white-2", remove: "mini-lights", add: [] },
    { slug: "20-59-led-light-tree", remove: "mini-lights", add: ["trees"] },
    { slug: "20-x-47-led-light-tree", remove: "mini-lights", add: ["trees"] }
  ],
  // Sold out (0 on hand, no special order).
  stock: [
    { sku: "HLS-WIRE250-BLACK", on_hand: 0, allow_backorder: false },
    { sku: "HLS-WIRE250-WHITE", on_hand: 0, allow_backorder: false },
    { sku: "HLS-C7C9SOCKETSPOOL500-03", on_hand: 0, allow_backorder: false },
    { sku: "HLS-C7C9SOCKETSPOOL500-06", on_hand: 0, allow_backorder: false },
    { sku: "HLS-C9SOCKETSPOOL1000-BLACK", on_hand: 0, allow_backorder: false }
  ],
  prices: ["BLACK", "BROWN", "WHITE", "WICKER"].map((c) => ({
    sku: `HLS-PERM-KIT-150FT-${c}`,
    price_cad: KIT_150_NOW,
    compare_at_price_cad: KIT_150_WAS
  })),
  galleries: Object.entries(KIT_PHOTO).map(([feet, [file, alt]]) => ({
    slug: `permanent-lighting-kit-${feet}ft`,
    images: [
      img(`/images/pld/${file}.webp`, `${alt}: ${feet} ft permanent lighting kit from Holiday Light Supplies`),
      ...KIT_PARTS.map(([f, a]) => img(`/images/pld/${f}.webp`, a))
    ]
  })),
  products: [...MINI.map(miniProduct), ...SNOW_NEW, ...CLIPS, ...PARTS]
};
