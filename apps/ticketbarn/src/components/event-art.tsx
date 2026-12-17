/*
 * Generated cover art, used whenever an event has no uploaded photo. Decorative only.
 * Every theme is a night scene with lights. The keys are stored on events, so they never change:
 * "barn" draws a main street with string lights, "winter" a lantern-lit trail, "night" a light show
 * with mega trees, "meadow" a skating pond under lights. All coordinates are whole numbers so the
 * server and the browser render the same markup.
 */
type Theme = { label: string; sky: [string, string]; ground: string; glow: string; glow2: string };

const THEMES: Record<string, Theme> = {
  barn: { label: "Main street lights", sky: ["#0b1324", "#3b2a5c"], ground: "#e9eef7", glow: "#f5b83d", glow2: "#ff7a59" },
  winter: { label: "Light trail", sky: ["#08132b", "#28477f"], ground: "#e8f0fb", glow: "#ffe08a", glow2: "#9fd3ff" },
  night: { label: "Light show", sky: ["#0d0a26", "#4b2475"], ground: "#120d2b", glow: "#7cf0c5", glow2: "#ff6fb5" },
  meadow: { label: "Skating under the lights", sky: ["#0f1d3d", "#5574a8"], ground: "#cfe2f6", glow: "#f5b83d", glow2: "#ffffff" },
};
export const THEME_NAMES = Object.keys(THEMES);
export const THEME_LABELS: Record<string, string> = Object.fromEntries(Object.entries(THEMES).map(([k, v]) => [k, v.label]));

/** A swag of string lights from x0 to x1, sagging by `sag`. */
function Swag({ x0, x1, y, sag, n, colors }: { x0: number; x1: number; y: number; sag: number; n: number; colors: string[] }) {
  const mid = Math.round((x0 + x1) / 2);
  const bulbs = Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / (n + 1);
    const bx = Math.round((1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * mid + t * t * x1);
    const by = Math.round((1 - t) * (1 - t) * y + 2 * t * (1 - t) * (y + sag * 2) + t * t * y) + 6;
    return { bx, by, c: colors[i % colors.length] };
  });
  return (
    <g>
      <path d={`M${x0} ${y} Q${mid} ${y + sag * 2} ${x1} ${y}`} fill="none" stroke="#1b1b1b" strokeWidth="2" opacity="0.6" />
      {bulbs.map((b, i) => (
        <g key={i}>
          <circle cx={b.bx} cy={b.by} r="11" fill={b.c} opacity="0.25" />
          <ellipse cx={b.bx} cy={b.by} rx="4" ry="6" fill={b.c} />
        </g>
      ))}
    </g>
  );
}

function Stars({ count = 44 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <circle key={i} cx={(i * 197) % 800} cy={(i * 89) % 230} r={i % 5 === 0 ? 2 : 1.1} fill="#fff" opacity={0.45 + (i % 4) * 0.12} />
      ))}
    </>
  );
}

/** A cone of lights, like a mega tree. */
function MegaTree({ x, base, h, w, color }: { x: number; base: number; h: number; w: number; color: string }) {
  const strands = 9;
  return (
    <g>
      <path d={`M${x} ${base - h} L${x - w} ${base} L${x + w} ${base} Z`} fill={color} opacity="0.18" />
      {Array.from({ length: strands }, (_, i) => {
        const bx = Math.round(x - w + (2 * w * i) / (strands - 1));
        return <line key={i} x1={x} y1={base - h} x2={bx} y2={base} stroke={color} strokeWidth="3" strokeLinecap="round" strokeDasharray="2 7" />;
      })}
      <circle cx={x} cy={base - h - 6} r="8" fill="#fff6d6" />
      <circle cx={x} cy={base - h - 6} r="18" fill={color} opacity="0.25" />
    </g>
  );
}

function Pine({ x, base, h, color = "#06101f" }: { x: number; base: number; h: number; color?: string }) {
  const w = Math.round(h * 0.38);
  return <path d={`M${x} ${base - h} L${x - w} ${base} L${x + w} ${base} Z`} fill={color} />;
}

