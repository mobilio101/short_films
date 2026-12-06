// "The Window Tax" (SMIRKMAN): England taxed windows from 1696 to 1851, so people bricked them up.
// 3D street and room (Three.js) with flat 2D Toon characters, cut to the ElevenLabs Brian voice-over.
// Plan, facts and sources: STORY.md in this folder.
import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/google-fonts/LilitaOne";
import * as THREE from "three";
import { makeCues } from "../../components/shortkit";
import { INK, Look, MAIN, POP, Toon } from "../../characters/toon/Toon";
import { Cam, ContactShadow, Project, World3D, lerpCam, placeToon, v3 } from "../../world3d/kit";
import {
  Dust,
  FACADE_Z,
  Ledger,
  NEIGHBOURS,
  Room,
  SILL,
  SMIRK_BRICKED,
  SMIRK_HOUSE,
  Season,
  Street,
  StreetLight,
  houseWindows,
} from "./sets";
import { WORDS } from "./words";

const { fontFamily: LILITA } = loadFont("normal", { weights: ["400"], subsets: ["latin"] });

const FPS = 30;
const { cue, end } = makeCues(WORDS, FPS);
export const WINDOW_TAX_DURATION = end + 30;
const DIS = 8; // dissolve length in frames

// ---- Shot boundaries, cut to the voice ----
const S = {
  i1: 0,
  i2: 18,
  i3: 40,
  s2: 68,
  s3: cue("And the taxman"),
  s4a: cue("So one morning"),
  s4b: cue("The owner"),
  s5a: cue("Then he picks"),
  s5b: cue("Bricks"),
  s5c: cue("Mortar"),
  s5d: cue("Bricks", cue("Mortar")),
  s6: cue("Next year"),
  s7a: cue("Plenty"),
  s7b: cue("They paid"),
  s8: cue("You see"),
  s9: cue("Windows were"),
  s10a: cue("So the tax"),
  s10b: cue("while doctors"),
  s11: cue("In eighteen"),
};

// ---- Cast ----
/** Smirkman as the homeowner: teal coat with gold pinstripes, white cravat, black tricorn (drawn here). */
const SMIRK: Look = { ...MAIN, hair: "#2A1B12", hairStyle: "none", shirt: POP.teal, pattern: "pinstripe", patternColor: POP.yellow, tie: "#FFFDF4", shoes: "#5A3A22", hat: "none", hatColor: INK };
const SMIRK_BARE: Look = { ...SMIRK, sunglasses: false };
const TAXMAN: Look = { head: "square", skin: POP.skin2, hair: "#5A4632", hairStyle: "flat", shirt: "#7A828C", pattern: "stripes", patternColor: "#E4E8EC", shoes: INK, hat: "tophat", hatColor: INK, hatColor2: "#9AA0A6", stubble: "#8FA0B5" };
const INSPECTOR: Look = { head: "square", skin: POP.skin, hair: "#3B2618", hairStyle: "flat", shirt: "#8A5A34", pattern: "zigzag", patternColor: "#C98B4E", shoes: INK, hat: "cap", hatColor: "#4B5058", hatColor2: "#C98B4E", beard: "#3B2618" };
const DOCTOR: Look = { head: "square", skin: POP.skin2, hair: "#E0E0E0", hairStyle: "flat", shirt: "#2B2F33", pattern: "pinstripe", patternColor: "#6B7480", tie: POP.white, shoes: INK, hat: "none", hatColor: INK, stubble: "#B9C3D0" };
const MUM: Look = { head: "round", skin: POP.skin3, hair: "#1B1B1B", hairStyle: "curly", shirt: POP.pink, pattern: "wavy", patternColor: "#FFB3C7", shoes: POP.purple, hat: "none", hatColor: INK };
const DAD: Look = { head: "round", skin: POP.skin, hair: "#3B2618", hairStyle: "flat", shirt: POP.yellow, pattern: "stripes", patternColor: POP.orange, shoes: POP.blue, hat: "beanie", hatColor: POP.green, hatColor2: POP.white };
const NEIGH1: Look = { head: "round", skin: POP.skin2, hair: "#1B1B1B", hairStyle: "flat", shirt: POP.purple, pattern: "zigzag", patternColor: "#B394FF", shoes: POP.orange, hat: "cap", hatColor: POP.yellow, hatColor2: POP.red };
const NEIGH2: Look = { head: "round", skin: POP.skin3, hair: "#1B1B1B", hairStyle: "curly", shirt: POP.green, pattern: "stripes", patternColor: POP.yellow, shoes: POP.red, hat: "bucket", hatColor: POP.orange, hatColor2: POP.yellow };
const SICK: Look = { head: "round", skin: "#D9EBC2", hair: "#7A5A3A", hairStyle: "flat", shirt: "#A9D8F0", pattern: "wavy", patternColor: "#D6EEF9", shoes: POP.blue, hat: "beanie", hatColor: "#8FA0B5", hatColor2: POP.white };

// ---- Helpers ----
const useLocal = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { f, pop: (at: number, damping = 9) => spring({ frame: f - at, fps, config: { damping, stiffness: 220 } }) };
};
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
const clamp01 = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const PAVE = 0.17; // pavement height

const Shot: React.FC<{ from: number; to: number; hard?: boolean; children: React.ReactNode }> = ({ from, to, hard, children }) => {
  const Inner: React.FC = () => {
    const f = useCurrentFrame();
    const o = hard ? 1 : interpolate(f, [0, DIS], [0, 1], { extrapolateRight: "clamp" });
    return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
  };
  return (
    <Sequence from={from} durationInFrames={to - from + DIS}>
      <Inner />
    </Sequence>
  );
};

/** A pop-up tag (white card, black outline) at a screen position. */
const Tag: React.FC<{ text: string; x: number; y: number; at: number; out?: number; color?: string; size?: number; rotate?: number }> = ({ text, x, y, at, out = 9999, color = POP.white, size = 70, rotate = -4 }) => {
  const { f, pop } = useLocal();
  if (f < at || f > out) return null;
  const s = pop(at, 8);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) scale(${s}) rotate(${rotate}deg)`,
        background: color,
        border: `8px solid ${INK}`,
        borderRadius: 22,
        padding: "10px 30px 6px",
        fontFamily: LILITA,
        fontSize: size,
        color: color === POP.white || color === POP.yellow ? INK : POP.white,
        boxShadow: `10px 10px 0 ${INK}`,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

/** A rubber stamp that slams onto the screen. */
const Stamp: React.FC<{ text: string; sub?: string; x: number; y: number; at: number; rotate?: number; size?: number; color?: string }> = ({ text, sub, x, y, at, rotate = -12, size = 120, color = POP.red }) => {
  const { f } = useLocal();
  if (f < at) return null;
  const s = interpolate(f - at, [0, 5, 9], [2.2, 0.94, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const o = interpolate(f - at, [0, 3], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rotate}deg) scale(${s})`, opacity: o, textAlign: "center" }}>
      <div style={{ border: `14px solid ${color}`, borderRadius: 18, padding: "6px 34px 0", background: "rgba(255,255,255,0.9)", boxShadow: `8px 8px 0 ${INK}` }}>
        <div style={{ fontFamily: LILITA, fontSize: size, color, letterSpacing: 4, lineHeight: 1.05 }}>{text}</div>
        {sub && <div style={{ fontFamily: LILITA, fontSize: size * 0.5, color: INK, marginTop: -6, paddingBottom: 6 }}>{sub}</div>}
      </div>
    </div>
  );
};

