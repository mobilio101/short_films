import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Character, Pose } from "../../components/Character";
import { UiContext, clamp01, lerp, smooth } from "../../components/theme";
import { BUNGEE, Captions, Label, LightRings, M, MEMPHIS_UI, OFFSET, SAFE, SW, SH, WARM, skin } from "../../components/memphis";
import { Flash, GROUND, Sfx, SpeedLines, STROKE, Stage, makeCues, useLocal } from "../../components/shortkit";
import { INK_MAIN, INK_SIDE, InkDrop } from "../../components/mascot";
import { WORDS } from "./words";

export const DANCING_PLAGUE_DURATION = 1800;
const CAPTION_Y = 1500;
const LABEL_X = (SAFE.left + SW - SAFE.right) / 2;
const LABEL_Y = 330;
const WHITE = "#FFFFFF";
/** Background marks, kept clear of the counter (top left), labels and captions. */
const SPOTS = [
  { x: 960, y: 620, kind: "ring", color: M.ink },
  { x: 120, y: 760, kind: "squiggle", color: M.pink },
  { x: 940, y: 1040, kind: "grid", color: M.pink },
];

const { cue } = makeCues(WORDS);
const CUTS = [
  0,
  22,
  44,
  66,
  cue("Strasbourg"),
  cue("A woman"),
  cue("No music"),
  cue("Day one"),
  cue("Her neighbours"),
  cue("Three dozen"),
  cue("The city"),
  cue("Their diagnosis"),
  cue("The cure"),
  cue("More dancing"),
  cue("So the"),
  cue("Even pays"),
  cue("It only"),
  cue("By August"),
  cue("Some collapse"),
  cue("Finally"),
  cue("The dancers"),
  cue("in red"),
  cue("In September"),
  cue("Why did"),
  cue("But we"),
  cue("Hire a"),
  DANCING_PLAGUE_DURATION,
];
type ShotProps = { start: number };
const at = (start: number, phrase: string) => cue(phrase, start) - start;
const snap = (f: number, t: number) => (f < t ? 1 : 1 + 0.14 * Math.exp(-(f - t) / 4) * Math.cos((f - t) * 0.9));
const push = (f: number, dur: number, s0 = 1, s1 = 1.12) => lerp(s0, s1, smooth(f / dur));

// ---------------------------------------------------------------------------
// Cast
// ---------------------------------------------------------------------------
/** Troffea's headscarf: a white band over the head, the drop tip poking out, a knot on the side. */
const Headscarf = (
  <g>
    <path d="M-90,-14 C-86,-70 -44,-100 0,-102 C44,-100 86,-70 90,-14 L74,-6 C68,-54 38,-78 0,-80 C-38,-78 -68,-54 -74,-6 Z" fill={WHITE} {...STROKE} strokeWidth={5} />
    <path d="M84,-30 L118,-44 L112,-12 Z M84,-30 L120,-6 L96,8 Z" fill={WHITE} stroke={M.ink} strokeWidth={5} strokeLinejoin="round" />
  </g>
);
/** Her apron; it tears a little more as the days pass (0 = new, 3 = ragged). */
const Apron = (tear = 0) => {
  const bottom = [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const x = 40 - i * 13.3;
    const notch = i % 2 && i / 2 <= tear ? 16 + i * 2 : 0;
    return `L${x.toFixed(1)},${132 - notch}`;
  });
  return (
    <g>
      <path d={`M-26,56 L26,56 L40,132 ${bottom.join(" ")} Z`} fill={WHITE} stroke={M.ink} strokeWidth={5} strokeLinejoin="round" />
      <line x1={-44} y1={74} x2={44} y2={74} stroke={M.ink} strokeWidth={6} />
    </g>
  );
};
const TROFFEA = { ...INK_MAIN, skin: skin(M.pink), hat: Headscarf };
const TOWN = (i: number) => ({ ...INK_SIDE, skin: skin(i % 3 === 2 ? M.lilac : M.cream) });
/** Councillor's chain of office. */
const Chain = (
  <g>
    <path d="M-38,4 Q0,70 38,4" fill="none" stroke={M.ink} strokeWidth={9} strokeDasharray="2 10" strokeLinecap="round" />
    <circle cx={0} cy={50} r={14} fill={M.pink} stroke={M.ink} strokeWidth={4} />
  </g>
);
/** Doctor's long dark robe with a white collar. */
const Robe = (
  <g>
    <path d="M-44,8 L44,8 L70,150 L-70,150 Z" fill={M.ink} />
    <path d="M-30,6 Q0,30 30,6 L22,0 L-22,0 Z" fill={WHITE} stroke={M.ink} strokeWidth={4} />
  </g>
);
const DOCTOR = { ...INK_SIDE, skin: skin(M.cream), chest: Robe };
const COUNCIL = { ...INK_SIDE, skin: skin(M.cream), chest: Chain };
const MUSICIAN = { ...INK_SIDE, skin: skin(M.lilac) };

/** A dance that looks wrong: big jerky limbs, a lost face. `e` = energy (1 fresh, 0.4 exhausted). */
const dance = (f: number, seed: number, e = 1): Pose => {
  const t = f * 0.3 + seed * 1.7;
  const jerk = Math.sin(t * 2.3 + seed) > 0.7 ? 12 : 0;
  return {
    walk: 0.95 * e,
    walkPhase: t,
    jump: Math.max(0, Math.sin(t)) * 26 * e,
    lean: Math.sin(t * 0.5) * 14 * e + jerk * 0.4,
    headTilt: Math.sin(t * 0.5 + 1) * 12 * e,
    hands: {
      l: [-120 - 30 * Math.sin(t), -300 - 150 * e * (0.5 + 0.5 * Math.sin(t + 1))],
      r: [120 + 30 * Math.cos(t), -300 - 150 * e * (0.5 + 0.5 * Math.cos(t * 0.9))],
    },
    eyes: "wide",
    mouth: -0.3,
    brow: 0.7,
    sweat: e < 0.8 ? 1 : 0,
  };
};

