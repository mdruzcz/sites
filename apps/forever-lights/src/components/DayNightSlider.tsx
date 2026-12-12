'use client';
import { useCallback, useRef, useState } from 'react';
import Image from 'next/image';
import type { Photo } from '@/lib/site';

/**
 * Drag-to-compare: the SAME house (#1742 in both photos, same door, wreath and
 * fence) by day and by night. The two shots were taken from different spots,
 * so each photo is scaled and offset inside a fixed 4:5 frame to line the
 * front door and the upper right window up as closely as the angles allow.
 *
 * Crop maths, in source pixels:
 *  - day   (901 x 1600): full width, shifted up 316 px.
 *  - night (1600 x 901): a 546 px wide window starting at x 548, y 158.
 * Expressed as percentages of the frame (W = width, H = 1.25 W).
 */
const DAY_STYLE: React.CSSProperties = { position: 'absolute', width: '100%', height: 'auto', left: 0, top: '-28.06%', maxWidth: 'none' };
const NIGHT_STYLE: React.CSSProperties = { position: 'absolute', width: '293.04%', height: 'auto', left: '-100.37%', top: '-23.15%', maxWidth: 'none' };

export function DayNightSlider({ day, night, className = '' }: { day: Photo; night: Photo; className?: string }) {
  const [pos, setPos] = useState(50);
  const frameRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const moveTo = useCallback((clientX: number) => {
    const el = frameRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  }, []);

  return (
    <figure className={className}>
      <div
        ref={frameRef}
        className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl bg-dark select-none cursor-ew-resize touch-pan-y shadow-xl shadow-black/20"
        onPointerDown={e => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          moveTo(e.clientX);
        }}
        onPointerMove={e => { if (dragging.current) moveTo(e.clientX); }}
        onPointerUp={() => { dragging.current = false; }}
        onPointerCancel={() => { dragging.current = false; }}
      >
        {/* Night underneath, day on top clipped to the left of the handle. */}
        <Image
          src={night.src}
          alt={night.alt}
          width={night.width}
          height={night.height}
          sizes="(max-width: 1024px) 270vw, 120vw"
          placeholder="blur"
          blurDataURL={night.blurDataURL}
          draggable={false}
          style={NIGHT_STYLE}
        />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Image
            src={day.src}
            alt={day.alt}
            width={day.width}
            height={day.height}
            sizes="(max-width: 1024px) 92vw, 40vw"
            placeholder="blur"
            blurDataURL={day.blurDataURL}
            draggable={false}
            style={DAY_STYLE}
          />
        </div>

        <span className="absolute top-3 left-3 rounded-full bg-white/90 text-ink text-xs font-semibold px-3 py-1.5 pointer-events-none">By day</span>
        <span className="absolute top-3 right-3 rounded-full bg-ink text-white text-xs font-semibold px-3 py-1.5 pointer-events-none">By night</span>

        {/* Handle */}
        <div className="absolute inset-y-0 pointer-events-none" style={{ left: `${pos}%` }} aria-hidden="true">
          <div className="absolute inset-y-0 -translate-x-1/2 w-[3px] bg-white shadow-[0_0_8px_rgba(0,0,0,0.45)]" />
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-accent text-ink shadow-lg flex items-center justify-center">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 6-6 6 6 6M15 6l6 6-6 6" /></svg>
          </div>
        </div>

        {/* Keyboard + screen reader control. Visually hidden; focus shows a ring on the frame. */}
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(pos)}
          onChange={e => setPos(Number(e.target.value))}
          aria-label="Compare the same home by day and by night"
          aria-valuetext={`${Math.round(pos)}% daytime photo showing`}
          className="peer absolute inset-0 w-full h-full opacity-0 pointer-events-none"
        />
        <div className="pointer-events-none absolute inset-0 rounded-3xl ring-4 ring-accent opacity-0 peer-focus-visible:opacity-100" aria-hidden="true" />
      </div>
      <figcaption className="mt-3 text-sm text-muted text-center">
        Same home, same track. Drag to switch from day to night.
      </figcaption>
    </figure>
  );
}
