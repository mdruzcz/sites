"use client";

import { useState } from "react";
import Image from "next/image";

export type SwitchOption = { label: string; note: string; swatch: string; src: string; alt: string; blur: string };

/** Shows one photo at a time with buttons to swap it: same home in other colours, or by day and at dusk. */
export function PhotoSwitch({ options, sizes, aspect = "4 / 3" }: { options: SwitchOption[]; sizes: string; aspect?: string }) {
  const [active, setActive] = useState(0);
  return (
    <div>
      <div className="photo-frame" style={{ aspectRatio: aspect }}>
        {options.map((o, i) => (
          <Image
            key={o.src}
            src={o.src}
            alt={o.alt}
            fill
            sizes={sizes}
            placeholder="blur"
            blurDataURL={o.blur}
            quality={70}
            className="object-cover transition-opacity duration-500"
            style={{ opacity: i === active ? 1 : 0 }}
            aria-hidden={i !== active}
          />
        ))}
        <p className="absolute bottom-3 left-3 rounded-full bg-black/65 px-3.5 py-1.5 text-sm font-semibold text-white" aria-live="polite">
          {options[active].note}
        </p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2.5" role="group" aria-label="Change the photo">
        {options.map((o, i) => (
          <button
            key={o.label}
            type="button"
            onClick={() => setActive(i)}
            aria-pressed={i === active}
            className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full border px-4 text-sm font-semibold transition-colors"
            style={{ borderColor: i === active ? "var(--accent)" : "var(--line)", background: i === active ? "var(--card)" : "transparent" }}
          >
            <span aria-hidden className="h-4 w-4 rounded-full" style={{ background: o.swatch }} />
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