// ---------------------------------------------------------------------------
// Sets and props
// ---------------------------------------------------------------------------
/** Cobblestone street instead of the checker strip. */
const Cobbles: React.FC<{ y?: number; big?: number }> = ({ y = GROUND, big = 1 }) => (
  <g>
    <rect x={-200} y={y} width={SW + 400} height={SH - y + 400} fill={M.floor} />
    {Array.from({ length: 3 }, (_, row) =>
      Array.from({ length: Math.ceil(SW / (70 * big)) + 2 }, (_, i) => (
        <rect key={`${row}-${i}`} x={-40 + i * 70 * big + (row % 2) * 35 * big} y={y + 8 + row * 34 * big} width={58 * big} height={26 * big} rx={12 * big} fill={(i + row) % 3 ? M.cream : M.lilac} stroke={M.ink} strokeWidth={4} />
      )),
    )}
    <line x1={-200} y1={y} x2={SW + 200} y2={y} stroke={M.ink} strokeWidth={6} />
  </g>
);
/** A half-timbered house front. */
const House: React.FC<{ x: number; w: number; h: number; door?: number; windows?: boolean }> = ({ x, w, h, door, windows = true }) => (
  <g>
    <path d={`M${x - 14},${GROUND - h} L${x + w / 2},${GROUND - h - w * 0.55} L${x + w + 14},${GROUND - h} Z`} fill={M.lilac} {...STROKE} />
    <rect x={x} y={GROUND - h} width={w} height={h} fill={WHITE} {...STROKE} />
    <line x1={x} y1={GROUND - h * 0.5} x2={x + w} y2={GROUND - h * 0.5} stroke={M.ink} strokeWidth={9} />
    <line x1={x + w * 0.5} y1={GROUND - h} x2={x + w * 0.5} y2={GROUND - h * 0.5} stroke={M.ink} strokeWidth={9} />
    <path d={`M${x},${GROUND - h} L${x + w * 0.5},${GROUND - h * 0.5} M${x + w},${GROUND - h} L${x + w * 0.5},${GROUND - h * 0.5}`} stroke={M.ink} strokeWidth={7} />
    {windows &&
      [0.18, 0.62].map((k) => <rect key={k} x={x + w * k} y={GROUND - h * 0.42} width={w * 0.2} height={h * 0.16} fill={M.ink} />)}
    {door !== undefined && (
      <g>
        <rect x={x + w * 0.36} y={GROUND - 260} width={w * 0.28} height={260} fill={M.ink} />
        <rect x={x + w * 0.36} y={GROUND - 260} width={w * 0.28 * (1 - door)} height={260} fill={M.lilac} stroke={M.ink} strokeWidth={5} />
      </g>
    )}
  </g>
);
/** The cathedral spire, far behind the roofs. */
const Spire: React.FC<{ x: number; y?: number; s?: number }> = ({ x, y = GROUND - 380, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-70} y={-420} width={140} height={420} fill={M.lilac} {...STROKE} />
    <path d="M-50,-420 L0,-720 L50,-420 Z" fill={M.lilac} {...STROKE} />
    <rect x={-22} y={-360} width={44} height={110} rx={22} fill={M.ink} />
    <circle cx={0} cy={-170} r={36} fill={WHITE} {...STROKE} />
  </g>
);
const Sun: React.FC<{ x: number; y: number; on?: number }> = ({ x, y, on = 1 }) => (
  <g opacity={on}>
    <LightRings x={x} y={y} radii={[330, 240, 160]} colors={WARM} />
    <circle cx={x} cy={y} r={78} fill={WHITE} stroke={M.ink} strokeWidth={6} />
  </g>
);
const Street: React.FC<{ door?: number }> = ({ door }) => (
  <g>
    <Spire x={760} />
    <House x={-40} w={300} h={560} />
    <House x={290} w={330} h={620} door={door} />
    <House x={650} w={300} h={520} />
    <House x={980} w={260} h={600} />
  </g>
);
const Shoe: React.FC<{ x: number; y: number; s?: number; r?: number; color?: string; cross?: boolean }> = ({ x, y, s = 1, r = 0, color = M.pink, cross }) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <path d="M-110,0 L-110,-60 Q-104,-80 -70,-78 L-20,-70 Q40,-50 120,-12 Q130,0 110,4 Z" fill={color} {...STROKE} />
    <line x1={-110} y1={-8} x2={112} y2={-8} stroke={M.ink} strokeWidth={6} />
    {cross && <path d="M-14,-52 H54 M20,-74 V-22" stroke={WHITE} strokeWidth={13} strokeLinecap="round" />}
  </g>
);
const Drum: React.FC<{ x: number; y: number; s?: number; hit?: number }> = ({ x, y, s = 1, hit = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-90} y={-60} width={180} height={120} fill={WHITE} {...STROKE} />
    <path d="M-90,-50 L-45,50 L0,-50 L45,50 L90,-50" fill="none" stroke={M.pink} strokeWidth={8} />
    <ellipse cx={0} cy={-60} rx={90} ry={24} fill={WHITE} {...STROKE} />
    <g transform={`rotate(${-30 + hit * 30} 120 -150)`}>
      <line x1={120} y1={-150} x2={10} y2={-70} stroke={M.ink} strokeWidth={12} strokeLinecap="round" />
      <circle cx={10} cy={-70} r={14} fill={M.ink} />
    </g>
  </g>
);
const Pipe: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 20 }) => (
  <g transform={`translate(${x},${y}) rotate(${r})`}>
    <rect x={0} y={-8} width={130} height={16} rx={6} fill={WHITE} stroke={M.ink} strokeWidth={5} />
    {[40, 65, 90].map((h) => <circle key={h} cx={h} cy={0} r={3.5} fill={M.ink} />)}
  </g>
);
const Horn: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = -10 }) => (
  <g transform={`translate(${x},${y}) rotate(${r})`}>
    <path d="M0,-6 L110,-14 L150,-46 L150,40 L110,10 L0,6 Z" fill={WHITE} {...STROKE} strokeWidth={5} />
  </g>
);
/** Little bouncing music notes (only while the band plays). */
const Notes: React.FC<{ x: number; y: number; f: number; n?: number }> = ({ x, y, f, n = 4 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const k = ((f + i * 12) % 48) / 48;
      return (
        <g key={i} transform={`translate(${x + i * 70 + Math.sin(k * 6 + i) * 20},${y - k * 160})`} opacity={1 - k}>
          <ellipse cx={0} cy={0} rx={18} ry={13} fill={M.ink} transform="rotate(-20)" />
          <line x1={15} y1={-4} x2={15} y2={-62} stroke={M.ink} strokeWidth={6} />
          <path d="M15,-62 Q38,-50 34,-30" stroke={M.ink} strokeWidth={6} fill="none" />
        </g>
      );
    })}
  </g>
);
/** Mascot on a white badge, placed in screen space (bottom-left, clear of captions). */
const MascotBadge: React.FC<{ x?: number; y?: number; s?: number; mood: "happy" | "shock" | "cheer" | "sad" }> = ({ x = 190, y = 1250, s = 0.8, mood }) => (
  <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, filter: OFFSET }}>
    <circle cx={x} cy={y - 20} r={120 * (s / 0.8)} fill={WHITE} stroke={M.ink} strokeWidth={6} />
    <InkDrop x={x} y={y + 55 * (s / 0.8)} s={s} mood={mood} />
  </svg>
);

