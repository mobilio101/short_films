// Cher Ami: the pigeon, the people's details and the sets, all drawn in the newsprint style.
import React from "react";
import { BUNGEE, LightRings, M, SW, SH, WARM } from "../../components/memphis";
import { GROUND, STROKE } from "../../components/shortkit";
import { INK_SIDE } from "../../components/mascot";
import { US_PATCH, GERMAN_PATCH } from "../../components/insignia";
import { skin } from "../../components/memphis";
import { Pose } from "../../components/Character";

export const WHITE = "#FFFFFF";

// ---------------------------------------------------------------------------
// The pigeon (our own design): red body, ink-drop head with the tip on top, big white eye,
// black neckerchief like every Inkredible main character, white message capsule on the leg.
// Origin = between the feet; faces right (dir -1 flips).
// ---------------------------------------------------------------------------
const drop = (cx: number, cy: number, r: number) =>
  `M${cx},${cy - r * 1.85} C${cx + r * 0.35},${cy - r * 1.2} ${cx + r},${cy - r * 0.75} ${cx + r},${cy} A${r},${r} 0 0 1 ${cx - r},${cy} C${cx - r},${cy - r * 0.75} ${cx - r * 0.35},${cy - r * 1.2} ${cx},${cy - r * 1.85} Z`;

export type PigeonProps = {
  x: number;
  y: number;
  s?: number;
  dir?: 1 | -1;
  f?: number;
  body?: string;
  /** Wing angle in degrees (0 folded, ~90 straight up). Ignored when `flying`. */
  wing?: number;
  /** Flapping: wings beat and legs trail back. */
  flying?: boolean;
  eyes?: "dot" | "wide" | "closed" | "squint";
  /** +1 worried, -1 determined. */
  brow?: number;
  tilt?: number;
  tucked?: boolean;
  capsule?: boolean;
  ruffled?: boolean;
  neckerchief?: boolean;
  squash?: number;
};

export const Pigeon: React.FC<PigeonProps> = ({
  x,
  y,
  s = 1,
  dir = 1,
  f = 0,
  body = M.pink,
  wing = 0,
  flying = false,
  eyes = "dot",
  brow = 0,
  tilt = 0,
  tucked = false,
  capsule = false,
  ruffled = false,
  neckerchief = true,
  squash = 1,
}) => {
  const breathe = 1 + 0.025 * Math.sin(f / 7);
  const wingA = flying ? 35 + 60 * Math.sin(f * 0.9) : wing;
  const blink = !flying && f % 97 > 93;
  const capsuleEl = <rect x={-8} y={-13} width={16} height={26} rx={6} fill={WHITE} stroke={M.ink} strokeWidth={4} />;
  return (
    <g transform={`translate(${x},${y}) scale(${s * dir},${s * squash})`}>
      <g transform={`rotate(${tilt} 0 -80)`}>
        {/* legs */}
        {flying ? (
          <g stroke={M.ink} strokeWidth={8} strokeLinecap="round" fill="none">
            <path d="M-20,-46 L-62,-34" />
            {!tucked && <path d="M0,-44 L-44,-24" />}
            {capsule && <g transform="translate(-48,-30) rotate(-70)">{capsuleEl}</g>}
          </g>
        ) : (
          <g stroke={M.ink} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M-12,-40 L-18,0 M-30,0 L-4,0" />
            {tucked ? <path d="M16,-40 L30,-26 L18,-20" /> : <path d="M16,-40 L20,0 M8,0 L34,0" />}
            {capsule && !tucked && <g transform="translate(19,-16)">{capsuleEl}</g>}
            {capsule && tucked && <g transform="translate(-16,-16)">{capsuleEl}</g>}
          </g>
        )}
        {/* tail */}
        <path d="M-58,-86 L-150,-70 L-146,-42 L-52,-56 Z" fill={body} {...STROKE} />
        <path d="M-120,-64 L-138,-62 M-118,-52 L-136,-50" stroke={M.ink} strokeWidth={4} />
        {/* body + neck in one outline */}
        <g transform={`translate(0,-40) scale(1,${breathe}) translate(0,40)`}>
          <path
            d="M-70,-72 C-72,-112 -22,-126 22,-120 C34,-138 40,-152 48,-160 L84,-150 C86,-124 90,-100 84,-76 C76,-42 34,-30 -8,-32 C-50,-34 -70,-46 -70,-72 Z"
            fill={body}
            {...STROKE}
          />
          {ruffled && (
            <path d="M84,-96 L104,-104 L92,-90 L110,-86 L88,-78" fill="none" stroke={M.ink} strokeWidth={5} strokeLinejoin="round" />
          )}
          {neckerchief && <path d="M38,-132 L92,-128 L66,-102 Z" fill={M.ink} stroke={M.ink} strokeWidth={4} strokeLinejoin="round" />}
          {/* head */}
          <path d={drop(64, -168, 36)} fill={body} {...STROKE} />
          <path d="M98,-166 L130,-154 L98,-144 Z" fill={M.ink} stroke={M.ink} strokeWidth={4} strokeLinejoin="round" />
          {eyes === "closed" || blink ? (
            <path d="M60,-168 Q72,-158 84,-168" stroke={M.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
          ) : eyes === "squint" ? (
            <path d="M60,-166 L84,-170" stroke={M.ink} strokeWidth={6} strokeLinecap="round" />
          ) : (
            <g>
              <ellipse cx={72} cy={-170} rx={eyes === "wide" ? 17 : 14} ry={eyes === "wide" ? 21 : 17} fill={WHITE} stroke={M.ink} strokeWidth={4} />
              <ellipse cx={77} cy={-166} rx={eyes === "wide" ? 5 : 6.5} ry={eyes === "wide" ? 6 : 9} fill={M.ink} />
            </g>
          )}
          <path d={`M56,${-196 - brow * 6} L88,${-194 + brow * 6}`} stroke={M.ink} strokeWidth={5.5} strokeLinecap="round" />
          {/* wing */}
          <g transform={`translate(26,-96) rotate(${wingA})`}>
            <path d="M0,0 C-40,-14 -104,-4 -122,30 C-80,46 -30,38 4,20 Z" fill={body} {...STROKE} />
            <path d="M-40,20 L-84,32 M-24,8 L-70,14" stroke={M.ink} strokeWidth={4} strokeLinecap="round" />
          </g>
        </g>
      </g>
    </g>
  );
};

/** A loose feather drifting down (injury by suggestion). */
export const Feather: React.FC<{ x: number; y: number; r?: number; color?: string; s?: number }> = ({ x, y, r = 0, color = M.pink, s = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <path d="M0,-30 C14,-20 14,18 0,30 C-14,18 -14,-20 0,-30 Z" fill={color} stroke={M.ink} strokeWidth={4} />
    <line x1={0} y1={-26} x2={0} y2={36} stroke={M.ink} strokeWidth={3} />
  </g>
);
export const Feathers: React.FC<{ f: number; x: number; y: number; n?: number; t0?: number }> = ({ f, x, y, n = 4, t0 = 0 }) => {
  const t = f - t0;
  if (t < 0) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <Feather key={i} x={x + (i - n / 2) * 40 + Math.sin(t / 8 + i) * 30 + t * (i % 2 ? 2 : -2)} y={y + t * (2.2 + i * 0.4)} r={Math.sin(t / 6 + i) * 50} s={0.8} color={i % 2 ? M.pink : WHITE} />
      ))}
    </g>
  );
};

