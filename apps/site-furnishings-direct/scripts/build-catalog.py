"""Builds src/content/catalog.json products from the Barco research file.

Usage: python -I scripts/build-catalog.py <path-to-barco-research/products.json>
Specs come from the research file; the wording in EXTRA is ours. Categories, settings and
resources live in their own hand-edited JSON files.
"""
import json, re, sys, os

SRC = sys.argv[1]
APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(APP, "src", "content", "catalog.json")

# Shown price = Barco "as low as" USD list price x Bank of Canada USD/CAD rate x markup, rounded to $5.
# Rate is the 2026-12-08 daily average. Re-run this script after changing either number.
USD_CAD = 1.4256
MARKUP = 1.25

CAT = {"park-benches": "benches", "picnic-tables": "picnic-tables", "trash-receptacles": "trash-receptacles", "bike-racks": "bike-racks"}

# slug -> our name, short line, two description paragraphs, best-for list, extra tags
EXTRA = {
    "sterling-benches": dict(
        name="Sterling Bench", sku="STERLING",
        short="The classic slatted park bench in recycled plastic, in 4, 6 and 8 ft lengths.",
        desc=["The Sterling is the park bench most people picture: a slatted seat and back, a comfortable recline and a profile that suits any park, trail or campus. It is the most-reviewed bench in the range.",
              "The boards are recycled plastic lumber, so there is nothing to paint, stain or seal, and they shrug off moisture and UV. Choose from three lengths and five board colours."],
        best=["Municipal parks and trails", "Memorial bench programs", "Campuses"]),
    "georgetown-benches": dict(
        name="Georgetown Bench", sku="BN-37",
        short="Contoured recycled plastic slats on decorative cast aluminum frames.",
        desc=["The Georgetown pairs a contoured slat seat with scroll-style cast aluminum end frames for a heritage look that suits main streets, cemeteries and town squares.",
              "Frames are powder coated in black or white and will not rust. The 6 and 8 ft lengths add intermediate armrests, and engraved and bronze-plaque versions are available for memorial programs."],
        best=["Heritage downtowns", "Memorial and donor benches", "Golf courses and gardens"]),
    "cassidy-arched-back-bench": dict(
        name="Cassidy Arched Back Bench", sku="BN-16",
        short="An all-steel slat bench with an arched back, the top seller in the range.",
        desc=["The Cassidy is a heavy all-steel bench with flat steel slats and a graceful arched backrest. At 177 lb and up it stays put, and the powder-coated finish wipes clean.",
              "Leave it freestanding or anchor it through the pre-drilled feet. Add a centre armrest or a bronze plaque, and pair it with the matching Cassidy receptacle for a coordinated streetscape."],
        best=["Streetscapes and plazas", "Transit stops", "Shopping centres"]),
    "supersaver-outdoor-benches": dict(
        name="SuperSaver Outdoor Bench", sku="BN-80",
        short="A value-priced expanded-steel bench with a tough thermoplastic coating.",
        desc=["The SuperSaver is the budget-friendly way to add a lot of seating. The seat and back are expanded steel with a thick thermoplastic coating that stays cooler than bare metal and resists rust, chips and graffiti.",
              "Order it portable, surface mount or in-ground, in 6 or 8 ft lengths and four colours."],
        best=["Sports fields and dugouts", "School yards", "Large park orders on a budget"],
        tags=["value"]),
    "silhouette-benches": dict(
        name="Silhouette Bench", sku="BN-61",
        short="A curved, contoured recycled plastic bench on black steel frames.",
        desc=["The Silhouette has a flowing, contoured profile that is noticeably comfortable to sit in. Recycled plastic boards ride on black powder-coated steel frames.",
              "Pick surface-mount or in-ground frames, three lengths and seven board colours."],
        best=["Parks and gardens", "Hospital and care-home grounds", "Trails and lookouts"]),
    "the-city-series-benches": dict(
        name="City Series Bench", sku="BN-160",
        short="A plastic-coated steel bench with a wider 12 in. seat, in lengths up to 15 ft.",
        desc=["The City Series steps up from the SuperSaver with a wider seat and a glossy, UV-protected coating over diamond-pattern steel. It is built for busy public spaces.",
              "Four lengths from 6 to 15 ft cover everything from a path-side bench to team seating. Matching City Series tables and receptacles are available on request."],
        best=["Arenas and sports complexes", "Transit and school pick-up areas", "Busy urban parks"]),
    "supersaver-commercial-round-picnic-table": dict(
        name="SuperSaver Round Picnic Table", sku="PT-82",
        short="A 46 in. round thermoplastic-coated steel table with attached seats and an umbrella hole.",
        desc=["A round table keeps a group facing each other, and this one does it at a value price. The top and curved seats are thermoplastic-coated steel on a black powder-coated frame.",
              "A 2 in. umbrella hole is standard. Leave it portable or anchor it through the pre-drilled frame."],
        best=["Patios and food courts", "School lunch areas", "Break areas"],
        tags=["value"]),
    "hex-table": dict(
        name="Hex Picnic Table", sku="PT-54",
        short="A six-sided recycled plastic table with six individual seats.",
        desc=["Six seats around a hexagonal top make this the most social table in the range. Top, seats and frame are all recycled plastic lumber, so the whole table is maintenance free.",
              "Mix nine top-and-seat colours with six frame colours. The umbrella hole takes a 1.5 in. pole, and a wheelchair-accessible version is available."],
        best=["Parks and playgrounds", "Campus quads", "Community centres"]),
    "barcoboard-square-picnic-tables": dict(
        name="BarcoBoard Square Picnic Table", sku="PT-07",
        short="A 4 ft square table with four benches that seats up to eight.",
        desc=["Four benches around a square top seat up to eight people without anyone climbing over a rail. BarcoBoard boards are injection-moulded polypropylene with a wood-grain texture: lighter than recycled lumber and just as low maintenance.",
              "The steel tube frame is e-coated and then powder coated. An umbrella hole is standard, and a matching wheelchair-accessible table is available."],
        best=["Picnic shelters", "Restaurant patios", "Employee break areas"]),
    "barcoboard-walk-thru-tables": dict(
        name="BarcoBoard Walk-Thru Picnic Table", sku="PT-12",
        short="A rectangular table with a walk-through frame, so nobody steps over a rail.",
        desc=["The walk-through frame leaves the ends of the benches open, so guests walk in and sit down instead of climbing over a brace. It is a small change that older visitors and anyone carrying a tray will notice.",
              "Wood-grain BarcoBoard boards sit on a black recycled plastic frame. Available in 6 and 8 ft lengths, with a wheelchair-accessible version."],
        best=["Campgrounds", "Parks and beaches", "Seniors' communities"]),
    "supersaver-commercial-rectangular-picnic-tables": dict(
        name="SuperSaver Rectangular Picnic Table", sku="PT-80",
        short="The classic expanded-steel picnic table in 6 and 8 ft lengths.",
        desc=["The picnic table you see at schools and parks everywhere: an expanded-steel top and two attached benches under a thick thermoplastic coating that drains instantly and wipes clean.",
              "The 6 ft table seats six and the 8 ft seats eight. An umbrella hole is standard, and the frame is pre-drilled for surface mounting."],
        best=["Schools", "Municipal parks", "Rest areas"],
        tags=["value"]),
    "cassidy-receptacles": dict(
        name="Cassidy 32 Gallon Receptacle", sku="WR-15",
        short="A steel-slat street receptacle with a flat or rain bonnet lid.",
        desc=["The Cassidy receptacle is the matching partner to the Cassidy bench: vertical flat steel slats, a powder-coated finish and enough weight to stay put on a busy street.",
              "Choose a flat lid or a rain bonnet lid. A rigid liner is included and the lid is tethered by a security cable."],
        best=["Streetscapes", "Building entrances", "Transit stops"]),
    "supersaver-receptacles": dict(
        name="SuperSaver 32 Gallon Receptacle", sku="WR-79",
        short="A thermoplastic-coated expanded-steel receptacle with three lid choices.",
        desc=["A hard-wearing park receptacle at a value price. The expanded-steel body is thermoplastic coated to resist rust and graffiti, and it matches the SuperSaver benches and tables.",
              "Pick a flat lid, a spring-door dome lid or a rain bonnet lid. A liner with handles is included, and surface-mount and in-ground kits are optional."],
        best=["Parks and sports fields", "Schools", "Picnic areas"],
        tags=["value"]),
    "basic-square-receptacles": dict(
        name="Basic Square 42 Gallon Receptacle", sku="WR-12",
        short="A lightweight 42 gallon moulded receptacle for indoor or outdoor use.",
        desc=["The lowest-cost way to add capacity. This square moulded receptacle holds 42 gallons, weighs very little and arrives assembled, so it is in service the day it lands.",
              "Choose a top-load lid, a side-load lid or a side-load lid with a removable ashtray. An internal system holds the bag in place."],
        best=["Events and festivals", "Arenas and concourses", "Campgrounds"],
        tags=["value"]),
    "double-side-load-recycling-container-with-side-access-doors": dict(
        name="Double Side-Load Recycling Station", sku="WR-74",
        short="A two-stream recycled plastic station with side doors for easy emptying.",
        desc=["One cabinet, two streams. Each opening is engraved with its stream name, and staff slide the liners out through side doors instead of lifting them over the top.",
              "It is built from recycled plastic lumber, ships assembled and comes in 66 or 90 gallon total capacity. Frame and panel colours can be mixed, and a custom logo panel is optional."],
        best=["Municipal buildings and parks", "Campuses", "Arenas and community centres"]),
    "recycled-plastic-slat-design-round-receptacles": dict(
        name="Recycled Plastic Slat Round Receptacle", sku="WR-40",
        short="A round slatted receptacle in five sizes from 10 to 55 gallons.",
        desc=["A classic slatted receptacle that matches recycled plastic benches and tables. Five sizes cover everything from a path-side bin to a picnic-shelter workhorse.",
              "A liner and lid are included and it ships assembled. A weather lid and an in-ground post mount are optional."],
        best=["Parks and trails", "Golf courses", "Resorts and campgrounds"]),
    "park-it-bike-racks": dict(
        name="Park-It Wave Bike Rack", sku="BR-01A",
        short="A continuous-loop steel rack for 5 to 11 bikes, shipped assembled.",
        desc=["The Park-It is a one-piece wave rack bent from heavy steel tube and powder coated black. It arrives assembled and is ready to anchor.",
              "Choose 5, 7, 9 or 11-bike sizes with surface-mount flanges or in-ground legs."],
        best=["Schools", "Parks and pools", "Storefronts"]),
    "curve-it-bike-racks": dict(
        name="Curve-It Low-Profile Bike Rack", sku="BR-02",
        short="A low wheel-slot rack only 8 in. high, for floors or walls.",
        desc=["Where a tall rack would be in the way, the Curve-It sits just 8 inches high. Bikes roll a wheel into each slot, and the galvanized finish suits indoor bike rooms as well as outdoor use.",
              "Available for 3, 4 or 6 bikes, with pre-drilled rails for floor or wall mounting."],
        best=["Condo and office bike rooms", "Parkades", "Tight sidewalks"]),
    "traditional-powder-coated-bike-racks": dict(
        name="Traditional Grid Bike Rack", sku="BR-06",
        short="The classic school-yard grid rack, single or double sided, for up to 18 bikes.",
        desc=["The grid rack generations of students have used: a steel tube frame with welded crossbars and a black powder-coat finish.",
              "Single-sided racks hold 5 or 9 bikes and double-sided racks hold 10 or 18. Leave it freestanding so it can be moved, or anchor it through the pre-drilled holes."],
        best=["Elementary and secondary schools", "Recreation centres", "Events"]),
    "simple-recycled-plastic-bike-racks": dict(
        name="Recycled Plastic Bike Rack", sku="BR-11",
        short="A slotted recycled plastic rack that is gentle on bike finishes.",
        desc=["Made from recycled plastic lumber, this slotted rack will not rust or need paint, and its plastic contact surfaces are kinder to bike finishes than bare metal.",
              "It is freestanding, so it can go on grass, gravel or pavement. Sizes hold 3 to 10 bikes and there are six colours."],
        best=["Parks and trailheads", "Campgrounds", "Daycares and community gardens"]),
}

