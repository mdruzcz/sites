import type { MotifIcon } from "@/lib/types";

/**
 * Line drawings of each motif family, mounted on a pole stub so the reader
 * sees "pole-mounted" at a glance. Drawn in currentColor on a 200 x 220 grid.
 */
type P = { x: number; y: number };
const pt = (cx: number, cy: number, r: number, deg: number): P => ({ x: cx + r * Math.cos((deg * Math.PI) / 180), y: cy + r * Math.sin((deg * Math.PI) / 180) });
const poly = (pts: P[]) => pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

function Pole({ x = 26 }: { x?: number }) {
  return (
    <g strokeWidth={2.2}>
      <rect x={x - 4} y={4} width={8} height={212} rx={1.5} fill="none" />
      <path d={`M${x + 4} 72 H62 M${x + 4} 150 H62`} />
      <rect x={x - 6} y={66} width={12} height={12} fill="none" />
      <rect x={x - 6} y={144} width={12} height={12} fill="none" />
    </g>
  );
}

function Sparkle({ x, y, s = 7 }: { x: number; y: number; s?: number }) {
  return <path d={`M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s} Z`} fill="currentColor" stroke="none" opacity={0.8} />;
}

function Snowflake() {
  const c = { x: 122, y: 110 };
  const lines: string[] = [];
  for (let i = 0; i < 6; i++) {
    const a = i * 60 - 90;
    const end = pt(c.x, c.y, 70, a);
    lines.push(`M${c.x} ${c.y} L${end.x} ${end.y}`);
    for (const [at, len] of [
      [0.42, 20],
      [0.7, 14],
    ]) {
      const base = pt(c.x, c.y, 70 * at, a);
      const l = pt(base.x, base.y, len, a - 45);
      const r = pt(base.x, base.y, len, a + 45);
      lines.push(`M${base.x} ${base.y} L${l.x} ${l.y} M${base.x} ${base.y} L${r.x} ${r.y}`);
    }
  }
  const hex = Array.from({ length: 6 }, (_, i) => pt(c.x, c.y, 16, i * 60 - 90));
  return (
    <g>
      <path d={lines.join(" ")} />
      <polygon points={poly(hex)} fill="none" />
      <Sparkle x={176} y={40} />
    </g>
  );
}

function Star() {
  const star = (R: number, r: number) => poly(Array.from({ length: 10 }, (_, i) => pt(122, 116, i % 2 ? r : R, i * 36 - 90)));
  return (
    <g>
      <polygon points={star(74, 31)} fill="none" />
      <polygon points={star(48, 20)} fill="none" strokeWidth={1.6} />
      <Sparkle x={182} y={38} />
      <Sparkle x={70} y={186} s={5} />
    </g>
  );
}

function Wreath() {
  const leaves = Array.from({ length: 20 }, (_, i) => {
    const a = i * 18;
    const p = pt(122, 104, 54, a);
    return <ellipse key={i} cx={p.x} cy={p.y} rx={13} ry={6} transform={`rotate(${a + 60} ${p.x} ${p.y})`} fill="none" />;
  });
  return (
    <g>
      {leaves}
      <circle cx={122} cy={104} r={38} fill="none" strokeWidth={1.4} />
      <path d="M122 160 C 104 150, 92 166, 104 176 C 112 182, 120 170, 122 162 C 124 170, 132 182, 140 176 C 152 166, 140 150, 122 160 Z" fill="none" />
      <path d="M118 166 L 108 196 M126 166 L 136 196" />
      <Sparkle x={178} y={44} />
    </g>
  );
}