// ---------------------------------------------------------------------------
// People
// ---------------------------------------------------------------------------
/** Whittlesey's round wire glasses (drawn in head coordinates over the eyes). */
const Glasses = (look: number) => (
  <g fill="none" stroke={M.ink} strokeWidth={4.5}>
    <circle cx={-24 + look} cy={-6} r={24} />
    <circle cx={24 + look} cy={-6} r={24} />
    <path d={`M${-1 + look},-10 Q${look},-16 ${1 + look},-10`} />
  </g>
);
export const WHITTLESEY = (look = 10): Pose & { skin: ReturnType<typeof skin> } => ({ ...INK_SIDE, skin: skin(WHITE), hat: Glasses(look), look, chest: US_PATCH });
export const SOLDIER = (i: number, look = 10) => ({ ...INK_SIDE, skin: skin(i % 2 ? M.lilac : WHITE), chest: US_PATCH, look });
export const GERMAN = { ...INK_SIDE, skin: skin(M.lilac), chest: GERMAN_PATCH, eyes: "glare" as const, brow: -0.8 };

// ---------------------------------------------------------------------------
// Sets
// ---------------------------------------------------------------------------
/** Muddy forest floor instead of the checker strip. */
export const Mud: React.FC<{ y?: number }> = ({ y = GROUND }) => (
  <g>
    <rect x={-400} y={y} width={SW + 800} height={SH - y + 600} fill={M.floor} />
    {Array.from({ length: 26 }, (_, i) => (
      <ellipse key={i} cx={-60 + ((i * 173) % (SW + 120))} cy={y + 40 + ((i * 61) % 260)} rx={14 + (i % 3) * 8} ry={5} fill={M.lilac} />
    ))}
    <line x1={-400} y1={y} x2={SW + 400} y2={y} stroke={M.ink} strokeWidth={6} />
  </g>
);

