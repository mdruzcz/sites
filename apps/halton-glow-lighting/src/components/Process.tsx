const steps = [
  {
    number: "01",
    title: "Private Design Consultation",
    desc: "We visit your home, confirm every measurement, and design a layout that frames your home's best architectural features.",
  },
  {
    number: "02",
    title: "Color Match",
    desc: "During the visit we color-match the track to your soffit and fascia so the system disappears by daylight.",
  },
  {
    number: "03",
    title: "Professional Installation",
    desc: "Our certified team installs the tracks, lights, Wi-Fi controller and power supplies — then pairs everything with your phone.",
  },
];

export function Process() {
  return (
    <section
      id="how"
      className="relative py-20 lg:py-28"
      style={{ backgroundColor: "var(--night)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p
            className="text-xs font-bold uppercase tracking-[0.25em] mb-3"
            style={{ color: "var(--gold-bright)" }}
          >
            How It Works
          </p>
          <h2 className="font-display text-4xl lg:text-5xl font-semibold text-white mb-4 leading-tight">
            A considered process,{" "}
            <span className="text-gradient-gold">handled for you.</span>
          </h2>
          <p className="text-lg text-white/65">
            From the first walk-through to the final app pairing, every detail
            is looked after for you.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-8 relative">
          <div
            className="hidden md:block absolute top-12 left-[16%] right-[16%] h-px"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(217,192,141,0.4), transparent)",
            }}
            aria-hidden
          />

          {steps.map((s) => (
            <div
              key={s.number}
              className="relative p-7 rounded-md border text-center md:text-left"
              style={{
                backgroundColor: "rgba(255,255,255,0.03)",
                borderColor: "rgba(255,255,255,0.08)",
              }}
            >
              <div
                className="w-14 h-14 rounded-full mx-auto md:mx-0 mb-5 flex items-center justify-center font-display text-2xl font-semibold relative border"
                style={{
                  borderColor: "var(--gold)",
                  color: "var(--gold)",
                }}
              >
                {s.number}
              </div>
              <h3 className="font-display text-xl font-semibold text-white mb-3">
                {s.title}
              </h3>
              <p className="text-sm text-white/60 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