/** Top-left counter: DAY 1 → 4 → 7, then a spin through the summer, AUGUST, SEPTEMBER. */
const Counter: React.FC = () => {
  const f = useCurrentFrame();
  if (f < cue("Day one") || f >= cue("Why did")) return null;
  let text = "DAY 1";
  if (f >= cue("four")) text = "DAY 4";
  if (f >= cue("seven")) text = "DAY 7";
  if (f >= cue("Her neighbours")) text = "DAY 8";
  if (f >= cue("It only")) {
    const a = cue("It only");
    const b = cue("By August");
    text = `DAY ${Math.round(lerp(8, 19, smooth((f - a) / (b - a))))}`;
  }
  if (f >= cue("By August")) text = "AUGUST";
  if (f >= cue("In September")) text = "SEPTEMBER";
  const changes = [cue("Day one"), cue("four"), cue("seven"), cue("By August"), cue("In September")];
  const last = Math.max(...changes.filter((c) => c <= f));
  const bump = snap(f, last);
  return (
    <div style={{ position: "absolute", left: SAFE.left + 10, top: 210, fontFamily: BUNGEE, fontSize: 46, color: WHITE, background: M.ink, border: `5px solid ${M.ink}`, boxShadow: `8px 8px 0 ${M.pink}`, padding: "4px 16px", transform: `scale(${bump})`, transformOrigin: "left center" }}>
      {text}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Shots
// ---------------------------------------------------------------------------
// 1a. Hook: push in on two red feet tapping on cobbles.
const Shot1a: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  return (
    <AbsoluteFill>
      <Stage moon={false} floor={false} spots={false} cam={{ s: push(f, dur, 3.0, 3.5), x: 540, y: 1110 }} back={<Cobbles />}>
        <Character x={540} y={GROUND} scale={1} {...TROFFEA} {...dance(f + 10, 0)} chest={Apron(0)} />
      </Stage>
      <Label text="?" x={LABEL_X} y={LABEL_Y} from={4} to={9999} size={80} />
    </AbsoluteFill>
  );
};
// 1b. Hook: her blank, lost face.
const Shot1b: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  return (
    <AbsoluteFill>
      <Stage moon={false} floor={false} spots={false} cam={{ s: push(f, dur, 2.0, 2.4), x: 540, y: 860 }} back={<><LightRings x={540} y={860} radii={[300, 220, 150]} colors={WARM} /><Cobbles /></>}>
        <Character x={540} y={GROUND} scale={1} {...TROFFEA} {...dance(f + 30, 0, 0.6)} chest={Apron(0)} eyes="wide" mouth={-0.2} brow={1} />
      </Stage>
      <Label text="?" x={LABEL_X} y={LABEL_Y} from={-20} to={9999} size={80} />
    </AbsoluteFill>
  );
};
// 1c. Hook: hard cut to a drum being struck.
const Shot1c: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  const hit = f < 3 ? 1 - f / 3 : 0;
  return (
    <AbsoluteFill>
      <Stage moon={false} floor={false} spots={false} cam={{ s: push(f, dur, 1.3, 1.6), x: 540, y: 860 }}>
        <LightRings x={540} y={860} radii={[420, 320, 220]} colors={WARM} />
        <Drum x={540} y={900} s={1.8 * (1 + hit * 0.05)} hit={hit} />
      </Stage>
      <SpeedLines at={0} />
      <Flash at={0} />
      <Label text="?" x={LABEL_X} y={LABEL_Y} from={-20} to={9999} size={80} />
    </AbsoluteFill>
  );
};
// 1d. Hook: the mascot, eyes darting at a dancing silhouette.
const Shot1d: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  return (
    <AbsoluteFill>
      <Stage moon={false} floor={false} spots={false} cam={{ s: push(f, dur, 1.0, 1.12), x: 540, y: 900 }} back={<Cobbles />}>
        <Sun x={760} y={560} />
        <Character x={720} y={GROUND} scale={0.95} {...TROFFEA} {...dance(f + 50, 0)} chest={Apron(0)} />
      </Stage>
      <MascotBadge mood="shock" />
      <Label text="?" x={LABEL_X} y={LABEL_Y} from={-20} to={9999} size={80} />
    </AbsoluteFill>
  );
};

// 2. "Strasbourg, July 1518."
const Shot2: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  return (
    <AbsoluteFill>
      <Stage spots={SPOTS} moon={false} floor={false} cam={{ s: push(f, dur, 1.0, 1.06), x: 540, y: 900 }} back={<><Sun x={300} y={420} /><Cobbles /></>}>
        <Street door={0} />
        {[0, 1].map((i) => (
          <Character key={i} x={lerp(i ? 1100 : -60, i ? 820 : 160, f / dur)} y={GROUND} scale={0.55} {...TOWN(i + 1)} walk={1} walkPhase={f * 0.35 + i} look={i ? -12 : 12} seed={i} />
        ))}
      </Stage>
      <Label text="STRASBOURG · JULY 1518" x={LABEL_X} y={LABEL_Y} from={2} to={9999} size={52} />
    </AbsoluteFill>
  );
};

// 3. "A woman named Frau Troffea steps into the street and starts to dance."
const Shot3: React.FC<ShotProps> = ({ start }) => {
  const { f, dur } = useLocal();
  const tDance = at(start, "dance.");
  const door = smooth(f / 14);
  const walkT = clamp01((f - 10) / 40);
  const x = lerp(455, 540, smooth(walkT));
  const startle = f >= tDance - 8 && f < tDance;
  const pose: Pose = f >= tDance ? dance(f - tDance, 0) : startle ? { eyes: "wide", browRaise: 0.8, mouthShape: "o", fx: "shock" } : { walk: walkT < 1 ? 1 : 0, walkPhase: f * 0.35, mouth: 0.3 };
  return (
    <AbsoluteFill>
      <Stage spots={SPOTS} moon={false} floor={false} cam={{ s: push(f, dur, 1.15, 1.35), x: 540, y: 880 }} back={<><Sun x={300} y={420} /><Cobbles /></>}>
        <Street door={door} />
        <Character x={x} y={GROUND} scale={0.9} {...TROFFEA} {...pose} chest={Apron(0)} squash={snap(f, tDance)} />
      </Stage>
      <Label text="FRAU TROFFEA" x={LABEL_X} y={LABEL_Y} from={at(start, "Frau")} to={9999} size={56} />
    </AbsoluteFill>
  );
};

// 3b. "No music. She doesn't stop." Silent close-up of her feet on the cobbles.
const Shot3b: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  return (
    <AbsoluteFill>
      <Stage moon={false} floor={false} spots={false} cam={{ s: push(f, dur, 1.5, 1.75), x: 540, y: 960 }} back={<Cobbles />}>
        <Character x={540} y={GROUND} scale={1} {...TROFFEA} {...dance(f + 80, 0, 0.9)} chest={Apron(0)} />
      </Stage>
      <Label text="NO MUSIC" x={LABEL_X} y={LABEL_Y} from={2} to={9999} size={56} color={WHITE} />
    </AbsoluteFill>
  );
};

// 4. "Day one. Day four. Day seven." Sun and moon swap; the apron tears; she sags but keeps moving.
const Shot4: React.FC<ShotProps> = ({ start }) => {
  const { f } = useLocal();
  const t4 = at(start, "four");
  const t7 = at(start, "seven");
  const stage = f >= t7 ? 2 : f >= t4 ? 1 : 0;
  const night = stage === 1;
  const e = [1, 0.7, 0.45][stage];
  return (
    <AbsoluteFill>
      <Stage spots={SPOTS} moon={night ? { x: 780, y: 470 } : false} floor={false} back={<>{!night && <Sun x={stage ? 300 : 780} y={460} />}<Cobbles /></>}>
        <Street />
        <Character x={540} y={GROUND} scale={0.9} {...TROFFEA} {...dance(f, 0, e)} chest={Apron(stage + 1)} brow={0.6 + stage * 0.2} kneel={stage * 0.12} squash={snap(f, stage === 2 ? t7 : stage ? t4 : 0)} />
      </Stage>
    </AbsoluteFill>
  );
};