/** Captions: one or two words at a time, white with a thick black outline, in the middle of the screen. */
const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const ms = (f / FPS) * 1000;
  const chunks: { text: string; start: number; end: number }[] = [];
  let cur: typeof WORDS = [];
  WORDS.forEach((w, i) => {
    cur.push(w);
    const brk = /[.,?!:"]$/.test(w.text) || cur.length >= 2 || i === WORDS.length - 1;
    if (brk) {
      chunks.push({ text: cur.map((c) => c.text).join(" "), start: cur[0].startMs, end: cur[cur.length - 1].endMs });
      cur = [];
    }
  });
  const idx = chunks.findIndex((c, i) => ms >= c.start && (i === chunks.length - 1 ? ms <= c.end + 400 : ms < chunks[i + 1].start));
  if (idx < 0) return null;
  const c = chunks[idx];
  const age = ms - c.start;
  const s = interpolate(age, [0, 90], [0.85, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1400, display: "flex", justifyContent: "center", transform: `scale(${s})` }}>
      <span style={{ fontFamily: LILITA, fontSize: 104, color: POP.white, WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill", textTransform: "uppercase", letterSpacing: 2, textShadow: `0 8px 0 ${INK}` }}>
        {c.text.replace(/[.,:]$/, "").replace(/\.\.\.$/, "").replace(/"/g, "")}
      </span>
    </div>
  );
};

const Sparkle: React.FC<{ x: number; y: number; at: number; size?: number }> = ({ x, y, at, size = 40 }) => {
  const f = useCurrentFrame();
  const t = (f - at) / 14;
  if (t < 0 || t > 1) return null;
  const s = Math.sin(t * Math.PI) * size;
  return <path d={`M${x},${y - s} L${x + s * 0.25},${y - s * 0.25} L${x + s},${y} L${x + s * 0.25},${y + s * 0.25} L${x},${y + s} L${x - s * 0.25},${y + s * 0.25} L${x - s},${y} L${x - s * 0.25},${y - s * 0.25} Z`} fill={POP.white} stroke={INK} strokeWidth={4} />;
};

// ---- Props held by the characters (character units, around the hand) ----
const LedgerProp: React.FC<{ marks?: number }> = ({ marks = 0 }) => (
  <g transform="translate(60,-40) rotate(-6)">
    <rect x={-130} y={-90} width={260} height={170} rx={10} fill="#6B3A1E" stroke={INK} strokeWidth={8} />
    <rect x={-120} y={-80} width={115} height={150} fill="#FFF6DC" stroke={INK} strokeWidth={5} />
    <rect x={5} y={-80} width={115} height={150} fill="#FFF6DC" stroke={INK} strokeWidth={5} />
    {Array.from({ length: Math.min(marks, 12) }).map((_, i) => (
      <path key={i} d={i % 5 === 4 ? `M${20 + Math.floor(i / 5) * 34 - 6},${-34 + Math.floor(i / 10) * 0} L${20 + Math.floor(i / 5) * 34 + 30},${-56}` : `M${20 + Math.floor(i / 5) * 34 + (i % 5) * 7},${-62} L${20 + Math.floor(i / 5) * 34 + (i % 5) * 7},${-30}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
    ))}
    {[-40, -10, 20, 50].map((y) => (
      <path key={y} d={`M-105,${y} L-25,${y}`} stroke="#9AA0A6" strokeWidth={5} />
    ))}
  </g>
);
const QuillProp: React.FC = () => (
  <g transform="rotate(25)">
    <path d="M0,0 L0,-40" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <path d="M0,-30 C-40,-80 -30,-170 10,-200 C30,-150 30,-80 0,-30 Z" fill="#FFFDF4" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M2,-40 C4,-100 8,-150 10,-195" fill="none" stroke="#C8B89A" strokeWidth={4} />
  </g>
);
const TrowelProp: React.FC = () => (
  <g transform="rotate(-30)">
    <rect x={-12} y={-70} width={24} height={70} rx={10} fill="#C98B4E" stroke={INK} strokeWidth={6} />
    <path d="M0,-70 L0,-92" stroke={INK} strokeWidth={8} />
    <path d="M0,-92 L-55,-130 L0,-230 L55,-130 Z" fill="#BFC4CC" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M-20,-140 L0,-200" stroke={POP.white} strokeWidth={7} strokeLinecap="round" />
  </g>
);
const LanternProp: React.FC<{ glow?: number }> = ({ glow = 1 }) => (
  <g>
    <path d="M0,0 L0,30" stroke={INK} strokeWidth={6} />
    <circle cx={0} cy={110} r={110 * glow} fill="#FFD36B" opacity={0.25} />
    <rect x={-45} y={30} width={90} height={130} rx={10} fill="#FFE9A8" stroke={INK} strokeWidth={7} />
    <path d="M-45,60 L45,60 M-45,130 L45,130 M0,30 L0,160" stroke={INK} strokeWidth={5} />
    <ellipse cx={0} cy={100} rx={14} ry={22} fill={POP.orange} />
    <path d="M-55,30 L55,30 L35,10 L-35,10 Z" fill="#3A3F45" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  </g>
);
const BillProp: React.FC<{ n?: number }> = ({ n = 12 }) => (
  <g transform="translate(70,-20) rotate(8)">
    <rect x={-110} y={-150} width={220} height={260} fill="#FFFDF4" stroke={INK} strokeWidth={7} />
    <text x={0} y={-100} fontFamily={LILITA} fontSize={40} fill={INK} textAnchor="middle">
      WINDOW TAX
    </text>
    <text x={0} y={10} fontFamily={LILITA} fontSize={110} fill={POP.red} textAnchor="middle">
      {n}
    </text>
    <text x={0} y={70} fontFamily={LILITA} fontSize={34} fill={INK} textAnchor="middle">
      WINDOWS
    </text>
  </g>
);
const MagnifierProp: React.FC = () => (
  <g transform="rotate(-25)">
    <rect x={-10} y={-90} width={20} height={90} rx={8} fill="#5A3A22" stroke={INK} strokeWidth={6} />
    <circle cx={0} cy={-150} r={62} fill="#CFEFFF" fillOpacity={0.7} stroke={INK} strokeWidth={9} />
    <path d="M-30,-170 Q-20,-195 5,-200" fill="none" stroke={POP.white} strokeWidth={8} strokeLinecap="round" />
  </g>
);
const HankyProp: React.FC = () => <path d="M-40,-30 Q0,-70 40,-30 Q30,30 0,40 Q-30,30 -40,-30 Z" fill={POP.white} stroke={INK} strokeWidth={6} />;

/** Smirkman's black tricorn with gold trim (character units). `jump` lifts it off his head. */
const Tricorn: React.FC<{ jump?: number; tilt?: number }> = ({ jump = 0, tilt = 0 }) => (
  <g transform={`translate(0,${-jump}) rotate(${tilt} 0 -660)`}>
    <ellipse cx={0} cy={-690} rx={118} ry={62} fill="#2A2A2E" stroke={INK} strokeWidth={8} />
    <path d="M-222,-602 Q-120,-660 0,-588 Q120,-660 222,-602 L172,-708 Q0,-772 -172,-708 Z" fill="#1E1E22" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-206,-610 Q-120,-662 0,-598 Q120,-662 206,-610" fill="none" stroke={POP.yellow} strokeWidth={9} strokeLinecap="round" />
    <circle cx={-128} cy={-640} r={16} fill={POP.red} stroke={INK} strokeWidth={5} />
  </g>
);

/** A soft dark ellipse on the ground under a character, projected with the shot's camera. */
const GroundShadow: React.FC<{ project: Project; at: THREE.Vector3; rx?: number; rz?: number; id: string; dark?: number }> = ({ project, at, rx = 0.36, rz = 0.2, id, dark = 0.34 }) => {
  const c = project(at);
  const a = project(at.clone().add(v3(rx, 0, 0))), b = project(at.clone().add(v3(-rx, 0, 0)));
  const n = project(at.clone().add(v3(0, 0, rz))), fz = project(at.clone().add(v3(0, 0, -rz)));
  const RX = Math.hypot(a.x - b.x, a.y - b.y) / 2;
  const RY = Math.max(4, Math.abs(n.y - fz.y) / 2);
  return (
    <g>
      <defs>
        <radialGradient id={`gs-${id}`}>
          <stop offset="0%" stopColor="#1a0f08" stopOpacity={dark} />
          <stop offset="60%" stopColor="#1a0f08" stopOpacity={dark * 0.75} />
          <stop offset="100%" stopColor="#1a0f08" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={c.x} cy={c.y} rx={RX} ry={RY} fill={`url(#gs-${id})`} />
    </g>
  );
};

type ToonProps = React.ComponentProps<typeof Toon>;
/**
 * Draw a Toon standing at a 3D spot, with an optional tricorn and something in the left hand
 * (`left`, drawn at handL).
 */
const At: React.FC<
  { project: Project; at: THREE.Vector3; look: Look; id: string; h?: number; tricorn?: boolean; hatJump?: number; hatTilt?: number; left?: React.ReactNode; right?: React.ReactNode; dim?: number } & Omit<ToonProps, "x" | "y" | "scale" | "look" | "id">
> = ({ project, at, look, id, h = 1.6, tricorn, hatJump = 0, hatTilt = 0, left, right, dim = 0, ...rest }) => {
  const f = useCurrentFrame();
  const p = placeToon(project, at, h);
  const bob = Math.sin(f / 12 + (rest.seed ?? 0)) * 3;
  const hl = rest.handL;
  const hr = rest.handR;
  return (
    <>
      <GroundShadow project={project} at={at} id={`t-${id}`} />
      <g style={dim ? { filter: `brightness(${1 - dim})` } : undefined}>
        <Toon id={id} x={p.x} y={p.y} scale={p.scale} look={look} {...rest} />
        <g transform={`translate(${p.x},${p.y}) scale(${(rest.flip ? -1 : 1) * p.scale},${p.scale})`}>
          {tricorn && (
            <g transform={`translate(0,${bob})`}>
              <Tricorn jump={hatJump} tilt={hatTilt} />
            </g>
          )}
          {left && hl && <g transform={`translate(${hl[0]},${hl[1] + bob})`}>{left}</g>}
          {right && hr && <g transform={`translate(${hr[0]},${hr[1] + bob})`}>{right}</g>}
        </g>
      </g>
    </>
  );
};

// ---- Street helpers ----
const STREET_BG = "#BFE4FF";
const STREET_FOG: [string, number, number] = ["#D6EEFF", 14, 60];
const SMIRK_WINS = houseWindows(SMIRK_HOUSE);
const ALL_BRICKED: Record<string, Record<number, number>> = { smirk: Object.fromEntries(SMIRK_BRICKED.map((i) => [i, 1])) };
const LATE_NEIGHBOURS: Record<string, number[]> = { l1: [0, 3], l2: [2, 3], l3: [4, 7], r1: [1, 4], r2: [0], r3: [3, 5, 6] };
const fillsWith = (extra: Record<string, number[]>, k = 1): Record<string, Record<number, number>> => {
  const out: Record<string, Record<number, number>> = { smirk: { ...ALL_BRICKED.smirk } };
  Object.entries(extra).forEach(([id, idx]) => {
    out[id] = Object.fromEntries(idx.map((i, n) => [i, clamp01(k * idx.length - n, 0, 1)]));
  });
  return out;
};

const StreetWorld: React.FC<{ cam: Cam; f: number; season?: Season; fills?: Record<string, Record<number, number>>; focus?: number; chars?: (p: Project) => React.ReactNode; front?: React.ReactNode; spots?: THREE.Vector3[] }> = ({
  cam,
  f,
  season = "summer",
  fills,
  focus = 8,
  chars,
  front,
  spots = [],
}) => (
  <World3D
    cam={cam}
    bg={season === "autumn" ? "#FFE2BF" : STREET_BG}
    fog={season === "autumn" ? ["#FFE7CC", 14, 60] : STREET_FOG}
    focus={focus}
    back={
      <>
        <StreetLight warm={season === "autumn"} />
        <Street frame={f} season={season} fills={fills} />
        {spots.map((s, i) => (
          <ContactShadow key={i} at={s} />
        ))}
      </>
    }
    front={front}
    chars={chars}
  />
);

/** Blurred front props for street shots: a lamp post and a tree near the frame edges. */
const StreetFront: React.FC<{ side?: number; z?: number }> = ({ side = 1, z = 6 }) => (
  <>
    <mesh position={[side * 2.2, 1.5, z]}>
      <cylinderGeometry args={[0.1, 0.1, 3, 12]} />
      <meshStandardMaterial color="#1E1E1E" />
    </mesh>
    <mesh position={[-side * 2.0, 0.35, z + 0.2]}>
      <cylinderGeometry args={[0.13, 0.16, 0.7, 14]} />
      <meshStandardMaterial color="#1E1E1E" />
    </mesh>
  </>
);

/** A numbered circle over a window (the taxman's count). */
const WinNum: React.FC<{ project: Project; x: number; y: number; z?: number; n: number; at: number; big?: boolean; color?: string }> = ({ project, x, y, z = FACADE_Z + 0.1, n, at, big, color = POP.yellow }) => {
  const { f, pop } = useLocal();
  if (f < at) return null;
  const s = pop(at, 7);
  const c = project(v3(x, y, z));
  const r = (big ? 64 : 46) * s;
  return (
    <g>
      <circle cx={c.x} cy={c.y} r={r} fill={big ? POP.red : color} stroke={INK} strokeWidth={8} />
      <text x={c.x} y={c.y + r * 0.36} fontFamily={LILITA} fontSize={r * 1.05} fill={big ? POP.white : INK} textAnchor="middle">
        {n}
      </text>
    </g>
  );
};

/** A gold coin in screen space. */
const Coin: React.FC<{ x: number; y: number; at: number; r?: number }> = ({ x, y, at, r = 36 }) => {
  const { f, pop } = useLocal();
  if (f < at) return null;
  const s = pop(at, 7);
  const bounce = -Math.abs(Math.sin((f - at) / 6)) * 10 * Math.exp(-(f - at) / 20);
  return (
    <g transform={`translate(${x},${y + bounce}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={r} ry={r} fill={POP.yellow} stroke={INK} strokeWidth={7} />
      <ellipse cx={0} cy={0} rx={r * 0.62} ry={r * 0.62} fill="none" stroke="#E0A800" strokeWidth={6} />
      <path d={`M${-r * 0.35},${-r * 0.45} L${-r * 0.1},${-r * 0.65}`} stroke={POP.white} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};

// =========================== INTRO ===========================
const LEDGER_AT = v3(-1.0, 0.95, 4.2);
/** i1 · Intro cut 1: extreme close-up push-in on a quill scratching tally marks into a ledger. */
const ShotI1: React.FC = () => {
  const { f } = useLocal();
  const k = ease(f, 0, S.i2 + DIS);
  const cam = lerpCam({ pos: v3(-0.65, 1.5, 4.75), target: v3(-0.72, 0.95, 4.05), fov: 46 }, { pos: v3(-0.68, 1.33, 4.5), target: v3(-0.72, 0.95, 4.05), fov: 42 }, k);
  const marks = 8 + Math.floor(f / 6);
  return (
    <World3D
      cam={cam}
      bg={STREET_BG}
      fog={STREET_FOG}
      focus={0.9}
      back={
        <>
          <StreetLight />
          <Street frame={f} />
          <Ledger marks={marks} position={LEDGER_AT.toArray() as [number, number, number]} />
        </>
      }
      chars={(p) => {
        // The quill (drawn flat) scratching the newest tally mark.
        const k = marks % 5, grp = Math.floor(marks / 5);
        const u = (600 + (grp % 3) * 120 + k * 22) / 1024 - 0.5, w = (160 + Math.floor(grp / 3) * 120 + 70) / 640 - 0.5;
        const tip = p(v3(LEDGER_AT.x + u * 1.0, LEDGER_AT.y + 0.03, LEDGER_AT.z + w * 0.62));
        return (
          <g transform={`translate(${tip.x + Math.sin(f * 1.6) * 6},${tip.y}) scale(2.4) rotate(5)`}>
            <QuillProp />
          </g>
        );
      }}
    />
  );
};

/** i2 · Intro cut 2: push-in on Smirkman by his front door; smirk, raised brow, glint on the shades. */
const SMIRK_DOOR = v3(1.05, PAVE, -2.75);
const ShotI2: React.FC = () => {
  const { f } = useLocal();
  const k = ease(f, 0, S.i3 - S.i2 + DIS);
  const cam = lerpCam({ pos: v3(1.9, 1.5, 0.2), target: v3(1.05, 1.45, -2.75), fov: 44 }, { pos: v3(1.6, 1.5, -0.6), target: v3(1.05, 1.5, -2.75), fov: 42 }, k);
  return (
    <StreetWorld
      cam={cam}
      f={f}
      focus={2.6}
      spots={[SMIRK_DOOR]}
      chars={(p) => {
        const a = placeToon(p, SMIRK_DOOR);
        return (
          <>
            <At project={p} at={SMIRK_DOOR} look={SMIRK} tricorn id="i2" expr="sneaky" gaze={-6} />
            <Sparkle x={a.x - 50 * a.scale} y={a.y - 490 * a.scale} at={5} size={80} />
          </>
        );
      }}
    />
  );
};

/** i3 · Intro cut 3: wide, low camera rushing down the cobbled street to the red-brick house. */
const ShotI3: React.FC = () => {
  const { f } = useLocal();
  const k = interpolate(f, [0, S.s2 - S.i3 + DIS], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const cam = lerpCam({ pos: v3(9, 0.7, 15), target: v3(2, 3.5, -3.5), fov: 60 }, { pos: v3(2.2, 1.1, 9.5), target: v3(0, 4.4, -3.5), fov: 58 }, k);
  return <StreetWorld cam={cam} f={f} focus={12} />;
};

// =========================== STREET, 1696 ===========================
/** 2 · "In 1696, it did. Every house paid a fee. More than ten windows? You paid extra." */
const Shot2: React.FC = () => {
  const { f } = useLocal();
  const len = S.s3 - S.s2;
  const cam = lerpCam({ pos: v3(10, 1.2, 11), target: v3(7, 3.8, -3.5), fov: 58 }, { pos: v3(1.8, 1.15, 10.5), target: v3(0.5, 4.4, -3.5), fov: 58 }, ease(f, 0, len + DIS));
  const fee = cue("Every house") - S.s2;
  const more = cue("More than") - S.s2;
  const extra = cue("paid extra") - S.s2;
  return (
    <AbsoluteFill>
      <StreetWorld
        cam={cam}
        f={f}
        focus={13}
        chars={(p) => (
          <>
            {NEIGHBOURS.map((h, i) => {
              const c = p(v3(h.x + h.doorX, 3.4, FACADE_Z + 0.2));
              return <Coin key={h.id} x={c.x} y={c.y} at={fee + 3 + i * 3} r={38} />;
            })}
            {(() => {
              const c = p(v3(0, 3.55, FACADE_Z + 0.2));
              return f >= extra ? [0, 1, 2, 3, 4, 5].map((i) => <Coin key={i} x={c.x + ((i % 3) - 1) * 60} y={c.y - Math.floor(i / 3) * 50 - 30} at={extra + i * 2} r={40} />) : null;
            })()}
          </>
        )}
      />
      <Stamp text="1696" x={540} y={330} at={cue("sixteen") - S.s2} rotate={-6} size={150} color={POP.blue} />
      <Tag text="10+ WINDOWS?" x={540} y={560} at={more} color={POP.yellow} size={64} rotate={3} />
      <Tag text="PAY EXTRA!" x={560} y={690} at={extra} color={POP.red} size={64} rotate={-3} />
    </AbsoluteFill>
  );
};

// =========================== THE TAXMAN ===========================
const TAX_SPOT = v3(0.1, 0, 4.7);
/** 3 · "The taxman never had to knock. He just stood in the street, and counted." */
const Shot3: React.FC = () => {
  const { f } = useLocal();
  const len = S.s4a - S.s3;
  const cam = lerpCam({ pos: v3(-0.8, 1.05, 8.8), target: v3(0.6, 2.6, -2.5), fov: 58 }, { pos: v3(-0.2, 1.0, 8.0), target: v3(0.6, 2.7, -2.5), fov: 58 }, ease(f, 0, len + DIS));
  const walk = ease(f, 0, 40);
  const at = v3(TAX_SPOT.x + (1 - walk) * 3.2, 0, TAX_SPOT.z);
  const stood = cue("stood") - S.s3;
  const counted = cue("counted") - S.s3;
  const writing = f > counted;
  return (
    <AbsoluteFill>
      <StreetWorld
        cam={cam}
        f={f}
        focus={6.8}
        spots={[at]}
        front={<StreetFront side={-1} z={6.3} />}
        chars={(p) => (
          <>
            <At
              project={p}
              at={at}
              look={TAXMAN}
              id="t3"
              expr={writing ? "smug" : "neutral"}
              gaze={-10}
              handR={[110, -280]}
              right={f > stood - 6 ? <LedgerProp marks={writing ? Math.floor((f - counted) / 3) : 0} /> : undefined}
              handL={writing ? [-40 + Math.sin(f * 1.3) * 18, -300] : [-150, -205]}
              left={writing ? <QuillProp /> : undefined}
            />
          </>
        )}
      />
      <Tag text="NO NEED TO KNOCK" x={520} y={420} at={cue("knock") - S.s3} color={POP.white} size={58} rotate={-3} />
    </AbsoluteFill>
  );
};

/** Taxman's count order: ground floor first, then up, left to right. */
const countTimes = (start: number, one: number, two: number, three: number, last: number, n: number) => {
  const t = [one, two, three];
  for (let i = 3; i < n - 1; i++) t.push(three + 8 + Math.round(((i - 3) * (last - three - 10)) / Math.max(1, n - 4)));
  t.push(last);
  return t.map((x) => x - start);
};

/** 4a · "So one morning, he arrives… licks his quill. One. Two. Three… Twelve windows!" */
const Shot4a: React.FC = () => {
  const { f } = useLocal();
  const len = S.s4b - S.s4a;
  const cam = lerpCam({ pos: v3(1.6, 1.05, 9.6), target: v3(0.3, 4.2, -3.5), fov: 60 }, { pos: v3(-1.2, 1.05, 9.2), target: v3(0.0, 4.4, -3.5), fov: 60 }, ease(f, 0, len + DIS));
  const lick = cue("licks") - S.s4a;
  const one = cue("One") - S.s4a;
  const times = countTimes(S.s4a, cue("One"), cue("Two"), cue("Three"), cue("Twelve"), 12);
  const counting = f >= one - 4;
  const licking = f >= lick && f < one - 6;
  return (
    <AbsoluteFill>
      <StreetWorld
        cam={cam}
        f={f}
        focus={7.4}
        spots={[TAX_SPOT]}
        chars={(p) => (
          <>
            <At
              project={p}
              at={TAX_SPOT}
              look={TAXMAN}
              id="t4"
              expr={f >= times[11] ? "grin" : counting ? "smug" : "neutral"}
              gaze={-12}
              handR={[110, -280]}
              right={<LedgerProp marks={counting ? times.filter((t) => f >= t).length : 0} />}
              handL={licking ? [-60, -410] : counting ? [-200, -460] : [-150, -205]}
              left={<QuillProp />}
            />
            {SMIRK_WINS.map((w, i) => (
              <WinNum key={w.idx} project={p} x={w.x} y={w.y} n={i + 1} at={times[i]} big={i === 11} />
            ))}
          </>
        )}
      />
      <Tag text="*LICK*" x={760} y={760} at={lick} out={one - 4} color={POP.pink} size={56} rotate={6} />
      <Tag text="12 WINDOWS!" x={540} y={330} at={times[11]} color={POP.red} size={84} rotate={-4} />
    </AbsoluteFill>
  );
};

/** 4b · "The owner nearly loses his hat." Smirkman reads the bill; shades fly off, hat jumps; deadpan; clink. */
const SHADES_BACK = (S.s5a - S.s4b) - 4;
const Shot4b: React.FC = () => {
  const { f } = useLocal();
  const shock = cue("loses") - S.s4b;
  const bareFrom = shock + 12;
  const shake = f >= shock && f < shock + 8 ? Math.sin(f * 2.7) * 0.03 : 0;
  const cam: Cam = lerpCam({ pos: v3(1.9 + shake, 1.4 + shake, 0.6), target: v3(1.05, 1.25, -2.75), fov: 50 }, { pos: v3(1.6 + shake, 1.42 + shake, -0.1), target: v3(1.05, 1.3, -2.75), fov: 48 }, ease(f, 0, 60));
  const phase = f < shock ? "read" : f < bareFrom ? "shock" : f < SHADES_BACK ? "bare" : "back";
  const hatJump = phase === "shock" ? interpolate(f - shock, [0, 5, 12], [0, 220, 60], { extrapolateRight: "clamp" }) : phase === "bare" ? interpolate(f - bareFrom, [0, 6], [60, 0], { extrapolateRight: "clamp" }) : 0;
  return (
    <StreetWorld
      cam={cam}
      f={f}
      focus={3.0}
      spots={[SMIRK_DOOR]}
      chars={(p) => {
        const a = placeToon(p, SMIRK_DOOR);
        const drop = clamp01(f, SHADES_BACK - 8, SHADES_BACK);
        return (
          <>
            <At
              project={p}
              at={SMIRK_DOOR}
              look={phase === "bare" ? SMIRK_BARE : SMIRK}
              tricorn
              hatJump={hatJump}
              hatTilt={phase === "shock" ? 18 : 0}
              id="s4b"
              expr={phase === "read" ? "neutral" : phase === "shock" ? "shock" : phase === "bare" ? "neutral" : "sneaky"}
              gaze={phase === "read" ? -16 : phase === "bare" ? (f < bareFrom + 10 ? -14 : 14) : 0}
              handR={[190, -330]}
              right={<BillProp />}
            />
            {phase === "bare" && drop > 0 && (
              <g transform={`translate(${a.x},${a.y - (480 + (1 - drop) * 420) * a.scale}) scale(${a.scale})`}>
                {[-1, 1].map((d) => (
                  <circle key={d} cx={d * 56} cy={0} r={40} fill="#1E1E1E" stroke={INK} strokeWidth={9} />
                ))}
                <path d="M-16,-6 Q0,-16 16,-6" fill="none" stroke={INK} strokeWidth={10} />
              </g>
            )}
            {phase === "back" && <Sparkle x={a.x + 60 * a.scale} y={a.y - 500 * a.scale} at={SHADES_BACK} size={60} />}
          </>
        );
      }}
    />
  );
};

// =========================== BRICKS ===========================
const CAT_WIN = SMIRK_WINS[1];
const BRICK_SPOT = v3(CAT_WIN.x - 0.85, PAVE, -2.75);
/** 5a · "Then he picks up a trowel." Smirkman by the window, trowel up, smirking. */
const Shot5a: React.FC = () => {
  const { f, pop } = useLocal();
  const len = S.s5b - S.s5a;
  const cam = lerpCam({ pos: v3(-0.2, 1.4, 1.6), target: v3(-1.9, 1.7, -3.2), fov: 54 }, { pos: v3(-0.6, 1.4, 1.1), target: v3(-1.9, 1.75, -3.2), fov: 52 }, ease(f, 0, len));
  const up = pop(6, 10);
  return (
    <StreetWorld
      cam={cam}
      f={f}
      focus={4}
      spots={[BRICK_SPOT]}
      chars={(p) => {
        const a = placeToon(p, BRICK_SPOT);
        return (
          <>
            <At project={p} at={BRICK_SPOT} look={SMIRK} tricorn id="s5a" expr="sneaky" gaze={12} handR={[200 + up * 60, -230 - up * 110]} right={<TrowelProp />} />
            <Sparkle x={a.x + 60 * a.scale} y={a.y - 490 * a.scale} at={10} size={60} />
          </>
        );
      }}
    />
  );
};

/** Close-up of the window being bricked: `from`..`to` fill over the shot, with a mortar splat if `mortar`. */
const BrickClose: React.FC<{ from: number; to: number; len: number; mortar?: boolean; angle?: number }> = ({ from, to, len, mortar, angle = 0 }) => {
  const { f } = useLocal();
  const k = from + (to - from) * clamp01(f, 0, len - 6);
  const cam: Cam = { pos: v3(CAT_WIN.x + angle + 0.2 - f * 0.004, CAT_WIN.y - 0.1, FACADE_Z + 2.3 - f * 0.012), target: v3(CAT_WIN.x, CAT_WIN.y - 0.15, FACADE_Z), fov: 52 };
  return (
    <AbsoluteFill>
      <StreetWorld cam={cam} f={f} focus={2.6} fills={{ smirk: { 1: k } }} />
      {mortar && f >= 3 && (
        <AbsoluteFill>
          <svg width={1080} height={1920}>
            <g transform={`translate(560,880) scale(${interpolate(f, [3, 8], [0.3, 1], { extrapolateRight: "clamp" })})`}>
              <path d="M-170,-20 Q-120,-110 -20,-80 Q60,-140 140,-60 Q220,10 120,60 Q20,120 -60,70 Q-200,80 -170,-20 Z" fill="#E7E1D6" stroke={INK} strokeWidth={9} />
              {[-140, 160, 40].map((x, i) => (
                <circle key={i} cx={x} cy={i === 2 ? -150 : 80} r={20} fill="#E7E1D6" stroke={INK} strokeWidth={6} />
              ))}
            </g>
          </svg>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** 5d · "Bricks." Wide on the house: all three windows filled; Smirkman at the door with his trowel. */
const Shot5d: React.FC = () => {
  const { f } = useLocal();
  const len = S.s6 - S.s5d;
  const cam = lerpCam({ pos: v3(1.2, 1.1, 9.4), target: v3(0, 4.4, -3.5), fov: 58 }, { pos: v3(0.6, 1.1, 8.8), target: v3(0, 4.5, -3.5), fov: 58 }, ease(f, 0, len + DIS));
  const fills = { smirk: { 1: 1, 8: clamp01(f, 2, 10), 11: clamp01(f, 8, 16) } };
  return (
    <AbsoluteFill>
      <StreetWorld
        cam={cam}
        f={f}
        focus={10}
        fills={fills}
        spots={[SMIRK_DOOR]}
        chars={(p) => <At project={p} at={SMIRK_DOOR} look={SMIRK} tricorn id="s5d" expr="sneaky" gaze={0} handR={[150, -300]} right={<TrowelProp />} />}
      />
      <Tag text="12 → 9" x={540} y={330} at={18} color={POP.yellow} size={90} rotate={-4} />
    </AbsoluteFill>
  );
};

// =========================== NEXT YEAR ===========================
/** 6 · "Next year, the taxman counts again. Nine. Under the line. Perfectly legal." (autumn) */
const Shot6: React.FC = () => {
  const { f } = useLocal();
  const len = S.s7a - S.s6;
  const cam = lerpCam({ pos: v3(-1.2, 1.05, 9.4), target: v3(0.3, 4.1, -3.5), fov: 60 }, { pos: v3(0.4, 1.05, 9.0), target: v3(0.3, 4.2, -3.5), fov: 60 }, ease(f, 0, len + DIS));
  const open = SMIRK_WINS.filter((w) => !SMIRK_BRICKED.includes(w.idx));
  const c0 = cue("counts again") - S.s6, nine = cue("Nine") - S.s6;
  const times = open.map((_, i) => (i === 8 ? nine : c0 + Math.round((i * (nine - c0 - 4)) / 8)));
  const under = cue("Under") - S.s6, legal = cue("Perfectly") - S.s6;
  const smirkAt = v3(-2.05, PAVE, -2.6);
  return (
    <AbsoluteFill>
      <StreetWorld
        cam={cam}
        f={f}
        season="autumn"
        focus={7.6}
        fills={ALL_BRICKED}
        spots={[TAX_SPOT, smirkAt]}
        chars={(p) => (
          <>
            <At project={p} at={smirkAt} look={SMIRK} tricorn id="s6s" expr="sneaky" gaze={10} />
            <At
              project={p}
              at={TAX_SPOT}
              look={TAXMAN}
              id="t6"
              expr={f >= under ? "angry" : f >= nine ? "shock" : "smug"}
              gaze={-12}
              handR={[110, -280]}
              right={<LedgerProp marks={times.filter((t) => f >= t).length} />}
              handL={f < nine ? [-200, -460] : [-60, -420]}
              left={<QuillProp />}
            />
            {open.map((w, i) => (
              <WinNum key={w.idx} project={p} x={w.x} y={w.y} n={i + 1} at={times[i]} big={i === 8} />
            ))}
          </>
        )}
      />
      <Tag text="NEXT YEAR" x={540} y={300} at={0} out={c0 + 10} color={POP.orange} size={70} rotate={-3} />
      <Stamp text="UNDER 10" x={540} y={190} at={under} rotate={-6} size={90} color={POP.blue} />
      <Stamp text="LEGAL" x={330} y={1120} at={legal} rotate={7} size={100} color={POP.green} />
    </AbsoluteFill>
  );
};

/** 7a · "Plenty of people did the same." Neighbours bricking up their windows down the street. */
const N1 = NEIGHBOURS[0], N2 = NEIGHBOURS[1];
const Shot7a: React.FC = () => {
  const { f } = useLocal();
  const len = S.s7b - S.s7a;
  const cam = lerpCam({ pos: v3(-7.4, 1.15, 4.4), target: v3(-8.4, 2.4, -3.5), fov: 60 }, { pos: v3(-9.6, 1.15, 4.6), target: v3(-9.6, 2.4, -3.5), fov: 60 }, ease(f, 0, len + DIS));
  const k = clamp01(f, 4, len - 4);
  const fills = fillsWith({ l1: [0, 3], l2: [1, 3] }, k);
  const n1 = v3(houseWindows(N1)[0].x + 0.75, PAVE, -2.75);
  const n2 = v3(houseWindows(N2)[1].x + 0.75, PAVE, -2.75);
  return (
    <StreetWorld
      cam={cam}
      f={f}
      focus={7}
      fills={fills}
      spots={[n1, n2]}
      chars={(p) => (
        <>
          <At project={p} at={n1} look={NEIGH1} id="n1" expr="grin" gaze={-10} handR={[140, -330 + Math.sin(f / 3) * 30]} right={<TrowelProp />} />
          <At project={p} at={n2} look={NEIGH2} id="n2" expr="sneaky" gaze={-10} handR={[140, -330 + Math.cos(f / 3) * 30]} right={<TrowelProp />} seed={2} />
        </>
      )}
    />
  );
};

// =========================== INSIDE ===========================
const ROOM_FOG_DARK: [string, number, number] = ["#141826", 3, 12];
/** 7b · "They paid less, and lived in the dark." The family by one candle; the cat's eyes on the bricked sill. */
const Shot7b: React.FC = () => {
  const { f } = useLocal();
  const len = S.s8 - S.s7b;
  const cam = lerpCam({ pos: v3(0.55, 1.35, 5.4), target: v3(0.2, 1.05, -1.2), fov: 60 }, { pos: v3(0.4, 1.3, 4.9), target: v3(0.15, 1.05, -1.2), fov: 60 }, ease(f, 0, len + DIS));
  const mum = v3(1.25, 0, 0.55), dad = v3(0.5, 0, 1.4);
  const blink = (f % 50) < 3;
  return (
    <AbsoluteFill>
      <World3D
        cam={cam}
        bg="#141826"
        fog={ROOM_FOG_DARK}
        focus={3.4}
        back={<Room frame={f} mood="dark" win="bricked" candle dinner />}
        chars={(p) => {
          const e = p(SILL.clone().add(v3(0, 0.17, 0.02)));
          const s = placeToon(p, SILL).scale;
          return (
            <>
              <At project={p} at={mum} look={MUM} id="m7" expr="neutral" gaze={14} dim={0.45} handR={[150, -330]} />
              <At project={p} at={dad} look={DAD} id="d7" expr="panic" gaze={-14} dim={0.45} handL={[-160, -330]} seed={3} />
              <AbsoluteFill />
              {[-1, 1].map((d) => (
                <ellipse key={d} cx={e.x + d * 26 * s * 1.2} cy={e.y} rx={14 * s * 1.3} ry={blink ? 2 : 18 * s * 1.3} fill="#E8FF6B" stroke={INK} strokeWidth={3} />
              ))}
            </>
          );
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 52% 52%, rgba(0,0,0,0) 0%, rgba(8,10,24,0.15) 35%, rgba(8,10,24,0.6) 80%)" }} />
    </AbsoluteFill>
  );
};

/** 8 · Flashback: "England used to tax fireplaces… officials had to come inside your home. People hated it." */
const Shot8: React.FC = () => {
  const { f } = useLocal();
  const len = S.s9 - S.s8;
  const cam = lerpCam({ pos: v3(0.9, 1.35, 6.0), target: v3(0.1, 1.0, -1.2), fov: 62 }, { pos: v3(0.2, 1.3, 5.4), target: v3(0.0, 1.0, -1.2), fov: 62 }, ease(f, 0, len + DIS));
  const doorOpen = clamp01(f, 6, 20);
  const enter = ease(f, cue("officials") - S.s8 - 20, cue("inside") - S.s8);
  const insp = v3(-2.3 + enter * 1.2, 0, 1.6);
  const hated = cue("People hated") - S.s8;
  const mum = v3(0.35, 0, 1.4), dad = v3(1.2, 0, 1.2);
  const fireplace = cue("fireplaces") - S.s8;
  return (
    <AbsoluteFill>
      <World3D
        cam={cam}
        bg="#3A2416"
        fog={["#5A3A22", 4, 14]}
        focus={3.5}
        back={
          <>
            <Room frame={f} mood="fire" win="glass" fire door={doorOpen} dinner />
            <ContactShadow at={insp} />
            <ContactShadow at={mum} />
            <ContactShadow at={dad} />
          </>
        }
        chars={(p) => (
          <>
            <At project={p} at={mum} look={MUM} id="m8" expr={f > hated ? "angry" : "neutral"} gaze={-14} armsUp={f > hated ? 0.4 : 0} />
            <At project={p} at={dad} look={DAD} id="d8" expr={f > hated ? "angry" : "neutral"} gaze={-14} seed={3} handR={f > hated ? [160, -470] : undefined} />
            {f > cue("officials") - S.s8 - 20 && (
              <At project={p} at={insp} look={INSPECTOR} id="i8" expr={f > hated ? "panic" : "smug"} gaze={14} handR={[170, -470]} right={<LanternProp glow={1 + Math.sin(f / 4) * 0.05} />} />
            )}
          </>
        )}
      />
      <AbsoluteFill style={{ boxShadow: "inset 0 0 160px 40px rgba(60,20,0,0.55)" }} />
      <Tag text="BEFORE: HEARTH TAX" x={540} y={300} at={fireplace} color={POP.orange} size={60} rotate={-3} />
      <Stamp text="NO!" x={560} y={520} at={hated} rotate={-10} size={150} />
    </AbsoluteFill>
  );
};

/** Split screen halves. */
const Half: React.FC<{ side: "L" | "R"; children: React.ReactNode }> = ({ side, children }) => (
  <div style={{ position: "absolute", top: 0, left: side === "L" ? 0 : 540, width: 540, height: 1920, overflow: "hidden" }}>
    <div style={{ position: "absolute", top: 0, left: -270, width: 1080, height: 1920 }}>{children}</div>
  </div>
);

/** 9 · "Windows were different. Anyone could count them from the street." Inside vs outside. */
const Shot9: React.FC = () => {
  const { f } = useLocal();
  const camL: Cam = { pos: v3(-0.9, 1.3, 5.0 - f * 0.004), target: v3(-0.9, 1.0, -1), fov: 58 };
  const camR: Cam = { pos: v3(0.4 - f * 0.004, 1.05, 9.4), target: v3(0.3, 3.4, -3.5), fov: 60 };
  const insp = v3(-1.0, 0, 1.0);
  const anyone = cue("Anyone") - S.s9;
  const open = SMIRK_WINS.filter((w) => !SMIRK_BRICKED.includes(w.idx));
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Half side="L">
        <World3D
          cam={camL}
          bg="#3A2416"
          fog={["#5A3A22", 4, 14]}
          back={
            <>
              <Room frame={f} mood="fire" win="glass" fire door={1} />
              <ContactShadow at={insp} />
            </>
          }
          chars={(p) => <At project={p} at={insp} look={INSPECTOR} id="i9" expr="panic" gaze={10} handR={[170, -470]} right={<LanternProp />} />}
        />
      </Half>
      <Half side="R">
        <StreetWorld
          cam={camR}
          f={f}
          focus={7}
          fills={ALL_BRICKED}
          spots={[TAX_SPOT]}
          chars={(p) => (
            <>
              <At project={p} at={TAX_SPOT} look={TAXMAN} id="t9" expr="smug" gaze={-12} handR={[110, -280]} right={<LedgerProp marks={4} />} handL={[-200, -460]} left={<QuillProp />} />
              {open.map((w, i) => (
                <WinNum key={w.idx} project={p} x={w.x} y={w.y} n={i + 1} at={anyone + i * 3} />
              ))}
            </>
          )}
        />
      </Half>
      <div style={{ position: "absolute", left: 532, top: 0, width: 16, height: 1920, background: POP.yellow, borderLeft: `6px solid ${INK}`, borderRight: `6px solid ${INK}` }} />
      <Tag text="INSIDE" x={270} y={300} at={0} color={POP.red} size={64} />
      <Tag text="OUTSIDE" x={810} y={300} at={anyone - 6} color={POP.yellow} size={64} rotate={4} />
    </AbsoluteFill>
  );
};

// =========================== 150 YEARS ===========================
/** 10a · "So the tax stuck around for over a hundred and fifty years…" Years tick by; more bricks. */
const Shot10a: React.FC = () => {
  const { f } = useLocal();
  const len = S.s10b - S.s10a;
  const cam = lerpCam({ pos: v3(7, 1.2, 12), target: v3(-2, 3.4, -3.5), fov: 60 }, { pos: v3(2, 1.2, 12.5), target: v3(-5, 3.4, -3.5), fov: 60 }, ease(f, 0, len + DIS));
  const k = clamp01(f, 0, len - 10);
  const year = Math.round(1700 + k * 150);
  return (
    <AbsoluteFill>
      <StreetWorld cam={cam} f={f} focus={14} fills={fillsWith(LATE_NEIGHBOURS, k)} front={<StreetFront side={1} z={9} />} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 280, textAlign: "center" }}>
        <span style={{ fontFamily: LILITA, fontSize: 190, color: POP.yellow, WebkitTextStroke: `18px ${INK}`, paintOrder: "stroke fill", textShadow: `0 12px 0 ${INK}` }}>{year}</span>
      </div>
      <Tag text="150+ YEARS" x={540} y={560} at={cue("fifty") - S.s10a} color={POP.white} size={70} rotate={-3} />
    </AbsoluteFill>
  );
};

/** 10b · "…while doctors warned that dark, stuffy homes were making people sick." */
const Shot10b: React.FC = () => {
  const { f } = useLocal();
  const len = S.s11 - S.s10b;
  const cam = lerpCam({ pos: v3(0.5, 1.35, 5.6), target: v3(-0.2, 1.2, -1.2), fov: 60 }, { pos: v3(0.2, 1.35, 5.0), target: v3(-0.3, 1.25, -1.2), fov: 60 }, ease(f, 0, len + DIS));
  const doc = v3(-0.45, 0, 1.1), sick = v3(0.8, 0, 1.2);
  const wag = Math.sin(f / 3) * 30;
  return (
    <AbsoluteFill>
      <World3D
        cam={cam}
        bg="#1E2233"
        fog={["#1E2233", 3, 12]}
        focus={3}
        back={
          <>
            <Room frame={f} mood="dusty" win="gap" />
            <Dust frame={f} center={[-0.6, 0.4, -0.6]} />
            <ContactShadow at={doc} />
            <ContactShadow at={sick} />
          </>
        }
        chars={(p) => (
          <>
            <At project={p} at={sick} look={SICK} id="k10" expr="panic" gaze={-10} handL={[-60, -420]} left={<HankyProp />} seed={4} />
            <At project={p} at={doc} look={DOCTOR} id="d10" expr="angry" gaze={-14} handL={[-210, -520 + wag]} handR={[150, -300]} right={<MagnifierProp />} />
          </>
        )}
      />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 40% 40%, rgba(0,0,0,0) 20%, rgba(8,10,24,0.45) 90%)" }} />
      <Tag text="DARK + STUFFY" x={560} y={330} at={cue("dark") - S.s10b} color={POP.white} size={64} rotate={-3} />
      <Tag text="= SICK" x={600} y={470} at={cue("sick") - S.s10b} color={"#7BC67B"} size={70} rotate={4} />
    </AbsoluteFill>
  );
};

// =========================== TODAY ===========================
/** 11 · "In 1851, it was finally scrapped. But some of those bricks are still there." Today's street. */
const Shot11: React.FC = () => {
  const { f } = useLocal();
  const len = WINDOW_TAX_DURATION - S.s11;
  const k = ease(f, 0, len - 10);
  const cam = lerpCam({ pos: v3(CAT_WIN.x + 0.3, CAT_WIN.y - 0.4, FACADE_Z + 2.0), target: v3(CAT_WIN.x, CAT_WIN.y - 0.1, FACADE_Z), fov: 52 }, { pos: v3(-0.9, 1.2, 6.2), target: v3(-1.3, 2.6, -3.5), fov: 58 }, k);
  const spot = v3(-2.1, 0, 1.2);
  const scrapped = cue("scrapped") - S.s11;
  const there = cue("there") - S.s11;
  return (
    <AbsoluteFill>
      <StreetWorld
        cam={cam}
        f={f}
        season="today"
        focus={k < 0.5 ? 2.6 : 6}
        fills={fillsWith(LATE_NEIGHBOURS, 1)}
        spots={[spot]}
        chars={(p) => {
          const a = placeToon(p, spot);
          return f > 40 ? (
            <>
              <At project={p} at={spot} look={SMIRK} tricorn id="s11" expr="sneaky" gaze={0} />
              <Sparkle x={a.x + 55 * a.scale} y={a.y - 490 * a.scale} at={there} size={70} />
            </>
          ) : null;
        }}
      />
      <Stamp text="SCRAPPED" sub="1851" x={540} y={360} at={scrapped} rotate={-8} size={110} />
      <Tag text="TODAY" x={540} y={600} at={cue("But some") - S.s11} color={POP.yellow} size={60} rotate={3} />
    </AbsoluteFill>
  );
};

// =========================== SOUND ===========================
const Sfx: React.FC<{ at: number; name: string; vol?: number; len?: number; rate?: number }> = ({ at, name, vol = 0.4, len = 60, rate }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={len} layout="none">
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} playbackRate={rate} />
  </Sequence>
);
const Bed: React.FC<{ from: number; to: number; name: string; vol: number }> = ({ from, to, name, vol }) => (
  <Sequence from={from} durationInFrames={to - from + DIS} layout="none">
    <Audio src={staticFile(`sfx/${name}.wav`)} loop volume={vol} />
  </Sequence>
);
const Soundtrack: React.FC = () => {
  const count4 = countTimes(0, cue("One"), cue("Two"), cue("Three"), cue("Twelve"), 12);
  const c0 = cue("counts again"), nine = cue("Nine");
  const count6 = Array.from({ length: 9 }).map((_, i) => (i === 8 ? nine : c0 + Math.round((i * (nine - c0 - 4)) / 8)));
  return (
    <>
      <Audio src={staticFile("voice/window-tax.mp3")} volume={0.92} />
      {/* Ambience */}
      <Bed from={0} to={S.s7b} name="wt_street" vol={0.13} />
      <Bed from={S.s7b} to={S.s8} name="roomtone" vol={0.12} />
      <Bed from={S.s8} to={S.s10a} name="wt_fire" vol={0.16} />
      <Bed from={S.s10a} to={S.s10b} name="wt_street" vol={0.13} />
      <Bed from={S.s10b} to={S.s11} name="roomtone" vol={0.12} />
      <Bed from={S.s11} to={WINDOW_TAX_DURATION - DIS} name="wt_street" vol={0.13} />
      {/* Intro */}
      <Sfx at={1} name="scribble" vol={0.35} len={18} />
      <Sfx at={S.i2 + 4} name="shimmer" vol={0.2} len={25} />
      <Sfx at={S.i3} name="whoosh" vol={0.3} len={25} />
      {/* 1696 */}
      <Sfx at={cue("sixteen")} name="stamp" vol={0.35} len={20} />
      {NEIGHBOURS.map((_, i) => (
        <Sfx key={i} at={cue("Every house") + 3 + i * 3} name="pop" vol={0.18} len={10} />
      ))}
      <Sfx at={cue("paid extra")} name="coins" vol={0.35} len={40} />
      {/* The taxman */}
      {[0, 10, 20, 30].map((t) => (
        <Sfx key={t} at={S.s3 + t} name="step" vol={0.25} len={10} />
      ))}
      <Sfx at={cue("counted")} name="scribble" vol={0.3} len={30} />
      <Sfx at={cue("licks")} name="pop" vol={0.2} len={10} rate={0.7} />
      {count4.map((t, i) => (
        <Sfx key={i} at={t} name={i === 11 ? "gong" : "tick"} vol={i === 11 ? 0.25 : 0.3} len={i === 11 ? 50 : 8} rate={1 + i * 0.04} />
      ))}
      {/* Shades gag */}
      <Sfx at={cue("loses")} name="whoosh" vol={0.3} len={20} />
      <Sfx at={cue("loses") + 2} name="boing" vol={0.25} len={20} />
      <Sfx at={S.s5a - 4} name="clink" vol={0.45} len={20} />
      {/* Bricks */}
      <Sfx at={S.s5a + 6} name="wt_scrape" vol={0.35} len={15} />
      {[0, 7, 14, 21].map((t) => (
        <Sfx key={t} at={S.s5b + t} name="wt_thunk" vol={0.4} len={12} />
      ))}
      <Sfx at={S.s5c + 3} name="wt_slap" vol={0.45} len={12} />
      <Sfx at={S.s5c + 10} name="wt_thunk" vol={0.35} len={12} />
      {[0, 2, 8].map((t) => (
        <Sfx key={t} at={S.s5d + t} name="wt_thunk" vol={0.4} len={12} />
      ))}
      {/* Next year */}
      {count6.map((t, i) => (
        <Sfx key={i} at={t} name="tick" vol={0.3} len={8} rate={1 + i * 0.04} />
      ))}
      <Sfx at={cue("Under")} name="stamp" vol={0.4} len={20} />
      <Sfx at={cue("Perfectly")} name="stamp" vol={0.4} len={20} />
      {[6, 18, 30].map((t) => (
        <Sfx key={t} at={S.s7a + t} name="wt_thunk" vol={0.25} len={12} />
      ))}
      {/* Flashback */}
      <Sfx at={S.s8 + 6} name="creak" vol={0.3} len={30} />
      <Sfx at={cue("fireplaces")} name="pop" vol={0.2} len={10} />
      <Sfx at={cue("People hated")} name="slam" vol={0.35} len={20} />
      <Sfx at={S.s9} name="whoosh" vol={0.25} len={20} />
      {[0, 3, 6, 9, 12, 15, 18, 21, 24].map((t) => (
        <Sfx key={t} at={cue("Anyone") + t} name="tick" vol={0.22} len={8} />
      ))}
      {/* 150 years */}
      {Array.from({ length: 10 }).map((_, i) => (
        <Sfx key={i} at={S.s10a + i * 9} name="click" vol={0.18} len={6} />
      ))}
      {/* Today */}
      <Sfx at={S.s11} name="whoosh" vol={0.25} len={20} />
      <Sfx at={cue("scrapped")} name="stamp" vol={0.4} len={20} />
      <Sfx at={cue("there") + 2} name="shimmer" vol={0.22} len={30} />
    </>
  );
};

export const WindowTax: React.FC = () => (
  <AbsoluteFill style={{ background: INK }}>
    <Shot from={S.i1} to={S.i2} hard>
      <ShotI1 />
    </Shot>
    <Shot from={S.i2} to={S.i3} hard>
      <ShotI2 />
    </Shot>
    <Shot from={S.i3} to={S.s2} hard>
      <ShotI3 />
    </Shot>
    <Shot from={S.s2} to={S.s3} hard>
      <Shot2 />
    </Shot>
    <Shot from={S.s3} to={S.s4a}>
      <Shot3 />
    </Shot>
    <Shot from={S.s4a} to={S.s4b}>
      <Shot4a />
    </Shot>
    <Shot from={S.s4b} to={S.s5a} hard>
      <Shot4b />
    </Shot>
    <Shot from={S.s5a} to={S.s5b}>
      <Shot5a />
    </Shot>
    <Shot from={S.s5b} to={S.s5c} hard>
      <BrickClose from={0} to={0.5} len={S.s5c - S.s5b} />
    </Shot>
    <Shot from={S.s5c} to={S.s5d} hard>
      <BrickClose from={0.5} to={0.75} len={S.s5d - S.s5c} mortar angle={-0.3} />
    </Shot>
    <Shot from={S.s5d} to={S.s6} hard>
      <Shot5d />
    </Shot>
    <Shot from={S.s6} to={S.s7a}>
      <Shot6 />
    </Shot>
    <Shot from={S.s7a} to={S.s7b}>
      <Shot7a />
    </Shot>
    <Shot from={S.s7b} to={S.s8}>
      <Shot7b />
    </Shot>
    <Shot from={S.s8} to={S.s9}>
      <Shot8 />
    </Shot>
    <Shot from={S.s9} to={S.s10a} hard>
      <Shot9 />
    </Shot>
    <Shot from={S.s10a} to={S.s10b}>
      <Shot10a />
    </Shot>
    <Shot from={S.s10b} to={S.s11}>
      <Shot10b />
    </Shot>
    <Shot from={S.s11} to={WINDOW_TAX_DURATION}>
      <Shot11 />
    </Shot>
    <Captions />
    <Soundtrack />
  </AbsoluteFill>
);

/** Frames of each shot (for still checks). */
export const WINDOW_TAX_SHOTS = S;
