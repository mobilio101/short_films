// 한걸음: "월요일 말고, 오늘." (vertical Short, about 55 s). Rules in HANGEOLEUM.md, plan in STORY.md.
// The hero, the shadow and the drawing style follow the approved 한걸음 format (src/films/test-hangeoleum,
// src/films/when-where); the kitchen, the stepping stones of the week, the year of stones and the street are
// this film's own.
//   0–62      fast intro: the chicken box, "다이어트 1일차" crossed out, the tired face
//   62–228    split: Thursday night in the kitchen, 게으른 나 rises behind the fridge
//   228–482   split: the floor becomes a stream of day stones; Monday glows; the weekend is thrown away
//   482–1190  the research: a year of stones; "다이어트" searches, gym, pledges after landmarks; 칸 lines drop
//   1190–1490 split: Thursday again; the chalk line; the box stays in the old 칸; he steps over
//   1490–1650 tonight: ten minutes under the streetlight, the title
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont } from "@remotion/google-fonts/Jua";
import { LINE_STARTS, WORDS } from "./words";

export const FRESH_START_DURATION = 1650;

const JUA = loadFont("normal", { weights: ["400"] }).fontFamily;

const COL = {
  bg: "#0B0B10",
  bg2: "#15151D",
  floor: "#8A8A94",
  line: "#8A8A94",
  hero: "#F5A623",
  face: "#1A1A1A",
  shadow: "#000000",
  violet: "#8B6CFF",
  white: "#FFFFFF",
  prop: "#1E1E28",
  prop2: "#262632",
  phone: "#CFE3FF",
  lamp: "#FFD58A",
  hall: "#FFC978",
  note: "#FFE066",
  shoe: "#9FB4D8",
  street: "#FFCF8A",
  tree: "#14141B",
  fridge: "#DCE8FF",
  monday: "#FFD9A0",
  chalk: "#FFC46B",
  stone: "#262631",
  water: "#0D0F17",
  box: "#C4553F",
  chicken: "#C98A4A",
};

const W = 1080;
const R = 60;
const BODY_H = 120;
const BODY_W = 90;

const ease = Easing.bezier(0.45, 0, 0.25, 1);
const tween = (f: number, a: number, b: number, from: number, to: number) =>
  interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

// ---------- hand-drawn wobble (same feel as the test) ----------
type Pt = [number, number];
const wobble = (pts: Pt[], seed: string, frame: number, amp = 1.6, closed = true) => {
  const t = Math.floor(frame / 3) * 0.7;
  const dense: Pt[] = [];
  const n = closed ? pts.length : pts.length - 1;
  for (let i = 0; i < n; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 28));
    for (let s = 0; s < steps; s++) dense.push([lerp(a[0], b[0], s / steps), lerp(a[1], b[1], s / steps)]);
  }
  if (!closed) dense.push(pts[pts.length - 1]);
  const d = dense
    .map(([x, y], i) => {
      const jx = noise2D(seed + "x", i * 0.31, t) * amp;
      const jy = noise2D(seed + "y", i * 0.31, t) * amp;
      return `${i ? "L" : "M"}${(x + jx).toFixed(1)},${(y + jy).toFixed(1)}`;
    })
    .join(" ");
  return closed ? d + " Z" : d;
};
const rrPts = (x: number, y: number, w: number, h: number, r: number): Pt[] => {
  const out: Pt[] = [];
  const corners: [number, number, number][] = [
    [x + w - r, y + r, -90],
    [x + w - r, y + h - r, 0],
    [x + r, y + h - r, 90],
    [x + r, y + r, 180],
  ];
  corners.forEach(([cx, cy, a0]) => {
    for (let k = 0; k <= 4; k++) {
      const a = ((a0 + k * 22.5) * Math.PI) / 180;
      out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  });
  return out;
};
const Shape: React.FC<{ pts: Pt[]; seed: string; f: number; fill?: string; stroke?: string; sw?: number; closed?: boolean; opacity?: number }> = ({
  pts, seed, f, fill = COL.prop, stroke = COL.line, sw = 2.2, closed = true, opacity,
}) => <path d={wobble(pts, seed, f, 1.6, closed)} fill={closed ? fill : "none"} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" opacity={opacity} />;

const Glow: React.FC<{ id: string; x: number; y: number; r: number; color: string; o: number }> = ({ id, x, y, r, color, o }) =>
  o <= 0.001 ? null : (
    <g>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor={color} stopOpacity={0.55 * o} />
          <stop offset="0.35" stopColor={color} stopOpacity={0.22 * o} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
    </g>
  );

// ---------- the hero (same build as the approved test) ----------
type Face = { brow: number; browY: number; mouth: number; lid: number; gazeX: number; gazeY: number };
type HeroPose = { hip: Pt; rot: number; feet: [Pt, Pt]; hands: [Pt, Pt]; face: Face };
const toWorld = (hip: Pt, rot: number, lx: number, ly: number): Pt => {
  const a = (rot * Math.PI) / 180;
  return [hip[0] + lx * Math.cos(a) - ly * Math.sin(a), hip[1] + lx * Math.sin(a) + ly * Math.cos(a)];
};
const noodle = (a: Pt, b: Pt, bend: number) => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  return `M${a[0]},${a[1]} Q${mx - (dy / len) * bend},${my + (dx / len) * bend} ${b[0]},${b[1]}`;
};
const ShoeAt: React.FC<{ p: Pt; f: number; seed: string; dir?: number }> = ({ p, f, seed, dir = 1 }) => (
  <g>
    <Shape pts={rrPts(p[0] - 18 * dir - (dir < 0 ? 40 : 0), p[1] - 14, 40, 20, 9)} seed={seed} f={f} fill={COL.shoe} sw={2} />
    <line x1={p[0] - 18} x2={p[0] + 22} y1={p[1] + 5} y2={p[1] + 5} stroke={COL.white} strokeWidth={4} strokeLinecap="round" />
  </g>
);
const Hero: React.FC<{ p: HeroPose; f: number; shoes?: boolean; id?: string }> = ({ p, f, shoes, id = "h" }) => {
  const breathe = 1 + 0.018 * Math.sin(f * 0.16);
  const { face } = p;
  const shoulder = toWorld(p.hip, p.rot, 0, -BODY_H * 0.72);
  const limb = { stroke: COL.hero, strokeWidth: 15, strokeLinecap: "round" as const, fill: "none" };
  const hy = -BODY_H - R * 0.55;
  return (
    <g>
      {p.feet.map((ft, i) => <path key={"l" + i} d={noodle(toWorld(p.hip, p.rot, i ? 10 : -10, -6), ft, i ? 14 : -14)} {...limb} />)}
      {shoes && p.feet.map((ft, i) => <ShoeAt key={"s" + i} p={[ft[0] + 6, ft[1] + 4]} f={f} seed={`${id}sh${i}`} />)}
      <g transform={`translate(${p.hip[0]},${p.hip[1]}) rotate(${p.rot}) scale(1,${breathe})`}>
        <rect x={-BODY_W / 2} y={-BODY_H} width={BODY_W} height={BODY_H} rx={BODY_W * 0.45} fill={COL.hero} />
        <circle cx={0} cy={hy} r={R} fill={COL.hero} />
        {[-1, 1].map((d) => (
          <g key={d}>
            <ellipse cx={d * R * 0.36 + face.gazeX * R * 0.08} cy={hy + R * 0.02 + face.gazeY * R * 0.06} rx={R * 0.095} ry={R * 0.095 * face.lid} fill={COL.face} />
            <line
              x1={d * R * 0.54} y1={hy - R * (0.3 + face.browY) - face.brow * R * 0.45}
              x2={d * R * 0.16} y2={hy - R * (0.3 + face.browY) + face.brow * R * 0.45}
              stroke={COL.face} strokeWidth={R * 0.075} strokeLinecap="round"
            />
          </g>
        ))}
        <path d={`M${-R * 0.2},${hy + R * 0.4} Q0,${hy + R * 0.4 + face.mouth * R * 0.22} ${R * 0.2},${hy + R * 0.4}`} stroke={COL.face} strokeWidth={R * 0.065} strokeLinecap="round" fill="none" />
      </g>
      {p.hands.map((h, i) => <path key={"a" + i} d={noodle(shoulder, h, i ? 18 : -18)} {...limb} />)}
    </g>
  );
};

