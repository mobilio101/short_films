// "Why the Sea Ends at 3 Miles" (SMIRKMAN): for about two hundred years a country's sea ended where
// its cannon shot ended. 3D sea, coast, fort and ship (Three.js) with flat 2D Toon characters, cut to
// the ElevenLabs Brian voice-over. Plan, facts and sources: STORY.md in this folder.
import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/google-fonts/LilitaOne";
import * as THREE from "three";
import { makeCues } from "../../components/shortkit";
import { INK, Look, MAIN, POP, Toon } from "../../characters/toon/Toon";
import { Cam, Daylight, Project, World3D, lerpCam, placeToon, v3 } from "../../world3d/kit";
import { BuoyLine, CLIFF, Coast, CoastGuardBoat, DECK, FlagKind, Foam, LINE12, LINE3, MUZZLE, SHIP, STUDY_Y, SailShip, SeaAndSky, Study, WALK } from "./sets";
import { WORDS } from "./words";

const { fontFamily: LILITA } = loadFont("normal", { weights: ["400"], subsets: ["latin"] });

const FPS = 30;
const { cue, end } = makeCues(WORDS, FPS);
export const THREE_MILE_DURATION = end + 36;
const DIS = 8; // dissolve length in frames

// ---- Shot boundaries, cut to the voice ----
const S = {
  i1: 0,
  i2: 18,
  i3: 40,
  s2: cue("For"),
  s3: cue("Picture"),
  s3b: cue("The ball"),
  s4: cue("The captain"),
  s5: cue("That was"),
  s6: cue("But every"),
  s7: cue("So an"),
  s8: cue("And it stuck"),
  s9: cue("In the"),
  s10: cue("You see"),
  s11: cue("Some historians"),
  s12a: cue("the line moved") - 12,
  s12b: cue("let countries"),
  s13: cue("Four"),
};

// ---- Cast ----
/** Smirkman as a ship's captain: navy coat with gold buttons, red sash, navy-and-white captain's hat. */
const SMIRK: Look = { ...MAIN, hair: "#2A1B12", hairStyle: "flat", shirt: "#1D3A8A", pattern: "buttons", patternColor: POP.yellow, tie: POP.red, shoes: "#5A3A22", hat: "captain", hatColor: "#1D3A8A", hatColor2: POP.white };
const SMIRK_BARE: Look = { ...SMIRK, sunglasses: false };
const GUNNER1: Look = { head: "square", skin: POP.skin2, hair: "#3B2618", hairStyle: "flat", shirt: POP.red, pattern: "stripes", patternColor: POP.white, shoes: INK, hat: "beanie", hatColor: "#2B2D33", hatColor2: POP.red, stubble: "#8FA0B5" };
const GUNNER2: Look = { head: "square", skin: POP.skin3, hair: "#1B1B1B", hairStyle: "flat", shirt: POP.red, pattern: "stripes", patternColor: POP.yellow, shoes: INK, hat: "cap", hatColor: "#2B2D33", hatColor2: POP.yellow, beard: "#1B1B1B" };
const GALIANI: Look = { head: "triangle", skin: POP.skin, hair: "#1B1B1B", hairStyle: "spiky", shirt: POP.purple, pattern: "wavy", patternColor: "#B394FF", tie: POP.yellow, shoes: INK, hat: "none", hatColor: INK };
const COASTGUARD: Look = { head: "square", skin: POP.skin, hair: "#5A4632", hairStyle: "flat", shirt: POP.white, pattern: "stripes", patternColor: "#24387D", shoes: INK, hat: "captain", hatColor: "#24387D", hatColor2: POP.white, stubble: "#8FA0B5" };
const BYNK: Look = { head: "square", skin: POP.skin2, hair: "#F4F4F2", hairStyle: "curly", shirt: "#2B2F33", pattern: "pinstripe", patternColor: "#6B7480", tie: POP.white, shoes: INK, hat: "none", hatColor: INK };
const HIST1: Look = { head: "triangle", skin: POP.skin3, hair: "#1B1B1B", hairStyle: "curly", shirt: POP.green, pattern: "zigzag", patternColor: POP.yellow, shoes: POP.orange, hat: "bucket", hatColor: POP.orange, hatColor2: POP.yellow };
const HIST2: Look = { head: "triangle", skin: POP.skin2, hair: "#D2652D", hairStyle: "spiky", shirt: POP.orange, pattern: "stripes", patternColor: POP.yellow, tie: POP.blue, shoes: POP.purple, hat: "tophat", hatColor: POP.teal, hatColor2: POP.yellow };

// ---- Helpers ----
const useLocal = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { f, pop: (at: number, damping = 9) => spring({ frame: f - at, fps, config: { damping, stiffness: 220 } }) };
};
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
const clamp01 = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const shakeAt = (f: number, at: number, amt = 0.08, len = 10) => (f >= at && f < at + len ? Math.sin((f - at) * 2.9) * amt * (1 - (f - at) / len) : 0);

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

/** A pop-up tag (card with a black outline) at a screen position. */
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
        textAlign: "center",
      }}
    >
      {text}
    </div>
  );
};

