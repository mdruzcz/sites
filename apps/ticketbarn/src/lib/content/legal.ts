/**
 * Operator details used by every legal page. Fill in legalEntity and address once the
 * company is set up; while they are empty the pages say "Ticketbarn" and show no address.
 * Set draftForReview to false after a lawyer has signed off to hide the draft banner.
 */
export const LEGAL = {
  brand: "Ticketbarn",
  legalEntity: "",
  address: "",
  province: "Ontario",
  contactEmail: "hello@ticketbarn.ca",
  privacyEmail: "privacy@ticketbarn.ca",
  lastUpdated: "December 17, 2026",
  draftForReview: true,
};

/** The name to use in a sentence: the legal entity when known, otherwise the brand. */
export function operatorName(): string {
  return LEGAL.legalEntity || LEGAL.brand;
}
