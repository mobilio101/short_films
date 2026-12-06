// 명량 전날 (THE DAY BEFORE MYEONGNYANG), 역사 한 방울. Plan, facts and sources: STORY.md.
import React from "react";
import { AbsoluteFill, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Character, Pose, Skin } from "../../components/Character";
import { INK, INK_MAIN, INK_SIDE, InkDrop } from "../../components/mascot";
import { UiContext, clamp01, lerp } from "../../components/theme";
import { Captions, FontContext, GOLD, Label, LightRings, M, MEMPHIS_UI, MOON, OFFSET, SAFE, SH, SW, WARM, skin } from "../../components/memphis";
import { Flash, GROUND, Paper, Sfx, SpeedLines, STROKE, Stage, makeCues, useLocal } from "../../components/shortkit";
import { KO_FONT } from "../../components/korean";
import { WORDS } from "./words";

const FONT = KO_FONT;
export const MYEONGNYANG_DURATION = 1800;
const CAPTION_Y = 1490;
const LABEL_X = (SAFE.left + SW - SAFE.right) / 2;
const LABEL_Y = 390;

const { cue, end: VOICE_END } = makeCues(WORDS);
const ease = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

const CUTS = [
  0,
  cue("죽을지도"), // 1  fast intro cut 2
  cue("싸움"), // 2  fast intro cut 3
  cue("그 전날"), // 3
  cue("천오백구십칠년"), // 4
  cue("그해"), // 5
  cue("그사이"), // 6
  cue("임금은"), // 7
  cue("이순신은 이렇게"), // 8
  cue("신에게는"), // 9
  cue("싸움 전날", cue("신에게는")), // 10
  cue("죽고자"), // 11
  cue("한 사람이"), // 12
  cue("그 길목이"), // 13
  cue("그날 밤"), // 14
  cue("신령한"), // 15
  cue("일러 주었다고요"), // 16
  cue("다음 날"), // 17
  cue("그리고"), // 18
  cue("물러난"), // 19
  cue("꿈속의"), // 20
  MYEONGNYANG_DURATION,
];
const C = CUTS;
type ShotProps = { start: number };
const at = (start: number, phrase: string) => cue(phrase, start) - start;

// ---------------------------------------------------------------------------
// Cast
// ---------------------------------------------------------------------------
/** 망건: a black headband with ties at the back. Sits below the drop tip. */
const Headband = (
  <g>
    <path d="M-90,-36 Q0,-62 90,-36 L90,-18 Q0,-44 -90,-18 Z" fill={M.ink} />
    <path d="M-86,-26 Q-122,-8 -134,24" stroke={M.ink} strokeWidth={8} fill="none" strokeLinecap="round" />
    <path d="M-86,-24 Q-110,4 -110,40" stroke={M.ink} strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>
);
const CaptainBand = <path d="M-90,-36 Q0,-62 90,-36 L90,-22 Q0,-48 -90,-22 Z" fill={M.ink} />;
/** White mourning sash, worn from his mother's death to the end of the film. */
const Sash = <path d="M-44,8 L-28,-2 L44,98 L28,110 Z" fill="#FFFFFF" stroke={M.ink} strokeWidth={4} />;

const YI: Pose & { skin: Skin } = { ...INK_MAIN, skin: skin(M.pink), hat: Headband };
const YI_M: Pose & { skin: Skin } = { ...YI, chest: Sash };
const CAPTAIN: Pose & { skin: Skin } = { ...INK_SIDE, skin: skin(M.cream), hat: CaptainBand };
const SHADOW: Skin = { body: M.ink, outline: M.pink, outlineWidth: 5, face: "#FFFFFF" };

const Fear: React.FC<{ x: number; s: number; lean?: number; seed?: number }> = ({ x, s, lean = 0, seed = 3 }) => (
  <g transform={`rotate(${lean} ${x} ${GROUND})`}>
    <Character x={x} y={GROUND} scale={s} variant="shadow" skin={SHADOW} headShape={INK.headShape} seed={seed} look={8} />
  </g>
);

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------
/** A 판옥선, side view, waterline at y. `hero` = Yi's own ship (red hull). */
const Panokseon: React.FC<{ x: number; y: number; s?: number; dir?: 1 | -1; hero?: boolean }> = ({ x, y, s = 1, dir = 1, hero = false }) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 12 + x * 0.013) * 6 * s;
  const tilt = Math.sin(f / 15 + x * 0.021) * 1.5;
  const flap = Math.sin(f / 4 + x) * 10;
  return (
    <g transform={`translate(${x},${y + bob}) rotate(${tilt}) scale(${dir * s},${s})`}>
      {[-150, -90, -30, 30, 90, 150].map((ox) => (
        <line key={ox} x1={ox} y1={-30} x2={ox - 34} y2={34} stroke={M.ink} strokeWidth={9} strokeLinecap="round" />
      ))}
      <path d="M-250,-72 L250,-72 L200,0 L-200,0 Z" fill={hero ? M.pink : M.cream} {...STROKE} />
      <rect x={-175} y={-142} width={350} height={70} fill={M.cream} {...STROKE} />
      {[-140, -80, -20, 40, 100].map((ox) => (
        <rect key={ox} x={ox} y={-122} width={28} height={24} fill={M.ink} />
      ))}
      <rect x={-100} y={-188} width={200} height={46} fill={M.cream} {...STROKE} />
      <path d="M-125,-188 L0,-220 L125,-188 Z" fill={M.ink} />
      <line x1={40} y1={-218} x2={40} y2={-390} stroke={M.ink} strokeWidth={10} />
      <path d={`M40,-390 L${140 + flap},-368 L40,-344 Z`} fill={M.pink} stroke={M.ink} strokeWidth={4} />
    </g>
  );
};

/** An enemy ship: beige-grey hull, square sail, a plain black-and-white striped banner. */
const EnemyShip: React.FC<{ x: number; y: number; s?: number; dir?: 1 | -1 }> = ({ x, y, s = 1, dir = -1 }) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 11 + x * 0.017) * 6 * s;
  return (
    <g transform={`translate(${x},${y + bob}) scale(${dir * s},${s})`}>
      <path d="M-210,-56 L230,-70 L170,0 L-170,0 Z" fill={M.lilac} {...STROKE} />
      <rect x={-100} y={-118} width={190} height={50} fill={M.lilac} {...STROKE} />
      <line x1={0} y1={-118} x2={0} y2={-360} stroke={M.ink} strokeWidth={10} />
      <rect x={-95} y={-340} width={190} height={200} fill={M.cream} {...STROKE} />
      {[-50, 0, 50].map((sx) => (
        <line key={sx} x1={sx} y1={-340} x2={sx} y2={-140} stroke={M.lilac} strokeWidth={8} />
      ))}
      <line x1={-180} y1={-58} x2={-180} y2={-270} stroke={M.ink} strokeWidth={8} />
      <rect x={-176} y={-266} width={46} height={120} fill={M.cream} stroke={M.ink} strokeWidth={4} />
      {[0, 2].map((k) => (
        <rect key={k} x={-176} y={-266 + k * 40} width={46} height={40} fill={M.ink} />
      ))}
    </g>
  );
};

