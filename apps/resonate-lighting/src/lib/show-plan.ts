// Choices for the short "Plan my show" form (shared by the form and /api/lead).

export const LIGHT_UP = [
  "House roofline / show house",
  "Mega tree",
  "Trees in a yard or park",
  "Storefront or plaza",
  "Restaurant or patio",
  "Main street / BIA",
  "Town square or municipal site",
  "Event venue",
  "Something else",
] as const;

export const SITE_SIZE = [
  "Single storey",
  "Two storey",
  "Large or several rooflines",
  "One commercial frontage",
  "Several buildings or a street",
  "Not sure yet",
] as const;

export const TIMING = ["This season", "Next season", "Within a year", "Just exploring"] as const;

/** Text shown next to the popup's consent box, stored with the signup as the consent record. */
export const CHECKLIST_CONSENT_TEXT =
  "Yes, email me Resonate Lighting news about new kits, looks and show-season planning. I can unsubscribe at any time.";

/**
 * The show-season build checklist the popup unlocks. Every line comes from
 * what the site already says about planning and installing a kit.
 */
export const BUILD_CHECKLIST = [
  "Night photos of the roofline, tree, frontage or street you want lit.",
  "Rough roofline length (one roofline run covers up to about 30 m / 100 ft) or tree heights.",
  "Where the music comes from: the USB microphone listens to your own sound system.",
  "A spot for the weatherproof controller enclosure, close to AC power.",
  "Your city and target dates, so travel and crew days can be planned.",
  "Seasonal props? Keep the packaging. It is the easiest way to store them.",
] as const;