// ---------- 게으른 나 (same build as the approved test) ----------
const Shadow: React.FC<{ x: number; floor: number; s: number; f: number; id: string; squint?: number }> = ({ x, floor, s, f, id, squint = 0 }) => {
  if (s <= 0.02) return null;
  const sway = Math.sin(f * 0.07) * 4;
  const r = 78, bh = 200, bw = 130;
  return (
    <g transform={`translate(${x + sway},${floor}) scale(${s})`}>
      <defs>
        <filter id={id} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      <g filter={`url(#${id})`} opacity={0.9}>
        <rect x={-bw / 2} y={-bh - 40} width={bw} height={bh + 40} rx={bw * 0.45} fill="none" stroke={COL.violet} strokeWidth={14} />
        <circle cx={0} cy={-bh - 40 - r * 0.6} r={r} fill="none" stroke={COL.violet} strokeWidth={14} />
      </g>
      <rect x={-bw / 2} y={-bh - 40} width={bw} height={bh + 40} rx={bw * 0.45} fill={COL.shadow} stroke={COL.violet} strokeWidth={4} />
      <circle cx={0} cy={-bh - 40 - r * 0.6} r={r} fill={COL.shadow} stroke={COL.violet} strokeWidth={4} />
      {[-1, 1].map((d) => (
        <path key={d} d={`M${d * 48},${-bh - 40 - r * 0.62 - squint * 4} q${-d * 18},${9 - squint * 14} ${-d * 36},${1 + squint * 6}`} stroke={COL.violet} strokeWidth={8} fill="none" strokeLinecap="round" />
      ))}
    </g>
  );
};
const SHADOW_HEAD = 287; // head centre above the floor at scale 1

// ---------- faces ----------
const tired: Face = { brow: -0.16, browY: -0.04, mouth: -0.25, lid: 0.55, gazeX: 0.3, gazeY: 0.5 };
const neutral: Face = { brow: 0, browY: 0, mouth: 0, lid: 1, gazeX: 0, gazeY: 0 };
const fired: Face = { brow: 0.22, browY: 0.1, mouth: 0.45, lid: 1, gazeX: 0, gazeY: -0.2 };
const unsure: Face = { brow: -0.12, browY: 0.08, mouth: -0.1, lid: 1, gazeX: 1, gazeY: 0.2 };
const focus: Face = { brow: 0.1, browY: 0, mouth: 0.05, lid: 1, gazeX: 0.9, gazeY: 0.7 };
const proud: Face = { brow: 0.08, browY: 0.12, mouth: 0.7, lid: 1, gazeX: 0, gazeY: 0 };
const mixFace = (a: Face, b: Face, t: number): Face => ({
  brow: lerp(a.brow, b.brow, t), browY: lerp(a.browY, b.browY, t), mouth: lerp(a.mouth, b.mouth, t),
  lid: lerp(a.lid, b.lid, t), gazeX: lerp(a.gazeX, b.gazeX, t), gazeY: lerp(a.gazeY, b.gazeY, t),
});
const mixPt = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

// ---------- 게으른 나 with an arm (this film: he points at Monday and throws the weekend away) ----------
const ShadowArm: React.FC<{ x: number; floor: number; s: number; f: number; id: string; squint?: number; arm?: number; hand?: Pt }> = ({ x, floor, s, f, id, squint = 0, arm = 0, hand = [190, -330] }) => {
  if (s <= 0.02) return null;
  const sway = Math.sin(f * 0.07) * 4;
  const shoulder: Pt = [50, -190];
  const h = mixPt([70, -60], hand, arm);
  const d = noodle(shoulder, h, -20);
  return (
    <g>
      <g transform={`translate(${x + sway},${floor}) scale(${s})`}>
        <path d={d} stroke={COL.violet} strokeWidth={26} fill="none" strokeLinecap="round" opacity={0.9} />
        <path d={d} stroke={COL.shadow} strokeWidth={18} fill="none" strokeLinecap="round" />
      </g>
      <Shadow x={x} floor={floor} s={s} f={f} id={id} squint={squint} />
    </g>
  );
};