MATERIAL = {
    "Recycled Plastic": "Recycled plastic lumber",
    "Plastic Coated Steel": "Thermoplastic-coated steel on a powder-coated steel frame",
    "Plastic": "BarcoBoard moulded polypropylene boards",
}
DROP = re.compile(r"3D configurator|page lists|leave fasteners|Made in USA|made in USA", re.I)


def price_from(text):
    usd = float(re.search(r"([0-9][0-9,]*\.[0-9][0-9])", text).group(1).replace(",", ""))
    return int(round(usd * USD_CAD * MARKUP / 5) * 5)


def clean(t):
    t = t.replace("™", "").replace("®", "").replace("aluminium", "aluminum")
    return re.sub(r"\s+", " ", t).strip()


def guarantee(badges):
    for b in badges:
        m = re.match(r"(\d+) Years Guaranteed Against (\w+)", b)
        if m:
            return f"{m.group(1)}-year manufacturer guarantee against {m.group(2).lower()}"
    return None


src = json.load(open(SRC, encoding="utf-8"))
products, rank = [], {}
for p in src["products"]:
    e = EXTRA[p["slug"]]
    cat = CAT[p["category"]]
    rank[cat] = rank.get(cat, 0) + 1
    s, badges = p["specs"], p["badges"]
    tags = list(e.get("tags", []))
    if "Best Seller" in badges or rank[cat] <= 2:
        tags.append("best-seller")
    if "Quick Ship" in badges:
        tags.append("quick-ship")
    if "Eco Friendly" in badges:
        tags.append("eco")
    if "Ships Assembled" in badges:
        tags.append("ships-assembled")
    opts = [f"{k.replace('Color', 'colour').capitalize() if 'Color' in k else k}: {', '.join(v)}" for k, v in (s.get("other_options") or {}).items() if k not in ("Mount Type",)]
    w = s.get("weight_lb")
    material = MATERIAL.get(s["material"], s["material"])
    if p["slug"] == "georgetown-benches":
        material = "Recycled plastic slats on powder-coated cast aluminum frames"
    if p["slug"] == "silhouette-benches":
        material = "Recycled plastic boards on powder-coated steel frames"
    if p["slug"] == "barcoboard-walk-thru-tables":
        material = "BarcoBoard moulded polypropylene boards on a recycled plastic frame"
    if p["slug"] == "barcoboard-square-picnic-tables":
        material = "BarcoBoard moulded polypropylene boards on a powder-coated steel frame"
    if p["slug"] == "basic-square-receptacles":
        material = "Moulded plastic with recycled content"
    if p["slug"] == "supersaver-receptacles":
        material = "Thermoplastic-coated expanded steel"
    if s["material"] == "Steel":
        material = "Galvanized steel with clear coat" if p["slug"] == "curve-it-bike-racks" else "Powder-coated steel"
    cap = clean(str(s.get("capacity") or ""))
    cap = re.sub(r" \(seat count not stated on page\)", "", cap)
    products.append({
        "slug": p["slug"], "sku": e["sku"], "category": cat, "name": e["name"], "rank": rank[cat],
        "short": e["short"], "material": material,
        "sizes": [clean(d) for d in s.get("dimensions_overall") or []],
        "weight": (f"{w} lb".replace("-", " to ") if w else None),
        "capacity": cap or None,
        "mounting": [clean(m).split(" (")[0].replace("Inground", "In-ground").replace("Surface Mount", "Surface mount") for m in s.get("mounting_options") or []],
        "colours": s.get("colours_available") or [],
        "options": opts,
        "features": [clean(f) for f in p["features"] if not DROP.search(f)][:6],
        "description": e["desc"], "bestFor": e["best"],
        "guarantee": guarantee(badges), "tags": tags,
        "priceFrom": price_from(p["price_text"]),
        "sourceUrl": p["url"],
    })

json.dump({"products": products}, open(OUT, "w", encoding="utf-8"), indent=2, ensure_ascii=False)
print(len(products), "products ->", OUT)