// 5. "Her neighbours stare. Then they join her."
const WINDOWS: [number, number][] = [[40, 640], [380, 580], [710, 690]];
const Shot5: React.FC<ShotProps> = ({ start }) => {
  const { f, pop } = useLocal();
  const tJoin = at(start, "join");
  return (
    <AbsoluteFill>
      <Stage spots={SPOTS} moon={false} floor={false} back={<><Sun x={760} y={380} /><Cobbles /></>}>
        <Street />
        {WINDOWS.map(([wx, wy], i) => {
          const p = pop(3 + i * 4);
          return (
            <g key={i}>
              <defs>
                <clipPath id={`dp-win-${i}`}>
                  <rect x={wx} y={wy} width={200} height={170} />
                </clipPath>
              </defs>
              <rect x={wx} y={wy} width={200} height={170} fill={M.ink} />
              <g clipPath={`url(#dp-win-${i})`}>
                <Character x={wx + 100} y={wy + 170 + 300 * (1 - p) + 160} scale={0.75} {...TOWN(i)} eyes="wide" mouthShape="o" browRaise={1} fx="shock" look={i === 2 ? -14 : 14} seed={i} />
              </g>
              <rect x={wx} y={wy} width={200} height={170} fill="none" {...STROKE} strokeWidth={10} />
            </g>
          );
        })}
        <Character x={460} y={GROUND} scale={0.8} {...TROFFEA} {...dance(f + 200, 0, 0.6)} chest={Apron(3)} />
        <Character
          x={790}
          y={GROUND}
          scale={0.75}
          {...TOWN(0)}
          seed={4}
          {...(f >= tJoin ? dance(f - tJoin, 2) : { eyes: "wide" as const, brow: 1, mouthShape: "wobble" as const, look: -14, shake: f > tJoin - 20 ? 4 : 0 })}
          squash={snap(f, tJoin)}
        />
      </Stage>
    </AbsoluteFill>
  );
};

// 6. "Three dozen people, twisting in the summer heat, and none of them can stop." Pull-out on a full street.
const CROWD = Array.from({ length: 34 }, (_, i) => ({ x: 70 + (i % 9) * 120 + (Math.floor(i / 9) % 2) * 55, row: Math.floor(i / 9) }));
const Crowd: React.FC<{ f: number; n?: number; e?: number; skipCentre?: boolean }> = ({ f, n = 34, e = 1, skipCentre }) => (
  <g>
    {CROWD.slice(0, n)
      .map((c, i) => ({ ...c, i }))
      .sort((a, b) => a.row - b.row)
      .map(({ x, row, i }) =>
        skipCentre && row === 3 && Math.abs(x - 540) < 80 ? null : (
          <Character key={i} x={x} y={GROUND - 120 + row * 60} scale={0.34 + row * 0.04} {...TOWN(i)} {...dance(f, i * 1.3, e)} seed={i} />
        ),
      )}
  </g>
);
const Shot6: React.FC<ShotProps> = ({ start }) => {
  const { f, dur } = useLocal();
  const tHeat = at(start, "summer heat");
  return (
    <AbsoluteFill>
      <Stage spots={SPOTS} moon={false} floor={false} cam={{ s: lerp(1.6, 1.0, smooth(f / 40)), x: 540, y: lerp(980, 900, smooth(f / 40)) }} back={<><Sun x={540} y={430} on={1} /><Cobbles /></>}>
        {f >= tHeat && <LightRings x={540} y={430} radii={[620, 500]} colors={[M.warm[0], M.warm[1]]} on={clamp01((f - tHeat) / 10)} />}
        <Street />
        <Crowd f={f} skipCentre />
        <Character x={540} y={GROUND + 60} scale={0.5} {...TROFFEA} {...dance(f, 0, 0.5)} chest={Apron(3)} />
      </Stage>
      <Label text="30+ DANCERS" x={LABEL_X} y={LABEL_Y} from={4} to={dur + 10} size={64} />
    </AbsoluteFill>
  );
};

// 7a. "The city council calls in the doctors." Council room; the doctors stride in.
const Room: React.FC<{ children: React.ReactNode; cam?: { s: number; x: number; y: number } }> = ({ children, cam }) => (
  <Stage spots={SPOTS} moon={false} cam={cam}>
    <rect x={720} y={420} width={220} height={300} fill={WHITE} {...STROKE} />
    <line x1={830} y1={420} x2={830} y2={720} stroke={M.ink} strokeWidth={8} />
    <line x1={720} y1={570} x2={940} y2={570} stroke={M.ink} strokeWidth={8} />
    {children}
  </Stage>
);
const Shot7: React.FC<ShotProps> = () => {
  const { f } = useLocal();
  const walkIn = clamp01(f / 40);
  return (
    <AbsoluteFill>
      <Room>
        <rect x={60} y={GROUND - 380} width={180} height={380} fill={M.ink} />
        <Character x={230} y={GROUND} scale={0.85} {...COUNCIL} eyes="wide" brow={1} sweat={1} hands={{ r: [200, -300] }} look={14} />
        {[0, 1].map((i) => (
          <Character key={i} x={lerp(120 + i * 0, 600 + i * 230, smooth(walkIn - i * 0.15))} y={GROUND} scale={0.85} {...DOCTOR} walk={walkIn < 1 ? 1 : 0} walkPhase={f * 0.3 + i} brow={-0.4} mouth={0.5} eyes={walkIn >= 1 ? "closed" : "dot"} look={walkIn >= 1 ? -14 : 14} seed={i + 3} />
        ))}
      </Room>
      <Label text="THE COUNCIL" x={LABEL_X} y={LABEL_Y} from={2} to={9999} size={52} color={WHITE} />
    </AbsoluteFill>
  );
};
// 7b. "Their diagnosis? Hot blood." A flask held high; a red bar climbs the parchment.
const Flask: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-14} y={-110} width={28} height={60} fill={WHITE} {...STROKE} strokeWidth={5} />
    <circle cx={0} cy={0} r={56} fill={WHITE} {...STROKE} />
    <path d="M-50,10 A50,50 0 0 0 50,10 Z" fill={M.lilac} />
  </g>
);
const Shot7b: React.FC<ShotProps> = ({ start }) => {
  const { f, dur } = useLocal();
  const tHot = at(start, "Hot");
  const rise = smooth((f - tHot + 6) / 18);
  return (
    <AbsoluteFill>
      <Room cam={{ s: push(f, dur, 1.1, 1.25), x: 540, y: 860 }}>
        <g transform="translate(760,760)">
          <rect x={-130} y={-330} width={260} height={480} fill={WHITE} {...STROKE} />
          <rect x={-30} y={-290} width={60} height={360} rx={30} fill={WHITE} {...STROKE} />
          <rect x={-18} y={70 - 340 * rise} width={36} height={340 * rise} fill={M.pink} />
          <circle cx={0} cy={100} r={50} fill={M.pink} {...STROKE} />
          {[0, 1, 2, 3].map((k) => <line key={k} x1={40} y1={-250 + k * 80} x2={80} y2={-250 + k * 80} stroke={M.ink} strokeWidth={6} />)}
        </g>
        <Character x={330} y={GROUND} scale={0.9} {...DOCTOR} brow={-0.5} mouth={0.4} eyes={f >= tHot ? "closed" : "dot"} hands={{ r: [150, -460], l: [-80, -260] }} look={12} squash={snap(f, tHot)} />
        <Flask x={330 + 150 * 0.9} y={GROUND - 460 * 0.9 - 20} s={1} />
      </Room>
      <Label text="HOT BLOOD" x={LABEL_X} y={LABEL_Y} from={tHot} to={9999} size={64} />
    </AbsoluteFill>
  );
};
// 8a. "The cure?" The doctor nods wisely.
const Shot8a: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  const nod = Math.sin(f / 4) * 8;
  return (
    <AbsoluteFill>
      <Room cam={{ s: push(f, dur, 1.6, 1.8), x: 540, y: 820 }}>
        <Character x={540} y={GROUND} scale={0.95} {...DOCTOR} eyes="closed" mouth={0.8} brow={-0.4} headTilt={nod} hands={{ r: [110, -380] }} look={0} fx="sparkle" />
      </Room>
    </AbsoluteFill>
  );
};
// 8b. "More dancing." Hard cut: the mascot's jaw drops.
const Shot8b: React.FC<ShotProps> = () => {
  const { f } = useLocal();
  return (
    <AbsoluteFill style={{ background: M.night }}>
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
        <LightRings x={540} y={860} radii={[520, 400, 290]} colors={WARM} dots={{ r: 380, color: M.pink }} />
      </svg>
      <MascotBadge x={540} y={980} s={lerp(1.6, 1.9, smooth(f / 30))} mood="shock" />
      <Label text="MORE DANCING?!" x={LABEL_X} y={LABEL_Y + 40} from={2} to={9999} size={66} />
    </AbsoluteFill>
  );
};