// ---------- small props ----------
const Box: React.FC<{ x: number; y: number; f: number; id: string; lid: number; s?: number; o?: number }> = ({ x, y, f, id, lid, s = 1, o = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    {/* drumsticks peeking out */}
    {[-26, 4, 30].map((dx, i) => (
      <g key={i} transform={`rotate(${-20 + i * 18},${dx},-34)`}>
        <ellipse cx={dx} cy={-34} rx={16} ry={11} fill={COL.chicken} stroke={COL.line} strokeWidth={1.6} />
        <rect x={dx + 12} y={-37} width={14} height={6} rx={3} fill="#EDE3D0" />
      </g>
    ))}
    <Shape pts={rrPts(-60, -34, 120, 34, 4)} seed={id + "b"} f={f} fill={COL.box} />
    <rect x={-60} y={-24} width={120} height={7} fill="#F2E6D8" opacity={0.85} />
    {/* the lid, hinged at the back edge */}
    <g transform={`rotate(${-lid * 72},${-60},-34)`}>
      <Shape pts={rrPts(-60, -40, 120, 7, 3)} seed={id + "l"} f={f} fill={COL.box} />
    </g>
  </g>
);

const Drumstick: React.FC<{ p: Pt; rot: number; bite: number }> = ({ p, rot, bite }) => (
  <g transform={`translate(${p[0]},${p[1]}) rotate(${rot})`}>
    <rect x={-4} y={-6} width={26} height={8} rx={4} fill="#EDE3D0" />
    <ellipse cx={-18} cy={-2} rx={22 - bite * 6} ry={15} fill={COL.chicken} stroke={COL.line} strokeWidth={1.6} />
  </g>
);

const Wrapper: React.FC<{ x: number; y: number; c: string; r: number; seed: string; f: number; o?: number }> = ({ x, y, c, r, seed, f, o = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${r})`} opacity={o}>
    <Shape pts={[[-22, -6], [-8, -16], [10, -12], [24, -2], [14, 10], [-6, 8], [-20, 6]]} seed={seed} f={f} fill={c} sw={1.6} />
    <line x1={-10} y1={-6} x2={8} y2={2} stroke="#00000055" strokeWidth={2} />
  </g>
);
const WRAP_COL = ["#B84A3A", "#D9B23A", "#4A7FB8", "#C4553F", "#7FA35A", "#D9B23A"];

const Phone: React.FC<{ x: number; y: number; on: number; strike: number; f: number; id: string }> = ({ x, y, on, strike, f, id }) => (
  <g>
    <Glow id={id + "g"} x={x} y={y - 30} r={150} color={COL.phone} o={on * 0.7} />
    <Shape pts={rrPts(x - 24, y - 76, 48, 76, 7)} seed={id} f={f} fill="#111118" />
    <rect x={x - 19} y={y - 70} width={38} height={62} rx={4} fill={COL.phone} opacity={0.1 + on * 0.85} />
    <text x={x} y={y - 46} textAnchor="middle" fontFamily={JUA} fontSize={10.5} fill="#1A1A1A" opacity={on}>다이어트</text>
    <text x={x} y={y - 31} textAnchor="middle" fontFamily={JUA} fontSize={10.5} fill="#1A1A1A" opacity={on}>1일차</text>
    {strike > 0 && <line x1={x - 17} y1={y - 41} x2={x - 17 + 34 * strike} y2={y - 37} stroke="#D0453A" strokeWidth={2.6} strokeLinecap="round" opacity={Math.max(on, 0.4)} />}
  </g>
);

// ---------- the kitchen at night (one panel, 1080×960) ----------
const TABLE: [number, number, number] = [190, 470, 622]; // x from, x to, top
const SIT: Pt = [575, 662];
const Kitchen: React.FC<{ f: number; id: string; fridge: number; lid: number; hero: HeroPose | null; stick: { p: Pt; rot: number; bite: number } | null; phoneOn: number; strike: number; shadow?: { x: number; s: number } }> = ({
  f, id, fridge, lid, hero, stick, phoneOn, strike, shadow,
}) => (
  <g>
    <rect x={-400} y={-400} width={W + 800} height={1800} fill={COL.bg} />
    <Glow id={id + "fg"} x={850} y={560} r={620} color={COL.fridge} o={fridge * (0.92 + 0.08 * Math.sin(f * 0.05))} />
    <Glow id={id + "pg"} x={420} y={600} r={260} color={COL.phone} o={phoneOn * 0.35} />
    {/* fridge, door open toward us */}
    <Shape pts={rrPts(770, 360, 200, 440, 10)} seed={id + "fr"} f={f} fill={COL.prop2} />
    <rect x={782} y={372} width={176} height={416} rx={6} fill={COL.fridge} opacity={0.18 + 0.5 * fridge} />
    {[480, 590, 690].map((y, i) => <line key={i} x1={786} x2={954} y1={y} y2={y} stroke={COL.line} strokeWidth={2} opacity={0.7} />)}
    <Shape pts={rrPts(800, 450, 50, 30, 5)} seed={id + "jar"} f={f} fill="#5C6E8C" sw={1.6} />
    <Shape pts={rrPts(880, 640, 40, 50, 5)} seed={id + "milk"} f={f} fill="#D8DCE6" sw={1.6} />
    <Shape pts={[[770, 360], [700, 330], [700, 830], [770, 800]]} seed={id + "door"} f={f} fill={COL.prop} />
    <line x1={712} x2={712} y1={470} y2={560} stroke={COL.line} strokeWidth={5} strokeLinecap="round" />
    {/* table and stool */}
    <Shape pts={rrPts(TABLE[0], TABLE[2], TABLE[1] - TABLE[0], 18, 4)} seed={id + "tb"} f={f} />
    <Shape pts={rrPts(TABLE[0] + 20, TABLE[2] + 18, 12, 800 - TABLE[2] - 18, 3)} seed={id + "tl1"} f={f} />
    <Shape pts={rrPts(TABLE[1] - 32, TABLE[2] + 18, 12, 800 - TABLE[2] - 18, 3)} seed={id + "tl2"} f={f} />
    <Shape pts={rrPts(SIT[0] - 45, SIT[1] + 4, 90, 14, 4)} seed={id + "st"} f={f} />
    <Shape pts={rrPts(SIT[0] - 6, SIT[1] + 18, 12, 800 - SIT[1] - 18, 3)} seed={id + "stl"} f={f} />
    <Box x={290} y={TABLE[2]} f={f} id={id + "bx"} lid={lid} />
    <Phone x={420} y={TABLE[2]} on={phoneOn} strike={strike} f={f} id={id + "ph"} />
    <Shape pts={[[-200, 800], [W + 200, 800]]} closed={false} seed={id + "fl"} f={f} stroke={COL.floor} sw={2.5} />
    {shadow && <ShadowArm x={shadow.x} floor={800} s={shadow.s} f={f} id={id + "sh"} />}
    {hero && <Hero p={hero} f={f} id={id + "h"} />}
    {stick && <Drumstick {...stick} />}
  </g>
);

// ---------- the stream of days (one panel, 1080×960) ----------
const STONE_TOP = 790;
const STONES = [
  { d: "목", x: 330, w: 280 },
  { d: "금", x: 560, w: 80 },
  { d: "토", x: 660, w: 80 },
  { d: "일", x: 760, w: 80 },
  { d: "월", x: 870, w: 100 },
];
const LINE_X = 380; // where the chalk line splits the Thursday stone
type StreamState = {
  monday: number; // Monday's glow
  dim: number[]; // 금 토 일: how much each has dimmed and sunk
  wraps: { stone: number; t: number }[]; // wrappers thrown onto 금 토 일 (t: 0 in the air … 1 landed)
  wall: number; // the chalk line, then the wall of light (0–1 draw, 1–2 rise)
  box: Pt; // chicken box position
  chalk: Pt | null; chalkGlow: number;
};
const Stream: React.FC<{ f: number; id: string; st: StreamState; children?: React.ReactNode; tint?: number }> = ({ f, id, st, children, tint = 0 }) => {
  const ripple = (y: number, i: number) =>
    Array.from({ length: 12 }, (_, k) => [-100 + k * 110 + ((f * (0.6 + i * 0.2)) % 110), y + Math.sin(k + f * 0.05 + i) * 3] as Pt);
  const draw = clamp01(st.wall);
  const rise = clamp01(st.wall - 1);
  return (
    <g>
      <rect x={-400} y={-400} width={W + 800} height={1800} fill={COL.bg} />
      <Glow id={id + "mg"} x={STONES[4].x} y={STONE_TOP - 40} r={520} color={COL.monday} o={st.monday * (0.9 + 0.1 * Math.sin(f * 0.08))} />
      <Glow id={id + "cg"} x={LINE_X} y={STONE_TOP - 150} r={480} color={COL.chalk} o={draw * 0.55 + rise * 0.45} />
      {/* water */}
      <rect x={-400} y={STONE_TOP + 14} width={W + 800} height={600} fill={COL.water} />
      {/* Monday's reflection */}
      <rect x={STONES[4].x - 40} y={STONE_TOP + 40} width={80} height={140} fill={COL.monday} opacity={0.06 * st.monday} rx={40} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={wobble(ripple(STONE_TOP + 50 + i * 45, i), id + "rp" + i, f, 2, false)} stroke={COL.line} strokeWidth={1.4} fill="none" opacity={0.35 - i * 0.08} />
      ))}
      {STONES.map((s, i) => {
        const dim = i >= 1 && i <= 3 ? st.dim[i - 1] : 0;
        const isMon = i === 4;
        const y = STONE_TOP + dim * 12;
        return (
          <g key={i} opacity={1 - dim * 0.45}>
            <Shape pts={rrPts(s.x - s.w / 2, y, s.w, 40, 14)} seed={id + "s" + i} f={f} fill={isMon ? "#4A3E2C" : COL.stone} stroke={isMon ? COL.monday : COL.line} />
            <text x={s.x} y={y + 31} textAnchor="middle" fontFamily={JUA} fontSize={28} fill={isMon ? COL.monday : "#A8A8B4"} opacity={isMon ? 0.5 + 0.5 * st.monday : 0.9}>{s.d}</text>
          </g>
        );
      })}
      {/* wrappers thrown on the weekend */}
      {st.wraps.map((w, i) => {
        const s = STONES[w.stone];
        const land: Pt = [s.x - 22 + (i % 2) * 40, STONE_TOP - 6 + st.dim[w.stone - 1] * 12];
        const from: Pt = [HX + 60, 420];
        const t = clamp01(w.t);
        const p: Pt = [lerp(from[0], land[0], t), lerp(from[1], land[1], t) - Math.sin(t * Math.PI) * 220];
        return w.t > 0 ? <Wrapper key={i} x={p[0]} y={p[1]} c={WRAP_COL[i % WRAP_COL.length]} r={t * 400 + i * 30} seed={id + "w" + i} f={f} /> : null;
      })}
      <Box x={st.box[0]} y={STONE_TOP} f={f} id={id + "bx"} lid={1} s={0.8} />
      {/* the chalk line on the Thursday stone, then a thin wall of light */}
      {draw > 0 && (
        <g>
          <line x1={LINE_X} x2={LINE_X} y1={STONE_TOP + 2} y2={STONE_TOP + 2 + 38 * draw} stroke={COL.chalk} strokeWidth={6} strokeLinecap="round" />
          {rise > 0 && <rect x={LINE_X - 4} y={STONE_TOP - 420 * rise} width={8} height={420 * rise} rx={4} fill={COL.chalk} opacity={0.85} />}
          {rise > 0 && <rect x={LINE_X - 22} y={STONE_TOP - 420 * rise} width={44} height={420 * rise} rx={20} fill={COL.chalk} opacity={0.12} />}
        </g>
      )}
      {st.chalk && (
        <g>
          <Glow id={id + "chg"} x={st.chalk[0]} y={st.chalk[1]} r={90} color={COL.chalk} o={st.chalkGlow} />
          <rect x={st.chalk[0] - 13} y={st.chalk[1] - 5} width={26} height={10} rx={4} fill="#FFF3DC" />
        </g>
      )}
      {children}
      {tint > 0 && <rect x={-400} y={-400} width={W + 800} height={1800} fill={COL.violet} opacity={tint} />}
    </g>
  );
};

// the stream panels are shown a little closer than the kitchen
const ZOOM = 1.08;
const Zoom: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const z = lerp(1, ZOOM, on);
  return <g transform={`translate(540,${lerp(780, 830, on)}) scale(${z}) translate(-540,-780)`}>{children}</g>;
};
const zx = (x: number) => 540 + (x - 540) * ZOOM;
const zy = (y: number) => 830 + (y - 780) * ZOOM;
const STAND_HIP = (x: number): Pt => [x, STONE_TOP - 132];
const standFeet = (x: number): [Pt, Pt] => [[x - 14, STONE_TOP - 2], [x + 16, STONE_TOP - 2]];
const HX = 290; // where the hero stands on the Thursday stone
const SIT_STONE_HIP: Pt = [HX, STONE_TOP - 40];
const SIT_STONE_FEET: [Pt, Pt] = [[HX + 40, STONE_TOP - 2], [HX + 75, STONE_TOP - 2]];
const SIT_STONE_HANDS: [Pt, Pt] = [[HX + 47, STONE_TOP - 70], [HX + 75, STONE_TOP - 72]];

// ---------- timeline helpers ----------
const WRAP_TIMES = [[363, 0], [372, 0], [382, 1], [391, 1], [400, 2], [409, 2]] as const;
const streamAt = (f: number): StreamState => {
  const wraps = WRAP_TIMES.map(([at, k]) => ({ stone: k + 1, t: tween(f, at, at + 14, 0, 1) }));
  return {
    monday: tween(f, 280, 300, 0.25, 1),
    dim: [0, 1, 2].map((k) => tween(f, 376 + k * 19, 392 + k * 19, 0, 1)),
    wraps,
    wall: f < 1310 ? 0 : tween(f, 1316, 1336, 0, 1) + tween(f, 1340, 1362, 0, 1),
    box: [lerp(235, 215, tween(f, 1397, 1414, 0, 1)), STONE_TOP],
    chalk: null,
    chalkGlow: 0,
  };
};

// the hero on the Thursday stone, 228–482 and 1190–1490
const heroStone = (f: number): { pose: HeroPose; shoes: boolean; chalk: Pt | null } => {
  let face: Face = { ...unsure, gazeX: 1, gazeY: -0.1 };
  if (f < 300) face = mixFace({ ...tired, gazeX: 0.2 }, { ...neutral, gazeX: 1, gazeY: -0.2, brow: 0.08 }, tween(f, 280, 300, 0, 1));
  if (f >= 300 && f < 482) face = mixFace({ ...neutral, gazeX: 1, gazeY: -0.2, brow: 0.08 }, { ...tired, gazeX: 1, gazeY: -0.1 }, tween(f, 420, 450, 0, 1));
  // first part: stand, watch Monday, sit down as the weekend is thrown away
  if (f < 482) {
    const up = tween(f, 228, 250, 0, 1);
    const sit = tween(f, 430, 452, 0, 1);
    const hip = mixPt(mixPt([HX, STONE_TOP - 40], STAND_HIP(HX), up), SIT_STONE_HIP, sit);
    const feet: [Pt, Pt] = sit > 0.5 ? SIT_STONE_FEET : standFeet(HX);
    const hands: [Pt, Pt] = sit > 0 ? [mixPt([hip[0] - 45, hip[1] - 12], SIT_STONE_HANDS[0], sit), mixPt([hip[0] + 48, hip[1] - 14], SIT_STONE_HANDS[1], sit)] : [[hip[0] - 45, hip[1] - 12], [hip[0] + 48, hip[1] - 14]];
    return { pose: { hip, rot: 0, feet, hands, face }, shoes: false, chalk: null };
  }
  // second part (1190–1490): sitting, looking down at his stone, the chalk, the line, the shoes, the step
  face = { ...tired, gazeX: 1, gazeY: 0 };
  face = mixFace(face, { ...neutral, gazeX: 0.6, gazeY: 1 }, tween(f, 1215, 1232, 0, 1)); // looks down at "그 칸"
  face = mixFace(face, { ...focus, gazeX: 0.8, gazeY: 0.8 }, tween(f, 1243, 1258, 0, 1));
  face = mixFace(face, { ...fired, gazeX: 1, gazeY: 0 }, tween(f, 1427, 1440, 0, 1));
  face = mixFace(face, proud, tween(f, 1478, 1490, 0, 1));
  const stand = tween(f, 1262, 1280, 0, 1);
  const step = tween(f, 1461, 1478, 0, 1);
  const hx = lerp(HX, HX + 150, step);
  const hip: Pt = stand > 0 ? mixPt(SIT_STONE_HIP, [hx, STONE_TOP - 132 - Math.sin(step * Math.PI) * 30], stand) : SIT_STONE_HIP;
  const feet: [Pt, Pt] = stand < 0.5 ? SIT_STONE_FEET : step > 0 && step < 1 ? [[lerp(HX - 14, HX + 136, clamp01(step * 1.6)), STONE_TOP - 2 - Math.sin(clamp01(step * 1.6) * Math.PI) * 40], [lerp(HX + 16, HX + 166, clamp01(step * 1.6 - 0.6)), STONE_TOP - 2 - Math.sin(clamp01(step * 1.6 - 0.6) * Math.PI) * 40]] : standFeet(hx);
  // pick up the chalk (lying at 300), bend down, draw the line at LINE_X, then nudge the box with a hand
  const pick = tween(f, 1243, 1256, 0, 1);
  const bend = tween(f, 1306, 1316, 0, 1) * (1 - tween(f, 1340, 1352, 0, 1));
  const drawT = tween(f, 1316, 1336, 0, 1);
  const push = tween(f, 1395, 1404, 0, 1) * (1 - tween(f, 1414, 1422, 0, 1));
  let right: Pt = stand > 0 ? [hip[0] + 50, hip[1] - 20] : SIT_STONE_HANDS[1];
  if (f < 1262) right = mixPt(SIT_STONE_HANDS[1], [HX + 110, STONE_TOP - 6], pick * (1 - tween(f, 1256, 1262, 0, 0.6)));
  if (bend > 0) right = mixPt(right, [LINE_X, STONE_TOP + 4 + 36 * drawT], bend);
  let left: Pt = stand > 0 ? [hip[0] - 46, hip[1] - 14] : SIT_STONE_HANDS[0];
  if (push > 0) left = mixPt(left, [HX - 30, STONE_TOP - 26], push);
  const chalk: Pt | null = f < 1243 ? [HX + 110, STONE_TOP - 6] : f < 1352 ? right : null;
  const rot = bend * -18;
  return { pose: { hip: [hip[0], hip[1] + bend * 30], rot, feet, hands: [left, right], face }, shoes: f >= 1436, chalk };
};

// ---------- the research: a year of stones (full screen, 1080×1920) ----------
const ROWS = [500, 900, 1300];
const DAYS7 = ["월", "화", "수", "목", "금", "토", "일"];
const colX = (i: number) => 125 + i * 124;
// landmarks: row 0 starts the year, row 1 starts a month, row 2 holds a birthday (수)
const MARKS = [
  { row: 0, col: 0, label: "새해", at: 814 },
  { row: 1, col: 0, label: "새 달", at: 829 },
  { row: 2, col: 2, label: "생일", at: 853 },
];
const Firework: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g opacity={t * (1 - clamp01((t - 0.7) / 0.3) * 0.5)}>
    {Array.from({ length: 10 }, (_, k) => {
      const a = (k / 10) * Math.PI * 2;
      return <line key={k} x1={x + Math.cos(a) * 10 * t} y1={y + Math.sin(a) * 10 * t} x2={x + Math.cos(a) * 34 * t} y2={y + Math.sin(a) * 34 * t} stroke={k % 2 ? COL.monday : COL.hero} strokeWidth={4} strokeLinecap="round" />;
    })}
  </g>
);
const Cake: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g>
    <Glow id="cakeg" x={x} y={y - 40} r={70} color={COL.lamp} o={0.8} />
    <Shape pts={rrPts(x - 26, y - 30, 52, 30, 5)} seed="cake" f={f} fill="#E9C9D6" sw={1.6} />
    <rect x={x - 2} y={y - 46} width={4} height={16} fill="#F4F4F4" />
    <ellipse cx={x} cy={y - 51} rx={4} ry={6 + Math.sin(f * 0.6)} fill={COL.lamp} />
  </g>
);
const SearchBar: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x},${y}) scale(${0.6 + 0.4 * t})`} opacity={t}>
    <Glow id={`sb${x}${y}`} x={0} y={0} r={130} color={COL.phone} o={0.5} />
    <rect x={-92} y={-26} width={184} height={52} rx={26} fill="#F1F4FA" />
    <circle cx={-64} cy={-3} r={10} fill="none" stroke="#1A1A1A" strokeWidth={4} />
    <line x1={-57} y1={4} x2={-49} y2={12} stroke="#1A1A1A" strokeWidth={4} strokeLinecap="round" />
    <text x={12} y={11} textAnchor="middle" fontFamily={JUA} fontSize={32} fill="#1A1A1A">다이어트</text>
  </g>
);
const GymDoor: React.FC<{ x: number; y: number; t: number; f: number; id: string }> = ({ x, y, t, f, id }) => (
  <g opacity={t} transform={`translate(${x},${y}) scale(${0.7 + 0.3 * t})`}>
    <Glow id={id + "g"} x={0} y={-40} r={90} color={COL.street} o={0.6} />
    <Shape pts={rrPts(-26, -84, 52, 84, 4)} seed={id} f={f} fill="#3A3A48" />
    <rect x={-20} y={-78} width={40} height={72} fill={COL.street} opacity={0.6} />
    {/* dumbbell sign */}
    <rect x={-16} y={-58} width={32} height={6} fill="#1A1A1A" />
    <rect x={-20} y={-64} width={7} height={18} rx={2} fill="#1A1A1A" />
    <rect x={13} y={-64} width={7} height={18} rx={2} fill="#1A1A1A" />
    {[0, 1, 2].map((k) => <ellipse key={k} cx={-44 - k * 22} cy={-4 - (k % 2) * 8} rx={6} ry={4} fill={COL.hero} opacity={0.75} />)}
  </g>
);
const Pledge: React.FC<{ x: number; y: number; t: number; f: number; id: string }> = ({ x, y, t, f, id }) => (
  <g opacity={t} transform={`translate(${x},${y}) rotate(${6 - 6 * t}) scale(${0.7 + 0.3 * t})`}>
    <Shape pts={rrPts(-30, -40, 60, 54, 4)} seed={id} f={f} fill="#F2EAD8" sw={1.6} />
    {[0, 1, 2].map((k) => <line key={k} x1={-20} x2={k === 2 ? 4 : 20} y1={-28 + k * 12} y2={-28 + k * 12} stroke="#8A8A94" strokeWidth={3} />)}
    <path d="M-6,4 l8,6 l14,-16" stroke={COL.hero} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

const Year: React.FC<{ f: number }> = ({ f }) => {
  const zoom = tween(f, 482, 1190, 1.0, 1.06);
  // each row of the year appears from left to right
  const appear = (r: number, c: number) => tween(f, 492 + r * 30 + c * 5, 504 + r * 30 + c * 5, 0, 1);
  const search = [627, 640, 653].map((at) => tween(f, at, at + 8, 0, 1) * (1 - tween(f, 700, 712, 0, 1)));
  const gym = tween(f, 712, 722, 0, 1);
  const pledge = tween(f, 776, 786, 0, 1);
  // line 7: weekend wrappers, the dividing lines, the old 칸 dimming, the new stones brightening
  const wrapIn = tween(f, 930, 960, 0, 1);
  const cut = [1021, 1034, 1047].map((at) => tween(f, at, at + 14, 0, 1));
  const old = tween(f, 1071, 1100, 0, 1);
  const fresh = tween(f, 1127, 1150, 0, 1);
  const out = tween(f, 1176, 1190, 1, 0);
  return (
    <g transform={`translate(540,960) scale(${zoom}) translate(-540,-960)`} opacity={out}>
      <rect x={-200} y={-200} width={W + 400} height={2400} fill={COL.bg} />
      {/* the faint return path between rows: the year snakes on */}
      {[0, 1].map((r) => (
        <path key={r} d={`M${colX(6) + 50},${ROWS[r] + 20} C${colX(6) + 120},${ROWS[r] + 140} ${colX(0) - 120},${ROWS[r + 1] - 160} ${colX(0) - 52},${ROWS[r + 1] + 20}`} stroke={COL.line} strokeWidth={2} strokeDasharray="6 12" fill="none" opacity={0.35 * appear(r + 1, 0)} />
      ))}
      {ROWS.map((y, r) => (
        <g key={r}>
          <rect x={-200} y={y + 18} width={W + 400} height={60} fill={COL.water} opacity={appear(r, 0)} />
          {DAYS7.map((d, c) => {
            const mark = MARKS.find((m) => m.row === r && m.col === c);
            const isNew = c === 0 || !!mark;
            const markT = mark ? tween(f, mark.at, mark.at + 8, 0, 1) : 0;
            const isOld = c >= 4; // 금 토 일: the old 칸 of each week
            const o = appear(r, c) * (isOld ? 1 - old * 0.5 : 1);
            const lit = isNew ? Math.max(search[r] * (c === 0 ? 1 : 0), markT, fresh) : 0;
            return (
              <g key={c} opacity={o}>
                <Glow id={`yg${r}${c}`} x={colX(c)} y={y} r={110} color={COL.monday} o={lit * 0.8} />
                <Shape pts={rrPts(colX(c) - 50, y + (isOld ? old * 8 : 0), 100, 40, 14)} seed={`ys${r}${c}`} f={f} fill={lit > 0.3 ? "#4A3E2C" : COL.stone} stroke={lit > 0.3 ? COL.monday : COL.line} />
                <text x={colX(c)} y={y + 31 + (isOld ? old * 8 : 0)} textAnchor="middle" fontFamily={JUA} fontSize={30} fill={lit > 0.3 ? COL.monday : "#A8A8B4"}>{d}</text>
              </g>
            );
          })}
          {/* weekend wrappers (line 7) */}
          {[4, 5, 6].map((c, k) => (
            <Wrapper key={c} x={colX(c) + (k % 2 ? 10 : -12)} y={y - 8 + (1 - wrapIn) * -80 + old * 8} c={WRAP_COL[(r + k) % WRAP_COL.length]} r={k * 50 + r * 20} seed={`yw${r}${c}`} f={f} o={wrapIn * (1 - old * 0.55)} />
          ))}
          {/* the 칸 line before every new week (and before the birthday) */}
          {r > 0 && cut[r] > 0 && <rect x={colX(0) - 66} y={y + 40 - 150 * cut[r]} width={6} height={150 * cut[r]} rx={3} fill={COL.chalk} opacity={0.9} />}
          {r === 0 && cut[0] > 0 && <rect x={colX(0) - 66} y={y + 40 - 150 * cut[0]} width={6} height={150 * cut[0]} rx={3} fill={COL.chalk} opacity={0.9} />}
          {r === 2 && cut[2] > 0 && <rect x={colX(2) - 65} y={y + 40 - 150 * cut[2]} width={6} height={150 * cut[2]} rx={3} fill={COL.chalk} opacity={0.9} />}
          <g transform={`translate(${colX(1) + 30},${y - 120}) scale(1.45)`}><SearchBar x={0} y={0} t={search[r]} /></g>
        </g>
      ))}
      {/* line 6: gym, pledges and the landmarks */}
      {MARKS.map((m, i) => {
        const t = tween(f, m.at, m.at + 8, 0, 1);
        const x = colX(m.col);
        const y = ROWS[m.row];
        return (
          <g key={i}>
            <g transform={`translate(${x + 95},${y - 4}) scale(1.5)`}><GymDoor x={0} y={0} t={gym} f={f} id={`gd${i}`} /></g>
            <g transform={`translate(${x + 230},${y - 30}) scale(1.5)`}><Pledge x={0} y={0} t={pledge} f={f} id={`pl${i}`} /></g>
            <text x={x} y={y - 170} textAnchor="middle" fontFamily={JUA} fontSize={58} fill={COL.white} opacity={t}>{m.label}</text>
            {m.label === "생일" ? (t > 0 && <g opacity={t} transform={`translate(${x},${y}) scale(1.5) translate(${-x},${-y})`}><Cake x={x} y={y - 2} f={f} /></g>) : <Firework x={x} y={y - 100} t={tween(f, m.at, m.at + 20, 0, 1)} />}
          </g>
        );
      })}
    </g>
  );
};

// ---------- tonight: ten minutes under the streetlight (full screen) ----------
const STREET = 1330;
const Street: React.FC<{ f: number }> = ({ f }) => {
  const walk = tween(f, 1490, 1600, 0, 1);
  const hx = lerp(260, 600, walk);
  const moving = walk > 0 && walk < 1 ? 1 : 0;
  const k = 1.35;
  const hip: Pt = [hx, STREET - 132 * k + (moving ? -Math.abs(Math.sin(hx / 34)) * 6 : 0)];
  const ph = hx / 34;
  const feetW: [Pt, Pt] = [0, 1].map((i) => {
    const s = Math.sin(ph + i * Math.PI);
    return [hx + (s * 26 * moving - 12 + i * 24) * k, STREET - 4 - Math.max(0, Math.cos(ph + i * Math.PI)) * 14 * moving * k] as Pt;
  }) as [Pt, Pt];
  const face = moving ? { ...fired, gazeX: 1 } : mixFace({ ...fired, gazeX: 1 }, proud, tween(f, 1600, 1616, 0, 1));
  const swing = Math.sin(ph) * 24 * moving;
  const zoom = tween(f, 1490, 1650, 1, 1.07);
  return (
    <g transform={`translate(540,1100) scale(${zoom}) translate(-540,-1100)`}>
      <rect x={-200} y={-200} width={W + 400} height={2400} fill={COL.bg} />
      <Glow id="st-light" x={720} y={780} r={980} color={COL.street} o={1} />
      <Glow id="st-chalk" x={130} y={STREET - 200} r={360} color={COL.chalk} o={0.45} />
      {/* houses, dark, one lit window */}
      <Shape pts={rrPts(-40, 900, 300, STREET - 900, 4)} seed="hs1" f={f} fill={COL.tree} />
      <rect x={60} y={980} width={60} height={70} fill={COL.lamp} opacity={0.5} />
      <Shape pts={rrPts(860, 960, 260, STREET - 960, 4)} seed="hs2" f={f} fill={COL.tree} />
      {/* streetlight */}
      <Shape pts={rrPts(712, 780, 16, STREET - 780, 4)} seed="pole" f={f} fill={COL.prop2} />
      <Shape pts={[[670, 780], [770, 780], [752, 746], [688, 746]]} seed="lamphead" f={f} fill="#8A7040" />
      <ellipse cx={720} cy={785} rx={40} ry={8} fill={COL.street} opacity={0.9} />
      {/* pavement */}
      <rect x={-200} y={STREET} width={W + 400} height={60} fill="#17171F" />
      <Shape pts={[[-200, STREET], [W + 200, STREET]]} closed={false} seed="sfl" f={f} stroke={COL.floor} sw={2.5} />
      <Shape pts={[[-200, STREET + 60], [W + 200, STREET + 60]]} closed={false} seed="sfl2" f={f} stroke={COL.floor} sw={1.6} opacity={0.6} />
      {/* tonight's line, behind him */}
      <rect x={126} y={STREET - 300} width={8} height={300} rx={4} fill={COL.chalk} opacity={0.85} />
      <rect x={108} y={STREET - 300} width={44} height={300} rx={20} fill={COL.chalk} opacity={0.12} />
      {/* the shadow, pebble-sized, on the old side of the line */}
      <Shadow x={70} floor={STREET} s={0.16} f={f} id="st-sh" />
      <g transform={`translate(${hip[0]},${hip[1]}) scale(${k}) translate(${-hip[0]},${-hip[1]})`}>
        <Hero
          p={{
            hip,
            rot: 0,
            feet: feetW.map(([x, y]) => [hip[0] + (x - hip[0]) / k, hip[1] + (y - hip[1]) / k]) as [Pt, Pt],
            hands: moving ? [[hip[0] - 40 + swing, hip[1] - 20], [hip[0] + 40 - swing, hip[1] - 22]] : [[hip[0] - 50, hip[1] - 12], [hip[0] + 52, hip[1] - 14]],
            face,
          }}
          f={f}
          shoes
          id="st"
        />
      </g>
    </g>
  );
};

// ---------- camera ----------
const Cam: React.FC<{ fx: number; fy: number; s: number; children: React.ReactNode }> = ({ fx, fy, s, children }) => (
  <g transform={`translate(540,960) scale(${s}) translate(${-fx},${-fy})`}>{children}</g>
);

// ---------- captions (white, two words at a time, broken at punctuation) ----------
const PAGES = (() => {
  const pages: (typeof WORDS)[] = [];
  let cur: typeof WORDS = [];
  WORDS.forEach((w, i) => {
    cur.push(w);
    const next = WORDS[i + 1];
    if (/[.,?!]$/.test(w.text) || cur.length === 2 || !next || next.line !== w.line) { pages.push(cur); cur = []; }
  });
  return pages;
})();
const Captions: React.FC<{ f: number; y: number }> = ({ f, y }) => {
  const ms = (f / 30) * 1000;
  const page = PAGES.find((p, i) => {
    const next = PAGES[i + 1];
    const end = next && next[0].line === p[0].line ? next[0].startMs - 60 : p[p.length - 1].endMs + 350;
    return ms >= p[0].startMs - 60 && ms < end;
  });
  if (!page) return null;
  const pop = tween(f, (page[0].startMs / 1000) * 30 - 2, (page[0].startMs / 1000) * 30 + 3, 0.88, 1);
  return (
    <div style={{ position: "absolute", left: 60, width: W - 60 - 160, top: y, transform: `translateY(-50%) scale(${pop})`, textAlign: "center", fontFamily: JUA, fontSize: 92, lineHeight: 1.15 }}>
      {page.map((w, i) => {
        const active = ms >= w.startMs - 40;
        return (
          <span key={i} style={{ color: COL.white, opacity: active ? 1 : 0.45, WebkitTextStroke: `12px ${COL.bg}`, paintOrder: "stroke fill", margin: "0 14px", display: "inline-block" }}>
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

const Sfx: React.FC<{ name: string; at: number; len: number; vol?: number; rate?: number }> = ({ name, at, len, vol = 0.4, rate }) => (
  <Sequence from={at} durationInFrames={len} layout="none">
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} playbackRate={rate} />
  </Sequence>
);

const TOP_Y = 20;
const BOT_Y = 812;
const LAZY_LINES: { text: string; from: number; to: number }[] = [
  { text: "이번 주는 망했어.", from: 150, to: 224 },
  { text: "월요일부터 진짜로.", from: 290, to: 348 },
  { text: "어차피 월요일부터니까.", from: 418, to: 480 },
  { text: "월요일…인데?", from: 1246, to: 1306 },
];
const shadowSize = (f: number) =>
  f < 482
    ? interpolate(f, [118, 150, 228, 300, 363, 410, 470], [0, 0.8, 0.85, 1.0, 1.08, 1.2, 1.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : interpolate(f, [1190, 1300, 1440, 1452, 1464, 1480], [1.3, 1.3, 1.05, 0.8, 0.5, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

// ---------- the film ----------
export const FreshStart: React.FC = () => {
  const f = useCurrentFrame();
  const panels = (top: React.ReactNode, bottom: React.ReactNode) => (
    <svg width={W} height={1920} viewBox={`0 0 ${W} 1920`}>
      <rect width={W} height={1920} fill={COL.bg} />
      <defs>
        <clipPath id="topclip"><rect x={0} y={0} width={W} height={958} /></clipPath>
        <clipPath id="botclip"><rect x={0} y={962} width={W} height={958} /></clipPath>
      </defs>
      <g clipPath="url(#topclip)">{top}</g>
      <g clipPath="url(#botclip)">{bottom}</g>
      <line x1={0} x2={W} y1={960} y2={960} stroke={COL.floor} strokeWidth={3} />
    </svg>
  );

  let scene: React.ReactNode = null;
  let labels = false;
  let lazy: { text: string; x: number; y: number; o: number; size: number }[] = [];
  let captionY = 1615;
  const s = shadowSize(f);
  const SHX = HX; // the shadow stands where the hero stands, in his own panel

  // kitchen state, shared by the intro and line 2
  const kitchenHero = (k: number): { hero: HeroPose; stick: { p: Pt; rot: number; bite: number } | null } => {
    const lift = tween(k, 126, 140, 0, 1) * (1 - tween(k, 186, 200, 0, 1));
    const bite = tween(k, 143, 150, 0, 1);
    let face: Face = { ...neutral, gazeX: -0.8, gazeY: 0.6, brow: 0.1, browY: 0.08 };
    if (k < 40) face = { ...neutral, gazeX: -0.8, gazeY: 0.6 };
    else if (k < 62) face = mixFace({ ...neutral, brow: 0.12, browY: 0.1, gazeX: -0.3 }, tired, tween(k, 44, 60, 0, 1));
    else {
      face = mixFace({ ...tired, gazeX: -0.5 }, { ...neutral, mouth: 0.3, gazeX: -0.8, gazeY: 0.4 }, tween(k, 120, 134, 0, 1));
      face = mixFace(face, { ...neutral, gazeX: -1, gazeY: 0.7, brow: -0.05 }, tween(k, 160, 172, 0, 1)); // the phone
      face = mixFace(face, tired, tween(k, 187, 205, 0, 1));
    }
    const handR: Pt = mixPt([500, TABLE[2] - 10], [SIT[0] - 10, SIT[1] - 190], lift);
    return {
      hero: { hip: SIT, rot: 0, feet: [[SIT[0] - 30, 796], [SIT[0] + 32, 796]], hands: [[470, TABLE[2] - 8], handR], face },
      stick: k >= 100 ? { p: [handR[0] - 4, handR[1] - 2], rot: -60 * lift, bite } : null,
    };
  };

  if (f < 62) {
    // Fast intro: three cuts under 1 s each, the camera pushing in on each subject.
    const kh = kitchenHero(f);
    const cam =
      f < 20 ? { fx: 290, fy: TABLE[2] - 30, s: tween(f, 0, 20, 3.2, 3.9) } // the box opening
        : f < 40 ? { fx: 420, fy: TABLE[2] - 40, s: tween(f, 20, 40, 6.2, 7.2) } // "다이어트 1일차", crossed out
          : { fx: SIT[0], fy: SIT[1] - 190, s: tween(f, 40, 62, 3.3, 4.1) }; // the tired face
    scene = (
      <svg width={W} height={1920} viewBox={`0 0 ${W} 1920`}>
        <rect width={W} height={1920} fill={COL.bg} />
        <Cam {...cam}><Kitchen f={f} id="intro" fridge={1} lid={tween(f, 2, 14, 0, 1)} hero={kh.hero} stick={null} phoneOn={1} strike={tween(f, 26, 36, 0, 1)} /></Cam>
      </svg>
    );
    captionY = 1480;
  } else if (f < 482) {
    // Thursday night, then the stream of days
    const k = tween(f, 228, 262, 0, 1); // kitchen -> stream
    const kh = kitchenHero(f);
    const st = streamAt(f);
    const hs = heroStone(f);
    const point = tween(f, 286, 298, 0, 1) * (1 - tween(f, 352, 362, 0, 1));
    const throwArm = f >= 360 && f < 412 ? Math.abs(Math.sin(((f - 360) / 18) * Math.PI)) : 0;
    const arm = Math.max(point, throwArm);
    const hand: Pt = point > throwArm ? [230, -300] : [120, -330];
    const top = (
      <g transform={`translate(0,${TOP_Y})`}>
        {k < 1 && (
          <g opacity={1 - k}>
            <Kitchen f={f} id="kt" fridge={0.55} lid={1} hero={null} stick={null} phoneOn={0.2} strike={1} shadow={{ x: 640, s }} />
          </g>
        )}
        {k > 0 && (
          <g opacity={k}>
            <Zoom on={k}><Stream f={f} id="st-top" st={st}>
              <ShadowArm x={SHX} floor={STONE_TOP} s={s} f={f} id="sht" arm={arm} hand={hand} />
            </Stream></Zoom>
          </g>
        )}
      </g>
    );
    const bottom = (
      <g transform={`translate(0,${BOT_Y - 150})`}>
        {k < 1 && <g opacity={1 - k}><Kitchen f={f} id="kb" fridge={1} lid={1} hero={kh.hero} stick={kh.stick} phoneOn={1 - tween(f, 176, 190, 0, 0.8)} strike={tween(f, 174, 186, 0, 1)} /></g>}
        {k > 0 && (
          <g opacity={k}>
            <Zoom on={k}><Stream f={f} id="st-bot" st={st}>
              <Hero p={hs.pose} f={f} id="hs" />
            </Stream></Zoom>
          </g>
        )}
      </g>
    );
    scene = panels(top, bottom);
    labels = true;
    // in the kitchen the line sits over the table (the fridge is on his right); on the stones, beside his head
    const pos = k < 0.5 ? { x: 150, y: TOP_Y + 800 - SHADOW_HEAD * s - 120 } : { x: zx(SHX + 110 * s + 10), y: TOP_Y + zy(STONE_TOP - SHADOW_HEAD * s) - 40 };
    lazy = LAZY_LINES.filter((l) => f >= l.from && f < l.to).map((l) => ({
      text: l.text, ...pos, size: 54,
      o: tween(f, l.from, l.from + 8, 0, 1) * tween(f, l.to - 8, l.to, 1, 0),
    }));
  } else if (f < 1190) {
    scene = (
      <svg width={W} height={1920} viewBox={`0 0 ${W} 1920`}>
        <Year f={f} />
      </svg>
    );
    captionY = 1560;
  } else if (f < 1490) {
    const st = streamAt(f);
    const hs = heroStone(f);
    st.wraps = WRAP_TIMES.map(([, kk]) => ({ stone: kk + 1, t: 1 }));
    st.dim = [1, 1, 1];
    st.monday = 1 - tween(f, 1340, 1380, 0, 0.6);
    st.chalk = hs.chalk;
    st.chalkGlow = hs.chalk ? tween(f, 1243, 1256, 0.15, 1) : 0;
    const squint = tween(f, 1246, 1258, 0, 1);
    const top = (
      <g transform={`translate(0,${TOP_Y})`}>
        <Zoom on={1}><Stream f={f} id="st-top2" st={{ ...st, chalk: null }}>
          <ShadowArm x={SHX - 40} floor={STONE_TOP} s={s} f={f} id="sht2" squint={squint} />
        </Stream></Zoom>
      </g>
    );
    const bottom = (
      <g transform={`translate(0,${BOT_Y - 150})`}>
        <Zoom on={1}><Stream f={f} id="st-bot2" st={st}>
          <Hero p={hs.pose} f={f} id="hs2" shoes={hs.shoes} />
        </Stream></Zoom>
      </g>
    );
    scene = panels(top, bottom);
    labels = true;
    const base = { x: zx(SHX - 40 + 110 * s + 10), y: TOP_Y + zy(STONE_TOP - SHADOW_HEAD * s) - 40 };
    if (f < 1380) {
      lazy = LAZY_LINES.filter((l) => f >= l.from && f < l.to).map((l) => ({ text: l.text, ...base, size: 54, o: tween(f, l.from, l.from + 8, 0, 1) * tween(f, l.to - 8, l.to, 1, 0) }));
    } else {
      // his favourite word falls apart, one letter at a time
      const word = ["월", "요", "일", "…"];
      const drops = [1440, 1452, 1464, 1472];
      lazy = word.map((ch, i) => {
        const d = tween(f, drops[i], drops[i] + 14, 0, 1);
        return { text: ch, x: zx(SHX - 40 + 110 * 1.3 + 10) + i * 70, y: TOP_Y + zy(STONE_TOP - SHADOW_HEAD * 1.3) - 50 + d * 300, size: 76, o: tween(f, 1384, 1394, 0, 1) * (1 - d) };
      });
    }
  } else {
    scene = (
      <svg width={W} height={1920} viewBox={`0 0 ${W} 1920`}>
        <Street f={f} />
      </svg>
    );
    captionY = 1560;
  }

  const title = tween(f, 1506, 1516, 0, 1);
  const underline = tween(f, 1564, 1584, 0, 1);
  const flash = Math.max(f >= 482 && f < 488 ? 1 - (f - 482) / 6 : 0, f >= 1490 && f < 1496 ? 1 - (f - 1490) / 6 : 0) * 0.22;

  return (
    <AbsoluteFill style={{ background: COL.bg }}>
      {scene}
      {labels && (
        <>
          <div style={{ position: "absolute", left: 70, top: 230, fontFamily: JUA, fontSize: 60, color: COL.violet, opacity: tween(f, 62, 70, 0, 1) }}>게으른 나</div>
          <div style={{ position: "absolute", left: 70, top: 1050, fontFamily: JUA, fontSize: 60, color: COL.hero, opacity: tween(f, 62, 70, 0, 1) }}>한걸음 나</div>
        </>
      )}
      {lazy.map((l, i) => (
        <div key={i} style={{ position: "absolute", left: l.x, top: l.y, fontFamily: JUA, fontSize: l.size, color: COL.violet, opacity: l.o, whiteSpace: "nowrap", transform: "translateY(-50%)" }}>
          {l.text}
        </div>
      ))}
      {f < 1506 && <Captions f={f} y={captionY} />}
      {title > 0 && (
        <div style={{ position: "absolute", left: 60, width: W - 220, top: 430, textAlign: "center", opacity: title, transform: `scale(${0.9 + 0.1 * title})` }}>
          <div style={{ fontFamily: JUA, fontSize: 132, color: COL.white, display: "inline-block", position: "relative", whiteSpace: "nowrap" }}>
            월요일 말고, 오늘.
            <div style={{ position: "absolute", left: 0, bottom: -18, height: 12, borderRadius: 6, width: `${underline * 100}%`, background: COL.violet }} />
          </div>
        </div>
      )}
      {flash > 0 && <AbsoluteFill style={{ background: COL.white, opacity: flash }} />}

      {/* voice, one clip per line */}
      {LINE_STARTS.map((at, i) => (
        <Sequence key={i} from={at} layout="none">
          <Audio src={staticFile(`voice/fresh-start/line${i + 1}.mp3`)} volume={1} />
        </Sequence>
      ))}

      {/* sound, all made in code */}
      <Audio src={staticFile("sfx/roomtone.wav")} volume={0.12} loop />
      <Sequence from={0} durationInFrames={262} layout="none"><Audio src={staticFile("sfx/fresh-start/fridge.wav")} volume={0.18} loop /></Sequence>
      <Sequence from={228} durationInFrames={254} layout="none"><Audio src={staticFile("sfx/fresh-start/stream.wav")} volume={(fr) => interpolate(fr, [0, 30], [0, 0.22], { extrapolateRight: "clamp" })} loop /></Sequence>
      <Sequence from={1190} durationInFrames={300} layout="none"><Audio src={staticFile("sfx/fresh-start/stream.wav")} volume={(fr) => interpolate(fr, [0, 20], [0, 0.2], { extrapolateRight: "clamp" })} loop /></Sequence>
      <Sfx name="pop" at={3} len={10} vol={0.3} />
      <Sfx name="whoosh" at={20} len={12} vol={0.15} />
      <Sfx name="scribble" at={26} len={12} vol={0.35} />
      <Sfx name="whoosh" at={40} len={12} vol={0.15} />
      <Sfx name="pop" at={143} len={10} vol={0.2} rate={0.8} />
      <Sfx name="whoosh" at={226} len={20} vol={0.22} />
      <Sfx name="shimmer" at={282} len={40} vol={0.16} />
      {WRAP_TIMES.map(([at], i) => <Sfx key={i} name="fresh-start/plop" at={at + 13} len={11} vol={0.4} />)}
      <Sfx name="whoosh" at={480} len={18} vol={0.2} />
      {[0, 1, 2].map((r) => <Sfx key={r} name="pop" at={492 + r * 30} len={10} vol={0.15} />)}
      {[627, 640, 653].map((at) => <Sfx key={at} name="pop" at={at} len={10} vol={0.3} />)}
      <Sfx name="click" at={712} len={6} vol={0.35} />
      <Sfx name="scribble" at={776} len={20} vol={0.3} />
      {[814, 829].map((at) => <Sfx key={at} name="shimmer" at={at} len={28} vol={0.18} />)}
      <Sfx name="pop" at={853} len={10} vol={0.3} />
      {[930, 940, 950].map((at) => <Sfx key={at} name="puff" at={at} len={12} vol={0.15} />)}
      {[1021, 1034, 1047].map((at) => <Sfx key={at} name="fresh-start/chalk" at={at} len={14} vol={0.35} />)}
      <Sfx name="shimmer" at={1127} len={30} vol={0.18} />
      <Sfx name="whoosh" at={1188} len={16} vol={0.18} />
      <Sfx name="shimmer" at={1243} len={24} vol={0.14} />
      <Sfx name="fresh-start/chalk" at={1316} len={48} vol={0.5} />
      <Sfx name="shimmer" at={1340} len={36} vol={0.2} />
      <Sfx name="fresh-start/slide" at={1397} len={18} vol={0.45} />
      {[1440, 1452, 1464].map((at) => <Sfx key={at} name="puff" at={at} len={14} vol={0.25} />)}
      <Sfx name="step" at={1468} len={8} vol={0.45} />
      <Sfx name="step" at={1478} len={8} vol={0.45} />
      <Sequence from={1490} layout="none"><Audio src={staticFile("sfx/cricket.wav")} volume={0.18} loop /></Sequence>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <Sfx key={i} name="step" at={1494 + i * 13} len={8} vol={0.35} />)}
      <Sfx name="shimmer" at={1564} len={30} vol={0.18} />
    </AbsoluteFill>
  );
};