/** Water seen side-on: flat paper sea with drifting wave strokes. Negative speed = current reversed. */
const Sea: React.FC<{ y: number; speed?: number; rows?: number }> = ({ y, speed = 2, rows = 8 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={-600} y={y} width={SW + 1200} height={SH} fill={M.floor} />
      <line x1={-600} y1={y} x2={SW + 600} y2={y} stroke={M.ink} strokeWidth={6} />
      {Array.from({ length: rows }, (_, r) => {
        const yy = y + 50 + r * 75;
        const off = (((f * speed * (1 + r * 0.25)) % 200) + 200) % 200;
        const d = Array.from({ length: 12 }, (_, i) => `M${-600 + i * 200 + off + (r % 2) * 90},${yy} q45,-24 90,0`).join(" ");
        return <path key={r} d={d} stroke={M.lilac} strokeWidth={9} fill="none" strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Ink brush, tip at (x, y). */
const Brush: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 30 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`}>
    <rect x={-14} y={-420} width={28} height={360} fill={M.lilac} {...STROKE} />
    <path d="M-20,-64 Q0,-70 20,-64 L6,0 Q0,8 -6,0 Z" fill={M.ink} />
  </g>
);

/** A tally tag that springs whenever its text changes. */
const Tally: React.FC<{ text: string; changedAt: number; x: number; y: number; red?: boolean; size?: number }> = ({ text, changedAt, x, y, red = true, size = 64 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < changedAt) return null;
  const s = spring({ frame: f - changedAt, fps, config: { damping: 8, stiffness: 220 } });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * s})`,
        fontFamily: FONT,
        fontSize: size,
        color: red ? M.ink : M.ink,
        background: red ? M.pink : M.cream,
        border: `6px solid ${M.ink}`,
        boxShadow: `10px 10px 0 ${M.ink}`,
        padding: "6px 22px",
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

/** Map text drawn on paper. */
const MapText: React.FC<{ x: number; y: number; t: string; size?: number; color?: string }> = ({ x, y, t, size = 40, color = M.ink }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontSize={size} fill={color}>
    {t}
  </text>
);

/** The figure from the dream: a tall robed outline, no face. `arm` -1 points left, 0 down, 1 right. */
const DreamFigure: React.FC<{ x: number; y: number; s?: number; arm?: number; opacity?: number }> = ({ x, y, s = 1, arm = 0, opacity = 1 }) => {
  const f = useCurrentFrame();
  const float = Math.sin(f / 14) * 10;
  const ang = arm * 70; // degrees from straight down
  const ax = 0 + Math.sin((ang * Math.PI) / 180) * 260;
  const ay = -560 + Math.cos((ang * Math.PI) / 180) * 260;
  return (
    <g transform={`translate(${x},${y + float}) scale(${s})`} opacity={opacity}>
      <path d="M-70,-600 Q-210,-200 -230,0 L230,0 Q210,-200 70,-600 Z" fill="#FFFFFF" stroke={M.ink} strokeWidth={7} strokeLinejoin="round" />
      <path d="M0,-880 C30,-830 90,-790 90,-730 C90,-680 50,-650 0,-650 C-50,-650 -90,-680 -90,-730 C-90,-790 -30,-830 0,-880 Z" fill="#FFFFFF" stroke={M.ink} strokeWidth={7} />
      <path d={`M${arm >= 0 ? 50 : -50},-560 Q${ax * 0.5},${(ay - 560) / 2 + 40} ${ax},${ay}`} stroke={M.ink} strokeWidth={26} fill="none" strokeLinecap="round" />
      <path d={`M${arm >= 0 ? 50 : -50},-560 Q${ax * 0.5},${(ay - 560) / 2 + 40} ${ax},${ay}`} stroke="#FFFFFF" strokeWidth={14} fill="none" strokeLinecap="round" />
    </g>
  );
};

const Sparkle: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <path transform={`translate(${x},${y}) scale(${s})`} d="M0,-40 L10,-10 L40,0 L10,10 L0,40 L-10,10 L-40,0 L-10,-10 Z" fill={M.pink} stroke={M.ink} strokeWidth={4} />
);

// ---------------------------------------------------------------------------
// Shots
// ---------------------------------------------------------------------------
// 1. "내일이면" Fast cut: a sea of enemy sails at dawn, pushing in.
const Shot1: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  const s = lerp(1, 1.3, f / dur);
  const rows = [
    { y: 930, s: 0.22, n: 9, off: 0 },
    { y: 980, s: 0.3, n: 7, off: 60 },
    { y: 1050, s: 0.42, n: 5, off: 20 },
  ];
  return (
    <Stage
      moon={false}
      floor={false}
      spots={false}
      cam={{ s, x: 560, y: 900 }}
      back={
        <>
          <LightRings x={540} y={900} radii={[560, 420, 300, 190]} colors={GOLD} />
          <Sea y={900} speed={1} />
        </>
      }
    >
      {rows.map((r, ri) =>
        Array.from({ length: r.n }, (_, i) => <EnemyShip key={`${ri}-${i}`} x={r.off + 40 + i * (1060 / (r.n - 1))} y={r.y} s={r.s} dir={-1} />),
      )}
    </Stage>
  );
};

// 2. "죽을지도 모르는" Fast cut: Yi's face by lamplight, eyes wide.
const Shot2: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  return (
    <Stage moon={false} floor={false} spots={false} cam={{ s: lerp(2.3, 2.7, f / dur), x: 540, y: 860 }} back={<LightRings x={380} y={880} radii={[420, 320, 220]} colors={WARM} />}>
      <Character x={540} y={GROUND} {...YI} eyes="wide" brow={0.9} browRaise={0.3} mouthShape="wobble" sweat={1} look={-4} />
    </Stage>
  );
};

// 3. "싸움, 그" Fast cut: the brush touches the diary page under the moon.
const Shot3: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  const t = clamp01(f / dur);
  return (
    <Stage moon={false} floor={false} spots={false} cam={{ s: lerp(1.3, 1.6, t), x: 560, y: 900 }} back={<LightRings x={760} y={620} radii={[420, 300, 190]} colors={MOON} />}>
      <g transform="translate(540,960) rotate(-4)">
        <Paper w={620} h={760} />
        {[0, 1, 2, 3].map((k) => (
          <line key={k} x1={200 - k * 120} y1={-320} x2={200 - k * 120} y2={k === 0 ? lerp(-320, 120, t) : 300} stroke={M.ink} strokeWidth={22} strokeLinecap="round" strokeDasharray="60 30" />
        ))}
      </g>
      <Brush x={540 + 200 * 0.99} y={lerp(640, 1060, t)} rot={24} />
    </Stage>
  );
};

// 4. "그 전날 이순신은 장수들에게 무슨 말을 했을까요?" Yi alone on the shore; the mascot gulps.
const Shot4: React.FC<ShotProps> = () => {
  const { f, pop } = useLocal();
  return (
    <AbsoluteFill>
      <Stage moon={{ x: 760, y: 520 }} floor={false} cam={{ s: 1 + 0.08 * clamp01(f / 100), x: 540, y: 960 }} back={<Sea y={1060} speed={1.2} />}>
        <path d="M-200,1060 L-200,1500 L560,1500 L560,1150 Q470,1080 380,1070 Q200,1050 -200,1060 Z" fill={M.floor} {...STROKE} />
        <Character x={300} y={GROUND} scale={0.75} {...YI} eyes="dot" brow={0.6} mouth={-0.4} look={14} />
        <g transform={`translate(860,1360) scale(${pop(10)})`}>
          <InkDrop x={0} y={0} s={0.8} mood="shock" />
        </g>
      </Stage>
    </AbsoluteFill>
  );
};

// 5. "천오백구십칠년 가을, 그에게 남은 배는 열두 척뿐이었습니다." Twelve ships pop in.
const Shot5: React.FC<ShotProps> = ({ start }) => {
  const { f, pop } = useLocal();
  const tLeft = at(start, "남은");
  const t12 = at(start, "열두");
  return (
    <AbsoluteFill>
      <Stage moon={false} floor={false} cam={{ s: 1 + 0.06 * clamp01(f / 130), x: 540, y: 960 }} back={<Sea y={900} speed={1} />}>
        {Array.from({ length: 12 }, (_, i) => {
          const row = Math.floor(i / 4);
          const p = pop(tLeft + i * 3);
          const x = 160 + (i % 4) * 250 + (row % 2) * 60;
          const y = 1000 + row * 150;
          return (
            <g key={i} transform={`translate(${x},${y}) scale(${p}) translate(${-x},${-y})`}>
              <Panokseon x={x} y={y} s={0.36} />
            </g>
          );
        })}
      </Stage>
      <Label text="1597년 가을" x={LABEL_X} y={LABEL_Y} from={2} to={9999} size={54} />
      <Tally text="배 12척" changedAt={t12} x={LABEL_X} y={620} size={90} />
    </AbsoluteFill>
  );
};

// 6. "그해 그는 감옥에 갇혔다 풀려났고, 어머니마저 잃었습니다." Bars, then a candle goes out.
const Shot6: React.FC<ShotProps> = ({ start }) => {
  const { f, pop } = useLocal();
  const tFree = at(start, "풀려났고");
  const tMom = at(start, "어머니마저");
  const barsIn = ease(f / 10);
  const barsUp = ease((f - tFree) / 12);
  const flame = 1 - clamp01((f - tMom - 4) / 8);
  const mourning = f >= tMom;
  const fearS = lerp(0.9, 1.6, ease(f / 100));
  return (
    <AbsoluteFill>
      <Stage moon={false} cam={{ s: 1.05, x: 540, y: 900 }}>
        <Fear x={220} s={fearS} lean={6} />
        {mourning ? (
          <Character x={440} y={GROUND} scale={0.95} {...YI_M} eyes="closed" mouthShape="wobble" brow={1} kneel={1} tears={1} fx="gloom" headTilt={8} look={10} hands={{ l: [-70, -250], r: [80, -250] }} />
        ) : (
          <Character x={440} y={GROUND} scale={0.95} {...YI} eyes="dot" brow={0.8} mouth={-0.6} kneel={0.6} headTilt={-4} look={10} />
        )}
        {mourning && (
          <g transform={`translate(800,${GROUND}) scale(${pop(tMom)})`}>
            <rect x={-150} y={-24} width={300} height={24} fill={M.lilac} {...STROKE} />
            {[-110, -60, -10, 40, 90].map((x) => (
              <line key={x} x1={x} y1={-20} x2={x + 20} y2={-4} stroke={M.ink} strokeWidth={4} />
            ))}
            <rect x={110} y={-120} width={36} height={96} fill={M.cream} {...STROKE} />
            {flame > 0 && <path transform={`translate(128,-128) scale(${flame})`} d="M0,-60 Q26,-20 0,0 Q-26,-20 0,-60 Z" fill={M.pink} stroke={M.ink} strokeWidth={4} />}
            {flame <= 0 && <path d={`M128,-128 q-20,-30 0,-60 t0,-60`} stroke={M.lilac} strokeWidth={8} fill="none" strokeLinecap="round" opacity={1 - clamp01((f - tMom - 12) / 40)} />}
          </g>
        )}
        {f < tFree + 14 && (
          <g transform={`translate(${(1 - barsIn) * 900},${-barsUp * 1000})`}>
            <rect x={150} y={520} width={780} height={24} fill={M.ink} />
            {Array.from({ length: 7 }, (_, i) => (
              <rect key={i} x={170 + i * 120} y={520} width={28} height={GROUND - 520} fill={M.ink} />
            ))}
          </g>
        )}
      </Stage>
      <Label text={mourning ? "어머니를 잃다" : "감옥"} x={LABEL_X} y={LABEL_Y} from={mourning ? tMom + 2 : 3} to={mourning ? 9999 : tMom} size={56} />
    </AbsoluteFill>
  );
};

// 7. "그사이 조선 수군은 칠천량에서 무너졌죠." Map: the fleet sinks off the map at 칠천량.
const Shot7: React.FC<ShotProps> = ({ start }) => {
  const { f, pop } = useLocal();
  const tX = at(start, "칠천량에서");
  const tFall = at(start, "무너졌죠");
  return (
    <AbsoluteFill>
      <Stage moon={false} floor={false} cam={{ s: 1 + 0.08 * clamp01(f / 90), x: 600, y: 860 }}>
        <g transform="rotate(-1.5 540 880)">
          <rect x={100} y={420} width={880} height={900} fill={M.cream} {...STROKE} />
          <path d="M100,420 L980,420 L980,620 Q900,680 820,650 Q740,720 660,680 Q580,760 480,720 Q380,790 300,740 Q200,800 100,760 Z" fill={M.floor} stroke={M.ink} strokeWidth={5} />
          <path d="M740,820 Q800,760 870,800 Q930,880 860,980 Q780,1010 730,930 Z" fill={M.floor} stroke={M.ink} strokeWidth={5} />
          <path d="M200,1100 Q250,1060 300,1100 Q280,1150 220,1140 Z" fill={M.floor} stroke={M.ink} strokeWidth={5} />
          <MapText x={860} y={900} t="거제" size={38} />
          <MapText x={330} y={560} t="조선" size={44} />
        </g>
        {Array.from({ length: 9 }, (_, i) => {
          const bx = 600 + (i % 3) * 50 - 50;
          const by = 800 + Math.floor(i / 3) * 45;
          const sink = ease((f - tFall - i * 2) / 14);
          return (
            <g key={i} transform={`translate(${bx},${by + sink * 60}) rotate(${sink * (i % 2 ? 40 : -40)})`} opacity={1 - sink}>
              <path d="M-22,0 L22,0 L16,12 L-16,12 Z" fill={M.cream} stroke={M.ink} strokeWidth={4} />
              <line x1={0} y1={0} x2={0} y2={-26} stroke={M.ink} strokeWidth={4} />
              <path d="M0,-26 L16,-20 L0,-14 Z" fill={M.pink} />
            </g>
          );
        })}
        {f >= tX && (
          <g transform={`translate(650,860) scale(${pop(tX) * 1.2}) rotate(8)`}>
            <path d="M-70,-70 L70,70 M70,-70 L-70,70" stroke={M.pink} strokeWidth={28} strokeLinecap="round" />
          </g>
        )}
      </Stage>
      <Flash at={tFall} />
      <Label text="칠천량" x={LABEL_X} y={LABEL_Y} from={tX} to={9999} size={60} />
    </AbsoluteFill>
  );
};

// 8. "임금은 수군을 버리고 육지에서 싸우라고 했지만," The royal order: ships swept onto land.
const Shot8: React.FC<ShotProps> = ({ start }) => {
  const { f } = useLocal();
  const open = ease(f / 14);
  const tLand = at(start, "육지에서");
  const move = ease((f - tLand) / 18);
  const w = lerp(60, 860, open);
  return (
    <AbsoluteFill>
      <Stage moon={false} floor={false} cam={{ s: 1 + 0.05 * clamp01(f / 80), x: 540, y: 880 }}>
        <defs>
          <clipPath id="mn-scroll">
            <rect x={540 - w / 2} y={560} width={w} height={640} />
          </clipPath>
        </defs>
        <rect x={540 - w / 2} y={560} width={w} height={640} fill={M.cream} {...STROKE} />
        <g clipPath="url(#mn-scroll)">
          <rect x={110} y={900} width={430} height={300} fill={M.floor} />
          {[960, 1030, 1100].map((y) => (
            <path key={y} d={`M140,${y} q40,-20 80,0 t80,0 t80,0 t80,0 t80,0`} stroke={M.lilac} strokeWidth={8} fill="none" />
          ))}
          <path d="M540,1200 L540,880 Q700,800 970,860 L970,1200 Z" fill={M.lilac} stroke={M.ink} strokeWidth={5} />
          {[0, 1, 2].map((i) => {
            const x0 = 200 + i * 110;
            const x1 = 640 + i * 100;
            const y0 = 960 + (i % 2) * 60;
            const y1 = 860 - i * 6;
            return (
              <g key={i} transform={`translate(${lerp(x0, x1, move)},${lerp(y0, y1, move) - Math.sin(move * Math.PI) * 60})`}>
                <path d="M-40,0 L40,0 L28,22 L-28,22 Z" fill={M.cream} stroke={M.ink} strokeWidth={5} />
                <line x1={0} y1={0} x2={0} y2={-50} stroke={M.ink} strokeWidth={5} />
                <path d="M0,-50 L28,-40 L0,-30 Z" fill={M.pink} />
              </g>
            );
          })}
          <path d="M220,780 Q520,640 860,760" stroke={M.pink} strokeWidth={18} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - move} />
          {[0, 1, 2, 3, 4].map((k) => (
            <rect key={k} x={180 + k * 150} y={610} width={90 * open} height={20} fill={M.ink} />
          ))}
        </g>
        <rect x={540 - w / 2 - 30} y={540} width={30} height={680} rx={12} fill={M.lilac} {...STROKE} />
        <rect x={540 + w / 2} y={540} width={30} height={680} rx={12} fill={M.lilac} {...STROKE} />
      </Stage>
      <Label text="어명" x={LABEL_X} y={LABEL_Y} from={4} to={9999} size={60} />
      <Label text="수군을 버려라" x={LABEL_X} y={LABEL_Y + 110} from={at(start, "수군을")} to={9999} size={46} color={M.cream} />
    </AbsoluteFill>
  );
};

