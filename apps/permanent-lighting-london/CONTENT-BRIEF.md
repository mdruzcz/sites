# Content brief: permanentlightinglondon.ca and permanentlightingwoodstock.ca

Two separate local sites. Each one is the **Forever Lights Certified Contractor and installer**
for its city. They must not read like copies of each other: different angles, different
structure, different examples, different sentences. Canadian spelling (colour, neighbourhood).

## Who the business is

- **Permanent Lighting London**: Forever Lights Certified Contractor and installer for London, Ontario.
- **Permanent Lighting Woodstock**: Forever Lights Certified Contractor and installer for Woodstock, Ontario (Oxford County).
- Forever Lights (foreverlights.ca) is the lighting system. The local site installs it.

## Facts you may state (and nothing beyond them)

Product
- Permanent LED track lighting. A slim aluminum track, colour-matched to the soffit or fascia, is fixed under the roofline. LED points ("pucks") sit in the track, spaced evenly, and point down the wall.
- From the street in daylight the track is hard to see.
- RGBW LEDs: about 16 million colours plus a true warm white.
- 12-volt low-voltage system. It plugs into an existing GFCI-protected outdoor receptacle. No permit is needed for that.
- IP67 weather rating. Rated to work down to -40 C. LEDs rated for 50,000 hours.
- Each LED point draws about 0.3 watts.
- Installs on wood, aluminum and vinyl soffit and fascia.
- Besides rooflines it can go on gables, dormers, garages, covered porches, decks, pergolas, fences, sheds, shops and commercial buildings.

App
- Controlled from the **My Home Lighting** app, free on iPhone and Android. Works over Wi-Fi.
- App features: on/off, brightness, colour, built-in scene presets, schedules and timers, music sync, grouping several controllers or zones.
- Lights can run on a schedule so nobody has to remember to switch them on or off.

Service
- Free, no-obligation quote. Measured on site, or from satellite imagery for a first estimate.
- Most homes are installed in one day. Larger or taller homes can take longer.
- The crew walks the homeowner through the app before leaving.
- Warranty: 5 years on parts, 1 year on workmanship, phone and app support for as long as you own the system.
- Financing: 24 months at 10% APR, on approved credit.
- Quote replies within one business day.

Typical installed prices (estimates, tax extra; the per-foot rate falls as the run gets longer)

| Lit length | Typical installed price |
|---|---|
| 50 ft | $1,665 to $1,998 |
| 75 ft | $1,785 to $2,142 |
| 100 ft | $2,129 to $2,555 |
| 150 ft | $2,841 to $3,409 |
| 200 ft | $3,449 to $4,139 |
| 250 ft | $4,157 to $4,988 |

What "certified" means
- Trained through the Forever Lights installer training program.
- Installs genuine Forever Lights track, LEDs, controllers and power supplies, supplied directly.
- Follows the Forever Lights installation standard: colour-matched track, even spacing, sealed connections, power fed at the right points so the far end is as bright as the near end.
- The warranty is registered with and backed by Forever Lights.

## Do not write

- No testimonials, reviews, star ratings or customer names.
- No counts or history: no "hundreds of homes", "since 2015", "family owned", years in business, staff names or team size.
- No claims about insurance, WSIB, licences, electricians, CSA, UL or ESA.
- No phone numbers, email addresses or street addresses in the copy (the site adds them).
- No prices other than the table above and the financing terms.
- No naming of competitor brands in a negative way. You may mention that DIY kits exist (Forever Lights sells them at foreverlights.ca/kits) and compare honestly.
- No invented local statistics, events or bylaws. Local colour must be well known and true
  (neighbourhood names, nearby towns, the London Knights wearing green and gold, lake-effect snow, and so on).
  Where a rule may apply (condo boards, heritage designation), say "check with" rather than stating a rule.
- No em dashes. No "whether you're ... or ...". No "look no further", "elevate", "transform your home",
  "illuminate your life", "stunning", "seamless". Plain, specific, grade 8 to 10 reading level.
- Do not open a paragraph with a question you then answer. Do not end sections with a slogan.

## Format

Output is JSON matching `Article` in `src/lib/types.ts` (read that file first). Notes:
- `title`: 32 characters or fewer. `metaDescription`: 150 to 160 characters, unique, with the city.
- `answer`: 40 to 60 words, a direct self-contained answer an AI assistant could quote.
- `sections`: 4 to 7 per page, each 1 to 3 paragraphs of 40 to 110 words. Use `bullets` where a list is clearer.
- `faqs`: 3 to 5 per page, each answer 30 to 70 words, not repeated between pages.
- `related`: 3 to 5 paths that exist on the same site (see the page list you were given).
- `photo`: a key from the photo list you were given. Pick one whose subject fits the page.
- Body text may use `**bold**` sparingly. No other markdown, no HTML, no links inside text.
- Straight quotes and apostrophes escaped properly; the file must parse with JSON.parse.
