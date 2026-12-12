"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

/**
 * Homepage hero visual: one real house photographed in four scenes from the
 * same spot, crossfading on a timer until the visitor taps a scene. No
 * day/night slider here on purpose: the photo library has no matching
 * daytime shot of any of these homes.
 */

export interface Scene {
  label: string;
  sub: string;
  swatch: string;
  photo: { src: string; alt: string; blurDataURL: string };
}

export function SceneSwitcher({ scenes }: { scenes: Scene[] }) {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto || scenes.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % scenes.length), 3200);
    return () => window.clearInterval(id);
  }, [auto, scenes.length]);

  return (
    <div>
      <div className="scene-stage">
        {scenes.map((s, i) => (
          <div key={s.photo.src} className="scene-layer" data-on={i === active} aria-hidden={i !== active}>
            <Image
              src={s.photo.src}
              alt={i === active ? s.photo.alt : ""}
              fill
              priority={i === 0}
              sizes="(max-width: 1024px) 100vw, 50vw"
              placeholder="blur"
              blurDataURL={s.photo.blurDataURL}
              className="object-cover"
            />
          </div>
        ))}
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
        <p className="absolute left-4 bottom-3.5 right-4 text-sm font-bold text-white" aria-live="polite">
          {scenes[active]?.label}: <span className="font-semibold text-white/90">{scenes[active]?.sub}</span>
          <span className="block text-xs font-semibold text-white/85">Same house, same lights. One tap in the app.</span>
        </p>
      </div>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Try a lighting scene">
        {scenes.map((s, i) => (
          <button
            key={s.label}
            type="button"
            className="scene-chip"
            aria-pressed={i === active}
            onClick={() => {
              setAuto(false);
              setActive(i);
            }}
          >
            <span className="scene-swatch" style={{ background: s.swatch }} aria-hidden="true" />
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}
