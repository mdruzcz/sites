import { reviews } from "@/content/reviews";
import { StarIcon } from "./icons";

/**
 * Verified reviews from src/content/reviews.ts.
 * Renders nothing at all while that list is empty.
 */
export function Reviews() {
  if (reviews.length === 0) return null;

  return (
    <section
      id="reviews"
      className="relative py-20 lg:py-28"
      style={{ backgroundColor: "var(--midnight)" }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="eyebrow mb-4">From our clients</p>
          <h2 className="font-display text-4xl lg:text-5xl font-semibold text-white leading-tight">
            In their <span className="text-gradient-gold">own words.</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.map((r, i) => (
            <figure
              key={`${r.author}-${i}`}
              className="flex flex-col p-7 rounded-sm border"
              style={{ backgroundColor: "rgba(255,255,255,0.025)", borderColor: "var(--hairline)" }}
            >
              {r.rating && (
                <div className="flex gap-0.5 mb-4 text-[var(--gold)]" role="img" aria-label={`${r.rating} out of 5 stars`}>
                  {Array.from({ length: r.rating }).map((_, s) => (
                    <StarIcon key={s} className="w-4 h-4 fill-current" />
                  ))}
                </div>
              )}
              <blockquote className="font-display text-xl text-white/90 leading-snug mb-6 flex-1">
                &ldquo;{r.text}&rdquo;
              </blockquote>
              <figcaption className="text-sm">
                <p className="font-semibold text-white">{r.author}</p>
                <p className="text-white/70">
                  {[r.location, r.source].filter(Boolean).join(" · ")}
                  {r.url && (
                    <>
                      {" · "}
                      <a href={r.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">
                        View review
                      </a>
                    </>
                  )}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