// 9. "이순신은 이렇게 답했습니다." Yi kneels at a low desk and writes.
const Shot9: React.FC<ShotProps> = () => {
  const { f } = useLocal();
  return (
    <Stage moon={false} cam={{ s: 1.15 + 0.08 * clamp01(f / 60), x: 520, y: 900 }} back={<LightRings x={760} y={820} radii={[360, 260, 170]} colors={GOLD} />}>
      <Fear x={170} s={1.35} lean={-4} />
      <rect x={560} y={GROUND - 110} width={300} height={26} fill={M.lilac} {...STROKE} />
      <rect x={590} y={GROUND - 84} width={24} height={84} fill={M.lilac} {...STROKE} />
      <rect x={806} y={GROUND - 84} width={24} height={84} fill={M.lilac} {...STROKE} />
      <rect x={620} y={GROUND - 126} width={190} height={16} fill={M.cream} {...STROKE} />
      <Character x={440} y={GROUND} scale={0.95} {...YI_M} kneel={1} brow={-0.6} mouth={-0.1} eyes="dot" lean={10} look={14} hands={{ r: [220 + Math.sin(f / 3) * 12, -150] }} />
    </Stage>
  );
};

// 10. "신에게는 아직 열두 척의 배가 있습니다." Close on the paper: 十二 in big brush strokes.
const Shot10: React.FC<ShotProps> = () => {
  const { f } = useLocal();
  const strokes: [number, number, number, number, number][] = [
    // x1, y1, x2, y2, start frame
    [200, 790, 470, 770, 4],
    [335, 600, 345, 960, 10],
    [600, 690, 820, 680, 18],
    [570, 900, 880, 885, 24],
  ];
  const done = f >= 30;
  return (
    <AbsoluteFill>
      <Stage moon={false} floor={false} cam={{ s: 1 + 0.12 * clamp01(f / 90), x: 540, y: 820 }}>
        <g transform="rotate(-2 540 800)">
          <rect x={120} y={480} width={840} height={660} fill={M.cream} {...STROKE} />
        </g>
        {strokes.map(([x1, y1, x2, y2, s0], i) => (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={M.ink} strokeWidth={56} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease((f - s0) / 6)} />
        ))}
        <g transform={`translate(${done ? 40 * ease((f - 30) / 10) : 0},0)`}>
          <Fear x={1080} s={1.4} lean={done ? 14 : 0} seed={5} />
        </g>
      </Stage>
      <Label text="아직 열두 척" x={LABEL_X} y={1250} from={30} to={9999} size={64} />
    </AbsoluteFill>
  );
};

