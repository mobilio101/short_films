// 한걸음: "딱 5분만." (vertical Short, 52 s). Rules in HANGEOLEUM.md, plan in STORY.md.
// The hero, the shadow and the drawing style follow the approved test (src/films/test-hangeoleum);
// the rainy desk, the scribble ball (막막함), the drawer, the balance scale, the kitchen timer and the
// "오늘 밤 / 내일 아침" split are this film's own.
//   0–62      fast intro: the blank 보고서.docx, the hand going for the duster, the face looking away
//   62–430    the rainy evening: the scribble ball pops up, the cleaning spree, the ball shut in the drawer
//   430–712   what researchers say: a balance scale, 지금 기분 vs 나중의 목표
//   712–878   split 오늘 밤 / 내일 아침: the drawer slides down into tomorrow
//   878–1035  the heavy morning: the drawer opens, the ball comes out twice as big
//   1035–1385 the kitchen timer set to 5, the first line, the ball unwinds and the shadow shrinks
//   1385–1560 end card: the duster still on the desk, the last thread becomes the title underline
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont } from "@remotion/google-fonts/Jua";
import { LINE_STARTS, WORDS } from "./words";

export const FIVE_MINUTES_DURATION = 1560;

const JUA = loadFont("normal", { weights: ["400"] }).fontFamily;

const COL = {
  bg: "#0B0B10",
  wall: "#111118",
  wallAm: "#1A1D27",
  floor: "#8A8A94",
  line: "#8A8A94",
  hero: "#F5A623",
  face: "#1A1A1A",
  shadow: "#000000",
  violet: "#8B6CFF",
  white: "#FFFFFF",
  prop: "#1E1E28",
  prop2: "#262632",
  screen: "#DCE8FF",
  page: "#F4F6FB",
  lamp: "#FFD58A",
  rain: "#7E8BA8",
  morning: "#C9D6EA",
  ball: "#A79CC9",
  timer: "#EFE4CF",
  timerRed: "#E2574C",
  duster: "#D9C9F2",
  book1: "#4A5A7A",
  book2: "#6B4F5E",
  book3: "#4F6B5A",
};

const W = 1080;
const FLOOR = 800;
const R = 60;
const BODY_H = 120;
const BODY_W = 90;
const DESK = 588; // desk top

