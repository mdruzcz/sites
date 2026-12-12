// Spec rows per shelf (category slug), shown as a spec sheet on the category
// page and on every product page in that shelf. Figures come from this app's
// own product data (kits.json, the catalogue) and the specs already published
// on this site; nothing here is a new claim.

export type SpecRows = [string, string][];

export const SHELF_SPECS: Record<string, SpecRows> = {
  "diy-kits": [
    ["Run lengths", "50, 75, 100, 150, 200, 250 ft"],
    ["Controller", "1 × 2-channel WLED per kit"],
    ["Power", "1 to 3 × 12V 150 W, by length"],
    ["Injection + amplifiers", "Included from 100 ft up"],
    ["Track colours", "Black, white, wicker, brown"]
  ],
  "lights": [
    ["Voltage", "12V DC"],
    ["Diodes", "RGB + dedicated warm white (RGBW)"],
    ["Control", "Individually addressable"],
    ["Sealing", "IP68; hardware tested to −40 °C"],
    ["Spacing", "5 per 42 in track piece, about 8 in apart"],
    ["Join", "Sealed twist connectors, strand to strand"]
  ],
  "controllers": [
    ["Firmware", "WLED (open source), free app"],
    ["Network", "2.4 GHz WiFi"],
    ["Outputs", "2-channel (in every kit) or 4-channel"],
    ["Scenes", "Stored on the controller; run offline"],
    ["Voice", "Works with Alexa and Google Home"],
    ["Amplifier", "Boosts the data signal mid-run"]
  ],
  "connectors": [
    ["Jumper lengths", "1, 5, 10, 20 ft"],
    ["Sealing", "Sealed, male to female"],
    ["Light tee", "Splits one output into two runs"],
    ["Power-injection tee", "Feeds 12V into a run mid-way"],
    ["Injection cable", "20 ft, supply to tee"]
  ],
  "power-supplies": [
    ["Output", "12V DC, constant voltage"],
    ["Sizes", "60 W, 150 W, 200 W, 300 W"],
    ["150 W", "Plug-in; feeds controller + about 300 pucks"],
    ["60 W", "Sealed output lead, for injection"],
    ["200 W", "Bare lead, wired inside the controller"],
    ["Receptacle", "Outdoor or garage GFCI"]
  ],
  "hardware": [
    ["Piece length", "42 in (3.5 ft)"],
    ["Profile", "1.5 in wide × 0.75 in tall"],
    ["Holes", "5 per piece, pre-drilled"],
    ["Colours", "Black, white, wicker, brown"],
    ["Packs", "2-pack; white also as a 40-pack (about 140 ft)"],
    ["Screws", "Colour-matched, 5/8 in, box of 100"]
  ]
};

/** One line per shelf for product meta descriptions. */
export const SHELF_META_LINE: Record<string, string> = {
  lights: "12V RGBW pucks, IP68, tested to −40 °C, five to a strand",
  controllers: "WLED WiFi control on 2.4 GHz, scenes stored on the controller",
  connectors: "sealed 12V jumper and tee hardware for soffit track runs",
  "power-supplies": "12V constant-voltage supply for track lighting runs",
  hardware: "42 in aluminum soffit track and colour-matched fasteners"
};
