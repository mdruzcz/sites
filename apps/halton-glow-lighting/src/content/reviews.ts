/**
 * Verified customer reviews ONLY (e.g. copied from the Google Business Profile
 * with the reviewer's public first name + initial). The Reviews section renders
 * nothing while this list is empty — do not add placeholder or sample reviews.
 */
export type Review = {
  author: string; // e.g. "Catherine W."
  location?: string; // e.g. "Oakville"
  text: string;
  rating?: 1 | 2 | 3 | 4 | 5;
  source?: string; // e.g. "Google"
  date?: string; // ISO date, e.g. "2026-10-14"
  url?: string; // link to the public review
};

export const reviews: Review[] = [];