/** Camp banners in a row: a red pennant on each pole. */
const Banners: React.FC<{ y: number }> = ({ y }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {[110, 320, 680, 990].map((x, i) => (
        <g key={x}>
          <line x1={x} y1={y} x2={x} y2={y - 360} stroke={M.ink} strokeWidth={10} />
          <path d={`M${x},${y - 360} L${x + 110 + Math.sin(f / 5 + i) * 12},${y - 330} L${x},${y - 300} Z`} fill={M.pink} stroke={M.ink} strokeWidth={4} />
        </g>
      ))}
    </g>
  );
};

// 11. "싸움 전날, 그는 장수들을 불러 모았습니다." Captains walk in; one hangs back.
const Shot11: React.FC<ShotProps> = () => {
  const { f } = useLocal();
  const walkIn = (delay: number) => ease((f - delay) / 26);
  const cap = [
    { to: 230, d: 4 },
    { to: 390, d: 16 },
    { to: 550, d: 28 },
  ];
  return (
    <AbsoluteFill>
      <Stage moon={{ x: 820, y: 460 }} cam={{ s: 1.05, x: 540, y: 940 }} back={<Banners y={GROUND} />}>
        {cap.map((c, i) => {
          const t = walkIn(c.d);
          const moving = t > 0 && t < 1;
          return <Character key={i} x={lerp(-150, c.to, t)} y={GROUND} scale={0.72} {...CAPTAIN} walk={moving ? 1 : 0} walkPhase={f * 0.5} look={12} brow={0.3} seed={i} />;
        })}
        <Character x={lerp(-150, 70, walkIn(44))} y={GROUND} scale={0.66} {...CAPTAIN} skin={skin(M.lilac)} eyes="wide" sweat={1} brow={1} mouthShape="wobble" lean={-8} look={12} seed={7} />
        <Character x={840} y={GROUND} scale={0.9} {...YI_M} brow={-0.5} mouth={-0.1} look={-14} />
      </Stage>
      <Label text="우수영" x={LABEL_X} y={LABEL_Y} from={3} to={9999} size={56} />
    </AbsoluteFill>
  );
};