// 9. "So the council builds a stage. Hires musicians." Hammer knocks; the band climbs up and plays.
const STAGE_Y = GROUND - 140;
const Band: React.FC<{ f: number; y: number; x0?: number; gap?: number; s?: number; loud?: boolean }> = ({ f, y, x0 = 320, gap = 230, s = 0.7, loud }) => {
  const beat = (f % 11) / 11;
  const hit = beat < 0.3 ? 1 - beat / 0.3 : 0;
  const mood: Pose = loud ? { eyes: "squint", mouthShape: "shout", mouthOpen: 0.8, browRaise: 0.6 } : { eyes: "closed", mouth: 0.9, brow: -0.3 };
  const bob = Math.abs(Math.sin(f / 5)) * 10;
  return (
    <g>
      <Character x={x0} y={y} scale={s} {...MUSICIAN} {...mood} hands={{ r: [110, -330], l: [70, -320] }} look={10} jump={bob} seed={1} />
      <Pipe x={x0 + 20 * s} y={y - 330 * s - bob} r={20} />
      <Character x={x0 + gap} y={y} scale={s} {...MUSICIAN} {...mood} hands={{ r: [110, -230 + hit * 60], l: [-110, -230] }} look={0} jump={bob * 0.5} seed={2} />
      <Drum x={x0 + gap} y={y - 70 * s} s={s * 0.8} hit={hit} />
      <Character x={x0 + gap * 2} y={y} scale={s} {...MUSICIAN} {...mood} hands={{ r: [100, -320], l: [40, -300] }} look={10} jump={bob} seed={3} />
      <Horn x={x0 + gap * 2 + 30 * s} y={y - 330 * s - bob} r={-12} />
    </g>
  );
};
const Shot9: React.FC<ShotProps> = ({ start }) => {
  const { f } = useLocal();
  const tHire = at(start, "Hires");
  const hits = [6, 16, 26];
  const planks = hits.filter((h) => f >= h).length;
  const swing = hits.some((h) => f >= h - 4 && f < h) ? -1 : 0;
  const climb = smooth((f - tHire) / 16);
  return (
    <AbsoluteFill>
      <Stage spots={SPOTS} moon={false} floor={false} back={<><Sun x={820} y={420} /><Cobbles /></>}>
        <Spire x={900} y={GROUND - 200} s={0.8} />
        {Array.from({ length: planks }, (_, k) => (
          <rect key={k} x={100 + k * 300} y={STAGE_Y} width={300} height={40} fill={WHITE} {...STROKE} />
        ))}
        {planks === 3 && [130, 540, 950].map((px) => <rect key={px} x={px - 15} y={STAGE_Y + 40} width={30} height={100} fill={M.lilac} {...STROKE} />)}
        {f < tHire ? (
          <g>
            <Character x={280 + planks * 220} y={GROUND} scale={0.7} {...TOWN(1)} eyes="squint" brow={-0.6} mouthShape="teeth" lean={14} hands={{ r: [150, swing ? -420 : -240] }} look={12} />
            <line x1={280 + planks * 220 + 105} y1={GROUND - (swing ? 420 : 240) * 0.7} x2={280 + planks * 220 + 175} y2={GROUND - (swing ? 460 : 200) * 0.7} stroke={M.ink} strokeWidth={12} strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <Band f={f} y={lerp(GROUND, STAGE_Y, climb)} />
            {climb >= 1 && <Notes x={300} y={STAGE_Y - 380} f={f} />}
          </g>
        )}
      </Stage>
      <Label text="THE HORSE MARKET" x={LABEL_X} y={LABEL_Y} from={2} to={9999} size={48} color={WHITE} />
    </AbsoluteFill>
  );
};

// 10. "Even pays dancers to keep them on their feet." Helpers hold tired dancers upright; coins drop.
const Shot10: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  return (
    <AbsoluteFill>
      <Stage spots={SPOTS} moon={false} floor={false} cam={{ s: push(f, dur, 1.0, 1.1), x: 540, y: 880 }} back={<><Sun x={820} y={420} /><Cobbles /></>}>
        <rect x={0} y={STAGE_Y} width={SW} height={40} fill={WHITE} {...STROKE} />
        <Band f={f} y={STAGE_Y} x0={200} gap={170} s={0.45} />
        {[300, 780].map((cx, k) => (
          <g key={k}>
            <Character x={cx - 130} y={GROUND + 120} scale={0.7} {...TOWN(1)} mouth={0.7} brow={-0.4} hands={{ r: [190, -320] }} look={12} seed={k} />
            <Character x={cx + 130} y={GROUND + 120} scale={0.7} {...TOWN(1)} mouth={0.7} brow={-0.4} hands={{ l: [-190, -320] }} look={-12} seed={k + 5} />
            <Character x={cx} y={GROUND + 120} scale={0.7} {...TOWN(0)} {...dance(f, k * 3, 0.35)} eyes="squint" brow={1} sweat={1} mouthShape="wobble" hands={{ l: [-100, -320], r: [100, -320] }} seed={k + 9} />
          </g>
        ))}
        {Array.from({ length: 6 }, (_, i) => {
          const t = ((f + i * 9) % 40) / 40;
          return <ellipse key={i} cx={860 + ((i * 53) % 60) - 30} cy={lerp(520, 650, t)} rx={20} ry={9} fill={WHITE} stroke={M.ink} strokeWidth={4} opacity={t < 0.9 ? 1 : 0} />;
        })}
        <g transform="translate(320,-360)">
          <path d="M490,1030 Q470,1000 505,990 L575,990 Q610,1000 590,1030 Q650,1080 620,1130 Q540,1160 460,1130 Q430,1080 490,1030 Z" fill={M.lilac} {...STROKE} />
          <line x1={495} y1={1030} x2={585} y2={1030} stroke={M.ink} strokeWidth={8} />
        </g>
      </Stage>
      <Label text="PAID TO DANCE" x={LABEL_X} y={LABEL_Y} from={2} to={9999} size={56} />
    </AbsoluteFill>
  );
};

