/**
 * Catalogue drawings for each product family, drawn as clean front elevations.
 * They stand in for product photos until supplier photography is available:
 * swap a product's `art` for a `photo` field and render next/image instead.
 */

const FRAME = "#2c2f33";
const WOOD = "#a8744a";
const WOOD_D = "#8a5c37";
const PLASTIC = "#7d5e45";
const STEEL = "#3b4046";

function Perf({ id }: { id: string }) {
  return (
    <defs>
      <pattern id={id} width="9" height="9" patternUnits="userSpaceOnUse">
        <rect width="9" height="9" fill={STEEL} />
        <circle cx="4.5" cy="4.5" r="2" fill="#6b737c" />
      </pattern>
    </defs>
  );
}

function Shadow({ cx = 200, w = 150 }: { cx?: number; w?: number }) {
  return <ellipse cx={cx} cy="262" rx={w} ry="9" fill="#000" opacity="0.08" />;
}

const slats = (x: number, y: number, w: number, n: number, h: number, gap: number, fill: string, key: string) =>
  Array.from({ length: n }, (_, i) => <rect key={`${key}${i}`} x={x} y={y + i * (h + gap)} width={w} height={h} rx="2" fill={fill} />);

const ART: Record<string, React.ReactNode> = {
  "bench-curved": (
    <>
      <Shadow w={170} />
      <path d="M40 190 Q200 140 360 190 L360 206 Q200 156 40 206Z" fill={WOOD} />
      <path d="M40 206 Q200 156 360 206 L360 214 Q200 166 40 214Z" fill={WOOD_D} />
      {[70, 150, 250, 330].map((x) => (
        <rect key={x} x={x - 5} y={x === 70 || x === 330 ? 206 : 186} width="10" height={x === 70 || x === 330 ? 52 : 72} fill={FRAME} />
      ))}
      <path d="M40 214 Q200 166 360 214" stroke={FRAME} strokeWidth="4" fill="none" />
    </>
  ),
  "bench-metro": (
    <>
      <Shadow />
      {slats(70, 170, 260, 3, 9, 3, WOOD, "s")}
      <rect x="66" y="132" width="10" height="60" rx="3" fill={FRAME} />
      <rect x="324" y="132" width="10" height="60" rx="3" fill={FRAME} />
      <rect x="66" y="128" width="40" height="8" rx="4" fill={FRAME} />
      <rect x="294" y="128" width="40" height="8" rx="4" fill={FRAME} />
      <path d="M90 206 L80 258 M310 206 L320 258 M90 206 H310" stroke={FRAME} strokeWidth="9" strokeLinecap="round" fill="none" />
    </>
  ),
  "bench-steel": (
    <>
      <Perf id="pf1" />
      <Shadow />
      <rect x="70" y="92" width="260" height="70" rx="4" fill="url(#pf1)" />
      <rect x="62" y="170" width="276" height="22" rx="4" fill="url(#pf1)" />
      <path d="M80 92 V250 M320 92 V250 M70 250 H110 M290 250 H330" stroke={FRAME} strokeWidth="9" strokeLinecap="round" fill="none" />
    </>
  ),
  "bench-modern": (
    <>
      <Shadow />
      {slats(70, 100, 260, 4, 11, 5, WOOD, "b")}
      {slats(62, 176, 276, 2, 11, 4, WOOD, "s")}
      <path d="M86 96 V252 M314 96 V252 M86 202 H314" stroke={FRAME} strokeWidth="7" fill="none" />
      <path d="M74 252 H100 M300 252 H326" stroke={FRAME} strokeWidth="7" strokeLinecap="round" />
    </>
  ),
  "bench-classic": (
    <>
      <Shadow />
      {slats(76, 96, 248, 4, 12, 5, PLASTIC, "b")}
      {slats(70, 172, 260, 3, 10, 3, PLASTIC, "s")}
      {[70, 310].map((x) => (
        <path
          key={x}
          d={`M${x} 90 q8 -8 16 0 v60 q14 6 14 22 v14 l-6 2 l10 66 h-14 l-8 -50 l-8 50 h-14 l12 -66 l-2 -2 z`}
          fill={FRAME}
        />
      ))}
      <rect x="180" y="118" width="40" height="12" rx="2" fill="#c9a66b" />
    </>
  ),
  "bench-arch": (
    <>
      <Perf id="pf2" />
      <Shadow />
      <path d="M72 150 Q200 70 328 150 L328 162 L72 162Z" fill="url(#pf2)" />
      <rect x="64" y="172" width="272" height="20" rx="4" fill="url(#pf2)" />
      <path d="M82 140 V250 M318 140 V250" stroke={FRAME} strokeWidth="9" strokeLinecap="round" />
      <path d="M70 250 H96 M304 250 H330" stroke={FRAME} strokeWidth="9" strokeLinecap="round" />
    </>
  ),
  "table-rect": (
    <>
      <Shadow w={175} />
      {slats(60, 140, 280, 2, 11, 3, WOOD, "t")}
      {slats(30, 196, 120, 1, 11, 0, WOOD, "l")}
      {slats(250, 196, 120, 1, 11, 0, WOOD, "r")}
      <path d="M120 165 L95 255 M280 165 L305 255 M60 207 H340" stroke={FRAME} strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d="M200 60 V140" stroke="#8d939a" strokeWidth="3" strokeDasharray="5 5" />
      <circle cx="200" cy="146" r="4" fill={FRAME} />
    </>
  ),
  "table-square": (
    <>
      <Perf id="pf3" />
      <Shadow w={170} />
      <rect x="110" y="132" width="180" height="18" rx="4" fill="url(#pf3)" />
      <rect x="30" y="192" width="72" height="14" rx="4" fill="url(#pf3)" />
      <rect x="298" y="192" width="72" height="14" rx="4" fill="url(#pf3)" />
      <rect x="150" y="204" width="100" height="14" rx="4" fill="url(#pf3)" />
      <path d="M200 150 V255 M66 206 Q120 230 200 230 Q280 230 334 206 M170 255 H230" stroke={FRAME} strokeWidth="8" strokeLinecap="round" fill="none" />
    </>
  ),
  "table-square-wood": (
    <>
      <Shadow w={170} />
      {slats(110, 130, 180, 2, 9, 2, WOOD, "t")}
      {slats(30, 192, 72, 1, 12, 0, WOOD, "l")}
      {slats(298, 192, 72, 1, 12, 0, WOOD, "r")}
      {slats(150, 204, 100, 1, 12, 0, WOOD, "m")}
      <path d="M200 150 V255 M66 204 Q120 230 200 230 Q280 230 334 204 M170 255 H230" stroke={FRAME} strokeWidth="8" strokeLinecap="round" fill="none" />
    </>
  ),
  "table-round": (
    <>
      <Perf id="pf4" />
      <Shadow w={160} />
      <ellipse cx="200" cy="140" rx="100" ry="18" fill="url(#pf4)" />
      <ellipse cx="78" cy="204" rx="38" ry="8" fill="url(#pf4)" />
      <ellipse cx="322" cy="204" rx="38" ry="8" fill="url(#pf4)" />
      <ellipse cx="200" cy="218" rx="38" ry="8" fill="url(#pf4)" />
      <path d="M200 156 V256 M78 210 Q140 236 200 236 Q260 236 322 210 M172 256 H228" stroke={FRAME} strokeWidth="8" strokeLinecap="round" fill="none" />
    </>
  ),
  "table-aframe": (
    <>
      <Shadow w={175} />
      {slats(60, 132, 280, 3, 9, 2, PLASTIC, "t")}
      {slats(36, 196, 328, 1, 12, 0, PLASTIC, "s")}
      <path d="M120 165 L80 256 M120 165 L160 256 M280 165 L240 256 M280 165 L320 256 M60 210 H340" stroke={FRAME} strokeWidth="7" strokeLinecap="round" fill="none" />
    </>
  ),
  "bin-slat": (
    <>
      <Shadow w={70} />
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={146 + i * 12} y="112" width="9" height="140" rx="3" fill={i % 2 ? PLASTIC : "#8b6b50"} />
      ))}
      <rect x="138" y="96" width="124" height="18" rx="5" fill={FRAME} />
      <rect x="140" y="150" width="120" height="7" fill={FRAME} />
      <rect x="140" y="222" width="120" height="7" fill={FRAME} />
      <rect x="194" y="60" width="12" height="38" fill={FRAME} />
      <ellipse cx="200" cy="58" rx="20" ry="6" fill="#5b6168" />
    </>
  ),
  "bin-lid": (
    <>
      <Shadow w={72} />
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={140 + i * 12} y="122" width="9" height="130" rx="3" fill={i % 2 ? PLASTIC : "#8b6b50"} />
      ))}
      <path d="M128 112 Q200 52 272 112 Z" fill={FRAME} />
      <rect x="126" y="108" width="148" height="14" rx="4" fill={FRAME} />
      <rect x="172" y="96" width="56" height="10" rx="3" fill="#1a1c1f" />
      <rect x="134" y="168" width="132" height="7" fill={FRAME} />
      <rect x="134" y="226" width="132" height="7" fill={FRAME} />
    </>
  ),
  "bin-arch": (
    <>
      <Shadow w={70} />
      <path d="M140 120 Q200 60 260 120 V252 H140 Z" fill={FRAME} />
      {slats(152, 132, 96, 8, 10, 4, PLASTIC, "f")}
      <path d="M160 120 Q200 84 240 120 Z" fill="#14161a" />
    </>
  ),
  "bin-steel": (
    <>
      <Perf id="pf5" />
      <Shadow w={72} />
      <path d="M130 104 L270 104 L254 252 L146 252 Z" fill="url(#pf5)" />
      <rect x="124" y="94" width="152" height="16" rx="5" fill={FRAME} />
      <path d="M140 132 H260 M144 226 H256" stroke={FRAME} strokeWidth="8" />
    </>
  ),
  "bin-square": (
    <>
      <Shadow w={78} />
      <rect x="132" y="74" width="136" height="180" rx="4" fill={FRAME} />
      {slats(144, 112, 112, 9, 11, 3, WOOD, "p")}
      <rect x="140" y="82" width="120" height="20" rx="3" fill="#14161a" />
      <circle cx="248" cy="182" r="4" fill="#9aa1a8" />
    </>
  ),
  "rack-uloop": (
    <>
      <Shadow w={170} />
      {[60, 120, 180, 240, 300].map((x) => (
        <path key={x} d={`M${x} 250 V120 a20 20 0 0 1 40 0 V250`} stroke={FRAME} strokeWidth="9" fill="none" strokeLinecap="round" />
      ))}
      <rect x="44" y="246" width="312" height="10" rx="4" fill={FRAME} />
    </>
  ),
  "rack-post": (
    <>
      <Shadow w={70} />
      <rect x="191" y="88" width="18" height="168" rx="6" fill="#9aa3ab" />
      <rect x="194" y="92" width="5" height="160" rx="2" fill="#c7ced4" />
      <circle cx="200" cy="138" r="46" stroke="#9aa3ab" strokeWidth="9" fill="none" />
      <ellipse cx="200" cy="86" rx="12" ry="4" fill="#b7bfc6" />
      <rect x="176" y="252" width="48" height="8" rx="3" fill="#7e868e" />
    </>
  ),
  "rack-wave": (
    <>
      <Shadow w={175} />
      <path
        d="M40 250 V140 a22 22 0 0 1 44 0 V230 a22 22 0 0 0 44 0 V140 a22 22 0 0 1 44 0 V230 a22 22 0 0 0 44 0 V140 a22 22 0 0 1 44 0 V230 a22 22 0 0 0 44 0 V140 a22 22 0 0 1 44 0 V250"
        stroke={FRAME}
        strokeWidth="9"
        fill="none"
        strokeLinecap="round"
      />
    </>
  ),
  "rack-spiral": (
    <>
      <Shadow w={160} />
      <path
        d="M50 250 C50 170 110 170 110 250 C110 170 170 170 170 250 C170 170 230 170 230 250 C230 170 290 170 290 250 C290 170 350 170 350 250"
        stroke={FRAME}
        strokeWidth="9"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M40 252 H360" stroke={FRAME} strokeWidth="6" strokeLinecap="round" />
    </>
  ),
};

export function ProductArt({ art, label, className = "" }: { art: string; label: string; className?: string }) {
  return (
    <svg viewBox="0 30 400 250" role="img" aria-label={label} className={className}>
      {ART[art] ?? null}
    </svg>
  );
}
