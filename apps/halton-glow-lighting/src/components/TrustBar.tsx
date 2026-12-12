import { site } from "@/lib/site";
import { reviews } from "@/content/reviews";
import { StarIcon, ShieldIcon, BoltIcon, CalendarIcon, PhoneIcon } from "./icons";

// The rating tile only appears once real, verified reviews exist in content/reviews.ts.
const rated = reviews.filter((r) => typeof r.rating === "number");
const average = rated.length
  ? (rated.reduce((sum, r) => sum + (r.rating ?? 0), 0) / rated.length).toFixed(1)
  : null;

const items = [
  average
    ? { icon: StarIcon, label: `${average} / 5`, sub: `${rated.length} verified review${rated.length === 1 ? "" : "s"}` }
    : { icon: PhoneIcon, label: site.responseTime, sub: "Typical reply time" },
  { icon: ShieldIcon, label: "Licensed", sub: "& fully insured" },
  { icon: BoltIcon, label: "50,000+ hr", sub: "Commercial-grade LEDs" },
  { icon: CalendarIcon, label: "Lifetime", sub: "Warranty coverage" },
];

export function TrustBar() {
  return (
    <section
      className="relative py-8 border-y"
      style={{ backgroundColor: "var(--night)", borderColor: "var(--hairline)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {items.map((it) => (
            <div key={it.label} className="flex items-center gap-3">
              <div className="w-10 h-10 flex items-center justify-center flex-shrink-0 text-[var(--gold)]">
                <it.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="font-display text-xl font-semibold text-white leading-tight">
                  {it.label}
                </p>
                <p className="text-xs text-white/70">{it.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