// 11a. "It only gets worse." The crowd grows; everyone sweating.
const Shot11a: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  return (
    <AbsoluteFill>
      <Stage spots={SPOTS} moon={false} floor={false} cam={{ s: push(f, dur, 1.0, 1.15), x: 540, y: 900 }} back={<><Sun x={540} y={430} /><Cobbles /></>}>
        <Street />
        <Crowd f={f} e={0.6} />
      </Stage>
    </AbsoluteFill>
  );
};
// 11b. "By August, dozens, maybe hundreds, are dancing." A city map; red dots spread.
const hash = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const DOTS = Array.from({ length: 90 }, (_, i) => {
  const r = 60 + 280 * Math.sqrt(i / 90) * (0.6 + 0.4 * hash(i));
  const a = hash(i + 500) * Math.PI * 2;
  return { x: Math.max(-340, Math.min(340, Math.cos(a) * r)), y: Math.max(-400, Math.min(400, Math.sin(a) * r * 1.2)) };
});
const Shot11b: React.FC<ShotProps> = ({ start }) => {
  const { f, dur } = useLocal();
  const tDoz = at(start, "dozens");
  const n = Math.floor(lerp(10, 90, smooth(f / (dur - 6))));
  const wob = Math.sin(f / 3) * 4;
  return (
    <AbsoluteFill>
      <Stage spots={SPOTS} moon={false} floor={false} cam={{ s: push(f, dur, 1.0, 1.08), x: 540, y: 820 }}>
        <g transform="translate(540,820) rotate(-2)">
          <rect x={-380} y={-440} width={760} height={880} fill={WHITE} {...STROKE} />
          <path d="M-380,-200 C-200,-260 -120,-420 60,-440 M-380,-200 C-260,40 -160,300 60,440 M60,-440 C180,-300 300,-80 380,-60" fill="none" stroke={M.lilac} strokeWidth={26} />
          {[-260, -130, 0, 130, 260].map((x) => <line key={x} x1={x} y1={-400} x2={x + 40} y2={400} stroke={M.lilac} strokeWidth={6} />)}
          {[-300, -150, 0, 150, 300].map((y) => <line key={y} x1={-340} y1={y} x2={340} y2={y + 30} stroke={M.lilac} strokeWidth={6} />)}
          <path d="M-20,40 L0,-40 L20,40 Z" fill={M.ink} />
          {DOTS.slice(0, n).map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={13} fill={M.pink} stroke={M.ink} strokeWidth={3} />)}
        </g>
      </Stage>
      <Label text="STRASBOURG" x={LABEL_X} y={LABEL_Y} from={2} to={tDoz} size={48} color={WHITE} />
      <div style={{ position: "absolute", left: 0, top: 0, width: SW, transform: `rotate(${wob}deg)` }}>
        <Label text="50? 400?" x={LABEL_X} y={LABEL_Y + 40} from={tDoz} to={9999} size={80} />
      </div>
    </AbsoluteFill>
  );
};

// 12. "Some collapse." The music stops; a single shoe falls onto the cobbles.
const Shot12: React.FC<ShotProps> = () => {
  const { f } = useLocal();
  const fall = smooth(f / 10);
  const bounce = f > 10 && f < 18 ? Math.sin(((f - 10) / 8) * Math.PI) * 20 : 0;
  return (
    <AbsoluteFill>
      <Stage moon={false} floor={false} spots={false} cam={{ s: 1.5, x: 540, y: 1000 }} back={<Cobbles />}>
        <Shoe x={540} y={lerp(700, GROUND, fall) - bounce} s={1.1} r={lerp(-40, 0, fall)} color={WHITE} />
      </Stage>
    </AbsoluteFill>
  );
};

// 13. "Finally, the council flips. No music. No public dancing."
const Shot13: React.FC<ShotProps> = ({ start }) => {
  const { f } = useLocal();
  const tFlip = at(start, "flips");
  const tNoM = at(start, "No music");
  const tNoD = at(start, "No public");
  const cloth = smooth((f - tNoM) / 10);
  const stampPose = (t: number) => (f >= t - 6 && f < t ? -460 : -300);
  return (
    <AbsoluteFill>
      <Room>
        <g transform="translate(680,700) rotate(3)">
          <rect x={-230} y={-260} width={460} height={420} fill={WHITE} {...STROKE} />
          <text x={0} y={-180} textAnchor="middle" fontFamily={BUNGEE} fontSize={46} fill={M.ink}>BY ORDER</text>
          {[0, 1, 2].map((k) => <line key={k} x1={-170} y1={-120 + k * 40} x2={170} y2={-120 + k * 40} stroke={M.lilac} strokeWidth={10} />)}
          {f >= tNoM && (
            <g transform={`rotate(-10) scale(${snap(f, tNoM)})`}>
              <rect x={-190} y={-20} width={380} height={80} fill="none" stroke={M.pink} strokeWidth={10} />
              <text x={0} y={42} textAnchor="middle" fontFamily={BUNGEE} fontSize={54} fill={M.pink}>NO MUSIC</text>
            </g>
          )}
          {f >= tNoD && (
            <g transform={`translate(0,110) rotate(6) scale(${snap(f, tNoD)})`}>
              <rect x={-205} y={-20} width={410} height={80} fill="none" stroke={M.pink} strokeWidth={10} />
              <text x={0} y={42} textAnchor="middle" fontFamily={BUNGEE} fontSize={52} fill={M.pink}>NO DANCING</text>
            </g>
          )}
        </g>
        <Character x={260} y={GROUND} scale={0.85} {...COUNCIL} {...(f >= tFlip ? { eyes: "glare" as const, mouthShape: "teeth" as const, brow: -1, fx: "anger" as const } : { eyes: "dot" as const, brow: 1, sweat: 1 })} hands={{ r: [210, stampPose(f >= tNoD - 6 ? tNoD : tNoM)] }} look={14} squash={snap(f, tFlip)} />
        <Drum x={860} y={GROUND - 60} s={0.8} />
        {f >= tNoM && <path d={`M760,${GROUND - 160 + (1 - cloth) * -200} Q860,${GROUND - 200 + (1 - cloth) * -200} 960,${GROUND - 160 + (1 - cloth) * -200} L980,${GROUND} L740,${GROUND} Z`} fill={M.lilac} {...STROKE} opacity={cloth > 0 ? 1 : 0} />}
      </Room>
    </AbsoluteFill>
  );
};

