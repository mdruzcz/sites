import { reviews, reviewsUrl } from "@/content/reviews";
import { StarIcon } from "./icons";

/** Real customer reviews near the top of the homepage. Renders nothing until reviews are added. */
export function ReviewsStrip() {
  if (!reviews.length) return null;
  const shown = reviews.slice(0, 3);
  return (
    <section className="bg-[var(--paper)]" aria-labelledby="reviews-strip-title">
      <div className="shell py-12 md:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="reviews-strip-title" className="font-display h3-fluid">
            Kind words from <span className="font-accent text-[var(--candy-deep)]">our neighbours</span>
          </h2>
          {reviewsUrl && (
            <a href={reviewsUrl} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm">Read all reviews</a>
          )}
        </div>
        <div className="mt-6 -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
          {shown.map((r, i) => (
            <figure key={`${r.name}-${i}`} className="card flex w-[85%] shrink-0 snap-start flex-col p-5 md:w-auto">
              <span className="flex text-[var(--gold-deep)]" aria-label={`${r.rating} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((n) => <StarIcon key={n} className="w-4 h-4" filled={n <= r.rating} />)}
              </span>
              <blockquote className="mt-3 flex-1 text-[0.95rem] leading-relaxed text-[var(--ink-soft)]">&ldquo;{r.quote}&rdquo;</blockquote>
              <figcaption className="mt-4 text-xs">
                <span className="block font-bold text-[var(--ink)]">{r.name}</span>
                <span className="text-[var(--ink-soft)]">
                  {[r.location, r.service].filter(Boolean).join(" · ")}
                  {r.url ? <> · <a href={r.url} target="_blank" rel="noopener noreferrer" className="underline">{r.source}</a></> : <> · {r.source}</>}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
