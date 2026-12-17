"use client";
import Image from "next/image";
import { useEffect, useState } from "react";

interface Photo { id: string; url: string; blur: string; alt: string; width: number; height: number }

export function Gallery({ photos }: { photos: Photo[] }) {
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % photos.length));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + photos.length) % photos.length));
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, photos.length]);

  return (
    <>
      <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {photos.map((p, i) => (
          <li key={p.id} className={i === 0 && photos.length % 3 !== 0 ? "col-span-2 sm:col-span-2 sm:row-span-2" : ""}>
            <button type="button" onClick={() => setOpen(i)} className="group relative block aspect-[16/10] h-full w-full overflow-hidden rounded-xl" aria-label={`Open photo ${i + 1} of ${photos.length}`}>
              <Image src={p.url} alt={p.alt} fill sizes="(max-width: 640px) 50vw, 320px" placeholder={p.blur ? "blur" : "empty"} blurDataURL={p.blur || undefined} className="object-cover transition-transform duration-300 group-hover:scale-105" />
            </button>
          </li>
        ))}
      </ul>
      {open !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={() => setOpen(null)}>
          <div className="relative h-full max-h-[86vh] w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <Image src={photos[open].url} alt={photos[open].alt} fill sizes="100vw" placeholder={photos[open].blur ? "blur" : "empty"} blurDataURL={photos[open].blur || undefined} className="object-contain" />
          </div>
          <button type="button" onClick={() => setOpen(null)} className="absolute right-3 top-3 h-12 w-12 rounded-full bg-white text-2xl font-bold" aria-label="Close photos">×</button>
          {photos.length > 1 && (
            <>
              <button type="button" onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + photos.length) % photos.length); }} className="absolute left-3 top-1/2 h-12 w-12 -translate-y-1/2 rounded-full bg-white text-2xl font-bold" aria-label="Previous photo">‹</button>
              <button type="button" onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % photos.length); }} className="absolute right-3 top-1/2 h-12 w-12 -translate-y-1/2 rounded-full bg-white text-2xl font-bold" aria-label="Next photo">›</button>
            </>
          )}
        </div>
      )}
    </>
  );
}