// 14a. "The dancers are sent to a mountain shrine of Saint Vitus," A line of dancers walks up a hill to a chapel.
const Shot14a: React.FC<ShotProps> = () => {
  const { f } = useLocal();
  const scroll = f * 1.5;
  const hillY = (x: number) => 1250 - x * 0.55;
  return (
    <AbsoluteFill>
      <Stage spots={SPOTS} moon={false} floor={false} back={<Sun x={260} y={420} />}>
        <path d={`M${-200 - scroll * 0.3},1300 Q${300 - scroll * 0.3},700 ${800 - scroll * 0.3},900 T${1600 - scroll * 0.3},800 L1600,2000 L-200,2000 Z`} fill={M.floor} stroke={M.ink} strokeWidth={6} />
        <path d="M-100,1305 L1180,600 L1180,2000 L-100,2000 Z" fill={M.lilac} {...STROKE} />
        <g transform="translate(900,700)">
          <rect x={-90} y={-170} width={180} height={170} fill={WHITE} {...STROKE} />
          <path d="M-110,-170 L0,-260 L110,-170 Z" fill={WHITE} {...STROKE} />
          <path d="M0,-260 V-330 M-26,-306 H26" stroke={M.ink} strokeWidth={10} />
          <rect x={-30} y={-90} width={60} height={90} fill={M.ink} />
        </g>
        {Array.from({ length: 6 }, (_, i) => {
          const x = 80 + i * 110 + ((f * 0.9) % 110);
          return <Character key={i} x={x} y={hillY(x) + 40} scale={0.4} {...TOWN(i)} walk={1} walkPhase={f * 0.3 + i} lean={8} brow={1} eyes="squint" look={14} seed={i} />;
        })}
      </Stage>
      <Label text="SHRINE OF ST. VITUS" x={LABEL_X} y={LABEL_Y} from={2} to={9999} size={50} />
    </AbsoluteFill>
  );
};
// 14b. "in red shoes painted with crosses." Close-up of the shoes.
const Shot14b: React.FC<ShotProps> = ({ start }) => {
  const { f, dur } = useLocal();
  const tCross = at(start, "crosses");
  return (
    <AbsoluteFill>
      <Stage moon={false} floor={false} spots={false} cam={{ s: push(f, dur, 1.2, 1.45), x: 540, y: 1020 }} back={<><LightRings x={540} y={900} radii={[380, 280, 190]} colors={WARM} /><Cobbles big={1.4} /></>}>
        <Shoe x={420} y={GROUND} s={1.2} cross={f >= tCross - 4} />
        <Shoe x={680} y={GROUND} s={1.2} r={-6} cross={f >= tCross - 4} />
      </Stage>
      <Label text="RED SHOES" x={LABEL_X} y={LABEL_Y} from={2} to={9999} size={60} />
    </AbsoluteFill>
  );
};

// 15. "In September, it stops." Troffea's feet stop; she sits and breathes out.
const Shot15: React.FC<ShotProps> = ({ start }) => {
  const { f } = useLocal();
  const tStop = at(start, "stops.");
  const sit = smooth((f - tStop) / 14);
  const pose: Pose = f < tStop ? dance(f + 300, 0, 0.35) : { kneel: sit, eyes: "closed", mouth: 0.4, brow: 0.6, headTilt: 6, hands: { l: [-80, -200], r: [80, -200] } };
  return (
    <AbsoluteFill>
      <Stage spots={SPOTS} moon={false} floor={false} cam={{ s: push(f, 90, 1.0, 1.15), x: 540, y: 900 }} back={<><Sun x={780} y={560} /><Cobbles /></>}>
        <Street />
        <Character x={540} y={GROUND} scale={0.9} {...TROFFEA} {...pose} chest={Apron(3)} squash={snap(f, tStop)} />
      </Stage>
    </AbsoluteFill>
  );
};

// 16. "Why did it start? Five hundred years later, no one knows." Empty street, drifting question marks.
const Shot16: React.FC<ShotProps> = ({ start }) => {
  const { f, dur } = useLocal();
  const t500 = at(start, "Five");
  return (
    <AbsoluteFill>
      <Stage spots={SPOTS} moon={false} floor={false} cam={{ s: lerp(1.25, 1.0, smooth(f / dur)), x: 540, y: 900 }} back={<><Sun x={300} y={460} /><Cobbles /></>}>
        <Street />
        {Array.from({ length: 6 }, (_, i) => {
          const y = 860 - ((f * 2 + i * 70) % 420);
          return (
            <text key={i} x={140 + i * 150} y={y} fontFamily={BUNGEE} fontSize={70 + (i % 3) * 20} fill={i % 2 ? M.pink : M.ink} transform={`rotate(${Math.sin(f / 10 + i) * 14} ${140 + i * 150} ${y})`}>
              ?
            </text>
          );
        })}
        <Character x={540} y={GROUND} scale={0.55} {...TROFFEA} chest={Apron(3)} look={0} eyes="wide" brow={0.6} browRaise={0.6} mouthShape="o" hands={{ r: [70, -330] }} headTilt={8} />
      </Stage>
      <Label text={f >= t500 ? "500 YEARS LATER" : "WHY?"} x={LABEL_X} y={LABEL_Y} from={2} to={9999} size={58} />
    </AbsoluteFill>
  );
};

// 17. "But we do know the worst way to stop a dance." The band, proud and wrong; the mascot watches.
const Shot17: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  return (
    <AbsoluteFill>
      <Stage spots={SPOTS} moon={false} floor={false} cam={{ s: push(f, dur, 1.0, 1.15), x: 560, y: 900 }} back={<><Sun x={540} y={430} /><Cobbles /></>}>
        <rect x={0} y={STAGE_Y} width={SW} height={40} fill={WHITE} {...STROKE} />
        <Band f={f} y={STAGE_Y} x0={360} gap={230} s={0.7} />
        <Notes x={360} y={STAGE_Y - 360} f={f} />
      </Stage>
      <MascotBadge mood="sad" />
    </AbsoluteFill>
  );
};

// 18. End card under "Hire a band.": the band blasts one chord; HIRE A BAND. with a wavy red underline.
const EndCard: React.FC<ShotProps> = () => {
  const { f } = useLocal();
  const lines = ["HIRE A", "BAND."];
  const total = lines.join("").length;
  const typed = Math.min(total, Math.floor(f / 2) + 1);
  const under = clamp01((f - total * 2) / 10);
  const danced = f > 26 && f < 40;
  let used = 0;
  return (
    <AbsoluteFill style={{ background: M.night }}>
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
        <LightRings x={540} y={860} radii={[520, 400, 290, 190]} colors={WARM} dots={{ r: 300, color: M.pink }} />
      </svg>
      <div style={{ position: "absolute", top: 560, width: SW, textAlign: "center", fontFamily: BUNGEE, fontSize: 170, lineHeight: 1.05, color: WHITE, WebkitTextStroke: `16px ${M.ink}`, paintOrder: "stroke fill", transform: `scale(${snap(f, 0)})` }}>
        {lines.map((l, i) => {
          const show = l.slice(0, Math.max(0, typed - used));
          used += l.length;
          return <div key={i}>{show || " "}</div>;
        })}
      </div>
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
        <path
          d={Array.from({ length: 41 }, (_, i) => `${i ? "L" : "M"}${200 + i * 17},${960 + Math.sin(i * 0.6 + f * 0.3) * 14}`).join(" ")}
          fill="none"
          stroke={M.pink}
          strokeWidth={16}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - under}
        />
      </svg>
      <MascotBadge x={540} y={1250} s={0.85} mood={f >= 40 ? "shock" : danced ? "cheer" : "happy"} />
    </AbsoluteFill>
  );
};