function Candle() {
  return (
    <g>
      <path d="M122 26 C 134 44, 136 60, 122 72 C 108 60, 110 44, 122 26 Z" fill="none" />
      <path d="M122 46 C 127 54, 127 62, 122 66 C 117 62, 117 54, 122 46 Z" fill="none" strokeWidth={1.4} />
      <path d="M100 82 H144 V176 H100 Z" fill="none" />
      <path d="M100 82 C 100 96, 108 96, 108 104 M144 82 C 144 92, 138 92, 138 100" fill="none" strokeWidth={1.6} />
      <path d="M84 178 C 96 168, 112 172, 120 182 C 106 190, 92 188, 84 178 Z M160 178 C 148 168, 132 172, 124 182 C 138 190, 152 188, 160 178 Z" fill="none" />
      <circle cx={116} cy={190} r={5} fill="none" />
      <circle cx={128} cy={190} r={5} fill="none" />
      <circle cx={122} cy={198} r={5} fill="none" />
      <Sparkle x={168} y={40} />
    </g>
  );
}

function Tree() {
  return (
    <g>
      <polygon points="122,36 150,82 138,82 166,128 150,128 180,178 64,178 94,128 78,128 106,82 94,82" fill="none" />
      <path d="M114 178 V196 H130 V178" fill="none" />
      <path d="M98 108 C 116 116, 132 112, 146 104 M88 150 C 112 160, 140 156, 160 146" fill="none" strokeWidth={1.4} strokeDasharray="2 6" strokeLinecap="round" />
      <polygon points={poly(Array.from({ length: 10 }, (_, i) => pt(122, 26, i % 2 ? 5 : 12, i * 36 - 90)))} fill="none" strokeWidth={1.6} />
      <Sparkle x={176} y={60} />
    </g>
  );
}

function MapleLeaf() {
  const raw: [number, number][] = [
    [50, 0], [57, 14], [64, 11], [61, 33], [73, 20], [76, 27], [89, 24], [85, 37], [92, 41], [70, 59], [74, 68], [52, 64], [53, 88], [47, 88], [48, 64], [26, 68], [30, 59], [8, 41], [15, 37], [11, 24], [24, 27], [27, 20], [39, 33], [36, 11], [43, 14],
  ];
  const pts = raw.map(([x, y]) => ({ x: 122 + (x - 50) * 1.5, y: 30 + y * 1.75 }));
  return (
    <g>
      <polygon points={poly(pts)} fill="none" strokeLinejoin="round" />
      <path d="M122 72 V140" strokeWidth={1.4} />
      <Sparkle x={182} y={44} />
    </g>
  );
}

function Bell() {
  return (
    <g>
      <path d="M122 50 C 96 50, 90 78, 90 104 C 90 132, 80 146, 70 156 H174 C 164 146, 154 132, 154 104 C 154 78, 148 50, 122 50 Z" fill="none" />
      <path d="M70 156 C 90 166, 154 166, 174 156" fill="none" strokeWidth={1.4} />
      <circle cx={122} cy={172} r={9} fill="none" />
      <path d="M122 46 C 108 30, 92 38, 102 48 C 108 54, 118 50, 122 46 C 126 50, 136 54, 142 48 C 152 38, 136 30, 122 46 Z" fill="none" />
      <path d="M100 96 C 112 90, 132 90, 144 96" fill="none" strokeWidth={1.4} />
      <Sparkle x={176} y={70} />
    </g>
  );
}

function Ornament() {
  return (
    <g>
      <circle cx={122} cy={122} r={56} fill="none" />
      <path d="M108 54 H136 V68 H108 Z" fill="none" />
      <path d="M116 54 C 116 40, 128 40, 128 54" fill="none" />
      <path d="M68 108 C 96 98, 148 98, 176 108 M68 136 C 96 146, 148 146, 176 136" fill="none" strokeWidth={1.5} />
      <path d="M86 122 l8 -8 8 8 -8 8 Z M114 122 l8 -8 8 8 -8 8 Z M142 122 l8 -8 8 8 -8 8 Z" fill="none" strokeWidth={1.4} />
      <Sparkle x={178} y={52} />
    </g>
  );
}

