"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";

/**
 * Christmas scratch card. Scratch the foil with a mouse or finger to reveal a
 * discount on complete kits. The prize comes from POST /api/promo/scratch, which
 * rolls it once and locks it in a signed cookie; checkout applies it on its own.
 * Hidden once the promo ends (the API answers active: false).
 */
type State = { phase: "loading" | "hidden" | "ready" | "revealed"; pct: number | null; endsLabel?: string };

const CLEAR_TO_REVEAL = 0.45;

export type ScratchPhase = State["phase"];

export function ScratchCard({
  className = "",
  compact = false,
  variant = "card",
  onPhase,
}: {
  className?: string;
  compact?: boolean;
  /** "popup": no frame or footer link; the popup supplies both. */
  variant?: "card" | "popup";
  /** Tells a wrapper (the popup) when the card is hidden, ready or revealed. */
  onPhase?: (phase: ScratchPhase, pct: number | null) => void;
}) {
  const [s, setS] = useState<State>({ phase: "loading", pct: null });

  useEffect(() => {
    onPhase?.(s.phase, s.pct);
  }, [s.phase, s.pct, onPhase]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const drawing = useRef(false);
  const claimed = useRef<Promise<void> | null>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const moves = useRef(0);

  useEffect(() => {
    fetch("/api/promo/scratch")
      .then((r) => r.json())
      .then((j: { active?: boolean; pct?: number | null; endsLabel?: string }) => {
        if (!j.active) return setS({ phase: "hidden", pct: null });
        setS(typeof j.pct === "number" ? { phase: "revealed", pct: j.pct, endsLabel: j.endsLabel } : { phase: "ready", pct: null, endsLabel: j.endsLabel });
      })
      .catch(() => setS({ phase: "hidden", pct: null }));
  }, []);

  // Paint the foil once the card is ready.
  useEffect(() => {
    if (s.phase !== "ready") return;
    const c = canvasRef.current;
    const wrap = wrapRef.current;
    if (!c || !wrap) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { width, height } = wrap.getBoundingClientRect();
    c.width = Math.round(width * dpr);
    c.height = Math.round(height * dpr);
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    const g = ctx.createLinearGradient(0, 0, width, height);
    g.addColorStop(0, "#d4d4d8");
    g.addColorStop(0.45, "#f4f4f5");
    g.addColorStop(0.55, "#a1a1aa");
    g.addColorStop(1, "#e4e4e7");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    // Sparkle flecks so it reads as foil.
    for (let i = 0; i < 140; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.7})`;
      ctx.fillRect(Math.random() * width, Math.random() * height, 1.5, 1.5);
    }
    ctx.fillStyle = "#3f3f46";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${compact ? 15 : 18}px system-ui, sans-serif`;
    ctx.fillText("SCRATCH HERE", width / 2, height / 2 - 10);
    ctx.font = `500 ${compact ? 12 : 13}px system-ui, sans-serif`;
    ctx.fillText("with your mouse or finger", width / 2, height / 2 + 12);
    ctx.globalCompositeOperation = "destination-out";
  }, [s.phase, compact]);

  const claim = useCallback(() => {
    if (!claimed.current) {
      claimed.current = fetch("/api/promo/scratch", { method: "POST" })
        .then((r) => r.json())
        .then((j: { active?: boolean; pct?: number | null; endsLabel?: string }) => {
          if (!j.active || typeof j.pct !== "number") return setS({ phase: "hidden", pct: null });
          setS((prev) => ({ ...prev, pct: j.pct ?? null, endsLabel: j.endsLabel ?? prev.endsLabel }));
        })
        .catch(() => {});
    }
    return claimed.current;
  }, []);

  const reveal = useCallback(async () => {
    await claim();
    setS((prev) => (prev.pct != null ? { ...prev, phase: "revealed" } : prev));
  }, [claim]);

  function point(e: React.PointerEvent<HTMLCanvasElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function scratch(p: { x: number; y: number }) {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.lineWidth = compact ? 30 : 38;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    const from = last.current ?? p;
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last.current = p;
    if (++moves.current % 12 === 0) checkCleared();
  }

  function checkCleared() {
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const { data } = ctx.getImageData(0, 0, c.width, c.height);
    let clear = 0;
    let n = 0;
    for (let i = 3; i < data.length; i += 4 * 16) {
      n++;
      if (data[i] < 40) clear++;
    }
    if (n && clear / n >= CLEAR_TO_REVEAL) void reveal();
  }

  if (s.phase === "hidden" || s.phase === "loading") return null;
  const ends = s.endsLabel ?? "December 31";

  if (variant === "popup") {
    return (
      <div className={className}>
        <div ref={wrapRef} className="relative h-32 select-none overflow-hidden rounded-xl border-2 border-dashed border-amber-300 bg-gradient-to-br from-amber-50 via-white to-red-50">
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            {s.pct != null ? (
              <>
                <p className="text-5xl font-extrabold leading-none text-red-700">{s.pct}% OFF</p>
                <p className="mt-1.5 text-sm font-medium text-emerald-800">any complete permanent lighting kit</p>
              </>
            ) : (
              <p className="text-sm text-slate-400">…</p>
            )}
          </div>
          {s.phase === "ready" && (
            <canvas
              ref={canvasRef}
              className="absolute inset-0 h-full w-full cursor-grab touch-none"
              onPointerDown={(e) => {
                drawing.current = true;
                last.current = null;
                e.currentTarget.setPointerCapture(e.pointerId);
                void claim();
                scratch(point(e));
              }}
              onPointerMove={(e) => drawing.current && scratch(point(e))}
              onPointerUp={() => {
                drawing.current = false;
                last.current = null;
                checkCleared();
              }}
              onPointerCancel={() => {
                drawing.current = false;
                last.current = null;
              }}
            />
          )}
        </div>
        {s.phase === "ready" ? (
          <button type="button" onClick={() => void reveal()} className="mt-2 text-xs font-medium text-slate-500 underline underline-offset-2 hover:text-slate-700">
            Can&rsquo;t scratch? Reveal my discount
          </button>
        ) : (
          <p className="mt-2 text-xs text-slate-600">Locked in on this device until {ends}. Taken off automatically at checkout.</p>
        )}
      </div>
    );
  }

  return (
    <section
      aria-label="Christmas scratch card"
      className={`overflow-hidden rounded-2xl border border-red-200 bg-gradient-to-br from-red-700 via-red-600 to-emerald-700 p-[2px] shadow-lg ${className}`}
    >
      <div className="rounded-[14px] bg-white/95 px-4 py-4 sm:px-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-red-700">🎄 Christmas Scratch &amp; Save</p>
          <p className="text-[11px] text-slate-500">Ends {ends}</p>
        </div>
        <p className="mt-1 text-sm text-slate-700">
          {s.phase === "revealed" ? "Your Christmas savings are locked in." : "Scratch the card to reveal your discount on any complete kit."}
        </p>

        <div ref={wrapRef} className={`relative mt-3 select-none overflow-hidden rounded-xl border border-dashed border-red-300 bg-gradient-to-br from-amber-50 to-red-50 ${compact ? "h-24" : "h-28"}`}>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            {s.pct != null ? (
              <>
                <p className={`font-extrabold leading-none text-red-700 ${compact ? "text-3xl" : "text-4xl"}`}>{s.pct}% OFF</p>
                <p className="mt-1 text-xs font-medium text-emerald-800">any complete permanent lighting kit</p>
              </>
            ) : (
              <p className="text-sm text-slate-400">…</p>
            )}
          </div>
          {s.phase === "ready" && (
            <canvas
              ref={canvasRef}
              className="absolute inset-0 h-full w-full cursor-grab touch-none transition-opacity duration-500"
              onPointerDown={(e) => {
                drawing.current = true;
                last.current = null;
                e.currentTarget.setPointerCapture(e.pointerId);
                void claim();
                scratch(point(e));
              }}
              onPointerMove={(e) => drawing.current && scratch(point(e))}
              onPointerUp={() => {
                drawing.current = false;
                last.current = null;
                checkCleared();
              }}
              onPointerCancel={() => {
                drawing.current = false;
                last.current = null;
              }}
            />
          )}
        </div>

        {s.phase === "ready" ? (
          <button type="button" onClick={() => void reveal()} className="mt-2 text-xs font-medium text-slate-500 underline underline-offset-2 hover:text-slate-700">
            Can&rsquo;t scratch? Reveal my discount
          </button>
        ) : (
          <p className="mt-2 text-xs text-slate-600">
            Taken off automatically at checkout, plus free shipping anywhere in Canada.{" "}
            <Link href="/diy-kits" className="font-semibold text-red-700 underline underline-offset-2">
              Shop kits
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}
