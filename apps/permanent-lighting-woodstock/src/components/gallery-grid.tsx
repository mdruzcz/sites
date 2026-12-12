"use client";

import { useRef, useState } from "react";
import Image from "next/image";

export type GalleryItem = { key: string; src: string; width: number; height: number; blur: string; alt: string; caption?: string; tags?: string[] };

/** Filterable photo grid with a native <dialog> lightbox. */
export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const tags = ["All", ...Array.from(new Set(items.flatMap((i) => i.tags ?? [])))];
  const [tag, setTag] = useState("All");
  const [current, setCurrent] = useState<GalleryItem | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const shown = tag === "All" ? items : items.filter((i) => i.tags?.includes(tag));

  function open(item: GalleryItem) {
    setCurrent(item);
    dialogRef.current?.showModal();
  }

  return (
    <>
      <div className="flex flex-wrap gap-2.5" role="group" aria-label="Filter photos">
        {tags.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTag(t)}
            aria-pressed={t === tag}
            className="inline-flex min-h-[44px] items-center rounded-full border px-4 text-sm font-semibold"
            style={t === tag ? { background: "var(--accent)", borderColor: "var(--accent)", color: "var(--on-accent)" } : { borderColor: "var(--line)" }}
          >
            {t}
          </button>
        ))}
      </div>

      <ul className="mt-8 columns-1 gap-4 sm:columns-2 lg:columns-3 [&>li]:mb-4 [&>li]:break-inside-avoid">
        {shown.map((item) => (
          <li key={item.key}>
            <button type="button" onClick={() => open(item)} className="group block w-full overflow-hidden rounded-[var(--radius)] border border-[var(--line)] bg-[var(--card)] text-left">
              <Image
                src={item.src}
                alt={item.alt}
                width={item.width}
                height={item.height}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                placeholder="blur"
                blurDataURL={item.blur}
                quality={70}
                className="h-auto w-full transition-transform duration-700 group-hover:scale-[1.03]"
              />
              {item.caption && <span className="block px-4 py-3 text-sm font-semibold">{item.caption}</span>}
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        onClick={(e) => e.target === dialogRef.current && dialogRef.current?.close()}
        onClose={() => setCurrent(null)}
        className="m-auto max-h-[92vh] w-[min(1100px,94vw)] overflow-hidden rounded-[18px] bg-black p-0 text-white backdrop:bg-black/85"
        aria-label="Photo"
      >
        {current && (
          <figure>
            <Image src={current.src} alt={current.alt} width={current.width} height={current.height} sizes="94vw" quality={75} className="max-h-[80vh] w-full object-contain" />
            <figcaption className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
              <span>{current.caption ?? current.alt}</span>
              <button type="button" onClick={() => dialogRef.current?.close()} className="inline-flex min-h-[44px] items-center rounded-full border border-white/30 px-4 font-semibold">
                Close
              </button>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  );
}
