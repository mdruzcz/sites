/**
 * Verified customer reviews shown near the top of the homepage (ReviewsStrip).
 *
 * Only paste reviews that are real and public (e.g. copied from the Google
 * Business Profile), with the reviewer's name as it appears there. The strip
 * stays hidden while this list is empty.
 *
 * Note: the older Testimonials section further down the page was written
 * during the site rebuild and is not confirmed as verbatim customer reviews,
 * so it is deliberately not reused here.
 */
export type Review = {
  name: string;
  /** e.g. "Ancaster" */
  location?: string;
  /** 1 to 5 */
  rating: number;
  quote: string;
  /** e.g. "Google" */
  source: string;
  /** Link to the public review, if there is one. */
  url?: string;
  /** e.g. "Classic lights", "Permanent LED" */
  service?: string;
};

export const reviews: Review[] = [];

/** Public link to all reviews (e.g. the Google Business Profile). Empty hides the link. */
export const reviewsUrl = "";