// 12. "죽고자 하면 살고, 살고자 하면 죽는다." The speech; the fear shrinks.
const Shot12: React.FC<ShotProps> = ({ start }) => {
  const { f, pop } = useLocal();
  const tDie = at(start, "죽는다");
  const step = ease(f / 10);
  const hit = f >= tDie;
  const fearS = lerp(1.5, 0.75, hit ? pop(tDie, 12) : 0);
  return (
    <AbsoluteFill>
      <Stage moon={{ x: 820, y: 460 }} cam={{ s: 1.05 + 0.12 * clamp01(f / 90), x: 600, y: 900 }} back={<Banners y={GROUND} />}>
        <Fear x={960} s={fearS} seed={2} />
        {[230, 390].map((x, i) => (
          <Character key={x} x={x} y={GROUND} scale={0.72} {...CAPTAIN} eyes={hit ? "wide" : "dot"} browRaise={hit ? 1 : 0.3} mouthShape={hit ? "o" : "line"} fx={hit ? "shock" : "none"} look={12} seed={i} />
        ))}
        <Character
          x={lerp(840, 700, step)}
          y={GROUND}
          scale={0.95 * (hit ? 1 + 0.08 * Math.exp(-(f - tDie) / 6) : 1)}
          {...YI_M}
          eyes={hit ? "glare" : "dot"}
          brow={-1}
          mouthShape="shout"
          mouthOpen={0.5 + 0.3 * Math.abs(Math.sin(f / 4))}
          fists
          lean={-8}
          hands={{ l: [-70, -360], r: [80, -180] }}
          look={-14}
        />
      </Stage>
      <SpeedLines at={tDie} dir={-1} />
      <Flash at={tDie} />
    </AbsoluteFill>
  );
};

// 13. "한 사람이 길목을 지키면 천 명도 두렵게 할 수 있다." Map: one red dot holds the neck.
const Shot13: React.FC<ShotProps> = () => {
  const { f, pop } = useLocal();
  return (
    <AbsoluteFill>
      <Stage moon={false} floor={false} cam={{ s: 1 + 0.1 * clamp01(f / 100), x: 540, y: 860 }}>
        <rect x={100} y={420} width={880} height={940} fill={M.cream} {...STROKE} />
        <path d="M100,420 L980,420 L980,1360 L620,1360 Q600,1080 560,860 Q560,700 480,620 Q300,560 100,600 Z" fill={M.floor} stroke={M.ink} strokeWidth={5} />
        <path d="M100,760 Q300,700 440,780 Q500,860 520,980 Q470,1180 300,1250 Q180,1260 100,1220 Z" fill={M.floor} stroke={M.ink} strokeWidth={5} />
        <MapText x={300} y={1000} t="진도" size={48} />
        <MapText x={800} y={760} t="해남" size={48} />
        {Array.from({ length: 36 }, (_, i) => {
          const gx = 320 + ((i * 97) % 520);
          const gy0 = 1500 + ((i * 53) % 200);
          const gy = Math.max(1120 + ((i * 31) % 160), gy0 - f * 7);
          return <circle key={i} cx={gx} cy={gy} r={16} fill={M.lilac} stroke={M.ink} strokeWidth={4} />;
        })}
        <circle cx={560} cy={960} r={30 * pop(6)} fill={M.pink} stroke={M.ink} strokeWidth={6} />
      </Stage>
      <Label text="길목" x={LABEL_X} y={LABEL_Y} from={8} to={9999} size={56} />
    </AbsoluteFill>
  );
};

