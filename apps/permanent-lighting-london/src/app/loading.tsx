/** Shimmer skeleton shown while a route segment loads. */
export default function Loading() {
  return (
    <div className="wrap section pt-32" aria-busy="true" aria-label="Loading">
      <div className="skeleton h-4 w-40" />
      <div className="skeleton mt-5 h-12 w-full max-w-2xl" />
      <div className="skeleton mt-3 h-12 w-3/4 max-w-xl" />
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton h-56" />
        ))}
      </div>
    </div>
  );
}