/** Shell-shattered tree trunks (jagged tops). */
export const Trunk: React.FC<{ x: number; w?: number; h: number; y?: number; color?: string }> = ({ x, w = 60, h, y = GROUND, color = M.lilac }) => (
  <path
    d={`M${x - w / 2},${y} L${x - w / 2},${y - h} L${x - w / 4},${y - h - 30} L${x},${y - h + 6} L${x + w / 5},${y - h - 44} L${x + w / 2},${y - h - 8} L${x + w / 2},${y} Z`}
    fill={color}
    {...STROKE}
  />
);
const TRUNKS = [
  { x: 40, h: 760, w: 70 },
  { x: 230, h: 620, w: 50 },
  { x: 400, h: 820, w: 64 },
  { x: 610, h: 560, w: 46 },
  { x: 790, h: 760, w: 70 },
  { x: 1010, h: 640, w: 56 },
];
export const Forest: React.FC<{ shift?: number; y?: number }> = ({ shift = 0, y = GROUND - 160 }) => (
  <g transform={`translate(${shift},0)`}>
    {TRUNKS.map((t, i) => (
      <Trunk key={i} x={t.x} w={t.w} h={t.h} y={y} color={i % 2 ? M.lilac : WHITE} />
    ))}
  </g>
);

/** The ravine: forest behind, a steep slope on each side, mud at the bottom. */
export const Ravine: React.FC<{ ridgeL?: number; ridgeR?: number }> = ({ ridgeL = GROUND - 430, ridgeR = GROUND - 400 }) => (
  <g>
    <Forest y={GROUND - 260} />
    <path d={`M-400,${ridgeL} L140,${ridgeL + 20} Q300,${GROUND - 180} 400,${GROUND} L-400,${GROUND} Z`} fill={M.floor} {...STROKE} />
    <path d={`M${SW + 400},${ridgeR} L${SW - 150},${ridgeR + 20} Q${SW - 300},${GROUND - 180} ${SW - 400},${GROUND} L${SW + 400},${GROUND} Z`} fill={M.floor} {...STROKE} />
    {[
      [60, ridgeL + 80],
      [180, ridgeL + 150],
      [SW - 80, ridgeR + 90],
      [SW - 200, ridgeR + 170],
    ].map(([cx, cy], i) => (
      <ellipse key={i} cx={cx} cy={cy} rx={20} ry={6} fill={M.lilac} />
    ))}
    <Mud />
  </g>
);