const ease = Easing.bezier(0.45, 0, 0.25, 1);
const tween = (f: number, a: number, b: number, from: number, to: number) =>
  interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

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
const circlePts = (cx: number, cy: number, r: number, n = 14): Pt[] =>
  Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * Math.PI * 2) * r, cy + Math.sin((i / n) * Math.PI * 2) * r] as Pt);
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
const Hero: React.FC<{ p: HeroPose; f: number }> = ({ p, f }) => {
  const breathe = 1 + 0.018 * Math.sin(f * 0.16);
  const { face } = p;
  const shoulder = toWorld(p.hip, p.rot, 0, -BODY_H * 0.72);
  const limb = { stroke: COL.hero, strokeWidth: 15, strokeLinecap: "round" as const, fill: "none" };
  const hy = -BODY_H - R * 0.55;
  return (
    <g>
      {p.feet.map((ft, i) => <path key={"l" + i} d={noodle(toWorld(p.hip, p.rot, i ? 10 : -10, -6), ft, i ? 14 : -14)} {...limb} />)}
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
const Shadow: React.FC<{ x: number; floor: number; s: number; f: number; id: string; squint?: number; tilt?: number }> = ({ x, floor, s, f, id, squint = 0, tilt = 0 }) => {
  if (s <= 0.02) return null;
  const sway = Math.sin(f * 0.07) * 4;
  const r = 78, bh = 200, bw = 130;
  return (
    <g transform={`translate(${x + sway},${floor}) scale(${s}) rotate(${tilt})`}>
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
const neutral: Face = { brow: 0, browY: 0, mouth: 0, lid: 1, gazeX: 0.9, gazeY: 0.3 };
const heavy: Face = { brow: -0.18, browY: -0.02, mouth: -0.3, lid: 0.85, gazeX: 0.8, gazeY: 0.2 };
const perky: Face = { brow: -0.1, browY: 0.22, mouth: 0.4, lid: 1, gazeX: -0.9, gazeY: -0.4 };
const relaxed: Face = { brow: -0.06, browY: 0.08, mouth: 0.5, lid: 0.7, gazeX: 0.2, gazeY: -0.2 };
const sleepy: Face = { brow: -0.1, browY: -0.06, mouth: -0.15, lid: 0.45, gazeX: 0.6, gazeY: 0.4 };
const sunk: Face = { brow: -0.24, browY: -0.1, mouth: -0.45, lid: 0.7, gazeX: 0.3, gazeY: -0.6 };
const resolve: Face = { brow: 0.03, browY: 0.04, mouth: 0.05, lid: 1, gazeX: 1, gazeY: 0.5 };
const focus: Face = { brow: 0.02, browY: 0.02, mouth: 0.12, lid: 1, gazeX: 1, gazeY: 0.3 };
const light: Face = { brow: -0.06, browY: 0.12, mouth: 0.6, lid: 1, gazeX: 0.9, gazeY: 0.2 };
const mixFace = (a: Face, b: Face, t: number): Face => ({
  brow: lerp(a.brow, b.brow, t), browY: lerp(a.browY, b.browY, t), mouth: lerp(a.mouth, b.mouth, t),
  lid: lerp(a.lid, b.lid, t), gazeX: lerp(a.gazeX, b.gazeX, t), gazeY: lerp(a.gazeY, b.gazeY, t),
});
const mixPt = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

// ---------- the scribble ball: 막막함 as a tangle of grey-violet thread ----------
const Ball: React.FC<{ x: number; y: number; r: number; o: number; f: number; id: string }> = ({ x, y, r, o, f, id }) => {
  if (o <= 0.01 || r <= 1) return null;
  const n = 150;
  const t = f * 0.03;
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const u = i / n;
    const a1 = u * Math.PI * 2 * 7.3 + noise2D(id + "a", u * 3, t) * 1.2;
    const a2 = u * Math.PI * 2 * 3.1 + 1.3;
    const rr = r * (0.62 + 0.3 * noise2D(id + "r", u * 5, t * 0.7));
    const px = x + Math.cos(a1) * rr * 0.75 + Math.cos(a2) * r * 0.28;
    const py = y + Math.sin(a1) * rr * 0.7 + Math.sin(a2 * 1.3) * r * 0.24;
    pts.push(`${i ? "L" : "M"}${px.toFixed(1)},${py.toFixed(1)}`);
  }
  return (
    <g opacity={o}>
      <Glow id={`${id}-bg`} x={x} y={y} r={r * 2.2} color={COL.violet} o={0.35} />
      <path d={pts.join(" ")} fill="none" stroke={COL.ball} strokeWidth={Math.max(3, r * 0.07)} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
};

// ---------- the room (one panel, 1080×960; the wall carries on beyond the panel for close-ups) ----------
type RoomSt = {
  morning: number; lamp: number; bright: number;
  laptop: number; screen: number; cursor: boolean; typed: number;
  books: number; pens: number; papers: number;
  drawer: number; drawerGone: boolean;
  ball: { x: number; y: number; r: number; o: number } | null;
  hours: number;
  timer: { at: Pt; wind: number; shake: number; show: boolean };
  duster: Pt | null;
  hero: HeroPose | null; holdDuster: Pt | null; holdSpray: Pt | null; puff: number;
  shadow: { x: number; s: number; squint: number; tilt: number; floor?: number } | null;
  highlightPens: number;
};

const LAPTOP_X = 450;
const DRAWER = { x: 700, y: 612, w: 200, h: 60 };
const SIT_HIP: Pt = [335, 640];
const SIT_FEET: [Pt, Pt] = [[306, 796], [370, 796]];
const TYPE_HANDS = (f: number, on: number): [Pt, Pt] => [
  [478, 574 - on * Math.max(0, Math.sin(f * 1.3)) * 7],
  [508, 576 - on * Math.max(0, Math.sin(f * 1.3 + 2)) * 7],
];
const STAND_Y = 664;
const walkFeet = (hipX: number, moving: number, f: number): [Pt, Pt] => {
  const k = Math.sin(f * 0.55) * 16 * moving;
  return [[hipX - 18 + k, 796], [hipX + 18 - k, 796]];
};

const Duster: React.FC<{ at: Pt; rot: number; f: number; id: string }> = ({ at, rot, f, id }) => (
  <g transform={`translate(${at[0]},${at[1]}) rotate(${rot})`}>
    <line x1={0} y1={0} x2={0} y2={-46} stroke="#9A7B55" strokeWidth={7} strokeLinecap="round" />
    <Shape pts={circlePts(0, -62, 24, 12)} seed={`${id}du`} f={f} fill={COL.duster} stroke={COL.line} sw={2} />
    <Shape pts={circlePts(-14, -74, 14, 9)} seed={`${id}du2`} f={f} fill={COL.duster} stroke={COL.line} sw={2} />
    <Shape pts={circlePts(14, -76, 13, 9)} seed={`${id}du3`} f={f} fill={COL.duster} stroke={COL.line} sw={2} />
  </g>
);
const Spray: React.FC<{ at: Pt; f: number; id: string; puff: number }> = ({ at, f, id, puff }) => (
  <g transform={`translate(${at[0]},${at[1]})`}>
    <Shape pts={rrPts(-14, -10, 28, 52, 8)} seed={`${id}sp`} f={f} fill="#8FC3D9" sw={2} />
    <Shape pts={rrPts(-8, -26, 22, 16, 3)} seed={`${id}sp2`} f={f} fill={COL.prop2} sw={2} />
    {puff > 0 && [0, 1, 2].map((i) => (
      <circle key={i} cx={20 + puff * (30 + i * 16)} cy={-20 - i * 8 + Math.sin(i) * 6} r={6 + puff * 10} fill={COL.white} opacity={0.5 * (1 - puff)} />
    ))}
  </g>
);

const KitchenTimer: React.FC<{ at: Pt; wind: number; shake: number; f: number; id: string; glow: number }> = ({ at, wind, shake, f, id, glow }) => {
  const jig = Math.sin(f * 2.4) * 4 * shake;
  return (
    <g transform={`translate(${at[0] + jig},${at[1]})`}>
      <Glow id={`${id}-tg`} x={0} y={-4} r={90} color={COL.timer} o={glow} />
      <Shape pts={circlePts(0, 0, 26, 14)} seed={`${id}tm`} f={f} fill={COL.timer} sw={2} />
      <Shape pts={rrPts(-7, -34, 14, 9, 3)} seed={`${id}tk`} f={f} fill={COL.timerRed} sw={1.8} />
      {/* dial: the red arc shows how much time is wound on */}
      {wind > 0.01 && (
        <path d={`M0,0 L0,-19 A19,19 0 ${wind > 0.5 ? 1 : 0} 1 ${(Math.sin(wind * Math.PI * 2 * 0.999) * 19).toFixed(1)},${(-Math.cos(wind * Math.PI * 2 * 0.999) * 19).toFixed(1)} Z`} fill={COL.timerRed} opacity={0.85} />
      )}
      <line x1={0} y1={0} x2={Math.sin(wind * Math.PI * 2) * 17} y2={-Math.cos(wind * Math.PI * 2) * 17} stroke={COL.face} strokeWidth={3} strokeLinecap="round" />
      {wind > 0.05 && <text x={0} y={46} textAnchor="middle" fontFamily={JUA} fontSize={26} fill={COL.white} opacity={Math.min(1, wind * 6)}>5분</text>}
    </g>
  );
};

const Room: React.FC<{ st: RoomSt; f: number; id: string }> = ({ st, f, id }) => {
  const m = st.morning;
  const wallCol = m > 0.5 ? COL.wallAm : COL.wall;
  const lampO = st.lamp * (1 + 0.35 * st.bright);
  const scrH = 132 * st.laptop;
  const scrTop = 572 - scrH;
  const rainO = 1 - m;
  // clock hands
  const hAng = ((st.hours % 12) / 12) * 360;
  const mAng = (st.hours % 1) * 360;
  // pens and books: messy (0) -> tidy (1)
  const pensT = st.pens, booksT = st.books, papT = st.papers;
  return (
    <g>
      <rect x={-1200} y={-1200} width={W + 2400} height={3360} fill={COL.bg} />
      <rect x={-1200} y={-1200} width={W + 2400} height={1200 + FLOOR} fill={wallCol} opacity={0.9} />
      {/* window: rain at night, pale light in the morning */}
      <Glow id={`${id}-wg`} x={180} y={310} r={m > 0.5 ? 520 : 300} color={m > 0.5 ? COL.morning : COL.rain} o={m > 0.5 ? 0.9 : 0.35} />
      <Shape pts={rrPts(70, 170, 220, 280, 6)} seed={`${id}win`} f={f} fill={m > 0.5 ? "#8E9DB4" : "#151A26"} sw={2.4} />
      <line x1={180} x2={180} y1={172} y2={448} stroke={COL.line} strokeWidth={2.4} />
      <line x1={72} x2={288} y1={310} y2={310} stroke={COL.line} strokeWidth={2.4} />
      {rainO > 0.01 && Array.from({ length: 16 }, (_, i) => {
        const x0 = 82 + ((i * 53) % 196);
        const y0 = 180 + (((f * 9 + i * 71) % 260 + 260) % 260);
        return <line key={i} x1={x0} x2={x0 - 5} y1={y0} y2={Math.min(440, y0 + 20)} stroke={COL.rain} strokeWidth={2} opacity={0.7 * rainO} />;
      })}
      {/* wall clock */}
      <Shape pts={circlePts(700, 250, 58, 16)} seed={`${id}clk`} f={f} fill={COL.prop2} sw={2.4} />
      {[0, 3, 6, 9].map((k) => (
        <circle key={k} cx={700 + Math.sin((k / 12) * Math.PI * 2) * 46} cy={250 - Math.cos((k / 12) * Math.PI * 2) * 46} r={3.5} fill={COL.line} />
      ))}
      <line x1={700} y1={250} x2={700 + Math.sin((hAng * Math.PI) / 180) * 26} y2={250 - Math.cos((hAng * Math.PI) / 180) * 26} stroke={COL.white} strokeWidth={5} strokeLinecap="round" />
      <line x1={700} y1={250} x2={700 + Math.sin((mAng * Math.PI) / 180) * 40} y2={250 - Math.cos((mAng * Math.PI) / 180) * 40} stroke={COL.white} strokeWidth={3} strokeLinecap="round" />
      {/* light from the lamp and the screen */}
      <Glow id={`${id}-lg`} x={840} y={520} r={470} color={COL.lamp} o={lampO} />
      <Glow id={`${id}-sg`} x={550} y={505} r={300} color={COL.screen} o={st.screen * st.laptop * 0.9} />
      <line x1={-1200} x2={W + 1200} y1={FLOOR} y2={FLOOR} stroke={COL.floor} strokeWidth={3} />
      {/* 게으른 나 stands behind the chair and the desk */}
      {st.shadow && <Shadow x={st.shadow.x} floor={st.shadow.floor ?? FLOOR} s={st.shadow.s} f={f} id={`${id}-sh`} squint={st.shadow.squint} tilt={st.shadow.tilt} />}
      {/* chair */}
      <Shape pts={rrPts(268, 400, 22, 400, 8)} seed={`${id}cb`} f={f} fill={COL.prop2} />
      <Shape pts={rrPts(268, 652, 132, 20, 6)} seed={`${id}cs`} f={f} fill={COL.prop2} />
      <line x1={392} x2={392} y1={672} y2={798} stroke={COL.line} strokeWidth={4} strokeLinecap="round" />
      {/* desk */}
      <Shape pts={rrPts(410, 600, 16, 200, 4)} seed={`${id}dl1`} f={f} fill={COL.prop} />
      <Shape pts={rrPts(924, 600, 16, 200, 4)} seed={`${id}dl2`} f={f} fill={COL.prop} />
      <Shape pts={rrPts(400, DESK, 550, 22, 4)} seed={`${id}dt`} f={f} fill={COL.prop2} />
      {/* drawer: slides out towards us when open; gone while it travels to tomorrow */}
      {!st.drawerGone ? (
        <g>
          {st.drawer > 0.01 && <Shape pts={[[DRAWER.x, DRAWER.y], [DRAWER.x + DRAWER.w, DRAWER.y], [DRAWER.x + DRAWER.w + st.drawer * 50, DRAWER.y + st.drawer * 26], [DRAWER.x + st.drawer * 50, DRAWER.y + st.drawer * 26]]} seed={`${id}dri`} f={f} fill="#07070A" />}
          <Drawer x={DRAWER.x + st.drawer * 50} y={DRAWER.y + st.drawer * 26} f={f} id={id} />
        </g>
      ) : (
        <rect x={DRAWER.x} y={DRAWER.y} width={DRAWER.w} height={DRAWER.h} fill="#07070A" stroke={COL.line} strokeWidth={2} strokeDasharray="8 8" />
      )}
      {/* papers (gone when tidy) */}
      {papT < 1 && (
        <g opacity={1 - papT}>
          <Shape pts={[[650, 586], [700, 572], [708, 586]]} seed={`${id}pp1`} f={f} fill={COL.page} sw={1.8} />
          <Shape pts={rrPts(560, 778, 60, 20, 3)} seed={`${id}pp2`} f={f} fill={COL.page} sw={1.8} />
          <Shape pts={circlePts(660, 788, 12, 8)} seed={`${id}pp3`} f={f} fill={COL.page} sw={1.8} />
          <Shape pts={circlePts(470, 792, 9, 7)} seed={`${id}pp4`} f={f} fill={COL.page} sw={1.8} />
        </g>
      )}
      {/* books: a tipped-over pile becomes a neat row */}
      {[COL.book1, COL.book2, COL.book3].map((c, i) => {
        const messy = { x: 790 + i * 22, y: DESK - 20 - i * 14, w: 70, h: 18, rot: [8, -12, 20][i] };
        const tidy = { x: 800 + i * 26, y: DESK - 86, w: 22, h: 86, rot: 0 };
        const x = lerp(messy.x, tidy.x, booksT), y = lerp(messy.y, tidy.y, booksT);
        const w = lerp(messy.w, tidy.w, booksT), h = lerp(messy.h, tidy.h, booksT);
        const rot = lerp(messy.rot, tidy.rot, booksT);
        return (
          <g key={i} transform={`rotate(${rot},${x + w / 2},${y + h / 2})`}>
            <Shape pts={rrPts(x, y, w, h, 3)} seed={`${id}bk${i}`} f={f} fill={c} sw={2} />
          </g>
        );
      })}
      {/* pen holder: pens scattered on the desk get put back in the cup */}
      <g>
        {[0, 1, 2].map((i) => {
          const loose = { x1: 720 + i * 18, y1: DESK - 4, x2: 760 + i * 20, y2: DESK - 10 - i * 3 };
          const inCup = { x1: 762 + i * 8, y1: DESK - 30, x2: 752 + i * 12, y2: DESK - 84 - (i % 2) * 8 };
          return (
            <line key={i} x1={lerp(loose.x1, inCup.x1, pensT)} y1={lerp(loose.y1, inCup.y1, pensT)} x2={lerp(loose.x2, inCup.x2, pensT)} y2={lerp(loose.y2, inCup.y2, pensT)}
              stroke={[COL.violet, COL.white, COL.timerRed][i]} strokeWidth={5} strokeLinecap="round" />
          );
        })}
        <Shape pts={rrPts(748, DESK - 48, 40, 48, 6)} seed={`${id}pen`} f={f} fill={COL.prop} sw={2} />
        {st.highlightPens > 0.01 && (
          <g opacity={st.highlightPens}>
            <Glow id={`${id}-pg`} x={768} y={DESK - 40} r={110} color={COL.violet} o={0.8} />
            {[0, 1, 2].map((i) => <circle key={i} cx={768 + Math.cos(f * 0.2 + i * 2.1) * 54} cy={DESK - 48 + Math.sin(f * 0.2 + i * 2.1) * 30} r={4} fill={COL.violet} />)}
          </g>
        )}
      </g>
      {/* lamp */}
      <g>
        <Shape pts={rrPts(868, DESK - 10, 54, 10, 4)} seed={`${id}lb`} f={f} fill={COL.prop2} sw={2} />
        <Shape pts={[[895, DESK - 10], [910, 470], [868, 448]]} seed={`${id}la`} f={f} closed={false} sw={5} />
        <Shape pts={[[838, 432], [890, 448], [866, 488], [826, 470]]} seed={`${id}lh`} f={f} fill={st.lamp > 0.3 ? COL.lamp : COL.prop2} sw={2} />
      </g>
      {/* the kitchen timer */}
      {st.timer.show && <KitchenTimer at={st.timer.at} wind={st.timer.wind} shake={st.timer.shake} f={f} id={`${id}kt`} glow={st.timer.wind > 0.05 ? 0.5 : 0} />}
      {/* the duster lying on the corner of the desk */}
      {st.duster && <Duster at={st.duster} rot={80} f={f} id={`${id}dd`} />}
      {/* laptop: the lid lifts from the base; the page is blank until the first line */}
      <g>
        <Shape pts={rrPts(LAPTOP_X, DESK - 12, 200, 12, 4)} seed={`${id}lp`} f={f} fill={COL.prop2} sw={2} />
        {st.laptop > 0.02 && (
          <g>
            <Shape pts={rrPts(LAPTOP_X + 12, scrTop, 176, scrH, 6)} seed={`${id}ls`} f={f} fill={COL.prop} sw={2.2} />
            {st.laptop > 0.8 && (
              <g opacity={st.screen}>
                <rect x={LAPTOP_X + 24} y={scrTop + 10} width={152} height={scrH - 22} rx={3} fill={COL.page} />
                <rect x={LAPTOP_X + 24} y={scrTop + 10} width={152} height={16} rx={3} fill="#9DB4E0" />
                <text x={LAPTOP_X + 30} y={scrTop + 23} fontFamily={JUA} fontSize={12} fill={COL.face}>보고서.docx</text>
                {/* typed lines: grey bars, the first one is the thread from the ball */}
                {[0, 1, 2, 3].map((k) => {
                  const p = Math.max(0, Math.min(1, st.typed - k));
                  return p > 0 ? <rect key={k} x={LAPTOP_X + 34} y={scrTop + 36 + k * 14} width={(k === 3 ? 70 : 128) * p} height={6} rx={3} fill={k === 0 ? COL.violet : "#7F8799"} /> : null;
                })}
                {st.cursor && Math.floor(f / 9) % 2 === 0 && (() => {
                  const k = Math.min(3, Math.floor(st.typed));
                  const p = Math.max(0, Math.min(1, st.typed - k));
                  return <rect x={LAPTOP_X + 35 + (k === 3 ? 70 : 128) * p} y={scrTop + 33 + k * 14} width={3} height={13} fill={COL.face} />;
                })()}
              </g>
            )}
            {st.laptop > 0.8 && <rect x={LAPTOP_X + 24} y={scrTop + 10} width={152} height={scrH - 22} rx={3} fill="#000" opacity={(1 - st.screen) * 0.85} />}
          </g>
        )}
      </g>
      {/* the hero and what he is holding */}
      {st.hero && <Hero p={st.hero} f={f} />}
      {st.holdDuster && <Duster at={st.holdDuster} rot={-20 + Math.sin(f * 0.9) * 25} f={f} id={`${id}hd`} />}
      {st.holdSpray && <Spray at={st.holdSpray} f={f} id={`${id}hs`} puff={st.puff} />}
      {/* the heavy feeling */}
      {st.ball && <Ball {...st.ball} f={f} id={`${id}-ball`} />}
      {/* the room gets a little warmer after cleaning */}
      {st.bright > 0 && <rect x={-1200} y={-1200} width={W + 2400} height={3360} fill={COL.lamp} opacity={0.04 * st.bright} />}
    </g>
  );
};
const Drawer: React.FC<{ x: number; y: number; f: number; id: string }> = ({ x, y, f, id }) => (
  <g>
    <Shape pts={rrPts(x, y, DRAWER.w, DRAWER.h, 4)} seed={`${id}dr`} f={f} fill={COL.prop2} sw={2.2} />
    <Shape pts={rrPts(x + DRAWER.w / 2 - 26, y + 24, 52, 10, 5)} seed={`${id}drh`} f={f} fill={COL.line} sw={1.6} />
  </g>
);

// ---------- room states, one per stretch of the film ----------
const baseRoom = (): RoomSt => ({
  morning: 0, lamp: 1, bright: 0, laptop: 1, screen: 1, cursor: true, typed: 0,
  books: 0, pens: 0, papers: 0, drawer: 0, drawerGone: false, ball: null, hours: 8,
  timer: { at: [690, DESK - 26], wind: 0, shake: 0, show: true },
  duster: [880, DESK - 4], hero: null, holdDuster: null, holdSpray: null, puff: 0,
  shadow: { x: 235, s: 1.05, squint: 0, tilt: 0 }, highlightPens: 0,
});
const sitting = (face: Face, hands: [Pt, Pt], lean = 0): HeroPose => ({ hip: SIT_HIP, rot: lean, feet: SIT_FEET, hands, face });

const introRoom = (f: number): RoomSt => {
  const st = baseRoom();
  st.shadow = null;
  const reach = tween(f, 22, 36, 0, 1);
  const grabbed: Pt = [905, DESK - 40];
  const face = f < 40 ? neutral : mixFace(neutral, perky, tween(f, 44, 54, 0, 1));
  st.hero = sitting(face, [TYPE_HANDS(f, 0)[0], mixPt(TYPE_HANDS(f, 0)[1], grabbed, reach)]);
  if (f >= 33) { st.duster = null; st.holdDuster = [905 - tween(f, 33, 40, 0, 20), DESK - 20 - tween(f, 33, 40, 0, 26)]; }
  return st;
};

// 62–430: the rainy evening and the cleaning spree
const eveningRoom = (f: number): RoomSt => {
  const st = baseRoom();
  st.laptop = tween(f, 70, 86, 0, 1);
  st.screen = tween(f, 96, 110, 1, 0.55);
  st.cursor = true;
  // the ball pops up above the laptop, then is carried off to the drawer
  const pop = tween(f, 95, 104, 0, 1);
  const wob = 1 + 0.12 * Math.sin((f - 95) * 0.6) * Math.exp(-Math.max(0, f - 95) / 12);
  let bx = 550, by = 362, br = 52 * pop * wob, bo = pop;
  const shX = f < 285 ? 235 : f < 305 ? tween(f, 285, 305, 235, 600) : f < 350 ? 600 : tween(f, 350, 372, 600, 235);
  if (f >= 298) {
    const k = tween(f, 298, 314, 0, 1);
    bx = lerp(550, shX + 70, k); by = lerp(362, 470, k);
    const into = tween(f, 324, 340, 0, 1);
    bx = lerp(bx, 800, into); by = lerp(by, 640, into); br = lerp(52, 14, into); bo = 1 - tween(f, 336, 342, 0, 1);
  }
  st.ball = f >= 95 && bo > 0 ? { x: bx, y: by, r: br, o: bo } : null;
  st.drawer = f < 316 ? 0 : f < 342 ? tween(f, 316, 324, 0, 1) : tween(f, 342, 347, 1, 0);
  // 게으른 나: arrives, leans in towards the pens, carries the ball off, comes back smug
  const sIn = tween(f, 124, 146, 0, 1.05);
  const lean = f < 160 ? 0 : f < 262 ? tween(f, 160, 172, 0, 12) : tween(f, 262, 272, 12, 0);
  const smug = tween(f, 360, 372, 0, 1);
  st.shadow = { x: shX, s: sIn, squint: smug, tilt: lean };
  st.highlightPens = tween(f, 176, 186, 0, 1) * tween(f, 252, 266, 1, 0);
  // the hero: sits, looks away from the screen at the desk, gets up and cleans, sits back down relieved
  st.books = tween(f, 300, 312, 0, 1);
  st.pens = tween(f, 318, 330, 0, 1);
  st.papers = tween(f, 336, 352, 0, 1);
  st.bright = tween(f, 300, 380, 0, 1);
  st.hours = 8 + tween(f, 392, 414, 0, 3);
  const up = tween(f, 270, 282, 0, 1);
  const down = tween(f, 368, 386, 0, 1);
  if (f < 270) {
    const face = f < 112 ? mixFace(neutral, heavy, tween(f, 98, 108, 0, 1))
      : f < 168 ? heavy
        : mixFace(heavy, perky, tween(f, 168, 180, 0, 1));
    st.hero = sitting(face, TYPE_HANDS(f, 0), tween(f, 172, 184, 0, -4));
  } else if (f < 368) {
    const hx = lerp(335, 640, up) + Math.sin(f * 0.15) * 30 * tween(f, 290, 300, 0, 1);
    const hip: Pt = [hx, lerp(640, STAND_Y, up)];
    const face = mixFace(perky, relaxed, tween(f, 330, 360, 0, 1));
    const sweep: Pt = [800 + Math.sin(f * 0.5) * 50, 520 + Math.cos(f * 0.5) * 10];
    const sprayAt: Pt = [700, 540];
    st.hero = { hip, rot: 0, feet: walkFeet(hx, up < 1 || f < 300 ? 1 : 0.3, f), hands: [sprayAt, sweep], face: { ...face, gazeX: 1, gazeY: 0.5 } };
    st.holdDuster = [sweep[0], sweep[1] + 10];
    st.holdSpray = [sprayAt[0], sprayAt[1] + 8];
    st.puff = f >= 318 && f < 330 ? (f - 318) / 12 : f >= 336 && f < 348 ? (f - 336) / 12 : 0;
    st.duster = null;
  } else {
    const hx = lerp(640, 335, down);
    st.hero = { hip: [hx, lerp(STAND_Y, 640, down)], rot: tween(f, 380, 395, 0, -6), feet: down < 1 ? walkFeet(hx, 1, f) : SIT_FEET, hands: [[hx + 40, 600], [hx + 70, 560 - tween(f, 386, 400, 0, 60)]], face: relaxed };
    st.duster = [880, DESK - 4];
    st.holdDuster = null;
  }
  return st;
};

// 712–878, top: tonight; the lamp goes off, 게으른 나 pats the drawer, the drawer leaves for tomorrow
const tonightRoom = (f: number): RoomSt => {
  const st = baseRoom();
  st.books = 1; st.pens = 1; st.papers = 1; st.bright = 1 - tween(f, 740, 752, 0, 1);
  st.hours = 11.2;
  st.laptop = tween(f, 722, 736, 1, 0); st.screen = 0.55;
  st.lamp = tween(f, 744, 750, 1, 0.12);
  const reach = tween(f, 730, 744, 0, 1) * tween(f, 752, 764, 1, 0);
  st.hero = sitting(mixFace(relaxed, sleepy, tween(f, 750, 790, 0, 1)), [TYPE_HANDS(f, 0)[0], mixPt([520, 590], [874, 470], reach)], -4);
  const sx = tween(f, 756, 780, 235, 760);
  const pat = f > 790 && f < 830 ? Math.max(0, Math.sin((f - 790) * 0.5)) * 10 : 0;
  st.shadow = { x: sx, s: 1.05, squint: 1, tilt: pat * 0.6, floor: FLOOR + pat };
  st.drawerGone = f >= 822;
  return st;
};
// 712–1035, bottom then full screen: tomorrow morning, the same desk, spotless
const morningRoom = (f: number): RoomSt => {
  const st = baseRoom();
  st.morning = 1; st.lamp = 0; st.books = 1; st.pens = 1; st.papers = 1;
  st.hours = 7.5 + tween(f, 878, 1035, 0, 0.25);
  st.laptop = 0; st.screen = 1; st.cursor = true;
  st.drawerGone = f < 862;
  st.drawer = f < 926 ? 0 : tween(f, 926, 940, 0, 1);
  const out = tween(f, 936, 976, 0, 1);
  st.ball = f >= 934 ? { x: lerp(800, 470, out), y: lerp(640, 330, out), r: lerp(14, 104, out), o: tween(f, 934, 942, 0, 1) } : null;
  st.shadow = f < 950 ? null : { x: 290, s: tween(f, 950, 990, 0.6, 1.3), squint: 0, tilt: 0 };
  const face = f < 960 ? sleepy : mixFace(sleepy, sunk, tween(f, 960, 990, 0, 1));
  st.hero = sitting(face, [[450, 600], [470, 605]], 3);
  return st;
};
// 1035–1560: the timer, the first line, the end card
const stepRoom = (f: number): RoomSt => {
  const st = morningRoom(1034);
  st.drawer = 1;
  // the timer: picked up, wound to 5, put down; it rings softly later and he keeps typing
  const reach = tween(f, 1040, 1060, 0, 1);
  const lift = tween(f, 1062, 1080, 0, 1) * tween(f, 1140, 1152, 1, 0);
  const held: Pt = mixPt([690, DESK - 26], [610, 500], lift);
  st.timer = { at: held, wind: tween(f, 1100, 1136, 0, 1) * (1 - tween(f, 1152, 1500, 0, 1)), shake: f >= 1356 && f < 1392 ? 1 : 0, show: true };
  st.laptop = tween(f, 1158, 1172, 0, 1);
  st.screen = 1;
  st.typed = f < 1250 ? 0 : tween(f, 1255, 1290, 0, 1) + tween(f, 1296, 1330, 0, 1) + tween(f, 1336, 1372, 0, 1) + tween(f, 1400, 1440, 0, 0.8);
  const typing = f >= 1250 ? 1 : 0;
  const hands: [Pt, Pt] = f < 1152
    ? [mixPt([450, 600], [held[0] - 20, held[1] + 6], reach), mixPt([470, 605], [held[0] + 20, held[1] - 4 + Math.sin(f * 1.4) * 4 * tween(f, 1100, 1104, 0, 1) * tween(f, 1132, 1136, 1, 0)], reach)]
    : f < 1176 ? [mixPt([670, 570], [548, 452], tween(f, 1154, 1166, 0, 1)), [520, 590]]
      : TYPE_HANDS(f, typing);
  const face = f < 1060 ? mixFace(sunk, resolve, tween(f, 1040, 1060, 0, 1))
    : f < 1250 ? resolve
      : f < 1356 ? mixFace(resolve, focus, tween(f, 1250, 1262, 0, 1))
        : f < 1380 ? { ...focus, gazeX: lerp(1, 0.4, tween(f, 1356, 1362, 0, 1) * tween(f, 1372, 1378, 1, 0)) }
          : mixFace(focus, light, tween(f, 1400, 1430, 0, 1));
  st.hero = sitting(face, hands, 0);
  // the ball: hangs heavy, then unwinds into the first line; the shadow shrinks with it
  const shrink = tween(f, 1262, 1372, 0, 1);
  const bx = 470, by = 330;
  const br = f < 1262 ? 104 : lerp(104, 30, shrink) * (1 - tween(f, 1440, 1450, 0, 1));
  st.ball = br > 1 ? { x: bx + Math.sin(f * 0.05) * 6, y: by, r: br, o: 1 } : null;
  const squint = tween(f, 1186, 1196, 0, 1);
  if (f < 1385) st.shadow = { x: 290, s: lerp(1.3, 0.5, tween(f, 1280, 1372, 0, 1)), squint, tilt: tween(f, 1186, 1200, 0, -10) };
  else {
    // a pebble-sized blob by the timer
    const k = tween(f, 1385, 1410, 0, 1);
    st.shadow = { x: lerp(290, 728, k), s: lerp(0.5, 0.17, k), squint: 1, tilt: 0, floor: lerp(FLOOR, DESK, k) };
  }
  st.duster = [880, DESK - 4];
  return st;
};

// the threads that fly out of the ball (first line into the screen; last piece to the title underline)
const Thread: React.FC<{ a: Pt; b: Pt; p: number; f: number; id: string; w?: number }> = ({ a, b, p, f, id, w = 5 }) => {
  if (p <= 0) return null;
  const head = mixPt(a, b, p);
  const tail = mixPt(a, b, Math.max(0, p - 0.35));
  return <path d={wobble([tail, head], id, f, 1.2, false)} stroke={COL.violet} strokeWidth={w} strokeLinecap="round" fill="none" />;
};

// ---------- the balance scale (full screen 1080×1920) ----------
const Scale: React.FC<{ f: number }> = ({ f }) => {
  const draw = tween(f, 436, 470, 0, 1);
  const idle = Math.sin(f * 0.08) * 2 * (1 - tween(f, 636, 640, 0, 1));
  const tip = tween(f, 640, 660, 0, -13);
  const ang = idle + tip;
  const pv: Pt = [540, 860];
  const L = 340;
  const a = (ang * Math.PI) / 180;
  const left: Pt = [pv[0] - Math.cos(a) * L, pv[1] - Math.sin(a) * L];
  const right: Pt = [pv[0] + Math.cos(a) * L, pv[1] + Math.sin(a) * L];
  const panY = 170;
  const lp: Pt = [left[0], left[1] + panY];
  const rp: Pt = [right[0], right[1] + panY];
  const goal = tween(f, 560, 572, 0, 1);
  const now = tween(f, 604, 616, 0, 1);
  const wDrop = tween(f, 626, 640, 0, 1);
  const shIn = tween(f, 588, 606, 0, 1);
  const glowNow = 0.6 + 0.4 * now;
  return (
    <g opacity={draw}>
      <rect width={W} height={1920} fill={COL.bg} />
      <text x={540} y={420} textAnchor="middle" fontFamily={JUA} fontSize={46} fill={COL.white} opacity={tween(f, 440, 456, 0, 0.85)}>Sirois & Pychyl, 2013</text>
      <text x={540} y={480} textAnchor="middle" fontFamily={JUA} fontSize={34} fill="#B7B7C2" opacity={tween(f, 446, 462, 0, 0.8)}>미루기 = 지금 기분부터 달래기</text>
      {/* post and base */}
      <Shape pts={[[540, 860], [540, 1330]]} seed="sc-post" f={f} closed={false} sw={6} />
      <Shape pts={rrPts(430, 1326, 220, 22, 8)} seed="sc-base" f={f} fill={COL.prop2} />
      <line x1={-100} x2={W + 100} y1={1350} y2={1350} stroke={COL.floor} strokeWidth={3} />
      {/* beam */}
      <Shape pts={[left, right]} seed="sc-beam" f={f} closed={false} sw={7} />
      <Shape pts={circlePts(pv[0], pv[1], 14, 10)} seed="sc-pv" f={f} fill={COL.prop2} />
      {/* strings and pans */}
      {[[left, lp], [right, rp]].map(([top, pan], i) => (
        <g key={i}>
          <line x1={top[0]} y1={top[1]} x2={pan[0] - 90} y2={pan[1]} stroke={COL.line} strokeWidth={2} />
          <line x1={top[0]} y1={top[1]} x2={pan[0] + 90} y2={pan[1]} stroke={COL.line} strokeWidth={2} />
          <Shape pts={[[pan[0] - 100, pan[1]], [pan[0] + 100, pan[1]], [pan[0] + 70, pan[1] + 26], [pan[0] - 70, pan[1] + 26]]} seed={`sc-pan${i}`} f={f} fill={COL.prop2} />
        </g>
      ))}
      {/* left: a small cup of warm light, 지금 기분 */}
      <Glow id="sc-cupg" x={lp[0]} y={lp[1] - 40} r={210} color={COL.lamp} o={glowNow} />
      <Shape pts={[[lp[0] - 34, lp[1] - 62], [lp[0] + 34, lp[1] - 62], [lp[0] + 26, lp[1]], [lp[0] - 26, lp[1]]]} seed="sc-cup" f={f} fill={COL.lamp} stroke="#B9934A" />
      {[0, 1].map((i) => (
        <path key={i} d={`M${lp[0] - 10 + i * 20},${lp[1] - 72} q${8 + Math.sin(f * 0.15 + i) * 6},-16 0,-32`} stroke={COL.lamp} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
      ))}
      {/* the weight 게으른 나 drops on 지금 기분 */}
      {wDrop > 0 && (
        <g transform={`translate(${lp[0] + 56},${lerp(lp[1] - 420, lp[1] - 24, wDrop)})`}>
          <Shape pts={[[-26, 24], [26, 24], [18, -20], [-18, -20]]} seed="sc-w" f={f} fill={COL.shadow} stroke={COL.violet} sw={3} />
        </g>
      )}
      {/* right: a far-off flag on a little hill, 나중의 목표 */}
      <Shape pts={[[rp[0] - 70, rp[1]], [rp[0] - 20, rp[1] - 34], [rp[0] + 40, rp[1] - 26], [rp[0] + 76, rp[1]]]} seed="sc-hill" f={f} fill="#1A2420" />
      <line x1={rp[0] + 6} y1={rp[1] - 30} x2={rp[0] + 6} y2={rp[1] - 110} stroke={COL.white} strokeWidth={4} />
      <Shape pts={[[rp[0] + 8, rp[1] - 108], [rp[0] + 52, rp[1] - 96 + Math.sin(f * 0.2) * 3], [rp[0] + 8, rp[1] - 82]]} seed="sc-flag" f={f} fill={COL.hero} stroke={COL.hero} sw={1.5} opacity={0.75} />
      {/* labels */}
      <text x={lp[0]} y={lp[1] + 80} textAnchor="middle" fontFamily={JUA} fontSize={58} fill={COL.lamp} opacity={now}>지금 기분</text>
      <text x={rp[0]} y={rp[1] + 80} textAnchor="middle" fontFamily={JUA} fontSize={58} fill={COL.white} opacity={goal * 0.85}>나중의 목표</text>
      {/* 게으른 나 slips in on the left */}
      <g opacity={shIn}>
        <Shadow x={lerp(380, 420, shIn)} floor={1350} s={0.6} f={f} id="sc-sh" squint={tween(f, 640, 650, 0, 1)} tilt={8} />
      </g>
    </g>
  );
};

// ---------- camera ----------
const Cam: React.FC<{ fx: number; fy: number; s: number; children: React.ReactNode }> = ({ fx, fy, s, children }) => (
  <g transform={`translate(540,960) scale(${s}) translate(${-fx},${-fy})`}>{children}</g>
);
type CamP = { fx: number; fy: number; s: number };
const toScreen = (c: CamP, p: Pt): Pt => [540 + c.s * (p[0] - c.fx), 960 + c.s * (p[1] - c.fy)];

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

const TOP_Y = 0; // top panel: tonight
const BOT_Y = 700; // bottom panel: tomorrow morning (room floor at 1500)

// ---------- the film ----------
export const FiveMinutes: React.FC = () => {
  const f = useCurrentFrame();
  const svg = (children: React.ReactNode) => (
    <svg width={W} height={1920} viewBox={`0 0 ${W} 1920`} style={{ position: "absolute", left: 0, top: 0 }}>
      <rect width={W} height={1920} fill={COL.bg} />
      {children}
    </svg>
  );

  let scene: React.ReactNode = null;
  let labels: [string, string, string, string] | null = null;
  let lazy: { text: string; x: number; y: number; o: number; size: number }[] = [];
  let captionY = 1560;
  let overlay: React.ReactNode = null;

  // where 게으른 나's head is on screen, for his violet lines
  const headAt = (c: CamP, x: number, s: number, floor = FLOOR, oy = 0): Pt => {
    const p = toScreen(c, [x, floor - SHADOW_HEAD * s]);
    return [p[0] + 95 * s * c.s, p[1] - 90 * s * c.s + oy];
  };

  if (f < 62) {
    // Fast intro: three cuts under 1 s each, the camera pushing in on each subject.
    const st = introRoom(f);
    const cam = f < 20 ? { fx: 552, fy: 500, s: tween(f, 0, 20, 4.0, 4.8) } // the blank report and the cursor
      : f < 40 ? { fx: 900, fy: 560, s: tween(f, 20, 40, 3.4, 4.1) } // the hand going for the duster
        : { fx: 335, fy: 488, s: tween(f, 40, 62, 3.4, 4.2) }; // the face, eyes sliding away from the screen
    scene = svg(<Cam {...cam}><Room st={st} f={f} id="intro" /></Cam>);
    captionY = 1500;
  } else if (f < 430) {
    const st = eveningRoom(f);
    const toDrawer = tween(f, 300, 322, 0, 1) * tween(f, 352, 372, 1, 0);
    const cam: CamP = {
      fx: lerp(lerp(548, 570, tween(f, 62, 260, 0, 1)), 720, toDrawer),
      fy: lerp(500, 560, toDrawer),
      s: lerp(tween(f, 62, 260, 1.32, 1.45), 1.7, toDrawer) - tween(f, 372, 400, 0, 0.1),
    };
    scene = svg(<Cam {...cam}><Room st={st} f={f} id="eve" /></Cam>);
    captionY = 1580;
    const sh = st.shadow!;
    if (f >= 178 && f < 266) {
      const [x, y] = headAt(cam, sh.x, sh.s);
      lazy = [{ text: "이것부터 치우고.", x: x - 40, y: y - 30, size: 56, o: tween(f, 178, 186, 0, 1) * tween(f, 258, 266, 1, 0) }];
    }
    if (f >= 364 && f < 430) {
      const [x, y] = headAt(cam, sh.x, sh.s);
      lazy = [{ text: "봐, 훨씬 낫지?", x: x - 40, y: y - 30, size: 56, o: tween(f, 364, 372, 0, 1) * tween(f, 420, 428, 1, 0) }];
    }
  } else if (f < 712) {
    // The scene freezes, then turns into the balance scale.
    const freeze = eveningRoom(429);
    const fade = tween(f, 430, 446, 1, 0);
    const out = tween(f, 700, 712, 1, 0);
    scene = svg(
      <g>
        <g opacity={out}><Scale f={f} /></g>
        {fade > 0 && (
          <g opacity={fade} style={{ filter: "grayscale(1)" }}>
            <Cam fx={560} fy={500} s={lerp(1.35, 1.1, 1 - fade)}><Room st={freeze} f={429} id="frz" /></Cam>
          </g>
        )}
      </g>,
    );
    captionY = 1580;
  } else if (f < 878) {
    // Split: 오늘 밤 (top) / 내일 아침 (bottom). The drawer slides down through the seam into tomorrow.
    const top = tonightRoom(f);
    const bot = morningRoom(f);
    const slide = tween(f, 822, 862, 0, 1);
    const from: Pt = [DRAWER.x, TOP_Y + DRAWER.y];
    const to: Pt = [DRAWER.x, BOT_Y + DRAWER.y];
    const dp = mixPt(from, to, slide);
    scene = svg(
      <g>
        <defs>
          <clipPath id="topclip"><rect x={0} y={0} width={W} height={958} /></clipPath>
          <clipPath id="botclip"><rect x={0} y={962} width={W} height={958} /></clipPath>
        </defs>
        <g clipPath="url(#topclip)"><g transform={`translate(0,${TOP_Y})`}><Room st={top} f={f} id="top" /></g></g>
        <g clipPath="url(#botclip)"><g transform={`translate(0,${BOT_Y})`}><Room st={bot} f={f} id="bot" /></g></g>
        <line x1={0} x2={W} y1={960} y2={960} stroke={COL.floor} strokeWidth={3} />
        {f >= 822 && f < 862 && (
          <g>
            <Glow id="slide-g" x={dp[0] + DRAWER.w / 2} y={dp[1] + 30} r={160} color={COL.violet} o={0.5} />
            <Drawer x={dp[0]} y={dp[1]} f={f} id="slide" />
          </g>
        )}
      </g>,
    );
    labels = ["오늘 밤", COL.violet, "내일 아침", COL.hero];
    captionY = 1640;
    const sh = top.shadow!;
    if (f >= 792) {
      const [x, y] = headAt({ fx: 540, fy: 960, s: 1 }, sh.x, sh.s);
      lazy = [{ text: "내일의 내가 하겠지.", x: Math.min(x - 120, 560), y: y - 50, size: 54, o: tween(f, 792, 800, 0, 1) * tween(f, 868, 877, 1, 0) }];
    }
  } else if (f < 1035) {
    // Tomorrow morning fills the screen: the drawer creaks open and the ball comes back, twice as big.
    const st = morningRoom(f);
    const k = tween(f, 878, 900, 0, 1);
    const cam: CamP = { fx: lerp(540, 545, k), fy: lerp(260, 470, k), s: lerp(1, 1.5, k) + tween(f, 915, 1030, 0, 0.08) };
    const topGone = tween(f, 878, 896, 0, 1);
    scene = svg(
      <g>
        <Cam {...cam}><Room st={st} f={f} id="morn" /></Cam>
        {topGone < 1 && (
          <g transform={`translate(0,${-960 * topGone})`}>
            <defs><clipPath id="topclip2"><rect x={0} y={0} width={W} height={958} /></clipPath></defs>
            <g clipPath="url(#topclip2)"><Room st={tonightRoom(877)} f={f} id="top2" /></g>
            <line x1={0} x2={W} y1={960} y2={960} stroke={COL.floor} strokeWidth={3} />
          </g>
        )}
      </g>,
    );
    captionY = 1600;
  } else {
    // The timer, the first line, the end card.
    const st = stepRoom(f);
    const end = tween(f, 1385, 1412, 0, 1);
    const cam: CamP = {
      fx: lerp(lerp(545, 560, tween(f, 1035, 1250, 0, 1)), 640, end),
      fy: lerp(480, 520, end),
      s: lerp(tween(f, 1035, 1250, 1.5, 1.6), 1.38, end) + tween(f, 1500, 1560, 0, 0.06),
    };
    scene = svg(<Cam {...cam}><Room st={st} f={f} id="step" /></Cam>);
    captionY = 1600;
    // the first line: a loose end of the ball flies into the screen
    const ballS = toScreen(cam, [470, 330]);
    const lineS = toScreen(cam, [LAPTOP_X + 34, 572 - 132 + 39]);
    const fly = tween(f, 1250, 1268, 0, 1) * tween(f, 1282, 1292, 1, 0);
    // the last straight piece flies up to become the title underline
    const last = tween(f, 1440, 1472, 0, 1) * tween(f, 1486, 1490, 1, 0);
    overlay = (
      <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <Thread a={ballS} b={lineS} p={fly * 1.35} f={f} id="t1" w={6} />
        <Thread a={toScreen(cam, [470, 330])} b={[540, 520]} p={last * 1.35} f={f} id="t2" w={10} />
      </svg>
    );
    const sh = st.shadow!;
    if (f >= 1186 && f < 1244) {
      const [, y] = headAt(cam, sh.x, sh.s);
      lazy = [{ text: "5분…만…?", x: 70, y: y - 130, size: 58, o: tween(f, 1186, 1194, 0, 1) * tween(f, 1236, 1244, 1, 0) }];
    }
    if (f >= 1280 && f < 1385) {
      // his excuse crumbles one letter at a time as the first lines are written
      const [, y] = headAt(cam, sh.x, sh.s);
      const word = ["청", "…", "소", "…", "는", "…"];
      const drops = [1300, 1306, 1322, 1328, 1344, 1350];
      lazy = word.map((ch, i) => {
        const d = tween(f, drops[i], drops[i] + 16, 0, 1);
        return { text: ch, x: 70 + i * 46, y: y - 130 + d * 240, size: 64, o: tween(f, 1280, 1288, 0, 1) * (1 - d) };
      });
    }
  }

  const title = tween(f, 1462, 1472, 0, 1);
  const underline = tween(f, 1486, 1500, 0, 1);
  // a soft flash on the freeze and on the cut into tomorrow
  const flash = Math.max(f >= 430 && f < 436 ? 1 - (f - 430) / 6 : 0, f >= 712 && f < 718 ? 1 - (f - 712) / 6 : 0) * 0.2;

  return (
    <AbsoluteFill style={{ background: COL.bg }}>
      {scene}
      {overlay}
      {labels && (
        <>
          <div style={{ position: "absolute", left: 70, top: 220, fontFamily: JUA, fontSize: 60, color: labels[1], WebkitTextStroke: `10px ${COL.bg}`, paintOrder: "stroke fill", opacity: tween(f, 712, 722, 0, 1) }}>{labels[0]}</div>
          <div style={{ position: "absolute", left: 70, top: 1000, fontFamily: JUA, fontSize: 60, color: labels[3], WebkitTextStroke: `10px ${COL.bg}`, paintOrder: "stroke fill", opacity: tween(f, 712, 722, 0, 1) }}>{labels[2]}</div>
        </>
      )}
      {lazy.map((l, i) => (
        <div key={i} style={{ position: "absolute", left: l.x, top: l.y, fontFamily: JUA, fontSize: l.size, color: COL.violet, opacity: l.o, whiteSpace: "nowrap", transform: "translateY(-50%)", WebkitTextStroke: `8px ${COL.bg}`, paintOrder: "stroke fill" }}>
          {l.text}
        </div>
      ))}
      {f < 1462 && <Captions f={f} y={captionY} />}
      {title > 0 && (
        <div style={{ position: "absolute", left: 60, width: W - 220, top: 280, textAlign: "center", opacity: title, transform: `scale(${0.9 + 0.1 * title})` }}>
          <div style={{ fontFamily: JUA, fontSize: 150, color: COL.white, display: "inline-block", position: "relative", whiteSpace: "nowrap", WebkitTextStroke: `14px ${COL.bg}`, paintOrder: "stroke fill" }}>
            딱 5분만.
            <div style={{ position: "absolute", left: 0, bottom: -6, height: 14, borderRadius: 7, background: COL.violet, width: `${underline * 100}%` }} />
          </div>
        </div>
      )}
      {flash > 0 && <AbsoluteFill style={{ background: COL.white, opacity: flash }} />}

      {/* voice */}
      {LINE_STARTS.map((at, i) => (
        <Sequence key={i} from={at} layout="none">
          <Audio src={staticFile(`voice/five-minutes/line${i + 1}.mp3`)} volume={1} />
        </Sequence>
      ))}
      {/* sound: rain and room tone at night, the morning quiet, the props */}
      <Sequence durationInFrames={1560} layout="none"><Audio src={staticFile("sfx/roomtone.wav")} volume={0.15} loop /></Sequence>
      <Sequence durationInFrames={880} layout="none">
        <Audio src={staticFile("sfx/five-minutes/rain.wav")} loop volume={(x) => 0.22 * interpolate(x, [0, 430, 440, 700, 712, 850, 879], [1, 1, 0.35, 0.35, 1, 1, 0], { extrapolateRight: "clamp" })} />
      </Sequence>
      <Sfx name="whoosh" at={0} len={10} vol={0.14} />
      <Sfx name="whoosh" at={20} len={10} vol={0.14} rate={1.4} />
      <Sfx name="whoosh" at={40} len={12} vol={0.14} />
      <Sfx name="click" at={70} len={6} vol={0.4} />
      <Sfx name="five-minutes/thud" at={95} len={15} vol={0.5} />
      <Sfx name="tick" at={112} len={150} vol={0.14} />
      <Sfx name="shimmer" at={178} len={30} vol={0.08} />
      <Sfx name="whoosh" at={272} len={12} vol={0.12} />
      {[294, 302, 310, 352, 360].map((at) => <Sfx key={at} name="whoosh" at={at} len={8} vol={0.1} rate={1.8} />)}
      <Sfx name="pop" at={308} len={8} vol={0.2} />
      <Sfx name="clink" at={326} len={10} vol={0.2} />
      <Sfx name="puff" at={318} len={12} vol={0.25} />
      <Sfx name="puff" at={336} len={12} vol={0.25} />
      <Sfx name="five-minutes/drawer" at={315} len={18} vol={0.45} />
      <Sfx name="slam" at={343} len={14} vol={0.4} />
      <Sfx name="tick" at={392} len={22} vol={0.25} rate={2.5} />
      <Sfx name="whoosh" at={430} len={16} vol={0.16} />
      <Sfx name="scribble" at={438} len={30} vol={0.15} />
      <Sfx name="pop" at={566} len={8} vol={0.18} />
      <Sfx name="pop" at={608} len={8} vol={0.18} />
      <Sfx name="whoosh" at={626} len={12} vol={0.14} />
      <Sfx name="impact" at={640} len={18} vol={0.35} />
      <Sfx name="creak" at={642} len={22} vol={0.2} />
      <Sfx name="whoosh" at={712} len={14} vol={0.14} />
      <Sfx name="click" at={746} len={6} vol={0.45} />
      <Sfx name="five-minutes/drawer" at={822} len={18} vol={0.4} />
      <Sfx name="whoosh" at={830} len={24} vol={0.14} rate={0.8} />
      <Sfx name="five-minutes/drawer" at={858} len={14} vol={0.3} />
      <Sfx name="five-minutes/bird" at={892} len={36} vol={0.22} />
      <Sfx name="tick" at={900} len={130} vol={0.16} />
      <Sfx name="creak" at={926} len={24} vol={0.3} />
      <Sfx name="five-minutes/thud" at={938} len={15} vol={0.35} />
      <Sfx name="five-minutes/bird" at={1010} len={36} vol={0.15} />
      <Sfx name="five-minutes/crank" at={1100} len={27} vol={0.45} />
      <Sequence from={1152} durationInFrames={206} layout="none"><Audio src={staticFile("sfx/five-minutes/timertick.wav")} loop volume={0.16} /></Sequence>
      <Sfx name="click" at={1158} len={6} vol={0.4} />
      <Sfx name="whoosh" at={1250} len={12} vol={0.12} rate={1.5} />
      <Sequence from={1255} durationInFrames={120} layout="none"><Audio src={staticFile("sfx/type.wav")} loop volume={0.3} /></Sequence>
      <Sfx name="five-minutes/ring" at={1358} len={48} vol={0.3} />
      <Sequence from={1400} durationInFrames={44} layout="none"><Audio src={staticFile("sfx/type.wav")} loop volume={0.2} /></Sequence>
      <Sfx name="whoosh" at={1440} len={16} vol={0.16} />
      <Sfx name="shimmer" at={1486} len={30} vol={0.16} />
    </AbsoluteFill>
  );
};
