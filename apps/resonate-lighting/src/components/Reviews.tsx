import reviewsData from "@/content/reviews.json";
import { SectionHeader } from "./SectionHeader";

/**
 * Real customer reviews only. Add entries to src/content/reviews.json, each one
 * copied from a review the customer actually posted (Google, Facebook, email
 * with permission). While the file is empty this section renders nothing.
 */
export type Review = {
  name: string;
  text: string;
  location?: string;
  /** Where it was posted, e.g. "Google". */
  source?: string;
  url?: string;
  /** 1-5, only if the source shows a star rating. */
  rating?: number;
};

const reviews = reviewsData as Review[];

export function Reviews() {
  const list = reviews.filter((r) => r.name?.trim() && r.text?.trim());
  if (!list.length) return null;

  return (
    <section className="py-16 sm:py-24 bg-ink border-t border-soft">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader eyebrow="From the crowd" title="What people say after the first show." />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {list.map((r) => (
            <figure key={`${r.name}-${r.text.slice(0, 24)}`} className="card p-6 flex flex-col">
              {r.rating ? (
                <p className="text-resonant mb-3" aria-label={`${r.rating} out of 5 stars`}>
                  {"★".repeat(Math.max(0, Math.min(5, Math.round(r.rating))))}
                </p>
              ) : null}
              <blockquote className="text-muted-strong leading-relaxed flex-1">&ldquo;{r.text}&rdquo;</blockquote>
              <figcaption className="mt-4 text-sm">
                <span className="text-white font-semibold">{r.name}</span>
                {r.location ? <span className="text-muted"> · {r.location}</span> : null}
                {r.source ? (
                  <span className="text-muted">
                    {" "}
                    ·{" "}
                    {r.url ? (
                      <a href={r.url} className="text-cool hover:underline" rel="noopener" target="_blank">
                        {r.source}
                      </a>
                    ) : (
                      r.source
                    )}
                  </span>
                ) : null}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