// 14. "그 길목이 바로 울돌목이었습니다." The strait side-on: racing water between cliffs.
const Shot14: React.FC<ShotProps> = () => {
  const { f } = useLocal();
  const shake = Math.sin(f * 1.7) * 4;
  return (
    <AbsoluteFill>
      <Stage moon={false} floor={false} cam={{ s: 1.05 + 0.08 * clamp01(f / 90), x: 540 + shake, y: 960 }} back={<Sea y={980} speed={16} rows={9} />}>
        <path d="M-200,980 L-200,500 Q60,480 160,640 Q240,760 300,980 Z" fill={M.lilac} {...STROKE} />
        <path d="M1280,980 L1280,560 Q1020,520 920,680 Q850,800 790,980 Z" fill={M.lilac} {...STROKE} />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={420 + i * 150} cy={1150 + (i % 2) * 120} r={50} fill="none" stroke={M.ink} strokeWidth={8} strokeDasharray="40 24" transform={`rotate(${f * (i % 2 ? -9 : 9)} ${420 + i * 150} ${1150 + (i % 2) * 120})`} />
        ))}
      </Stage>
      <Label text="울돌목 (명량)" x={LABEL_X} y={LABEL_Y} from={at(C[13], "울돌목이었습니다")} to={9999} size={60} />
    </AbsoluteFill>
  );
};

/** A tent seen in cutaway, with a low lamp and the diary on a little desk. Drawn in the stage's back layer
 *  so the lamp rings stay flat; the tent and desk carry their own offset shadow. */
const Tent: React.FC<{ glow?: number }> = ({ glow = 1 }) => (
  <g>
    <path d="M60,1150 L540,500 L1020,1150 Z" fill={M.cream} {...STROKE} style={{ filter: OFFSET }} />
    <line x1={540} y1={500} x2={540} y2={1150} stroke={M.lilac} strokeWidth={10} />
    <LightRings x={760} y={1020} radii={[220, 150, 90]} colors={GOLD} on={glow} />
    <g style={{ filter: OFFSET }}>
      <rect x={680} y={GROUND - 70} width={170} height={20} fill={M.lilac} {...STROKE} />
      <rect x={700} y={GROUND - 50} width={18} height={50} fill={M.lilac} {...STROKE} />
      <rect x={812} y={GROUND - 50} width={18} height={50} fill={M.lilac} {...STROKE} />
      <rect x={710} y={GROUND - 84} width={110} height={14} fill={M.cream} {...STROKE} />
    </g>
  </g>
);

// 15. "그날 밤 일기에는 꿈 이야기도 남았습니다." Yi asleep in his tent; the diary glows.
const Shot15: React.FC<ShotProps> = () => {
  const { f } = useLocal();
  return (
    <Stage moon={{ x: 880, y: 360 }} cam={{ s: 1.1 + 0.08 * clamp01(f / 70), x: 560, y: 940 }} back={<Tent glow={0.85 + 0.15 * Math.sin(f / 6)} />}>
      <Character x={420} y={GROUND} scale={0.85} {...YI_M} kneel={1} eyes="closed" mouth={0.1} headTilt={14} look={10} />
      {[0, 1, 2].map((i) => {
        const age = (f + i * 20) % 60;
        return (
          <text key={i} x={500 + age * 1.5} y={720 - age * 3} fontFamily={FONT} fontSize={44 + i * 8} fill={M.ink} opacity={1 - age / 60}>
            z
          </text>
        );
      })}
    </Stage>
  );
};

// 16. "신령한 사람이 나타나 '이렇게 하면 크게 이기고, 이렇게 하면 진다'고" The dream figure points.
const Shot16: React.FC<ShotProps> = ({ start }) => {
  const { f, pop } = useLocal();
  const tWin = at(start, "크게");
  const tLose = at(start, "이렇게 하면 진다고");
  const appear = ease(f / 16);
  const arm = f < tWin - 6 ? 0 : f < tLose - 4 ? ease((f - tWin + 6) / 8) : lerp(1, -1, ease((f - tLose + 4) / 8));
  const winA = f >= tWin ? ease((f - tWin) / 10) : 0;
  const loseA = f >= tLose ? ease((f - tLose) / 10) : 0;
  return (
    <AbsoluteFill>
      <Stage moon={false} floor={false} spots={false} cam={{ s: 1 + 0.06 * clamp01(f / 120), x: 540, y: 900 }} back={<LightRings x={540} y={760} radii={[560, 420, 290, 170]} colors={MOON} />}>
        <DreamFigure x={540} y={1250} s={0.95} arm={arm} opacity={appear} />
        {winA > 0 && (
          <g opacity={f < tLose ? 1 : 1 - loseA * 0.7}>
            <path d={`M700,640 L${700 + 230 * winA},600`} stroke={M.pink} strokeWidth={22} strokeLinecap="round" />
            <path d={`M${700 + 230 * winA},600 l-50,-34 l10,62 Z`} fill={M.pink} stroke={M.ink} strokeWidth={4} />
            <Sparkle x={960} y={520} s={pop(tWin + 6)} />
            <Sparkle x={880} y={720} s={pop(tWin + 10) * 0.7} />
          </g>
        )}
        {loseA > 0 && (
          <g>
            <path d={`M380,640 L${380 - 230 * loseA},600`} stroke={M.lilac} strokeWidth={22} strokeLinecap="round" />
            <path d={`M${380 - 230 * loseA},600 l50,-34 l-10,62 Z`} fill={M.lilac} stroke={M.ink} strokeWidth={4} />
            {[0, 1, 2, 3].map((k) => (
              <line key={k} x1={120 + k * 40} y1={480} x2={120 + k * 40} y2={480 + 60 * loseA} stroke={M.ink} strokeWidth={6} strokeLinecap="round" />
            ))}
          </g>
        )}
        <Character x={880} y={1300} scale={0.45} {...YI_M} kneel={1} eyes="closed" headTilt={14} look={-10} />
      </Stage>
    </AbsoluteFill>
  );
};

// 17. "일러 주었다고요." Yi's eyes snap open.
const Shot17: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  const awake = f >= 6;
  return (
    <Stage moon={false} floor={false} spots={false} cam={{ s: lerp(2.4, 2.8, f / dur), x: 540, y: 860 }} back={<LightRings x={700} y={900} radii={[420, 300, 190]} colors={GOLD} />}>
      <Character x={540} y={GROUND} {...YI_M} eyes={awake ? "wide" : "closed"} browRaise={awake ? 1 : 0} mouthShape={awake ? "o" : "line"} fx={awake ? "shock" : "none"} look={6} />
    </Stage>
  );
};