/** A shell burst: flat white rings and a jagged star, with clods flying (t = 0..1). */
export const Burst: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => {
  if (t <= 0 || t >= 1) return null;
  const g = Math.min(1, t * 5) * (1 - t * 0.7);
  const pts = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    const r = (i % 2 ? 70 : 150) * g;
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r * 0.8 - 40 * g).toFixed(1)}`;
  });
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <circle cx={0} cy={-40} r={220 * t} fill="none" stroke={M.ink} strokeWidth={6 * (1 - t)} />
      <polygon points={pts.join(" ")} fill={WHITE} {...STROKE} />
      <circle cx={0} cy={-40} r={50 * g} fill={M.night} {...STROKE} />
      {Array.from({ length: 7 }, (_, i) => {
        const a = -Math.PI * (0.15 + (i / 6) * 0.7);
        const d = 260 * t;
        return <rect key={i} x={Math.cos(a) * d - 9} y={Math.sin(a) * d + 300 * t * t - 9 - 40} width={18} height={18} fill={M.ink} transform={`rotate(${i * 40 + t * 300} ${Math.cos(a) * d} ${Math.sin(a) * d})`} />;
      })}
    </g>
  );
};

/** A falling shell, nose down, with a red band (an American shell). */
export const Shell: React.FC<{ x: number; y: number; r?: number; s?: number }> = ({ x, y, r = 10, s = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <path d="M-22,-70 L22,-70 L22,10 Q22,50 0,70 Q-22,50 -22,10 Z" fill={WHITE} {...STROKE} />
    <rect x={-22} y={-30} width={44} height={14} fill={M.pink} stroke={M.ink} strokeWidth={4} />
    <path d="M-30,-130 L-18,-80 M0,-150 L0,-84 M30,-130 L18,-80" stroke={M.ink} strokeWidth={6} strokeLinecap="round" />
  </g>
);

/** Wicker pigeon basket (open at the front, birds sit inside). */
export const Basket: React.FC<{ x: number; y: number; w?: number; h?: number; children?: React.ReactNode }> = ({ x, y, w = 560, h = 300, children }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-w / 2} y={-h} width={w} height={h} fill={M.night} {...STROKE} />
    {children}
    <rect x={-w / 2} y={-h * 0.38} width={w} height={h * 0.38} fill={M.lilac} {...STROKE} />
    {Array.from({ length: Math.floor(w / 40) }, (_, i) => (
      <line key={i} x1={-w / 2 + 20 + i * 40} y1={-h * 0.38} x2={-w / 2 + 20 + i * 40} y2={0} stroke={M.ink} strokeWidth={4} />
    ))}
    <line x1={-w / 2} y1={-h * 0.2} x2={w / 2} y2={-h * 0.2} stroke={M.ink} strokeWidth={4} />
    <path d={`M${-w / 2},${-h} L${-w / 2 + 30},${-h - 40} L${w / 2 - 30},${-h - 40} L${w / 2},${-h}`} fill={M.lilac} {...STROKE} />
  </g>
);

/** A puffy flat cloud. */
export const Cloud: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-150,40 C-170,0 -120,-30 -90,-14 C-80,-60 -10,-70 10,-30 C40,-60 110,-40 100,0 C150,0 160,40 130,40 Z" fill={WHITE} {...STROKE} />
  </g>
);

/** Treetops seen from above while flying (a scrolling band of bumps). */
export const Treetops: React.FC<{ y: number; off: number; color?: string; r?: number }> = ({ y, off, color = M.lilac, r = 70 }) => {
  const step = r * 1.5;
  const n = Math.ceil(SW / step) + 4;
  const o = ((off % step) + step) % step;
  return (
    <g>
      <rect x={-200} y={y} width={SW + 400} height={SH} fill={color} />
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} cx={-step * 2 + i * step - o} cy={y + (i % 2) * 14} r={r} fill={color} {...STROKE} />
      ))}
      <rect x={-200} y={y + 10} width={SW + 400} height={SH} fill={color} />
    </g>
  );
};
/** Ploughed fields: stripes scrolling past. */
export const Fields: React.FC<{ y: number; off: number }> = ({ y, off }) => (
  <g>
    <rect x={-200} y={y} width={SW + 400} height={SH} fill={M.floor} stroke={M.ink} strokeWidth={6} />
    {Array.from({ length: 14 }, (_, i) => {
      const x = (((i * 160 - off) % 2240) + 2240) % 2240 - 400;
      return <path key={i} d={`M${x},${y} L${x - 260},${SH}`} stroke={i % 3 ? M.lilac : M.ink} strokeWidth={i % 3 ? 26 : 6} />;
    })}
  </g>
);
/** Village roofs and a steeple scrolling past. */
export const Village: React.FC<{ y: number; off: number }> = ({ y, off }) => (
  <g>
    <rect x={-200} y={y} width={SW + 400} height={SH} fill={M.floor} />
    {Array.from({ length: 9 }, (_, i) => {
      const x = (((i * 260 - off) % 2340) + 2340) % 2340 - 300;
      const h = 120 + (i % 3) * 50;
      return (
        <g key={i}>
          {i % 4 === 2 && <path d={`M${x + 70},${y - h - 260} L${x + 110},${y - h - 60} L${x + 30},${y - h - 60} Z`} fill={WHITE} {...STROKE} />}
          {i % 4 === 2 && <rect x={x + 30} y={y - h - 60} width={80} height={80} fill={WHITE} {...STROKE} />}
          <rect x={x} y={y - h} width={140} height={h + 40} fill={i % 2 ? WHITE : M.lilac} {...STROKE} />
          <path d={`M${x - 16},${y - h} L${x + 70},${y - h - 70} L${x + 156},${y - h} Z`} fill={M.ink} />
          <rect x={x + 50} y={y - h + 40} width={36} height={40} fill={M.ink} />
        </g>
      );
    })}
  </g>
);

/** The mobile pigeon loft: a slatted coop on wheels with a landing board. */
export const Loft: React.FC<{ x: number; y?: number }> = ({ x, y = GROUND }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-300} y={-520} width={600} height={430} fill={WHITE} {...STROKE} />
    <path d="M-340,-520 L0,-640 L340,-520 Z" fill={M.lilac} {...STROKE} />
    {Array.from({ length: 9 }, (_, i) => (
      <line key={i} x1={-240 + i * 60} y1={-470} x2={-240 + i * 60} y2={-250} stroke={M.ink} strokeWidth={6} />
    ))}
    <rect x={-260} y={-480} width={520} height={240} fill="none" {...STROKE} />
    <rect x={-330} y={-232} width={660} height={26} fill={M.lilac} {...STROKE} />
    <rect x={-250} y={-180} width={500} height={70} fill={WHITE} {...STROKE} />
    <text x={0} y={-130} textAnchor="middle" fontFamily={BUNGEE} fontSize={46} fill={M.ink}>
      LOFT No. 11
    </text>
    {[-200, 200].map((wx) => (
      <g key={wx}>
        <circle cx={wx} cy={-50} r={56} fill={M.ink} />
        <circle cx={wx} cy={-50} r={20} fill={WHITE} />
      </g>
    ))}
  </g>
);

/** Warm sun with flat rings (used in the open sky). */
export const Sun: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <LightRings x={x} y={y} radii={[300, 220, 150]} colors={WARM} />
    <circle cx={x} cy={y} r={70} fill={WHITE} stroke={M.ink} strokeWidth={6} />
  </g>
);
