import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Character } from "../../components/Character";
import { UiContext, clamp01, lerp, smooth } from "../../components/theme";
import { BUNGEE, Captions, Label, LightRings, M, MEMPHIS_UI, OFFSET, SAFE, SW, SH, WARM } from "../../components/memphis";
import { Flash, GROUND, Sfx, SpeedLines, STROKE, Stage, makeCues, useLocal } from "../../components/shortkit";
import { InkDrop } from "../../components/mascot";
import { WORDS } from "./words";
import {
  Basket,
  Burst,
  Cloud,
  Feathers,
  Fields,
  Forest,
  GERMAN,
  Loft,
  Mud,
  Pigeon,
  Ravine,
  SOLDIER,
  Shell,
  Sun,
  Treetops,
  Trunk,
  Village,
  WHITE,
  WHITTLESEY,
} from "./sets";

export const CHER_AMI_DURATION = 1800;
const CAPTION_Y = 1500;
const LABEL_X = (SAFE.left + SW - SAFE.right) / 2;
const LABEL_Y = 380;
const SPOTS = [
  { x: 960, y: 640, kind: "ring", color: M.ink },
  { x: 110, y: 780, kind: "squiggle", color: M.pink },
  { x: 950, y: 1060, kind: "grid", color: M.pink },
];

const { cue } = makeCues(WORDS);
const CUTS = [
  0,
  20,
  42,
  63,
  cue("October"),
  cue("Major"),
  cue("trapped"),
  cue("Then shells"),
  cue("Whittlesey has"),
  cue("He scribbles"),
  cue("For heaven's"),
  cue("The first"),
  cue("One left"),
  cue("Seventeen"),
  cue("He's released"),
  cue("A soldier"),
  cue("German guns"),
  cue("He drops"),
  cue("Twelve"),
  cue("Eight"),
  cue("Four"),
  cue("He makes"),
  cue("Reportedly shot"),
  cue("But here's"),
  cue("Historians"),
  cue("Days later"),
  cue("So did"),
  CHER_AMI_DURATION,
];
type ShotProps = { start: number };
const at = (start: number, phrase: string) => cue(phrase, start) - start;
const snap = (f: number, t: number) => (f < t ? 1 : 1 + 0.14 * Math.exp(-(f - t) / 4) * Math.cos((f - t) * 0.9));
const push = (f: number, dur: number, s0 = 1, s1 = 1.12) => lerp(s0, s1, smooth(f / dur));

/** Mascot on a white badge in screen space. */
const MascotBadge: React.FC<{ x?: number; y?: number; s?: number; mood: "happy" | "shock" | "cheer" | "sad" }> = ({ x = 190, y = 1250, s = 0.8, mood }) => (
  <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, filter: OFFSET }}>
    <circle cx={x} cy={y - 20} r={120 * (s / 0.8)} fill={WHITE} stroke={M.ink} strokeWidth={6} />
    <InkDrop x={x} y={y + 55 * (s / 0.8)} s={s} mood={mood} />
  </svg>
);