export function EventArt({ theme, className }: { theme: string; className?: string }) {
  const key = THEMES[theme] ? theme : "barn";
  const t = THEMES[key];
  const id = `sky-${key}`;
  return (
    <svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true" role="presentation">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.sky[0]} />
          <stop offset="1" stopColor={t.sky[1]} />
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill={`url(#${id})`} />
      <Stars />

      {key === "barn" && (
        <g>
          {/* main street: shop fronts with lit windows, lights strung across */}
          <path d="M0 400 H800 V450 H0Z" fill={t.ground} />
          {[
            [0, 170, 150], [150, 210, 120], [270, 150, 140], [410, 200, 130], [540, 160, 150], [690, 190, 110],
          ].map(([x, top, w], i) => (
            <g key={i}>
              <rect x={x} y={top} width={w} height={400 - top} fill="#121a33" />
              <rect x={x + 18} y={top + 30} width={Math.round(w / 2) - 24} height="40" fill={t.glow} opacity="0.75" />
              <rect x={x + Math.round(w / 2) + 6} y={top + 30} width={Math.round(w / 2) - 24} height="40" fill={t.glow} opacity="0.55" />
              <rect x={x + 18} y={330} width={w - 36} height="70" fill={t.glow} opacity="0.85" />
            </g>
          ))}
          <Swag x0={0} x1={400} y={130} sag={30} n={9} colors={[t.glow, t.glow2, "#fff6d6"]} />
          <Swag x0={400} x1={800} y={130} sag={30} n={9} colors={[t.glow2, t.glow, "#fff6d6"]} />
        </g>
      )}

      {key === "winter" && (
        <g>
          {/* a lantern-lit path winding through the trees */}
          <path d="M0 330 Q200 300 400 320 T800 310 V450 H0Z" fill={t.ground} />
          <path d="M330 450 Q380 380 420 340 T470 300" fill="none" stroke="#c9d8ee" strokeWidth="46" strokeLinecap="round" />
          {[[60, 340, 170], [140, 330, 120], [220, 335, 150], [600, 320, 160], [680, 318, 130], [750, 322, 180], [520, 315, 90]].map(([x, b, h], i) => (
            <Pine key={i} x={x} base={b} h={h} />
          ))}
          {[[300, 430], [360, 372], [410, 336], [455, 306], [520, 420], [500, 366], [480, 330]].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="18" fill={t.glow} opacity="0.3" />
              <rect x={x - 6} y={y - 9} width="12" height="16" rx="3" fill={t.glow} />
              <rect x={x - 3} y={y - 14} width="6" height="5" fill="#2a2a2a" />
            </g>
          ))}
          <circle cx="650" cy="90" r="34" fill="#fff6d6" opacity="0.9" />
        </g>
      )}

      {key === "night" && (
        <g>
          {/* a music-synced light show: mega trees and beams */}
          <path d="M0 360 Q200 340 400 355 T800 345 V450 H0Z" fill={t.ground} />
          <path d="M400 360 L180 0 L250 0 Z" fill={t.glow} opacity="0.12" />
          <path d="M400 360 L620 0 L550 0 Z" fill={t.glow2} opacity="0.12" />
          <MegaTree x={210} base={360} h={230} w={80} color={t.glow} />
          <MegaTree x={590} base={360} h={230} w={80} color={t.glow2} />
          <MegaTree x={400} base={360} h={160} w={56} color="#ffe08a" />
          {Array.from({ length: 14 }, (_, i) => (
            <circle key={i} cx={40 + i * 56} cy={392 + (i % 3) * 6} r="16" fill="#05030f" />
          ))}
        </g>
      )}

      {key === "meadow" && (
        <g>
          {/* a pond with skaters under strings of lights */}
          <path d="M0 300 H800 V450 H0Z" fill="#0b1630" />
          <ellipse cx="400" cy="380" rx="360" ry="64" fill={t.ground} />
          <ellipse cx="400" cy="380" rx="300" ry="44" fill="#e9f3ff" opacity="0.6" />
          {[[60, 305, 140], [130, 300, 100], [700, 300, 150], [760, 305, 110]].map(([x, b, h], i) => (
            <Pine key={i} x={x} base={b} h={h} />
          ))}
          <line x1="120" y1="300" x2="120" y2="120" stroke="#1a2340" strokeWidth="6" />
          <line x1="680" y1="300" x2="680" y2="120" stroke="#1a2340" strokeWidth="6" />
          <Swag x0={120} x1={400} y={125} sag={28} n={7} colors={[t.glow, "#ffffff", "#ff7a59"]} />
          <Swag x0={400} x1={680} y={125} sag={28} n={7} colors={["#ff7a59", t.glow, "#ffffff"]} />
          {[[330, 372], [430, 388], [500, 368]].map(([x, y], i) => (
            <g key={i} fill="#0b1324">
              <circle cx={x} cy={y - 34} r="7" />
              <path d={`M${x - 8} ${y - 26} L${x + 8} ${y - 26} L${x + 6} ${y - 4} L${x - 6} ${y - 4} Z`} />
              <path d={`M${x - 4} ${y - 4} L${x - 10} ${y + 8} M${x + 4} ${y - 4} L${x + 10} ${y + 8}`} stroke="#0b1324" strokeWidth="4" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
