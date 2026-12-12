/**
 * Illumi wordmark, trade edition: an amber end-cap block with one puck in it
 * (a length of track seen end-on), condensed capitals, and "Track Lighting
 * Supply" spaced out beneath. `stacked` is the centred header version; the
 * inline version sits in the mobile bar and the footer.
 */
export function Logo({ className = "", stacked = false, onDark = false }: { className?: string; stacked?: boolean; onDark?: boolean }) {
  const word = onDark ? "text-white" : "text-[var(--color-ink)]";
  const sub = onDark ? "text-[var(--color-accent-bright)]" : "text-[var(--color-gold-text)]";
  const mark = (size: number) => (
    <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" className="shrink-0">
      <rect x="0" y="0" width="24" height="24" fill="#f5a400" />
      <rect x="3" y="15" width="18" height="4" fill="#1b1f24" />
      <circle cx="12" cy="10" r="4.2" fill="#1b1f24" />
      <circle cx="12" cy="10" r="2" fill="#fff4dc" />
    </svg>
  );
  if (stacked) {
    return (
      <span className={`inline-flex flex-col items-center leading-none ${className}`}>
        {mark(26)}
        <span style={{ fontFamily: "var(--font-display)" }} className={`mt-1.5 pl-[0.14em] text-[2.4rem] font-bold uppercase tracking-[0.14em] ${word}`}>ILLUMI</span>
        <span className={`mt-1 pl-[0.32em] text-[0.64rem] font-bold uppercase tracking-[0.32em] ${sub}`}>Track Lighting Supply</span>
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center gap-2 leading-none ${className}`}>
      {mark(26)}
      <span className="flex flex-col">
        <span style={{ fontFamily: "var(--font-display)" }} className={`text-[1.5rem] font-bold uppercase tracking-[0.12em] ${word}`}>ILLUMI</span>
        <span className={`mt-[2px] text-[0.5rem] font-bold uppercase tracking-[0.26em] ${sub}`}>Track Lighting Supply</span>
      </span>
    </span>
  );
}