// 18. "다음 날 아침, 백삼십여 척의 적선이 몰려왔습니다." Grey sails pour in; the tallies roll.
const Shot18: React.FC<ShotProps> = ({ start }) => {
  const { f, dur } = useLocal();
  const tCount = at(start, "백삼십여");
  const n = Math.round(130 * ease((f - tCount) / 22));
  const ships = Array.from({ length: 16 }, (_, i) => ({
    x: 120 + (i % 6) * 170 + (Math.floor(i / 6) % 2) * 80,
    y: 900 + Math.floor(i / 6) * 70,
    s: 0.22 + Math.floor(i / 6) * 0.07,
    d: i * 2,
  }));
  return (
    <AbsoluteFill>
      <Stage moon={false} floor={false} spots={false} cam={{ s: lerp(1, 1.12, f / dur), x: 560, y: 960 }} back={<><LightRings x={260} y={880} radii={[380, 270, 170]} colors={GOLD} /><Sea y={880} speed={-2} /></>}>
        {ships.map((sh, i) => (
          <EnemyShip key={i} x={lerp(1500, sh.x, ease((f - sh.d) / 40))} y={sh.y} s={sh.s} dir={-1} />
        ))}
        <InkDrop x={170} y={1360} s={0.8} mood="shock" />
      </Stage>
      <Tally text="조선 12척" changedAt={2} x={300} y={LABEL_Y + 40} size={50} />
      {f >= tCount + 26 && <Tally text="조선 13척" changedAt={tCount + 26} x={300} y={LABEL_Y + 40} size={50} />}
      <Tally text={f < tCount + 22 ? `적 ${n}척` : "적 130여 척"} changedAt={tCount} x={720} y={LABEL_Y + 40} red={false} size={50} />
    </AbsoluteFill>
  );
};

// 19. "그리고 해가 질 무렵," Battle in two quick cuts: Yi's ship fires at the neck, then the fleet edges forward as the tide turns.
const Shot19: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  const half = Math.round(dur / 2);
  if (f < half) {
    return (
      <AbsoluteFill>
        <Stage moon={false} floor={false} cam={{ s: 1.25, x: 560, y: 900 }} back={<Sea y={980} speed={5} />}>
          {[760, 900, 1040].map((x, i) => (
            <EnemyShip key={x} x={x} y={1000 + i * 30} s={0.45} dir={-1} />
          ))}
          <Panokseon x={360} y={1030} s={0.7} hero />
          {[2, 10, 18].map((t0, i) => {
            const a = clamp01((f - t0) / 12);
            if (f < t0) return null;
            return <circle key={i} cx={560 + a * 80} cy={950 - i * 20} r={30 + a * 90} fill="#FFFFFF" stroke={M.ink} strokeWidth={6} opacity={1 - a} />;
          })}
        </Stage>
        <Flash at={2} />
      </AbsoluteFill>
    );
  }
  const lf = f - half;
  return (
    <Stage moon={false} floor={false} cam={{ s: 1.05, x: 540, y: 960 }} back={<Sea y={960} speed={lerp(6, -10, ease(lf / 10))} />}>
      {[0, 1, 2].map((i) => (
        <Panokseon key={i} x={lerp(-260, 60 + i * 150, ease(lf / 20))} y={1080 + (i % 2) * 70} s={0.38} />
      ))}
      <Panokseon x={420} y={1020} s={0.5} hero />
      {[820, 980].map((x) => (
        <EnemyShip key={x} x={lerp(x, x + 120, ease(lf / 25))} y={1000} s={0.36} dir={-1} />
      ))}
    </Stage>
  );
};

// 20. "물러난 쪽은 적이었습니다." Sunset: the grey sails shrink away; the red pennant still flies.
const Shot20: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  const t = ease(f / dur);
  return (
    <Stage moon={false} floor={false} cam={{ s: 1.05, x: 540, y: 960 }} back={<><LightRings x={760} y={900} radii={[460, 340, 230, 140]} colors={WARM} /><Sea y={900} speed={1} /></>}>
      {[0, 1, 2, 3, 4].map((i) => (
        <EnemyShip key={i} x={lerp(600 + i * 110, 900 + i * 90, t)} y={lerp(980 + (i % 2) * 40, 905, t)} s={lerp(0.34, 0.1, t)} dir={1} />
      ))}
      <Panokseon x={300} y={1080} s={0.62} hero />
    </Stage>
  );
};

// 21. "꿈속의 그 사람은 대체 무엇을 일러 주었을까요?" The dream figure fades, then the end card.
const Shot21: React.FC<ShotProps> = ({ start }) => {
  const { f } = useLocal();
  const tCard = at(start, "무엇을");
  if (f < tCard) {
    return (
      <AbsoluteFill>
        <Stage moon={false} floor={false} spots={false} cam={{ s: 1 + 0.05 * (f / tCard), x: 540, y: 900 }} back={<LightRings x={540} y={760} radii={[560, 420, 290, 170]} colors={MOON} />}>
          <DreamFigure x={540} y={1250} s={0.95} opacity={1 - ease(f / tCard) * 0.85} />
        </Stage>
        <Label text="?" x={LABEL_X} y={LABEL_Y} from={4} to={9999} size={90} />
      </AbsoluteFill>
    );
  }
  const lf = f - tCard;
  const word = "필사즉생";
  const typed = Math.min(word.length, Math.floor(lf / 4) + 1);
  const under = clamp01((lf - word.length * 4) / 12);
  return (
    <AbsoluteFill style={{ background: M.night }}>
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
        <LightRings x={540} y={860} radii={[520, 400, 290, 190]} colors={WARM} dots={{ r: 330, color: M.pink }} />
      </svg>
      <div style={{ position: "absolute", top: 740, width: SW, textAlign: "center", fontFamily: FONT, fontSize: 200, lineHeight: 1.05, color: "#FFFFFF", WebkitTextStroke: `18px ${M.ink}`, paintOrder: "stroke fill" }}>
        {word.slice(0, typed)}
      </div>
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
        <path
          d={Array.from({ length: 41 }, (_, i) => `${i ? "L" : "M"}${170 + i * 18},${1010 + Math.sin(i * 0.6 + f * 0.3) * 14}`).join(" ")}
          fill="none"
          stroke={M.pink}
          strokeWidth={18}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - under}
        />
        <InkDrop x={540} y={1360} s={1.1} mood="cheer" />
      </svg>
    </AbsoluteFill>
  );
};

const SHOTS = [Shot1, Shot2, Shot3, Shot4, Shot5, Shot6, Shot7, Shot8, Shot9, Shot10, Shot11, Shot12, Shot13, Shot14, Shot15, Shot16, Shot17, Shot18, Shot19, Shot20, Shot21];

