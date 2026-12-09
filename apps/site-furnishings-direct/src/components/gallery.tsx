"use client";

import Image from "next/image";
import { useState } from "react";
import type { Img } from "@/lib/content";

/** Product photo with thumbnails. Small source photos are shown at their real size, never stretched. */
export function Gallery({ images, name }: { images: Img[]; name: string }) {
  const [i, setI] = useState(0);
  const img = images[i] ?? images[0];
  if (!img) return null;
  return (
    <div>
      <div className="grid aspect-square place-items-center border border-[var(--line)] bg-white p-4">
        <div className="relative w-full" style={{ maxWidth: img.w, aspectRatio: `${img.w} / ${img.h}` }}>
          <Image key={img.src} src={img.src} alt={`${name}, photo ${i + 1} of ${images.length}`} fill priority={i === 0} quality={75} sizes="(min-width: 1024px) 600px, 92vw" placeholder="blur" blurDataURL={img.blur} className="object-contain" />
        </div>
      </div>
      {images.length > 1 && (
        <ul className="mt-3 flex gap-3">
          {images.map((t, n) => (
            <li key={t.src}>
              <button type="button" onClick={() => setI(n)} aria-label={`Show photo ${n + 1} of ${name}`} aria-pressed={n === i} className={`relative block h-20 w-20 border bg-white ${n === i ? "border-[var(--ink)]" : "border-[var(--line)] hover:border-[var(--muted)]"}`}>
                <Image src={t.src} alt="" aria-hidden fill sizes="80px" quality={60} placeholder="blur" blurDataURL={t.blur} className="object-contain p-1" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