/** A rubber stamp that slams onto the screen. */
const Stamp: React.FC<{ text: string; sub?: string; x: number; y: number; at: number; out?: number; rotate?: number; size?: number; color?: string }> = ({ text, sub, x, y, at, out = 99999, rotate = -12, size = 120, color = POP.red }) => {
  const { f } = useLocal();
  if (f < at || f > out) return null;
  const s = interpolate(f - at, [0, 5, 9], [2.2, 0.94, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const o = interpolate(f - at, [0, 3], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rotate}deg) scale(${s})`, opacity: o, textAlign: "center" }}>
      <div style={{ border: `14px solid ${color}`, borderRadius: 18, padding: "6px 34px 0", background: "rgba(255,255,255,0.92)", boxShadow: `8px 8px 0 ${INK}` }}>
        <div style={{ fontFamily: LILITA, fontSize: size, color, letterSpacing: 4, lineHeight: 1.05, whiteSpace: "nowrap" }}>{text}</div>
        {sub && <div style={{ fontFamily: LILITA, fontSize: size * 0.45, color: INK, marginTop: -4, paddingBottom: 8, whiteSpace: "nowrap" }}>{sub}</div>}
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
    const brk = /[.,?!:"]$/.test(w.text) || /\.\.\.$/.test(w.text) || cur.length >= 2 || i === WORDS.length - 1;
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
  const text = c.text
    .replace(/\.\.\.$/, "")
    .replace(/[.,:]$/, "")
    .replace(/"/g, "")
    .replace(/seventeen-oh-two/i, "1702")
    .replace(/nineteen-twenties/i, "1920s");
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1400, display: "flex", justifyContent: "center", transform: `scale(${s})` }}>
      <span style={{ fontFamily: LILITA, fontSize: 104, color: POP.white, WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill", textTransform: "uppercase", letterSpacing: 2, textShadow: `0 8px 0 ${INK}` }}>
        {text}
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
const RamrodProp: React.FC = () => (
  <g transform="rotate(-20)">
    <rect x={-7} y={-300} width={14} height={330} rx={6} fill="#C98B4E" stroke={INK} strokeWidth={6} />
    <rect x={-20} y={-330} width={40} height={44} rx={10} fill="#4B5058" stroke={INK} strokeWidth={6} />
  </g>
);
const MatchProp: React.FC<{ lit?: boolean; f: number }> = ({ lit = true, f }) => (
  <g transform="rotate(25)">
    <rect x={-6} y={-150} width={12} height={160} rx={5} fill="#6B3A1E" stroke={INK} strokeWidth={5} />
    {lit && <path d={`M0,-150 Q${-18 + Math.sin(f) * 5},-185 0,${-215 - Math.sin(f * 1.3) * 8} Q${18},-185 0,-150 Z`} fill={POP.orange} stroke={INK} strokeWidth={4} />}
  </g>
);
const RulerProp: React.FC<{ label?: string }> = ({ label = "3 MILES" }) => (
  <g transform="rotate(-6)">
    <rect x={-260} y={-60} width={520} height={80} rx={10} fill={POP.yellow} stroke={INK} strokeWidth={8} />
    {Array.from({ length: 13 }).map((_, i) => (
      <path key={i} d={`M${-240 + i * 40},-60 L${-240 + i * 40},${i % 4 === 0 ? -14 : -34}`} stroke={INK} strokeWidth={5} />
    ))}
    <text x={0} y={8} fontFamily={LILITA} fontSize={46} fill={INK} textAnchor="middle">
      {label}
    </text>
  </g>
);
const BinocularsProp: React.FC = () => (
  <g>
    {[-1, 1].map((d) => (
      <rect key={d} x={d * 34 - 26} y={-40} width={52} height={80} rx={18} fill="#2B2D33" stroke={INK} strokeWidth={6} />
    ))}
    <rect x={-12} y={-20} width={24} height={30} fill="#4B5058" stroke={INK} strokeWidth={5} />
  </g>
);
const QuillProp: React.FC = () => (
  <g transform="rotate(25)">
    <path d="M0,0 L0,-40" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <path d="M0,-30 C-40,-80 -30,-170 10,-200 C30,-150 30,-80 0,-30 Z" fill="#FFFDF4" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M2,-40 C4,-100 8,-150 10,-195" fill="none" stroke="#C8B89A" strokeWidth={4} />
  </g>
);
const BookProp: React.FC = () => (
  <g transform="translate(40,-30) rotate(-8)">
    <rect x={-90} y={-120} width={180} height={150} rx={8} fill={POP.red} stroke={INK} strokeWidth={7} />
    <rect x={-80} y={-110} width={160} height={130} fill="#FFF6DC" stroke={INK} strokeWidth={4} />
    <path d="M0,-110 L0,20" stroke={INK} strokeWidth={5} />
    {[-80, -55, -30].map((y) => (
      <path key={y} d={`M-65,${y} L-15,${y} M15,${y} L65,${y}`} stroke="#9AA0A6" strokeWidth={5} />
    ))}
  </g>
);
const SignProp: React.FC<{ text: string; color: string }> = ({ text, color }) => (
  <g>
    <rect x={-7} y={-260} width={14} height={260} fill="#C98B4E" stroke={INK} strokeWidth={5} />
    <rect x={-150} y={-380} width={300} height={130} rx={14} fill={color} stroke={INK} strokeWidth={8} />
    <text x={0} y={-292} fontFamily={LILITA} fontSize={64} fill={color === POP.yellow || color === POP.white ? INK : POP.white} textAnchor="middle">
      {text}
    </text>
  </g>
);
const BarrelProp: React.FC = () => (
  <g transform="translate(20,-20)">
    <path d="M-60,-90 Q-75,0 -60,90 L60,90 Q75,0 60,-90 Z" fill="#B9733C" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {[-50, 50].map((y) => (
      <path key={y} d={`M-68,${y} L68,${y}`} stroke={INK} strokeWidth={10} />
    ))}
    <text x={0} y={18} fontFamily={LILITA} fontSize={44} fill={POP.white} textAnchor="middle" stroke={INK} strokeWidth={3} paintOrder="stroke">
      XXX
    </text>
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
/** Draw a Toon standing at a 3D spot, with things in either hand (`left` at handL, `right` at handR). */
const At: React.FC<{ project: Project; at: THREE.Vector3; look: Look; id: string; h?: number; left?: React.ReactNode; right?: React.ReactNode; hop?: number } & Omit<ToonProps, "x" | "y" | "scale" | "look" | "id">> = ({
  project,
  at,
  look,
  id,
  h = 1.6,
  left,
  right,
  hop = 0,
  ...rest
}) => {
  const f = useCurrentFrame();
  const p = placeToon(project, at, h);
  const bob = Math.sin(f / 12 + (rest.seed ?? 0)) * 3;
  const hl = rest.handL;
  const hr = rest.handR;
  const y = p.y - hop * p.scale;
  return (
    <>
      <GroundShadow project={project} at={at} id={`t-${id}`} />
      <Toon id={id} x={p.x} y={y} scale={p.scale} look={look} {...rest} />
      <g transform={`translate(${p.x},${y}) scale(${(rest.flip ? -1 : 1) * p.scale},${p.scale})`}>
        {left && hl && <g transform={`translate(${hl[0]},${hl[1] + bob})`}>{left}</g>}
        {right && hr && <g transform={`translate(${hr[0]},${hr[1] + bob})`}>{right}</g>}
      </g>
    </>
  );
};

/** Smirkman's shades dropping back onto his nose (drawn over the bare-faced Toon). */
const ShadesDrop: React.FC<{ project: Project; at: THREE.Vector3; k: number }> = ({ project, at, k }) => {
  const a = placeToon(project, at);
  if (k <= 0) return null;
  return (
    <g transform={`translate(${a.x},${a.y - (480 + (1 - k) * 420) * a.scale}) scale(${a.scale})`}>
      {[-1, 1].map((d) => (
        <circle key={d} cx={d * 56} cy={0} r={40} fill="#1E1E1E" stroke={INK} strokeWidth={9} />
      ))}
      <path d="M-16,-6 Q0,-16 16,-6" fill="none" stroke={INK} strokeWidth={10} />
    </g>
  );
};

/** A dashed red border line on the sea, drawn through projected points. */
const SeaLine: React.FC<{ project: Project; zOf: (x: number) => number; x0?: number; x1?: number; color?: string; width?: number; opacity?: number; dash?: string }> = ({
  project,
  zOf,
  x0 = -90,
  x1 = 90,
  color = POP.red,
  width = 12,
  opacity = 1,
  dash = "34 22",
}) => {
  const pts: string[] = [];
  for (let x = x0; x <= x1; x += 1.5) {
    const p = project(v3(x, 0.05, zOf(x)));
    pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
  }
  return (
    <g opacity={opacity}>
      <polyline points={pts.join(" ")} fill="none" stroke={INK} strokeWidth={width + 8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} />
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} />
    </g>
  );
};

/** Cannon range arcs: the furthest reach of any fort at each x. */
const reach = (forts: { x: number; r: number }[]) => (x: number) => Math.max(1, ...forts.map((f) => (Math.abs(x - f.x) < f.r ? Math.sqrt(f.r * f.r - (x - f.x) ** 2) : 1)));
const FORTS3 = [
  { x: -40, r: LINE3 },
  { x: 0, r: LINE3 },
  { x: 40, r: LINE3 },
];

// ---- 3D effects ----
/** Puffs of white cannon smoke growing from a point. */
const Smoke: React.FC<{ at: [number, number, number]; t: number; dir?: [number, number, number] }> = ({ at, t, dir = [0, 0.2, 1] }) => {
  if (t < 0 || t > 1.6) return null;
  return (
    <group>
      {[0, 1, 2, 3, 4].map((i) => {
        const k = Math.min(1, t * (1.3 - i * 0.12));
        const s = 0.3 + k * (0.9 + i * 0.25);
        return (
          <mesh key={i} position={[at[0] + dir[0] * k * (1 + i * 0.7) + (i % 2 ? 0.3 : -0.3) * k, at[1] + dir[1] * k * (1 + i) + k * 0.4, at[2] + dir[2] * k * (1 + i * 0.7)]} scale={s}>
            <sphereGeometry args={[1, 14, 10]} />
            <meshStandardMaterial color="#F4F4F2" transparent opacity={Math.max(0, 0.95 - t * 0.55)} roughness={1} />
          </mesh>
        );
      })}
      {t < 0.15 && (
        <mesh position={at} scale={1.2}>
          <sphereGeometry args={[1, 14, 10]} />
          <meshBasicMaterial color="#FFD34A" transparent opacity={0.9} />
        </mesh>
      )}
    </group>
  );
};

/** A tall white splash column where something hits the water (t in 0..1+). */
const Splash: React.FC<{ at: [number, number, number]; t: number; size?: number }> = ({ at, t, size = 1 }) => {
  if (t < 0 || t > 1.4) return null;
  const h = Math.sin(Math.min(1, t) * Math.PI) * 4.5 * size;
  return (
    <group position={at}>
      <mesh position={[0, h / 2, 0]} scale={[0.6 * size * (1 + t), Math.max(0.01, h), 0.6 * size * (1 + t)]}>
        <cylinderGeometry args={[0.6, 1, 1, 16]} />
        <meshStandardMaterial color="#FFFFFF" transparent opacity={0.92 - t * 0.4} roughness={0.6} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2;
        const r = t * 2.2 * size;
        return (
          <mesh key={i} position={[Math.cos(a) * r, Math.max(0, Math.sin(Math.min(1, t) * Math.PI) * 2.4 * size - t * t * 1.5), Math.sin(a) * r]} scale={0.35 * size}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshStandardMaterial color="#FFFFFF" transparent opacity={Math.max(0, 1 - t * 0.7)} />
          </mesh>
        );
      })}
      <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={0.5 + t * 3 * size}>
        <ringGeometry args={[0.8, 1, 40]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={Math.max(0, 0.9 - t * 0.6)} />
      </mesh>
    </group>
  );
};

const Ball: React.FC<{ at: THREE.Vector3 }> = ({ at }) => (
  <mesh position={at} castShadow>
    <sphereGeometry args={[0.35, 16, 12]} />
    <meshStandardMaterial color="#1E1F24" roughness={0.4} metalness={0.3} />
  </mesh>
);

// ---- The world ----
const BG = "#BFE4FF";
const FOG: [string, number, number] = ["#CFEBFF", 30, 230];
const SMK = v3(SHIP[0] - 1.2, DECK, SHIP[2] - 0.9); // Smirkman's spot on deck
const SEAWORLD_SUN: [number, number, number] = [-30, 40, 40];

const SeaWorld: React.FC<{
  cam: Cam;
  f: number;
  line?: (x: number) => number;
  forts?: { x: number; big?: boolean; flag?: FlagKind }[];
  recoil?: number;
  droop?: number;
  ship?: boolean;
  extra?: React.ReactNode;
  focus?: number;
  fog?: [string, number, number];
  chars?: (p: Project) => React.ReactNode;
  front?: React.ReactNode;
  buoySize?: number;
}> = ({ cam, f, line, forts, recoil, droop, ship = true, extra, focus, fog = FOG, chars, front, buoySize = 1 }) => (
  <World3D
    cam={cam}
    bg={BG}
    fog={fog}
    focus={focus}
    back={
      <>
        <Daylight sun={SEAWORLD_SUN} amb={1.25} sunI={2.4} />
        <SeaAndSky frame={f} />
        <Coast frame={f} forts={forts} recoil={recoil} droop={droop} />
        {ship && (
          <>
            <SailShip position={SHIP} frame={f} />
            <Foam position={SHIP} size={[6.2, 2.4]} frame={f} />
          </>
        )}
        {line && <BuoyLine frame={f} zOf={line} x0={-120} x1={120} step={5} size={buoySize} />}
        {extra}
      </>
    }
    front={front}
    chars={chars}
  />
);

/** Blurred front props: a buoy bobbing close to the lens at a frame edge. */
const FrontBuoy: React.FC<{ at: [number, number, number]; f: number }> = ({ at, f }) => (
  <group position={[at[0], at[1] + Math.sin(f / 9) * 0.06, at[2]]}>
    <mesh position={[0, 0.2, 0]}>
      <cylinderGeometry args={[0.42, 0.5, 0.5, 16]} />
      <meshStandardMaterial color="#F2363B" />
    </mesh>
    <mesh position={[0, 0.65, 0]}>
      <cylinderGeometry args={[0.3, 0.42, 0.4, 16]} />
      <meshStandardMaterial color="#FFFFFF" />
    </mesh>
  </group>
);

// =========================== INTRO ===========================
/** i1 · Intro cut 1: push-in on the fort's cannon muzzle. */
const ShotI1: React.FC = () => {
  const { f } = useLocal();
  const k = ease(f, 0, S.i2 + DIS);
  const cam = lerpCam({ pos: v3(1.3, 7.3, 5.2), target: v3(0, 6.7, 0.6), fov: 46 }, { pos: v3(0.6, 6.95, 3.0), target: v3(0, 6.7, 0.8), fov: 42 }, k);
  return <SeaWorld cam={cam} f={f + 200} focus={2.6} ship={false} />;
};

/** i2 · Intro cut 2: push-in on Smirkman at the rail; smirk, raised brow, glint on the shades. */
const ShotI2: React.FC = () => {
  const { f } = useLocal();
  const k = ease(f, 0, S.i3 - S.i2 + DIS);
  const cam = lerpCam({ pos: v3(2.8, 2.7, 31.6), target: v3(1.8, 2.25, 35.1), fov: 44 }, { pos: v3(2.35, 2.6, 32.7), target: v3(1.8, 2.3, 35.1), fov: 42 }, k);
  return (
    <SeaWorld
      cam={cam}
      f={f}
      focus={3.2}
      chars={(p) => {
        const a = placeToon(p, SMK);
        return (
          <>
            <At project={p} at={SMK} look={SMIRK} id="i2" expr="sneaky" gaze={-6} />
            <Sparkle x={a.x - 50 * a.scale} y={a.y - 490 * a.scale} at={5} size={80} />
          </>
        );
      }}
    />
  );
};

/** i3 · Intro cut 3: low rush over the waves to the ship, the fort on the cliff behind. */
const ShotI3: React.FC = () => {
  const { f } = useLocal();
  const k = interpolate(f, [0, S.s2 - S.i3 + DIS], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const cam = lerpCam({ pos: v3(-8, 1.0, 92), target: v3(2, 4, 20), fov: 58 }, { pos: v3(-6, 1.6, 70), target: v3(2, 4.4, 20), fov: 56 }, k);
  return <SeaWorld cam={cam} f={f} focus={14} line={reach([{ x: 0, r: LINE3 }, { x: -40, r: LINE3 }, { x: 40, r: LINE3 }])} />;
};

// =========================== THE DARE ===========================
/** 2 · "For a long time, nothing at all." The anchor goes down; the buoy line sits between ship and fort. */
const Shot2: React.FC = () => {
  const { f } = useLocal();
  const len = S.s3 - S.s2;
  const cam = lerpCam({ pos: v3(-9, 2.4, 22), target: v3(2, 2.2, 36), fov: 56 }, { pos: v3(-6.5, 2.2, 23.5), target: v3(2.4, 2.3, 36), fov: 54 }, ease(f, 0, len + DIS));
  const anchor: [number, number, number] = [SHIP[0] + 4.2, 0, SHIP[2] - 1.8];
  return (
    <AbsoluteFill>
      <SeaWorld
        cam={cam}
        f={f}
        focus={11}
        line={reach(FORTS3)}
        extra={<Splash at={anchor} t={(f - 4) / 22} size={0.6} />}
        front={<FrontBuoy at={[-6.8, 0, 26.6]} f={f} />}
        chars={(p) => <At project={p} at={SMK} look={SMIRK} id="s2" expr="smug" gaze={-10} armsUp={0.15} />}
      />
      <Tag text="OUT OF RANGE" x={540} y={420} at={cue("nothing") - S.s2} color={POP.yellow} size={66} rotate={-4} />
    </AbsoluteFill>
  );
};

const G1 = v3(1.75, WALK, -1.1);
const G2 = v3(0.25, WALK, -1.25);
/** 3 · "Picture a fort. The gunners load. Boom!" Behind the gunners on the wall, the ship out at sea. */
const Shot3: React.FC = () => {
  const { f } = useLocal();
  const len = S.s3b - S.s3;
  const boom = cue("Boom") - S.s3;
  const load = cue("load") - S.s3;
  const sh = shakeAt(f, boom, 0.12, 12);
  const cam = lerpCam({ pos: v3(1.9 + sh, 7.5 + sh, -6.2), target: v3(0.4, 6.9, 4), fov: 54 }, { pos: v3(1.2 + sh, 7.35 + sh, -4.9), target: v3(0.4, 6.9, 4), fov: 52 }, ease(f, 0, len + DIS));
  const recoil = f >= boom ? interpolate(f - boom, [0, 3, 18], [0, 0.5, 0], { extrapolateRight: "clamp" }) : 0;
  const ramming = f >= load - 4 && f < boom - 6;
  return (
    <AbsoluteFill>
      <SeaWorld
        cam={cam}
        f={f}
        focus={6}
        recoil={recoil}
        line={reach(FORTS3)}
        extra={<Smoke at={[MUZZLE[0], MUZZLE[1], MUZZLE[2] + 0.6]} t={(f - boom) / 25} />}
        chars={(p) => (
          <>
            <At
              project={p}
              at={G1}
              look={GUNNER1}
              id="g1"
              seed={1}
              expr={f >= boom ? "grin" : "neutral"}
              gaze={10}
              handR={ramming ? [150 + Math.sin(f * 0.9) * 40, -300] : [170, -260]}
              right={<RamrodProp />}
            />
            <At
              project={p}
              at={G2}
              look={GUNNER2}
              id="g2"
              seed={2}
              flip
              expr={f >= boom ? "grin" : "sneaky"}
              gaze={-10}
              handR={f < boom ? [150, -330] : [200, -450]}
              right={<MatchProp f={f} lit={f < boom} />}
            />
          </>
        )}
      />
      {f >= boom && f < boom + 4 && <AbsoluteFill style={{ background: "#FFF6D0", opacity: 0.55 }} />}
      <Tag text="BOOM!" x={560} y={520} at={boom} out={len + DIS} color={POP.orange} size={120} rotate={-6} />
    </AbsoluteFill>
  );
};

/** 3b · "The ball flies… and plops into the sea, just short." Wide side view following the ball. */
const FIRE = cue("Boom");
const PLOP = cue("plops");
const SPLASH_AT: [number, number, number] = [2.4, 0, LINE3 - 0.6];
const ballAt = (abs: number) => {
  const k = clamp01(abs, FIRE, PLOP);
  const a = v3(MUZZLE[0], MUZZLE[1], MUZZLE[2] + 0.4), b = v3(...SPLASH_AT);
  const p = a.clone().lerp(b, k);
  p.y += 4 * 11 * k * (1 - k);
  return p;
};
const Shot3b: React.FC = () => {
  const { f } = useLocal();
  const abs = f + S.s3b;
  const plop = PLOP - S.s3b;
  const cam = lerpCam({ pos: v3(10, 8.5, 52), target: v3(0, 6.5, 8), fov: 56 }, { pos: v3(7.5, 5.5, 46), target: v3(2, 2.5, 26), fov: 54 }, ease(f, 0, plop + 14));
  const sh = shakeAt(f, plop, 0.1, 8);
  cam.pos.y += sh;
  return (
    <AbsoluteFill>
      <SeaWorld
        cam={cam}
        f={f}
        focus={20}
        line={reach(FORTS3)}
        extra={
          <>
            {abs < PLOP && <Ball at={ballAt(abs)} />}
            <Splash at={SPLASH_AT} t={(f - plop) / 26} size={1.1} />
            <Smoke at={[MUZZLE[0], MUZZLE[1], MUZZLE[2] + 0.6]} t={(abs - FIRE) / 25} />
          </>
        }
        chars={(p) => <At project={p} at={SMK} look={SMIRK} id="s3b" expr={f > plop ? "sneaky" : "neutral"} gaze={-12} />}
      />
      <Tag text="PLOP." x={560} y={440} at={plop} out={cue("just short") - S.s3b - 2} color={POP.white} size={80} rotate={4} />
      <Tag text="JUST SHORT!" x={540} y={440} at={cue("just short") - S.s3b} color={POP.yellow} size={78} rotate={-4} />
    </AbsoluteFill>
  );
};

/** 4 · "The captain waves." Smirkman waves from the deck; ripples where the ball fell. */
const Shot4: React.FC = () => {
  const { f } = useLocal();
  const len = S.s5 - S.s4;
  const cam = lerpCam({ pos: v3(0.2, 2.9, 31.0), target: v3(1.8, 2.3, 35.1), fov: 50 }, { pos: v3(0.8, 2.8, 32.0), target: v3(1.8, 2.3, 35.1), fov: 48 }, ease(f, 0, len + DIS));
  const wave = Math.sin(f / 3.2) * 40;
  return (
    <SeaWorld
      cam={cam}
      f={f}
      focus={4}
      line={reach(FORTS3)}
      extra={<Foam position={SPLASH_AT} size={[2 + f * 0.04, 2 + f * 0.04]} frame={f} opacity={Math.max(0, 0.8 - f * 0.012)} />}
      front={<FrontBuoy at={[-0.9, 0, 32.4]} f={f} />}
      chars={(p) => <At project={p} at={SMK} look={SMIRK} id="s4" expr="sneaky" gaze={-14} handR={[170 + wave, -560]} />}
    />
  );
};

// =========================== THE RULE ===========================
const AERIAL_FOG: [string, number, number] = ["#CFEBFF", 80, 420];
/** 5 · "That was the actual rule. A country's sea ended where its cannon shot ended." */
const Shot5: React.FC = () => {
  const { f } = useLocal();
  const len = S.s6 - S.s5;
  const cam = lerpCam({ pos: v3(-30, 70, 78), target: v3(0, 0, 14), fov: 56 }, { pos: v3(-12, 62, 74), target: v3(0, 0, 16), fov: 54 }, ease(f, 0, len + DIS));
  const grow = ease(f, 6, 40);
  return (
    <AbsoluteFill>
      <SeaWorld
        cam={cam}
        f={f}
        fog={AERIAL_FOG}
        forts={[{ x: -40 }, { x: 0 }, { x: 40 }]}
        line={grow > 0.98 ? reach(FORTS3) : undefined}
        buoySize={2.2}
        chars={(p) => (
          <>
            {FORTS3.map((ft, i) => {
              const r = ft.r * grow;
              return <SeaLine key={i} project={p} zOf={(x) => (Math.abs(x - ft.x) < r ? Math.sqrt(r * r - (x - ft.x) ** 2) : -1)} x0={ft.x - r + 0.01} x1={ft.x + r - 0.01} color={POP.yellow} width={8} dash="16 16" opacity={0.9} />;
            })}
            {grow > 0.98 && <SeaLine project={p} zOf={reach(FORTS3)} x0={-70} x1={70} />}
          </>
        )}
      />
      <Tag text="CANNON SHOT" x={540} y={330} at={cue("cannon shot") - S.s5} color={POP.white} size={70} rotate={-3} />
      <Tag text="= BORDER" x={560} y={460} at={cue("ended", cue("shot")) - S.s5} color={POP.red} size={70} rotate={3} />
    </AbsoluteFill>
  );
};

/** 6 · "But every cannon was different. Did a bigger gun win a bigger sea?" */
const FORTS_MIX = [
  { x: -40, r: 18 },
  { x: 0, r: LINE3 },
  { x: 40, r: 46 },
];
const Shot6: React.FC = () => {
  const { f } = useLocal();
  const len = S.s7 - S.s6;
  const cam = lerpCam({ pos: v3(-12, 62, 74), target: v3(0, 0, 16), fov: 54 }, { pos: v3(14, 56, 72), target: v3(8, 0, 18), fov: 54 }, ease(f, 0, len + DIS));
  const k = ease(f, 8, 40);
  const forts = FORTS3.map((ft, i) => ({ x: ft.x, r: ft.r + (FORTS_MIX[i].r - ft.r) * k }));
  return (
    <AbsoluteFill>
      <SeaWorld
        cam={cam}
        f={f}
        fog={AERIAL_FOG}
        forts={[{ x: -40 }, { x: 0 }, { x: 40, big: true }]}
        line={reach(forts)}
        buoySize={2.2}
        chars={(p) => <SeaLine project={p} zOf={reach(forts)} x0={-70} x1={90} />}
      />
      <Tag text="SMALL GUN" x={300} y={980} at={10} color={POP.white} size={50} rotate={-4} />
      <Tag text="BIG GUN" x={820} y={1210} at={18} color={POP.white} size={50} rotate={4} />
      <Tag text="BIGGER GUN" x={540} y={330} at={cue("Did") - S.s6} color={POP.yellow} size={72} rotate={-3} />
      <Tag text="= BIGGER SEA?" x={560} y={460} at={cue("bigger sea") - S.s6} color={POP.red} size={72} rotate={3} />
    </AbsoluteFill>
  );
};

/** 7 · "So an Italian writer, Galiani, turned the cannon shot into one number. Three miles." */
const GAL = v3(-12.2, CLIFF, -1.2);
const Shot7: React.FC = () => {
  const { f } = useLocal();
  const len = S.s8 - S.s7;
  const three = cue("Three") - S.s7;
  const slam = cue("number") - S.s7;
  const sh = shakeAt(f, three, 0.08, 10);
  const cam = lerpCam({ pos: v3(-12.8 + sh, 7.2, -8.2), target: v3(-11, 5.6, 18), fov: 56 }, { pos: v3(-12.5 + sh, 7.0, -7.2), target: v3(-11, 5.5, 18), fov: 54 }, ease(f, 0, len + DIS));
  const k = ease(f, slam, three + 4);
  const line = (x: number) => {
    const w = reach(FORTS_MIX)(x);
    return w + (LINE3 - w) * k;
  };
  const rulerUp = f >= slam - 8;
  return (
    <AbsoluteFill>
      <SeaWorld
        cam={cam}
        f={f}
        focus={5}
        forts={[{ x: -40 }, { x: 0 }, { x: 40, big: true }]}
        line={line}
        chars={(p) => (
          <>
            <At
              project={p}
              at={GAL}
              look={GALIANI}
              id="gal"
              expr={f >= three ? "smug" : "neutral"}
              gaze={8}
              handR={rulerUp ? [200, -250] : [150, -230]}
              handL={rulerUp ? [-200, -250] : [-150, -205]}
              right={rulerUp ? <g transform="translate(-200,20)">{<RulerProp />}</g> : undefined}
            />
          </>
        )}
      />
      <Tag text="GALIANI" x={300} y={360} at={cue("Galiani") - S.s7} color={POP.purple} size={64} rotate={-5} />
      <Stamp text="3 MILES" sub="ONE CANNON SHOT" x={600} y={560} at={three} rotate={-8} size={120} color={POP.red} />
    </AbsoluteFill>
  );
};

/** 8 · "And it stuck. Britain, America, France and many others used it for about two hundred years." */
const Shot8: React.FC = () => {
  const { f } = useLocal();
  const len = S.s9 - S.s8;
  const cam = lerpCam({ pos: v3(-58, 9, 44), target: v3(-36, 6, -2), fov: 56 }, { pos: v3(22, 9, 46), target: v3(44, 6, -2), fov: 56 }, ease(f, 0, len + DIS));
  return (
    <AbsoluteFill>
      <SeaWorld
        cam={cam}
        f={f}
        focus={30}
        ship={false}
        forts={[
          { x: -40, flag: "uk" },
          { x: 0, flag: "us" },
          { x: 40, flag: "fr" },
        ]}
        line={() => LINE3}
        extra={
          <>
            <SailShip position={[-20, 0, 40]} frame={f} hull="#2D7FF9" band={POP.yellow} flag="nl" />
            <SailShip position={[30, 0, 52]} rotation={[0, Math.PI, 0]} frame={f + 40} hull="#2BC46B" band={POP.red} />
          </>
        }
      />
      <Tag text="BRITAIN" x={360} y={360} at={cue("Britain") - S.s8} color={POP.blue} size={64} rotate={-5} />
      <Tag text="AMERICA" x={640} y={480} at={cue("America") - S.s8} color={POP.red} size={64} rotate={4} />
      <Tag text="FRANCE" x={420} y={600} at={cue("France") - S.s8} color={POP.white} size={64} rotate={-3} />
      <Stamp text="~200 YEARS" x={560} y={1120} at={cue("two hundred") - S.s8} rotate={-6} size={96} color={POP.blue} />
    </AbsoluteFill>
  );
};

// =========================== RUM ROW ===========================
const CG_AT: [number, number, number] = [-4, 0, 25.5];
const CG_MAN = v3(-4.8, 0.66, 25.5);
const Shot9: React.FC = () => {
  const { f } = useLocal();
  const len = S.s10 - S.s9;
  const cam = lerpCam({ pos: v3(-11, 3.0, 17.5), target: v3(1, 2.2, 36), fov: 56 }, { pos: v3(-8.5, 2.7, 19.5), target: v3(2, 2.3, 36), fov: 54 }, ease(f, 0, len + DIS));
  const rum = cue("Rum") - S.s9;
  return (
    <AbsoluteFill>
      <SeaWorld
        cam={cam}
        f={f}
        focus={8.5}
        ship={false}
        line={() => LINE3}
        extra={
          <>
            {[-26, -13, 0, 13, 26].map((x, i) => (
              <SailShip key={x} position={[x + SHIP[0], 0, SHIP[2] + (i % 2) * 1.5]} frame={f + i * 23} barrels sails={i === 2} hull={["#2D7FF9", "#8B5CF6", "#D9452B", "#2BC46B", "#FF8A1F"][i]} band={POP.yellow} flag={i === 2 ? "red" : "nl"} />
            ))}
            <CoastGuardBoat position={CG_AT} frame={f} />
          </>
        }
        chars={(p) => (
          <>
            <At project={p} at={SMK} look={SMIRK} id="s9" expr="sneaky" gaze={-12} handR={[170, -330]} right={<BarrelProp />} />
            <At project={p} at={CG_MAN} look={COASTGUARD} id="cg" expr={f > rum ? "angry" : "neutral"} gaze={12} handR={[60, -470]} handL={[-30, -470]} right={<g transform="translate(-45,0)"><BinocularsProp /></g>} />
          </>
        )}
      />
      <Tag text="1920s" x={300} y={330} at={2} color={POP.white} size={70} rotate={-5} />
      <Tag text="ALCOHOL BANNED" x={560} y={460} at={cue("banned") - S.s9} out={rum - 2} color={POP.red} size={60} rotate={3} />
      <Stamp text="RUM ROW" x={560} y={500} at={rum} rotate={-7} size={130} color={POP.orange} />
    </AbsoluteFill>
  );
};

// =========================== 1702 ===========================
const BY = v3(-0.1, STUDY_Y, 0.45);
const Shot10: React.FC = () => {
  const { f } = useLocal();
  const len = S.s11 - S.s10;
  const y = STUDY_Y;
  const cam = lerpCam({ pos: v3(1.2, y + 1.9, 6.4), target: v3(0, y + 1.3, -1.5), fov: 56 }, { pos: v3(0.8, y + 1.8, 5.4), target: v3(0, y + 1.3, -1.5), fov: 54 }, ease(f, 0, len + DIS));
  const writing = f >= cue("wrote") - S.s10 - 4;
  return (
    <AbsoluteFill>
      <World3D
        cam={cam}
        bg={BG}
        fog={["#CFEBFF", 40, 260]}
        focus={4.5}
        back={
          <>
            <Daylight sun={[-10, 30, -40]} amb={1.15} sunI={2.0} />
            <SeaAndSky frame={f} />
            <Study frame={f} />
            <SailShip position={[-14, 0, -60]} rotation={[0, 0.3, 0]} frame={f} scale={1.4} />
          </>
        }
        chars={(p) => (
          <At project={p} at={BY} look={BYNK} id="by" expr={writing ? "smug" : "neutral"} gaze={writing ? 14 : 4} handR={writing ? [190 + Math.sin(f * 1.4) * 14, -330] : [160, -230]} right={<QuillProp />} handL={[-170, -300]} left={<BookProp />} />
        )}
      />
      <Stamp text="1702" x={330} y={360} at={cue("seventeen-oh-two") - S.s10} out={cue("power") - S.s10 - 2} rotate={-8} size={130} color={POP.blue} />
      <Tag text="BYNKERSHOEK" x={600} y={560} at={cue("Bynkershoek") - S.s10} out={cue("power") - S.s10 - 2} color={POP.white} size={58} rotate={3} />
      <Tag text="POWER ENDS" x={560} y={360} at={cue("power") - S.s10} color={POP.yellow} size={64} rotate={-3} />
      <Tag text="WHERE WEAPONS END" x={540} y={490} at={cue("weapons") - S.s10} color={POP.red} size={58} rotate={2} />
    </AbsoluteFill>
  );
};

/** 11 · "Some historians think the three came from an old sea measure, the league." */
const H1 = v3(-20.85, CLIFF, -3.2);
const H2 = v3(-19.15, CLIFF, -3.4);
const Shot11: React.FC = () => {
  const { f } = useLocal();
  const len = S.s12a - S.s11;
  const cam = lerpCam({ pos: v3(-19.4, 6.5, 3.9), target: v3(-20, 6.0, -6), fov: 54 }, { pos: v3(-20.2, 6.45, 3.1), target: v3(-20, 6.0, -6), fov: 52 }, ease(f, 0, len + DIS));
  const league = cue("league") - S.s11;
  const tug = Math.sin(f / 4) * 14;
  return (
    <AbsoluteFill>
      <SeaWorld
        cam={cam}
        f={f}
        focus={6}
        chars={(p) => (
          <>
            <At project={p} at={H1} look={HIST1} id="h1" seed={3} expr={f > league ? "angry" : "smug"} gaze={10} handR={[170 + tug, -300]} right={<SignProp text="CANNON?" color={POP.red} />} />
            <At project={p} at={H2} look={HIST2} id="h2" seed={4} flip expr={f > league ? "smug" : "angry"} gaze={-10} handR={[170 - tug, -300]} right={f >= cue("measure") - S.s11 - 4 ? <g transform="scale(-1,1)"><SignProp text="LEAGUE?" color={POP.blue} /></g> : undefined} />
          </>
        )}
      />
      <Tag text="HISTORIANS STILL ARGUE" x={540} y={340} at={4} color={POP.white} size={56} rotate={-3} />
      <Tag text="1 LEAGUE ≈ 3 MILES" x={560} y={470} at={league} color={POP.yellow} size={58} rotate={3} />
    </AbsoluteFill>
  );
};

// =========================== TWELVE MILES ===========================
/** 12a · "So, the line moved. A United Nations treaty in 1982…" The line sweeps out past the ship. */
const lineMove = (abs: number) => LINE3 + (LINE12 - LINE3) * ease(abs, S.s12a + 14, S.s12b + 30);
const Shot12a: React.FC = () => {
  const { f } = useLocal();
  const abs = f + S.s12a;
  const len = S.s12b - S.s12a;
  const cam = lerpCam({ pos: v3(-34, 58, -26), target: v3(2, 0, 50), fov: 60 }, { pos: v3(-30, 72, -32), target: v3(4, 0, 66), fov: 62 }, ease(f, 0, len + DIS));
  const z = lineMove(abs);
  return (
    <AbsoluteFill>
      <SeaWorld
        cam={cam}
        f={f}
        fog={["#CFEBFF", 120, 520]}
        forts={[{ x: -40 }, { x: 0 }, { x: 40 }]}
        line={() => z}
        buoySize={2.6}
        chars={(p) => (
          <>
            <SeaLine project={p} zOf={() => LINE3} x0={-80} x1={80} color={POP.white} width={8} dash="10 22" opacity={0.7} />
            <SeaLine project={p} zOf={() => z} x0={-110} x1={110} />
          </>
        )}
      />
      <Stamp text="UN 1982" x={540} y={330} at={cue("nineteen eighty-two") - S.s12a} rotate={-6} size={120} color={POP.blue} />
    </AbsoluteFill>
  );
};

/** 12b · "…let countries claim twelve nautical miles." The line rushes past Smirkman: shades fly off. */
const Shot12b: React.FC = () => {
  const { f } = useLocal();
  const abs = f + S.s12b;
  const len = S.s13 - S.s12b;
  const shock = cue("twelve") - S.s12b;
  const bareFrom = shock + 12;
  const sh = shakeAt(f, shock, 0.06, 8);
  const cam = lerpCam({ pos: v3(0.2 + sh, 2.95 + sh, 31.0), target: v3(1.8, 2.25, 35.1), fov: 50 }, { pos: v3(0.7 + sh, 2.85 + sh, 31.8), target: v3(1.8, 2.25, 35.1), fov: 48 }, ease(f, 0, len + DIS));
  const phase = f < shock ? "calm" : f < bareFrom ? "shock" : "bare";
  return (
    <AbsoluteFill>
      <SeaWorld
        cam={cam}
        f={f}
        focus={4}
        line={() => lineMove(abs)}
        chars={(p) => (
          <At
            project={p}
            at={SMK}
            look={phase === "bare" ? SMIRK_BARE : SMIRK}
            id="s12"
            expr={phase === "calm" ? "sneaky" : phase === "shock" ? "shock" : "neutral"}
            gaze={phase === "bare" ? (f < bareFrom + 12 ? 16 : -16) : -10}
            armsUp={phase === "shock" ? 0.8 : 0}
            hop={phase === "shock" ? Math.sin(((f - shock) / 12) * Math.PI) * 120 : 0}
          />
        )}
      />
      <Stamp text="12" sub="NAUTICAL MILES" x={330} y={360} at={shock} rotate={-8} size={130} color={POP.red} />
    </AbsoluteFill>
  );
};

/** 13 · "Four cannon shots. And not one cannon." Shades drop back (clink); closing smirk to camera. */
const Shot13: React.FC = () => {
  const { f } = useLocal();
  const len = THREE_MILE_DURATION - S.s13;
  const cam = lerpCam({ pos: v3(1.1, 2.55, 33.2), target: v3(1.8, 2.3, 35.1), fov: 46 }, { pos: v3(-0.4, 3.2, 29.6), target: v3(1.6, 2.5, 35.1), fov: 52 }, ease(f, 6, len));
  const drop = clamp01(f, 0, 6);
  const back = f >= 6;
  return (
    <AbsoluteFill>
      <SeaWorld
        cam={cam}
        f={f}
        focus={4}
        line={() => LINE12}
        front={<FrontBuoy at={[-1.2, 0, 31.4]} f={f} />}
        chars={(p) => {
          const a = placeToon(p, SMK);
          return (
            <>
              <At project={p} at={SMK} look={back ? SMIRK : SMIRK_BARE} id="s13" expr={back ? "sneaky" : "neutral"} gaze={0} />
              {!back && <ShadesDrop project={p} at={SMK} k={drop} />}
              <Sparkle x={a.x + 60 * a.scale} y={a.y - 500 * a.scale} at={6} size={70} />
            </>
          );
        }}
      />
      <Tag text="4 × 3 = 12" x={540} y={340} at={2} color={POP.yellow} size={74} rotate={-4} />
      <Tag text="0 CANNONS" x={560} y={480} at={cue("not one") - S.s13} color={POP.red} size={70} rotate={3} />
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
const Soundtrack: React.FC = () => (
  <>
    <Audio src={staticFile("voice/three-mile-limit.mp3")} volume={0.92} />
    {/* Ambience: waves everywhere except the study */}
    <Bed from={0} to={S.s10} name="waves" vol={0.14} />
    <Bed from={S.s10} to={S.s11} name="roomtone" vol={0.12} />
    <Bed from={S.s11} to={THREE_MILE_DURATION - DIS} name="waves" vol={0.14} />
    <Sfx at={20} name="seagull" vol={0.12} len={50} />
    <Sfx at={S.s8 + 20} name="seagull" vol={0.1} len={50} />
    {/* Intro */}
    <Sfx at={1} name="clang" vol={0.18} len={15} />
    <Sfx at={S.i2 + 4} name="shimmer" vol={0.2} len={25} />
    <Sfx at={S.i3} name="whoosh" vol={0.3} len={25} />
    {/* Anchor, fort, shot */}
    <Sfx at={S.s2 + 4} name="splash" vol={0.3} len={40} />
    <Sfx at={cue("nothing")} name="pop" vol={0.2} len={10} />
    {[0, 6, 12].map((t) => (
      <Sfx key={t} at={cue("load") + t} name="click" vol={0.25} len={8} />
    ))}
    <Sfx at={cue("Boom")} name="boom" vol={0.38} len={60} />
    <Sfx at={S.s3b + 2} name="whoosh" vol={0.22} len={30} rate={0.7} />
    <Sfx at={PLOP} name="splash" vol={0.35} len={45} />
    <Sfx at={cue("just short")} name="pop" vol={0.2} len={10} />
    <Sfx at={S.s4 + 4} name="boing" vol={0.12} len={20} rate={1.3} />
    {/* The rule */}
    <Sfx at={S.s5 + 6} name="shimmer" vol={0.15} len={30} />
    <Sfx at={cue("ended", cue("shot"))} name="stamp" vol={0.3} len={20} />
    <Sfx at={S.s6 + 10} name="pop" vol={0.18} len={10} />
    <Sfx at={S.s6 + 18} name="pop" vol={0.18} len={10} rate={0.8} />
    <Sfx at={cue("bigger sea")} name="boing" vol={0.2} len={20} />
    <Sfx at={cue("number")} name="whoosh" vol={0.25} len={20} />
    <Sfx at={cue("Three")} name="stamp" vol={0.45} len={20} />
    <Sfx at={cue("Britain")} name="pop" vol={0.2} len={10} />
    <Sfx at={cue("America")} name="pop" vol={0.2} len={10} rate={1.1} />
    <Sfx at={cue("France")} name="pop" vol={0.2} len={10} rate={1.2} />
    <Sfx at={cue("two hundred")} name="stamp" vol={0.35} len={20} />
    {/* Rum Row */}
    <Sfx at={S.s9 + 4} name="engine" vol={0.12} len={90} />
    <Sfx at={cue("banned")} name="stamp" vol={0.3} len={20} />
    <Sfx at={cue("Rum")} name="stamp" vol={0.4} len={20} />
    <Sfx at={cue("Rum") + 6} name="laugh" vol={0.12} len={40} />
    {/* 1702 */}
    <Sfx at={cue("seventeen-oh-two")} name="stamp" vol={0.35} len={20} />
    <Sfx at={cue("wrote")} name="scribble" vol={0.3} len={50} />
    <Sfx at={cue("power")} name="pop" vol={0.2} len={10} />
    {/* Historians */}
    <Sfx at={cue("league")} name="boing" vol={0.2} len={20} />
    {/* Twelve miles */}
    <Sfx at={S.s12a + 14} name="whoosh" vol={0.3} len={40} rate={0.8} />
    <Sfx at={cue("nineteen eighty-two")} name="stamp" vol={0.4} len={20} />
    <Sfx at={cue("twelve")} name="whoosh" vol={0.3} len={20} />
    <Sfx at={cue("twelve") + 2} name="boing" vol={0.25} len={20} />
    <Sfx at={cue("twelve")} name="stamp" vol={0.35} len={20} />
    <Sfx at={S.s13 + 5} name="clink" vol={0.45} len={20} />
    <Sfx at={cue("not one")} name="pop" vol={0.2} len={10} />
    <Sfx at={cue("cannon.", cue("not one")) + 6} name="shimmer" vol={0.2} len={30} />
  </>
);

export const ThreeMileLimit: React.FC = () => (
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
    <Shot from={S.s2} to={S.s3}>
      <Shot2 />
    </Shot>
    <Shot from={S.s3} to={S.s3b}>
      <Shot3 />
    </Shot>
    <Shot from={S.s3b} to={S.s4} hard>
      <Shot3b />
    </Shot>
    <Shot from={S.s4} to={S.s5}>
      <Shot4 />
    </Shot>
    <Shot from={S.s5} to={S.s6}>
      <Shot5 />
    </Shot>
    <Shot from={S.s6} to={S.s7}>
      <Shot6 />
    </Shot>
    <Shot from={S.s7} to={S.s8}>
      <Shot7 />
    </Shot>
    <Shot from={S.s8} to={S.s9}>
      <Shot8 />
    </Shot>
    <Shot from={S.s9} to={S.s10}>
      <Shot9 />
    </Shot>
    <Shot from={S.s10} to={S.s11}>
      <Shot10 />
    </Shot>
    <Shot from={S.s11} to={S.s12a}>
      <Shot11 />
    </Shot>
    <Shot from={S.s12a} to={S.s12b}>
      <Shot12a />
    </Shot>
    <Shot from={S.s12b} to={S.s13} hard>
      <Shot12b />
    </Shot>
    <Shot from={S.s13} to={THREE_MILE_DURATION} hard>
      <Shot13 />
    </Shot>
    <Captions />
    <Soundtrack />
  </AbsoluteFill>
);

/** Frames of each shot (for still checks). */
export const THREE_MILE_SHOTS = S;

export default ThreeMileLimit;