// ---------------------------------------------------------------------------
// Counter (top left): the diary dates. Hidden during the flashback (shots 5-10) and the end card.
// ---------------------------------------------------------------------------
const COUNTER: [number, number, string][] = [
  [C[2], C[4], "정유년 9월 15일"],
  [C[10], C[14], "9월 15일"],
  [C[14], C[17], "9월 15일 · 밤"],
  [C[17], C[19], "9월 16일 · 아침"],
  [C[19], C[20], "9월 16일 · 저녁"],
];
const Counter: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seg = COUNTER.find(([a, b]) => f >= a && f < b);
  if (!seg) return null;
  const s = spring({ frame: f - seg[0], fps, config: { damping: 9, stiffness: 220 } });
  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.left + 10,
        top: SAFE.top + 10,
        transform: `scale(${0.7 + 0.3 * s})`,
        transformOrigin: "0 0",
        fontFamily: FONT,
        fontSize: 46,
        color: M.ink,
        background: M.cream,
        border: `5px solid ${M.ink}`,
        boxShadow: `8px 8px 0 ${M.ink}`,
        padding: "4px 16px",
      }}
    >
      {seg[2]}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const SoundTrack: React.FC = () => (
  <>
    <Audio src={staticFile("voice/myeongnyang.mp3")} volume={1} />
    <Audio src={staticFile("sfx/roomtone.wav")} volume={0.1} loop />
    <Sfx name="gong" at={0} vol={0.3} len={90} />
    <Sfx name="whoosh" at={C[1]} vol={0.3} />
    <Sfx name="whoosh" at={C[2]} vol={0.3} />
    <Sfx name="scribble" at={C[2]} vol={0.3} len={21} />
    <Sfx name="waves" at={C[3]} vol={0.18} len={C[4] - C[3]} />
    {Array.from({ length: 12 }, (_, i) => <Sfx key={`p${i}`} name="pop" at={cue("남은") + i * 3} vol={0.2} len={8} />)}
    <Sfx name="stamp" at={cue("열두")} vol={0.4} len={20} />
    <Sfx name="rumble" at={C[5]} vol={0.3} />
    <Sfx name="slam" at={C[5] + 8} vol={0.45} />
    <Sfx name="creak" at={cue("풀려났고")} vol={0.35} />
    <Sfx name="hiss" at={cue("어머니마저") + 8} vol={0.2} rate={0.7} />
    <Sfx name="scribble" at={C[6] + 4} vol={0.2} len={30} />
    <Sfx name="impact" at={cue("무너졌죠")} vol={0.35} />
    <Sfx name="splash" at={cue("무너졌죠") + 4} vol={0.3} />
    <Sfx name="whoosh" at={C[7]} vol={0.3} />
    <Sfx name="gong" at={C[7] + 4} vol={0.2} len={60} />
    <Sfx name="whoosh" at={cue("육지에서")} vol={0.3} />
    <Sfx name="scribble" at={C[8]} vol={0.3} len={60} />
    {[4, 10, 18, 24].map((t, i) => <Sfx key={`b${i}`} name="whoosh" at={C[9] + t} vol={0.2} len={10} rate={1.6} />)}
    <Sfx name="stamp" at={C[9] + 30} vol={0.45} len={20} />
    <Sfx name="rumble" at={C[9] + 30} vol={0.2} rate={1.3} />
    <Sfx name="cricket" at={C[10]} vol={0.25} len={C[11] - C[10]} />
    {Array.from({ length: 10 }, (_, i) => <Sfx key={`s${i}`} name="step" at={C[10] + 6 + i * 7} vol={0.25} len={8} />)}
    <Sfx name="step" at={C[11] + 4} vol={0.4} len={8} />
    <Sfx name="impact" at={cue("죽는다")} vol={0.45} />
    <Sfx name="whoosh" at={cue("죽는다")} vol={0.35} />
    <Sfx name="pop" at={C[12] + 6} vol={0.3} len={8} />
    <Sfx name="waves" at={C[13]} vol={0.45} len={C[14] - C[13]} rate={1.3} />
    <Sfx name="rumble" at={C[13]} vol={0.3} />
    <Sfx name="cricket" at={C[14]} vol={0.3} len={C[16] - C[14]} />
    <Sfx name="shimmer" at={cue("크게")} vol={0.3} />
    <Sfx name="rumble" at={cue("이렇게 하면 진다고")} vol={0.2} rate={0.8} />
    <Sfx name="heartbeat" at={C[16]} vol={0.5} len={C[17] - C[16]} />
    <Sfx name="gong" at={C[17]} vol={0.25} len={60} />
    <Sfx name="waves" at={C[17]} vol={0.2} len={C[18] - C[17]} />
    {Array.from({ length: 8 }, (_, i) => <Sfx key={`t${i}`} name="tick" at={cue("백삼십여") + i * 3} vol={0.2} len={4} />)}
    <Sfx name="pop" at={cue("백삼십여") + 26} vol={0.35} len={8} />
    {[2, 10, 18].map((t, i) => <Sfx key={`c${i}`} name="boom" at={C[18] + t} vol={0.35} len={20} />)}
    <Sfx name="whoosh" at={C[18] + Math.round((C[19] - C[18]) / 2)} vol={0.3} />
    <Sfx name="waves" at={C[19]} vol={0.2} len={C[20] - C[19]} />
    <Sfx name="shimmer" at={C[19] + 10} vol={0.25} />
    <Sfx name="hum" at={C[20]} vol={0.12} len={cue("무엇을") - C[20]} />
    {Array.from({ length: 4 }, (_, i) => <Sfx key={`ty${i}`} name="type" at={cue("무엇을") + i * 4} vol={0.4} len={6} />)}
    <Sfx name="shimmer" at={cue("무엇을") + 16} vol={0.3} />
  </>
);

export const Myeongnyang: React.FC = () => (
  <UiContext.Provider value={MEMPHIS_UI}>
    <FontContext.Provider value={KO_FONT}>
      <AbsoluteFill style={{ background: M.night }}>
        {SHOTS.map((Shot, i) => (
          <Sequence key={i} from={CUTS[i]} durationInFrames={CUTS[i + 1] - CUTS[i]}>
            <Shot start={CUTS[i]} />
          </Sequence>
        ))}
        <Counter />
        <Captions words={WORDS} y={CAPTION_Y} maxWords={2} hideAfterMs={(VOICE_END / 30) * 1000 + 200} />
        <SoundTrack />
      </AbsoluteFill>
    </FontContext.Provider>
  </UiContext.Provider>
);