/** Screen-space pop-up number (pigeons left). */
const BigCount: React.FC<{ n: string; at: number; x?: number; y?: number }> = ({ n, at: t, x = 860, y = 560 }) => {
  const { f, pop } = useLocal();
  if (f < t) return null;
  const p = pop(t, 7);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${p}) rotate(${(1 - p) * 20 - 6}deg)`, fontFamily: BUNGEE, fontSize: 200, color: M.pink, WebkitTextStroke: `12px ${M.ink}`, paintOrder: "stroke fill", textShadow: `10px 10px 0 ${M.ink}` }}>
      {n}
    </div>
  );
};

/** Top-left countdown: 17 MILES while he waits and climbs, then 12, 8, 4, 0. */
const Counter: React.FC = () => {
  const f = useCurrentFrame();
  if (f < cue("Seventeen") + 6 || f >= cue("But here's")) return null;
  let n = 17;
  const g = cue("German guns");
  const tw = cue("Twelve");
  if (f >= g) n = Math.round(lerp(17, 13, smooth((f - g) / (tw - g))));
  if (f >= tw) n = 12;
  if (f >= cue("Eight")) n = 8;
  if (f >= cue("Four")) n = 4;
  if (f >= cue("He makes")) n = 0;
  const changes = [cue("Seventeen") + 6, tw, cue("Eight"), cue("Four"), cue("He makes")];
  const last = Math.max(...changes.filter((c) => c <= f));
  const bump = snap(f, last);
  return (
    <div style={{ position: "absolute", left: SAFE.left + 10, top: 210, fontFamily: BUNGEE, fontSize: 46, color: WHITE, background: n === 0 ? M.pink : M.ink, border: `5px solid ${M.ink}`, boxShadow: `8px 8px 0 ${M.pink}`, padding: "4px 16px", transform: `scale(${bump})`, transformOrigin: "left center" }}>
      {n === 0 ? "0 MILES · HOME" : `${n} MILES TO GO`}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Hook (four cuts, all pushing in)
// ---------------------------------------------------------------------------
// i1. Extreme close-up: the red pigeon's eye and drop-tip head.
const HookEye: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  return (
    <AbsoluteFill>
      <Stage moon={false} floor={false} spots={false} cam={{ s: push(f, dur, 3.6, 4.3), x: 580, y: 800 }} back={<LightRings x={600} y={780} radii={[300, 220, 150]} colors={WARM} />}>
        <Pigeon x={500} y={960} s={1.2} f={f} eyes="wide" brow={-0.6} />
      </Stage>
    </AbsoluteFill>
  );
};
// i2. The white message capsule on his leg.
const HookCapsule: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  return (
    <AbsoluteFill>
      <Stage moon={false} floor={false} spots={false} cam={{ s: push(f, dur, 3.4, 4.0), x: 545, y: 1135 }} back={<Mud y={1160} />}>
        <Pigeon x={520} y={1160} s={1.2} f={f + 20} capsule />
      </Stage>
      <SpeedLines at={0} />
    </AbsoluteFill>
  );
};
// i3. A shell bursts on the ravine's edge.
const HookBurst: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  return (
    <AbsoluteFill>
      <Stage moon={false} floor={false} spots={false} cam={{ s: push(f, dur, 1.25, 1.45), x: 540, y: 900 }} back={<Ravine />}>
        <Burst x={560} y={GROUND - 120} t={(f + 4) / 40} s={2.2} />
      </Stage>
      <Flash at={1} />
    </AbsoluteFill>
  );
};
// i4. The mascot gasps as a tiny red bird crosses the sky.
const HookMascot: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  return (
    <AbsoluteFill>
      <Stage moon={false} floor={false} spots={false} cam={{ s: push(f, dur, 1.0, 1.1), x: 540, y: 900 }} back={<><Sun x={760} y={520} /><Cloud x={260} y={560} /><Treetops y={1200} off={f * 6} /></>}>
        <Pigeon x={lerp(1150, 420, f / dur)} y={lerp(900, 760, f / dur)} s={0.8} f={f} dir={-1} flying capsule />
      </Stage>
      <MascotBadge mood="shock" />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// The trap
// ---------------------------------------------------------------------------
// 2a. "October, nineteen eighteen." The camera glides through broken trees.
const Shot2a: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  return (
    <AbsoluteFill>
      <Stage spots={SPOTS} moon={false} floor={false} cam={{ s: push(f, dur, 1.05, 1.2), x: 540 + f * 1.5, y: 900 }} back={<><Forest y={GROUND - 120} shift={-f * 2} /><Mud /></>}>
        <Trunk x={140 - f * 4} h={900} w={110} />
        <Trunk x={980 - f * 4} h={980} w={120} color={WHITE} />
      </Stage>
      <Label text="OCTOBER 1918 · ARGONNE FOREST" x={LABEL_X} y={LABEL_Y} from={2} to={9999} size={46} />
    </AbsoluteFill>
  );
};
// 2b. "Major Charles Whittlesey and over five hundred American soldiers…"
const Shot2b: React.FC<ShotProps> = ({ start }) => {
  const { f } = useLocal();
  const tMen = at(start, "five");
  const walk = clamp01(f / 30);
  return (
    <AbsoluteFill>
      <Stage spots={SPOTS} moon={false} floor={false} cam={{ s: lerp(1.5, 1.0, smooth((f - tMen + 6) / 26)), x: 540, y: lerp(860, 880, smooth((f - tMen) / 26)) }} back={<><Forest y={GROUND - 120} /><Mud /></>}>
        {Array.from({ length: 8 }, (_, i) => (
          <Character key={i} x={60 + i * 135 + (i % 2) * 20} y={GROUND - 40 + (i % 2) * 70} scale={0.42} {...SOLDIER(i, i < 4 ? 12 : -12)} seed={i} />
        ))}
        <Character x={lerp(320, 540, smooth(walk))} y={GROUND + 120} scale={0.85} {...WHITTLESEY(12)} walk={walk < 1 ? 1 : 0} walkPhase={f * 0.35} brow={-0.5} mouth={-0.2} />
      </Stage>
      <Label text="MAJ. CHARLES WHITTLESEY" x={LABEL_X} y={LABEL_Y} from={4} to={tMen + 2} size={46} />
      <Label text="500+ MEN" x={LABEL_X} y={LABEL_Y} from={tMen + 4} to={9999} size={64} />
    </AbsoluteFill>
  );
};
// 3. "…trapped in a forest ravine, surrounded by Germans." Silhouettes rise on both ridges.
const Shot3: React.FC<ShotProps> = ({ start }) => {
  const { f, dur } = useLocal();
  const tSur = at(start, "surrounded");
  return (
    <AbsoluteFill>
      <Stage spots={false} moon={false} floor={false} cam={{ s: push(f, dur, 1.0, 1.1), x: 540, y: 880 }} back={<Ravine />}>
        {[90, 230, SW - 90, SW - 230].map((gx, i) => {
          const rise = smooth((f - tSur - i * 4) / 12);
          const ridge = gx < 540 ? GROUND - 410 + (gx - 140) * 0.1 : GROUND - 380;
          return <Character key={i} x={gx} y={ridge + 170 * (1 - rise)} scale={0.38} {...GERMAN} look={gx < 540 ? 14 : -14} seed={i + 9} />;
        })}
        {Array.from({ length: 5 }, (_, i) => (
          <Character key={i} x={330 + i * 100} y={GROUND + 60 + (i % 2) * 40} scale={0.5} {...SOLDIER(i, i % 2 ? 14 : -14)} eyes={f > tSur ? "wide" : "dot"} brow={0.8} seed={i} shake={f > tSur ? 1.5 : 0} />
        ))}
      </Stage>
      <Label text="SURROUNDED" x={LABEL_X} y={LABEL_Y} from={tSur} to={9999} size={60} />
    </AbsoluteFill>
  );
};
// 4. "Then shells start falling. American shells." Whistle, bursts, the red-banded shell.
const Shot4: React.FC<ShotProps> = ({ start }) => {
  const { f, dur } = useLocal();
  const tUS = at(start, "American");
  const hit = [6, 20, 32];
  return (
    <AbsoluteFill>
      <Stage spots={false} moon={false} floor={false} cam={{ s: push(f, dur, 1.0, 1.08), x: 540, y: 880 }} back={<Ravine />}>
        {Array.from({ length: 5 }, (_, i) => (
          <Character key={i} x={280 + i * 130} y={GROUND + 60 + (i % 2) * 40} scale={0.5} {...SOLDIER(i, i % 2 ? 14 : -14)} eyes="wide" mouthShape="wobble" brow={1} kneel={0.4} hands={{ l: [-40, -300], r: [40, -300] }} shake={2} seed={i} />
        ))}
        {hit.map((h, i) => (
          <Burst key={i} x={[220, 820, 520][i]} y={[GROUND - 300, GROUND - 260, GROUND - 40][i]} t={(f - h) / 22} s={0.9} />
        ))}
        {f < tUS && <Shell x={700} y={lerp(-100, 500, f / tUS)} r={12} s={1} />}
      </Stage>
      {f >= tUS && (
        <AbsoluteFill>
          <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, filter: OFFSET }}>
            <LightRings x={540} y={860} radii={[440, 330, 230]} colors={WARM} />
            <Shell x={540} y={860} r={-8} s={2.6 * snap(f, tUS)} />
          </svg>
          <Label text="AMERICAN SHELLS" x={LABEL_X} y={LABEL_Y} from={tUS + 2} to={9999} size={58} />
        </AbsoluteFill>
      )}
      <Flash at={hit[0]} />
      <Flash at={hit[2]} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// The note and the last bird
// ---------------------------------------------------------------------------
// 5. "Whittlesey has two pigeons left." Two birds in the basket.
const Shot5: React.FC<ShotProps> = ({ start }) => {
  const { f, dur } = useLocal();
  const tTwo = at(start, "two");
  return (
    <AbsoluteFill>
      <Stage spots={SPOTS} moon={false} floor={false} cam={{ s: push(f, dur, 1.1, 1.25), x: 520, y: 980 }} back={<Mud />}>
        <Basket x={600} y={GROUND}>
          <Pigeon x={-120} y={-114} s={0.7} f={f} body={WHITE} neckerchief={false} eyes="wide" brow={0.8} dir={-1} />
          <Pigeon x={110} y={-114} s={0.7} f={f + 30} eyes="wide" brow={0.8} />
        </Basket>
        <Character x={160} y={GROUND + 60} scale={0.85} {...WHITTLESEY(14)} brow={0.6} mouth={-0.5} sweat={1} hands={{ r: [150, -330] }} />
      </Stage>
      <BigCount n="2" at={tTwo} />
    </AbsoluteFill>
  );
};
// 6a/6b. The note writes itself in as he speaks; STOP IT in red.
const NOTE_LINES = [
  ["OUR", "ARTILLERY", "IS"],
  ["DROPPING", "A", "BARRAGE"],
  ["DIRECTLY", "ON", "US."],
  ["FOR", "HEAVENS", "SAKE"],
  ["STOP", "IT."],
];
const NOTE_SPOKEN = ["Our", "artillery", "is", "dropping", "a", "barrage", "directly", "on", "us", "For", "heaven's", "sake", "stop", "it"];
const noteTimes = (() => {
  const t0 = cue("Our");
  return NOTE_SPOKEN.map((w, i) => (i === 0 ? t0 : cue(w, t0 + 1 + i * 2)));
})();
const Note: React.FC<{ frame: number; scribble?: boolean }> = ({ frame, scribble }) => {
  let k = 0;
  return (
    <g>
      <rect x={140} y={430} width={800} height={720} fill={WHITE} {...STROKE} transform="rotate(-3 540 790)" />
      <g transform="rotate(-3 540 790)">
        <text x={180} y={500} fontFamily={BUNGEE} fontSize={30} fill={M.lilac}>
          OCT 4 · 3 P.M. · 308TH INF.
        </text>
        {NOTE_LINES.map((line, li) => {
          let xx = 180;
          return line.map((w) => {
            const idx = k++;
            const shown = frame >= noteTimes[idx] - 2;
            const red = idx >= 12;
            const el = shown ? (
              <text key={idx} x={xx} y={610 + li * 120} fontFamily={BUNGEE} fontSize={red ? 96 : 58} fill={red ? M.pink : M.ink}>
                {w}
              </text>
            ) : null;
            xx += w.length * (red ? 70 : 42) + 26;
            return el;
          });
        })}
        {frame >= noteTimes[13] + 6 && (
          <path d={`M180,${1110} Q330,${1090} 480,${1112} T760,${1100}`} fill="none" stroke={M.pink} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp01((frame - noteTimes[13] - 6) / 8)} />
        )}
      </g>
      {scribble && (
        <g transform={`translate(${860 + Math.sin(frame * 0.8) * 20},${1080 + Math.cos(frame * 0.6) * 12}) rotate(30)`}>
          <rect x={-10} y={-160} width={20} height={160} fill={M.lilac} {...STROKE} />
          <path d="M-10,0 L0,30 L10,0 Z" fill={M.ink} />
        </g>
      )}
    </g>
  );
};
const Shot6a: React.FC<ShotProps> = ({ start }) => {
  const { f, dur } = useLocal();
  return (
    <AbsoluteFill>
      <Stage spots={SPOTS} moon={false} floor={false} cam={{ s: push(f, dur, 1.0, 1.12), x: 540, y: 760 }}>
        <Note frame={start + f} scribble />
      </Stage>
      <Label text="WHITTLESEY'S NOTE" x={LABEL_X} y={LABEL_Y} from={2} to={9999} size={48} />
    </AbsoluteFill>
  );
};
const Shot6b: React.FC<ShotProps> = ({ start }) => {
  const { f, dur } = useLocal();
  return (
    <AbsoluteFill>
      <Stage spots={false} moon={false} floor={false} cam={{ s: push(f, dur, 1.12, 1.28), x: 560, y: 980 }}>
        <Note frame={start + f} />
      </Stage>
    </AbsoluteFill>
  );
};
// 7. "The first bird slips free. Gone." The white bird bursts out of a soldier's hands.
const Shot7: React.FC<ShotProps> = ({ start }) => {
  const { f, dur } = useLocal();
  const tFree = at(start, "free.");
  const fly = clamp01((f - tFree + 6) / 18);
  return (
    <AbsoluteFill>
      <Stage spots={SPOTS} moon={false} floor={false} cam={{ s: push(f, dur, 1.1, 1.2), x: 540, y: 880 }} back={<Ravine />}>
        <Character x={430} y={GROUND + 60} scale={0.95} {...SOLDIER(1, 14)} {...(fly > 0 ? { eyes: "wide" as const, mouthShape: "o" as const, browRaise: 1, fx: "shock" as const, hands: { l: [-60, -460], r: [120, -470] } } : { hands: { l: [90, -300], r: [150, -300] }, brow: 0.6 })} squash={snap(f, tFree - 6)} />
        {fly <= 0 ? (
          <Pigeon x={560} y={GROUND - 210} s={0.55} f={f} body={WHITE} neckerchief={false} eyes="wide" />
        ) : (
          <Pigeon x={lerp(560, 1250, fly)} y={lerp(GROUND - 210, 200, fly)} s={lerp(0.55, 0.3, fly)} f={f} body={WHITE} neckerchief={false} flying tilt={-20} />
        )}
        {fly > 0 && <Feathers f={f} x={560} y={GROUND - 280} n={3} t0={tFree - 6} />}
      </Stage>
      <Label text="GONE" x={LABEL_X} y={LABEL_Y} from={at(start, "Gone.")} to={9999} size={64} />
    </AbsoluteFill>
  );
};
// 8. "One left. Cher Ami." The hero alone in the basket, in a ring of light.
const Shot8: React.FC<ShotProps> = ({ start }) => {
  const { f, dur } = useLocal();
  const tName = at(start, "Cher");
  return (
    <AbsoluteFill>
      <Stage spots={SPOTS} moon={false} floor={false} cam={{ s: push(f, dur, 1.3, 1.6), x: 600, y: 900 }} back={<><LightRings x={600} y={860} radii={[460, 340, 230]} colors={WARM} /><Mud /></>}>
        <Basket x={600} y={GROUND}>
          <Pigeon x={0} y={-114} s={0.95} f={f} capsule eyes={f >= tName ? "dot" : "wide"} brow={f >= tName ? -0.8 : 0.7} squash={snap(f, tName)} />
        </Basket>
      </Stage>
      <BigCount n="1" at={2} x={860} y={520} />
      <Label text="CHER AMI" x={LABEL_X} y={LABEL_Y} from={tName} to={9999} size={72} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// The flight (countdown)
// ---------------------------------------------------------------------------
// 9. "Seventeen miles to his loft." Paper map, red route drawing in.
const Shot9: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  const draw = smooth(clamp01(f / (dur - 4)));
  const route = "M260,1180 C380,980 560,1020 640,820 S820,620 840,560";
  return (
    <AbsoluteFill>
      <Stage spots={false} moon={false} floor={false} cam={{ s: push(f, dur, 1.0, 1.1), x: 540, y: 880 }}>
        <g transform="rotate(-2 540 880)">
          <rect x={120} y={420} width={840} height={900} fill={WHITE} {...STROKE} />
          <path d="M120,700 C300,760 420,640 560,700 S820,820 960,760" fill="none" stroke={M.lilac} strokeWidth={14} />
          <path d="M300,420 C320,600 260,800 320,1000 S300,1240 340,1320" fill="none" stroke={M.lilac} strokeWidth={8} strokeDasharray="22 14" />
          <path d={route} fill="none" stroke={M.pink} strokeWidth={12} strokeDasharray="30 18" strokeLinecap="round" opacity={0.25} />
          <path d={route} fill="none" stroke={M.pink} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
          <path d="M235,1155 L285,1205 M285,1155 L235,1205" stroke={M.ink} strokeWidth={12} strokeLinecap="round" />
          <text x={170} y={1270} fontFamily={BUNGEE} fontSize={40} fill={M.ink}>THE RAVINE</text>
          <rect x={800} y={510} width={80} height={60} fill={M.lilac} {...STROKE} />
          <path d="M790,510 L840,470 L890,510 Z" fill={M.ink} />
          <text x={700} y={460} fontFamily={BUNGEE} fontSize={40} fill={M.ink}>RAMPONT</text>
        </g>
      </Stage>
      <Label text="17 MILES" x={LABEL_X} y={LABEL_Y} from={4} to={9999} size={70} />
    </AbsoluteFill>
  );
};
// 10a. "He's released… and lands in a tree."
const BIGTREE_X = 760;
const BigTree: React.FC = () => (
  <g>
    <Trunk x={BIGTREE_X} w={150} h={1000} color={WHITE} />
    <path d={`M${BIGTREE_X - 60},${GROUND - 760} L${BIGTREE_X - 340},${GROUND - 880} L${BIGTREE_X - 330},${GROUND - 850} L${BIGTREE_X - 60},${GROUND - 720} Z`} fill={WHITE} {...STROKE} />
  </g>
);
const Shot10a: React.FC<ShotProps> = ({ start }) => {
  const { f, dur } = useLocal();
  const tLand = at(start, "tree.");
  const p = clamp01(f / (tLand + 2));
  const bx = lerp(300, BIGTREE_X - 280, smooth(p));
  const by = lerp(GROUND - 260, GROUND - 860, smooth(p)) - Math.sin(p * Math.PI) * 120;
  return (
    <AbsoluteFill>
      <Stage spots={SPOTS} moon={false} floor={false} cam={{ s: push(f, dur, 1.0, 1.15), x: 540, y: lerp(900, 720, smooth(p)) }} back={<><Forest y={GROUND - 120} /><Mud /></>}>
        <BigTree />
        <Character x={220} y={GROUND + 60} scale={0.85} {...SOLDIER(0, 14)} hands={{ l: [-60, -440], r: [80, -460] }} eyes={f > tLand ? "wide" : "dot"} mouthShape={f > tLand ? "o" : "line"} browRaise={f > tLand ? 1 : 0} />
        {p < 1 ? (
          <Pigeon x={bx} y={by} s={0.5} f={f} flying capsule />
        ) : (
          <Pigeon x={BIGTREE_X - 280} y={GROUND - 862} s={0.5} f={f} capsule dir={-1} squash={snap(f, tLand)} wing={10} />
        )}
      </Stage>
    </AbsoluteFill>
  );
};
// 10b. "A soldier climbs up after him. He's off!"
const Shot10b: React.FC<ShotProps> = ({ start }) => {
  const { f } = useLocal();
  const tOff = at(start, "off!");
  const climb = smooth(clamp01(f / (tOff - 4)));
  const go = clamp01((f - tOff + 4) / 20);
  return (
    <AbsoluteFill>
      <Stage spots={false} moon={false} floor={false} cam={{ s: 1.35, x: 600, y: 720 }} back={<><Forest y={GROUND - 120} /><Mud /></>}>
        <BigTree />
        <Character x={BIGTREE_X - 110} y={lerp(GROUND + 40, GROUND - 520, climb)} scale={0.75} {...SOLDIER(0, -14)} walk={climb < 1 ? 1 : 0} walkPhase={f * 0.4} hands={{ l: [-60, -420 + Math.sin(f * 0.4) * 40], r: [10, -440 - Math.cos(f * 0.4) * 40] }} brow={-0.6} mouthShape="teeth" sweat={1} />
        {go <= 0 ? (
          <Pigeon x={BIGTREE_X - 280} y={GROUND - 862} s={0.5} f={f} capsule dir={-1} eyes={climb > 0.7 ? "wide" : "dot"} />
        ) : (
          <Pigeon x={lerp(BIGTREE_X - 280, -200, go)} y={lerp(GROUND - 862, 300, go)} s={0.5} f={f * 1.4} capsule dir={-1} flying brow={-0.8} />
        )}
      </Stage>
      {go > 0 && <SpeedLines at={tOff - 4} />}
    </AbsoluteFill>
  );
};
// Sky helper: clouds and ground scrolling under the flying hero.
const Sky: React.FC<{ f: number; ground: "trees" | "fields" | "village"; speed?: number }> = ({ f, ground, speed = 8 }) => (
  <g>
    <Sun x={830} y={470} />
    <Cloud x={((900 - f * speed * 0.4) % 1500 + 1500) % 1500 - 200} y={560} s={1} />
    <Cloud x={((300 - f * speed * 0.4) % 1500 + 1500) % 1500 - 200} y={820} s={0.7} />
    {ground === "trees" && <Treetops y={1180} off={f * speed} />}
    {ground === "fields" && <Fields y={1180} off={f * speed} />}
    {ground === "village" && <Village y={1260} off={f * speed} />}
  </g>
);
// 11a. "German guns open up. Reportedly, he's hit."
const Shot11a: React.FC<ShotProps> = ({ start }) => {
  const { f, dur } = useLocal();
  const tHit = at(start, "hit.");
  const hit = f >= tHit;
  const shots = [4, 14, 24, tHit - 2];
  return (
    <AbsoluteFill>
      <Stage spots={false} moon={false} floor={false} cam={{ s: push(f, dur, 1.0, 1.15), x: 540, y: 860 }} back={<Sky f={f} ground="trees" />}>
        {shots.map((s, i) => {
          const t = (f - s) / 6;
          if (t < 0 || t > 1) return null;
          const x0 = [120, 960, 300, 200][i];
          return <line key={i} x1={x0} y1={1250} x2={lerp(x0, 560, t)} y2={lerp(1250, 760, t)} stroke={M.ink} strokeWidth={6} strokeDasharray="30 20" />;
        })}
        <Pigeon x={560} y={820 + Math.sin(f / 5) * 16 + (hit ? (f - tHit) * 4 : 0)} s={0.8} f={f} flying capsule brow={-0.7} eyes={hit ? "squint" : "dot"} tilt={hit ? -25 : 0} squash={snap(f, tHit)} ruffled={hit} />
        {hit && <Feathers f={f} x={600} y={700} n={4} t0={tHit} />}
      </Stage>
      {hit && <Flash at={tHit} />}
      <Label text="REPORTEDLY" x={LABEL_X} y={LABEL_Y} from={at(start, "Reportedly,")} to={9999} size={54} color={WHITE} />
    </AbsoluteFill>
  );
};
// 11b. "He drops… then climbs again."
const Shot11b: React.FC<ShotProps> = ({ start }) => {
  const { f, dur } = useLocal();
  const tClimb = at(start, "climbs");
  const down = f < tClimb ? smooth(f / tClimb) : 1 - smooth((f - tClimb) / (dur - tClimb));
  return (
    <AbsoluteFill>
      <Stage spots={false} moon={false} floor={false} cam={{ s: 1.05, x: 540, y: 880 }} back={<Sky f={f + 40} ground="trees" speed={6} />}>
        <Pigeon x={540} y={lerp(640, 1060, down)} s={0.75} f={f * (f < tClimb ? 0.3 : 1.5)} flying capsule tucked ruffled tilt={f < tClimb ? 30 + f * 2 : -30} eyes={f < tClimb ? "closed" : "squint"} brow={-1} />
        <Feathers f={f} x={560} y={600} n={3} />
      </Stage>
      {f >= tClimb && <SpeedLines at={tClimb} dir={1} />}
    </AbsoluteFill>
  );
};
// 12a–c. "Twelve miles. Eight. Four." Montage over forest, fields and a village.
const Montage = (ground: "trees" | "fields" | "village", cam: number): React.FC<ShotProps> => () => {
  const { f, dur } = useLocal();
  return (
    <AbsoluteFill>
      <Stage spots={false} moon={false} floor={false} cam={{ s: push(f, dur, cam, cam + 0.15), x: 540, y: 860 }} back={<Sky f={f + cam * 100} ground={ground} speed={22} />}>
        <Pigeon x={520} y={820 + Math.sin(f / 3) * 14} s={0.85} f={f * 1.6} flying capsule tucked ruffled brow={-1} eyes="squint" tilt={-8} />
      </Stage>
      <SpeedLines at={0} />
    </AbsoluteFill>
  );
};
const Shot12a = Montage("trees", 1.0);
const Shot12b = Montage("fields", 1.15);
const Shot12c = Montage("village", 1.3);

// 13a. "He makes it." A hard landing on the loft's board.
const Shot13a: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  const land = 10;
  const p = clamp01(f / land);
  return (
    <AbsoluteFill>
      <Stage spots={SPOTS} moon={false} floor={false} cam={{ s: push(f, dur, 1.0, 1.15), x: 540, y: 880 }} back={<Mud />}>
        <Loft x={540} />
        {f < land ? (
          <Pigeon x={lerp(1200, 600, p)} y={lerp(500, GROUND - 232, p)} s={0.6} f={f * 1.6} flying capsule tucked ruffled tilt={20} />
        ) : (
          <Pigeon x={600} y={GROUND - 232} s={0.6} f={f} tucked ruffled capsule eyes="closed" brow={0.8} squash={snap(f, land) * (f < land + 4 ? 0.8 : 1)} tilt={10} />
        )}
      </Stage>
      <Label text="RAMPONT" x={LABEL_X} y={LABEL_Y} from={4} to={9999} size={58} />
    </AbsoluteFill>
  );
};
// 13b. "Reportedly shot through the chest, one leg barely hanging on." In the keeper's hands; injury by suggestion.
const Hands: React.FC<{ f: number }> = ({ f }) => (
  <g transform={`translate(540,${1180 + Math.sin(f / 12) * 6})`}>
    <path d="M-330,40 C-300,-60 -200,-80 -120,-40 L-60,0 C-120,30 -230,70 -330,40 Z" fill={WHITE} {...STROKE} />
    <path d="M330,40 C300,-60 200,-80 120,-40 L60,0 C120,30 230,70 330,40 Z" fill={WHITE} {...STROKE} />
    <path d="M-330,40 L-420,140 M330,40 L420,140" stroke={M.ink} strokeWidth={50} strokeLinecap="round" />
    <path d="M-330,40 L-420,140 M330,40 L420,140" stroke={M.lilac} strokeWidth={36} strokeLinecap="round" />
  </g>
);
const Shot13b: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  return (
    <AbsoluteFill>
      <Stage spots={false} moon={false} floor={false} cam={{ s: push(f, dur, 1.25, 1.5), x: 540, y: 980 }} back={<LightRings x={540} y={960} radii={[420, 310, 210]} colors={WARM} />}>
        <Pigeon x={500} y={1190} s={1.15} f={f} tucked ruffled capsule eyes={f % 60 < 40 ? "squint" : "closed"} brow={0.9} tilt={6} />
        <Hands f={f} />
        <Feathers f={f % 50} x={700} y={760} n={2} />
      </Stage>
      <Label text="REPORTEDLY" x={LABEL_X} y={LABEL_Y} from={2} to={9999} size={54} color={WHITE} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// The twist and the end
// ---------------------------------------------------------------------------
// 14. "But here's the twist. The shelling had reportedly stopped before he landed." Quiet ravine, drifting smoke.
const Shot14: React.FC<ShotProps> = ({ start }) => {
  const { f, dur } = useLocal();
  const tStop = at(start, "stopped");
  return (
    <AbsoluteFill>
      <Stage spots={false} moon={false} floor={false} cam={{ s: lerp(1.35, 1.0, smooth(f / dur)), x: 540, y: 900 }} back={<Ravine />}>
        {[300, 560, 820].map((sx, i) => (
          <g key={i}>
            {Array.from({ length: 3 }, (_, k) => {
              const t = ((f + k * 20 + i * 9) % 60) / 60;
              return <circle key={k} cx={sx + Math.sin(t * 4 + i) * 20} cy={GROUND - 60 - t * 400} r={(30 + t * 50) * (1 - t * t)} fill={WHITE} stroke={M.ink} strokeWidth={5} />;
            })}
          </g>
        ))}
        {Array.from({ length: 4 }, (_, i) => (
          <Character key={i} x={300 + i * 160} y={GROUND + 60 + (i % 2) * 40} scale={0.55} {...SOLDIER(i, i % 2 ? 10 : -10)} eyes="wide" browRaise={0.6} headTilt={-12} look={i % 2 ? 6 : -6} seed={i} />
        ))}
      </Stage>
      <Label text="TWIST" x={LABEL_X} y={LABEL_Y} from={2} to={tStop - 2} size={64} />
      <Label text="ALREADY STOPPED?" x={LABEL_X} y={LABEL_Y} from={tStop} to={9999} size={60} />
    </AbsoluteFill>
  );
};
// 15. "Historians still argue whether he even carried that note." A tug-of-war over a book.
const Shot15: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  const tug = Math.sin(f / 6) * 30;
  return (
    <AbsoluteFill>
      <Stage spots={SPOTS} moon={false} cam={{ s: push(f, dur, 1.0, 1.12), x: 540, y: 900 }}>
        {Array.from({ length: 5 }, (_, i) => {
          const y = 760 - ((f * 2 + i * 80) % 380);
          return (
            <text key={i} x={180 + i * 170} y={y} fontFamily={BUNGEE} fontSize={70 + (i % 3) * 20} fill={i % 2 ? M.pink : M.ink} transform={`rotate(${Math.sin(f / 10 + i) * 14} ${180 + i * 170} ${y})`}>
              ?
            </text>
          );
        })}
        <Character x={290 + tug} y={GROUND} scale={0.9} skin={{ body: WHITE, outline: M.ink, outlineWidth: 5, face: M.ink }} headShape="drop" bigEyes cheek={M.pink} lean={-14} eyes="glare" mouthShape="teeth" brow={-1} hands={{ l: [150, -330], r: [190, -330] }} look={14} seed={1} />
        <Character x={790 + tug} y={GROUND} scale={0.9} skin={{ body: M.lilac, outline: M.ink, outlineWidth: 5, face: M.ink }} headShape="drop" bigEyes cheek={M.pink} lean={14} eyes="glare" mouthShape="shout" mouthOpen={0.5} brow={-1} hands={{ l: [-190, -330], r: [-150, -330] }} look={-14} seed={2} />
        <g transform={`translate(${540 + tug},${GROUND - 300}) rotate(${tug * 0.2})`}>
          <rect x={-110} y={-70} width={220} height={140} fill={WHITE} {...STROKE} />
          <line x1={0} y1={-70} x2={0} y2={70} stroke={M.ink} strokeWidth={6} />
          <text x={-60} y={18} fontFamily={BUNGEE} fontSize={46} fill={M.pink}>1918</text>
        </g>
      </Stage>
      <Label text="HISTORIANS" x={LABEL_X} y={LABEL_Y} from={2} to={9999} size={58} />
    </AbsoluteFill>
  );
};
// 16. "Days later, one hundred ninety-four men walked out."
const Shot16: React.FC<ShotProps> = ({ start }) => {
  const { f, dur } = useLocal();
  const t194 = at(start, "one");
  return (
    <AbsoluteFill>
      <Stage spots={false} moon={false} floor={false} cam={{ s: push(f, dur, 1.0, 1.08), x: 540 + f * 1.2, y: 900 }} back={<><Forest y={GROUND - 120} shift={-f * 0.8} /><Mud /></>}>
        {Array.from({ length: 7 }, (_, i) => (
          <Character key={i} x={-200 + i * 190 + f * 4} y={GROUND + 40 + (i % 2) * 30} scale={0.6} {...(i === 5 ? WHITTLESEY(12) : SOLDIER(i, 12))} walk={0.8} walkPhase={f * 0.3 + i} brow={0.5} mouth={-0.2} headTilt={4} seed={i} />
        ))}
      </Stage>
      <Label text="DAYS LATER" x={LABEL_X} y={LABEL_Y} from={2} to={t194 - 2} size={56} />
      <Label text="194 WALKED OUT" x={LABEL_X} y={LABEL_Y} from={t194} to={9999} size={60} />
    </AbsoluteFill>
  );
};
// 17. End card under "So did one wounded pigeon save them?": DID HE? with a wavy red underline.
const EndCard: React.FC<ShotProps> = () => {
  const { f } = useLocal();
  const text = "DID HE?";
  const typed = Math.min(text.length, Math.floor(f / 3) + 1);
  const under = clamp01((f - text.length * 3) / 10);
  return (
    <AbsoluteFill style={{ background: M.night }}>
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
        <LightRings x={540} y={1000} radii={[520, 400, 290, 190]} colors={WARM} dots={{ r: 330, color: M.pink }} />
      </svg>
      <div style={{ position: "absolute", top: 470, width: SW, textAlign: "center", fontFamily: BUNGEE, fontSize: 190, lineHeight: 1, color: WHITE, WebkitTextStroke: `16px ${M.ink}`, paintOrder: "stroke fill", transform: `scale(${snap(f, 0)})` }}>
        {text.slice(0, typed)}
      </div>
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
        <path
          d={Array.from({ length: 41 }, (_, i) => `${i ? "L" : "M"}${200 + i * 17},${700 + Math.sin(i * 0.6 + f * 0.3) * 14}`).join(" ")}
          fill="none"
          stroke={M.pink}
          strokeWidth={16}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - under}
        />
      </svg>
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, filter: OFFSET }}>
        <rect x={420} y={1180} width={320} height={26} fill={M.lilac} {...STROKE} />
        <Pigeon x={590} y={1180} s={1.0} f={f} tucked ruffled capsule eyes="dot" brow={-0.4} />
      </svg>
      <MascotBadge x={210} y={1180} s={0.75} mood={f > 50 ? "happy" : "shock"} />
    </AbsoluteFill>
  );
};

const SHOTS = [
  HookEye, HookCapsule, HookBurst, HookMascot,
  Shot2a, Shot2b, Shot3, Shot4, Shot5, Shot6a, Shot6b, Shot7, Shot8,
  Shot9, Shot10a, Shot10b, Shot11a, Shot11b, Shot12a, Shot12b, Shot12c, Shot13a, Shot13b,
  Shot14, Shot15, Shot16, EndCard,
];

// ---------------------------------------------------------------------------
// Sound (voice on top; every effect generated in code)
// ---------------------------------------------------------------------------
const SoundTrack: React.FC = () => {
  const C = CUTS;
  const start4 = C[7];
  return (
    <>
      <Audio src={staticFile("voice/cher-ami.mp3")} volume={1} />
      <Audio src={staticFile("sfx/roomtone.wav")} volume={0.1} loop />
      {/* hook */}
      <Sfx name="ca-coo" at={0} vol={0.35} len={20} />
      <Sfx name="whoosh" at={C[1]} vol={0.3} />
      <Sfx name="boom" at={C[2]} vol={0.3} len={30} />
      <Sfx name="impact" at={C[2]} vol={0.2} />
      <Sfx name="whoosh" at={C[3]} vol={0.3} />
      <Sfx name="ca-flap" at={C[3]} vol={0.3} len={40} />
      {/* the trap */}
      <Sfx name="whoosh" at={C[4]} vol={0.2} />
      {[6, 16, 26].map((k) => <Sfx key={k} name="step" at={C[5] + k} vol={0.25} len={8} />)}
      <Sfx name="pop" at={cue("five")} vol={0.3} />
      <Sfx name="rumble" at={cue("surrounded")} vol={0.3} len={40} />
      {/* shells */}
      <Sfx name="ca-whistle" at={start4 - 30} vol={0.18} len={40} />
      {[6, 20, 32].map((k) => <Sfx key={k} name="boom" at={start4 + k} vol={0.16} len={30} />)}
      <Sfx name="impact" at={cue("American", start4)} vol={0.18} />
      {/* note and birds */}
      <Sfx name="ca-coo" at={C[8] + 4} vol={0.3} len={33} />
      <Sfx name="pop" at={cue("two")} vol={0.35} />
      <Sfx name="scribble" at={C[9] + 4} vol={0.3} len={C[10] - C[9] - 4} />
      <Sfx name="scribble" at={C[10]} vol={0.25} len={C[11] - C[10]} />
      <Sfx name="shimmer" at={cue("stop") + 4} vol={0.25} />
      <Sfx name="ca-flap" at={cue("free.") - 6} vol={0.4} len={36} />
      <Sfx name="whoosh" at={cue("Gone.")} vol={0.3} />
      <Sfx name="pop" at={C[12] + 2} vol={0.35} />
      <Sfx name="shimmer" at={cue("Cher")} vol={0.3} />
      <Sfx name="ca-coo" at={cue("Cher") + 10} vol={0.3} len={33} />
      {/* the flight */}
      <Sfx name="shimmer" at={C[13]} vol={0.25} />
      <Sfx name="pop" at={C[13] + 6} vol={0.35} />
      <Sfx name="ca-flap" at={C[14]} vol={0.35} len={36} />
      <Sfx name="creak" at={cue("tree.")} vol={0.25} />
      {[4, 12, 20, 28].map((k) => <Sfx key={k} name="step" at={C[15] + k} vol={0.2} len={8} rate={1.3} />)}
      <Sfx name="ca-flap" at={cue("off!") - 4} vol={0.45} len={36} />
      <Sfx name="whoosh" at={cue("off!") - 4} vol={0.35} />
      {[4, 14, 24].map((k) => <Sfx key={k} name="ca-shot" at={C[16] + k} vol={0.4} len={18} />)}
      <Sfx name="ca-shot" at={cue("hit.") - 2} vol={0.5} len={18} />
      <Sfx name="impact" at={cue("hit.")} vol={0.3} />
      <Sfx name="whoosh" at={cue("climbs", C[17])} vol={0.3} />
      <Sfx name="ca-flap" at={cue("climbs", C[17])} vol={0.4} len={36} />
      {[C[18], C[19], C[20]].map((c) => (
        <React.Fragment key={c}>
          <Sfx name="whoosh" at={c} vol={0.3} />
          <Sfx name="pop" at={c + 1} vol={0.35} />
        </React.Fragment>
      ))}
      <Sfx name="impact" at={C[21] + 10} vol={0.15} />
      <Sfx name="pop" at={C[21] + 12} vol={0.22} />
      <Sfx name="heartbeat" at={C[22]} vol={0.25} len={C[23] - C[22]} />
      {/* twist and end */}
      <Sfx name="gong" at={C[23]} vol={0.15} />
      {Array.from({ length: 5 }, (_, i) => <Sfx key={i} name="tick" at={C[24] + i * 18} vol={0.2} len={6} />)}
      {Array.from({ length: 8 }, (_, i) => <Sfx key={`w${i}`} name="step" at={C[25] + 4 + i * 11} vol={0.2} len={8} rate={0.9} />)}
      <Sfx name="impact" at={C[26]} vol={0.2} />
      {Array.from({ length: 7 }, (_, i) => <Sfx key={`ty${i}`} name="type" at={C[26] + i * 3} vol={0.35} len={6} />)}
      <Sfx name="shimmer" at={C[26] + 24} vol={0.3} />
      <Sfx name="ca-coo" at={C[26] + 50} vol={0.3} len={33} />
    </>
  );
};

/** The wind bed plays only during the flight. */
const FlightWind: React.FC = () => (
  <Sequence from={cue("off!") - 4} durationInFrames={cue("He makes") + 10 - (cue("off!") - 4)} layout="none">
    <Audio src={staticFile("sfx/ca-wind.wav")} volume={0.18} loop />
  </Sequence>
);

export const CherAmi: React.FC = () => (
  <UiContext.Provider value={MEMPHIS_UI}>
    <AbsoluteFill style={{ background: M.night }}>
      {SHOTS.map((Shot, i) => (
        <Sequence key={i} from={CUTS[i]} durationInFrames={CUTS[i + 1] - CUTS[i]}>
          <Shot start={CUTS[i]} />
        </Sequence>
      ))}
      <Counter />
      <Captions words={WORDS} y={CAPTION_Y} hideAfterMs={(cue("So did") / 30) * 1000 - 50} />
      <SoundTrack />
      <FlightWind />
    </AbsoluteFill>
  </UiContext.Provider>
);