function Lantern() {
  return (
    <g>
      <circle cx={122} cy={30} r={10} fill="none" />
      <path d="M100 52 L 108 40 H136 L144 52 Z" fill="none" />
      <path d="M96 52 H148 V58 H96 Z" fill="none" />
      <path d="M100 58 V160 H144 V58" fill="none" />
      <path d="M122 58 V160 M100 108 H144" fill="none" strokeWidth={1.3} />
      <path d="M122 88 C 128 98, 128 106, 122 112 C 116 106, 116 98, 122 88 Z" fill="none" strokeWidth={1.5} />
      <path d="M94 160 H150 L144 172 H100 Z" fill="none" />
      <Sparkle x={172} y={80} />
    </g>
  );
}

function Garland() {
  const turns: string[] = [];
  for (let i = 0; i < 5; i++) {
    const y = 40 + i * 34;
    turns.push(`M86 ${y} C 112 ${y + 8}, 140 ${y + 14}, 158 ${y + 17} C 140 ${y + 22}, 112 ${y + 28}, 86 ${y + 34}`);
  }
  return (
    <g>
      <rect x={114} y={4} width={16} height={212} rx={2} fill="none" />
      <path d={turns.join(" ")} fill="none" strokeDasharray="1 7" strokeLinecap="round" strokeWidth={4} />
      <path d={turns.join(" ")} fill="none" strokeWidth={1.2} />
      <path d="M122 30 C 104 14, 90 24, 100 34 C 108 40, 118 36, 122 30 C 126 36, 136 40, 144 34 C 154 24, 140 14, 122 30 Z" fill="none" />
      <Sparkle x={176} y={110} />
    </g>
  );
}

function Banner() {
  return (
    <g>
      <rect x={22} y={4} width={8} height={212} rx={1.5} fill="none" />
      <path d="M30 40 H170 M30 186 H170" />
      <path d="M62 40 V186 M150 40 V186" strokeWidth={1.3} />
      <path d="M66 46 H146 V178 L106 160 L66 178 Z" fill="none" />
      {(() => {
        const c = { x: 106, y: 102 };
        return (
          <path
            d={Array.from({ length: 6 }, (_, i) => {
              const e = pt(c.x, c.y, 26, i * 60 - 90);
              return `M${c.x} ${c.y} L${e.x} ${e.y}`;
            }).join(" ")}
            strokeWidth={1.6}
          />
        );
      })()}
      <Sparkle x={176} y={110} />
    </g>
  );
}

function Crest() {
  return (
    <g>
      <path d="M122 46 L170 60 L168 112 C 165 146, 146 166, 122 182 C 98 166, 79 146, 76 112 L74 60 Z" fill="none" />
      <path d="M122 58 L158 69 L157 112 C 155 138, 141 154, 122 167 C 103 154, 89 138, 87 112 L86 69 Z" fill="none" strokeWidth={1.3} />
      <path d="M100 40 L108 26 L116 36 L122 22 L128 36 L136 26 L144 40 Z" fill="none" />
      <path d="M94 128 L122 100 L150 128 M94 146 L122 118 L150 146" strokeWidth={1.6} />
      <circle cx={122} cy={84} r={7} strokeWidth={1.6} />
      <Sparkle x={182} y={44} />
    </g>
  );
}

const ART: Record<MotifIcon, () => React.ReactElement> = {
  snowflake: Snowflake,
  star: Star,
  wreath: Wreath,
  candle: Candle,
  tree: Tree,
  "maple-leaf": MapleLeaf,
  bell: Bell,
  ornament: Ornament,
  lantern: Lantern,
  garland: Garland,
  banner: Banner,
  crest: Crest,
};

const OWN_POLE: MotifIcon[] = ["garland", "banner"];

export function MotifArt({ icon, className, title }: { icon: MotifIcon; className?: string; title?: string }) {
  const Art = ART[icon] ?? Snowflake;
  return (
    <svg viewBox="0 0 200 220" className={className} fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {!OWN_POLE.includes(icon) && <Pole />}
      <Art />
    </svg>
  );
}