const SHOTS = [Shot1a, Shot1b, Shot1c, Shot1d, Shot2, Shot3, Shot3b, Shot4, Shot5, Shot6, Shot7, Shot7b, Shot8a, Shot8b, Shot9, Shot10, Shot11a, Shot11b, Shot12, Shot13, Shot14a, Shot14b, Shot15, Shot16, Shot17, EndCard];

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const SoundTrack: React.FC = () => {
  const C = CUTS;
  const tHire = cue("Hires");
  const tStop = cue("Some collapse");
  return (
    <>
      <Audio src={staticFile("voice/dancing-plague.mp3")} volume={1} />
      <Audio src={staticFile("sfx/roomtone.wav")} volume={0.1} loop />
      {/* hook */}
      <Sfx name="dp-feet" at={0} vol={0.45} len={22} />
      <Sfx name="whoosh" at={C[1]} vol={0.35} />
      <Sfx name="dp-chord" at={C[2]} vol={0.35} len={22} />
      <Sfx name="impact" at={C[2]} vol={0.25} />
      <Sfx name="whoosh" at={C[3]} vol={0.35} />
      <Sfx name="pop" at={C[3] + 3} vol={0.3} />
      {/* the street, the first dancer */}
      <Sfx name="dp-crowd" at={C[4]} vol={0.12} len={C[5] - C[4]} />
      <Sfx name="creak" at={C[5] + 2} vol={0.3} />
      {[14, 24, 34, 44].map((k) => <Sfx key={k} name="step" at={C[5] + k} vol={0.3} len={8} />)}
      <Sfx name="dp-feet" at={cue("dance.")} vol={0.35} len={90} />
      <Sfx name="dp-feet" at={C[7]} vol={0.3} len={C[8] - C[7]} />
      <Sfx name="pop" at={cue("Day one")} vol={0.35} />
      <Sfx name="pop" at={cue("four")} vol={0.35} />
      <Sfx name="pop" at={cue("seven")} vol={0.35} />
      {/* neighbours */}
      <Sfx name="creak" at={C[8] + 2} vol={0.25} />
      <Sfx name="creak" at={C[8] + 10} vol={0.2} rate={1.2} />
      <Sfx name="dp-crowd" at={C[8]} vol={0.15} len={C[9] - C[8]} />
      <Sfx name="pop" at={cue("join")} vol={0.35} />
      <Sfx name="dp-feet" at={C[9]} vol={0.45} len={90} />
      <Sfx name="dp-feet" at={C[9] + 88} vol={0.4} len={C[10] - C[9] - 88} rate={1.1} />
      <Sfx name="pop" at={C[9] + 4} vol={0.35} />
      {/* council and doctors */}
      <Sfx name="slam" at={C[10] + 2} vol={0.3} />
      {[8, 18, 28, 38].map((k) => <Sfx key={k} name="step" at={C[10] + k} vol={0.25} len={8} />)}
      <Sfx name="shimmer" at={cue("Hot")} vol={0.3} />
      <Sfx name="pop" at={cue("Hot")} vol={0.3} />
      <Sfx name="boing" at={C[13]} vol={0.4} />
      <Sfx name="whoosh" at={C[13]} vol={0.3} />
      {/* stage and band */}
      {[6, 16, 26].map((k) => <Sfx key={k} name="clang" at={C[14] + k} vol={0.35} len={20} />)}
      <Sfx name="dp-band" at={tHire + 8} vol={0.2} len={180} />
      <Sfx name="dp-band" at={tHire + 8 + 180} vol={0.17} len={tStop - tHire - 188} />
      <Sfx name="coins" at={C[15] + 6} vol={0.35} />
      <Sfx name="dp-feet" at={C[15]} vol={0.25} len={C[16] - C[15]} rate={0.9} />
      {/* it gets worse */}
      <Sfx name="rumble" at={C[16]} vol={0.3} />
      <Sfx name="heartbeat" at={C[17]} vol={0.3} len={C[18] - C[17]} />
      {Array.from({ length: 12 }, (_, i) => <Sfx key={`d${i}`} name="pop" at={C[17] + i * 6} vol={0.15} len={8} rate={1 + (i % 4) * 0.1} />)}
      {/* collapse: band cuts, a shoe drops */}
      <Sfx name="step" at={tStop + 10} vol={0.5} len={10} rate={0.7} />
      {/* the ban */}
      <Sfx name="slam" at={cue("flips")} vol={0.4} />
      <Sfx name="stamp" at={cue("No music")} vol={0.6} />
      <Sfx name="stamp" at={cue("No public")} vol={0.6} />
      <Sfx name="puff" at={cue("No music") + 6} vol={0.3} />
      {/* the shrine and the shoes */}
      {Array.from({ length: 8 }, (_, i) => <Sfx key={`w${i}`} name="step" at={C[20] + 4 + i * 11} vol={0.2} len={8} rate={0.9} />)}
      <Sfx name="gong" at={C[20] + 40} vol={0.15} />
      <Sfx name="whoosh" at={C[21]} vol={0.3} />
      <Sfx name="shimmer" at={cue("crosses") - 4} vol={0.3} />
      {/* it stops */}
      <Sfx name="dp-feet" at={C[22]} vol={0.2} len={cue("stops.") - C[22]} rate={0.8} />
      <Sfx name="puff" at={cue("stops.")} vol={0.3} />
      {/* mystery */}
      {Array.from({ length: 6 }, (_, i) => <Sfx key={`t${i}`} name="tick" at={C[23] + i * 15} vol={0.2} len={6} />)}
      {/* payoff */}
      <Sfx name="dp-band" at={C[24]} vol={0.15} len={C[25] - C[24]} />
      <Sfx name="dp-chord" at={C[25]} vol={0.45} />
      <Sfx name="impact" at={C[25]} vol={0.2} />
      {Array.from({ length: 10 }, (_, i) => <Sfx key={`ty${i}`} name="type" at={C[25] + 10 + i * 2} vol={0.35} len={6} />)}
      <Sfx name="shimmer" at={C[25] + 30} vol={0.3} />
    </>
  );
};

export const DancingPlague: React.FC = () => (
  <UiContext.Provider value={MEMPHIS_UI}>
    <AbsoluteFill style={{ background: M.night }}>
      {SHOTS.map((Shot, i) => (
        <Sequence key={i} from={CUTS[i]} durationInFrames={CUTS[i + 1] - CUTS[i]}>
          <Shot start={CUTS[i]} />
        </Sequence>
      ))}
      <Counter />
      <Captions words={WORDS} y={CAPTION_Y} hideAfterMs={(cue("Hire a") / 30) * 1000 - 50} />
      <SoundTrack />
    </AbsoluteFill>
  </UiContext.Provider>
);
