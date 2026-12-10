// 춤 전염병 (1518년 스트라스부르), 역사 한 방울. Plan, facts and sources: STORY.md.
// Written natively in Korean; not a recut of the English film (src/films/dancing-plague).
import React from "react";
import { AbsoluteFill, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Character, Pose, Skin } from "../../components/Character";
import { INK_MAIN, INK_SIDE, InkDrop } from "../../components/mascot";
import { UiContext, clamp01, lerp } from "../../components/theme";
import { Captions, FontContext, Label, LightRings, M, MEMPHIS_UI, MOON, OFFSET, SAFE, SH, SW, WARM, skin } from "../../components/memphis";
import { Flash, GROUND, Sfx, STROKE, Stage, makeCues, useLocal } from "../../components/shortkit";
import { KO_FONT } from "../../components/korean";
import { WORDS } from "./words";

const FONT = KO_FONT;
export const DANCING_PLAGUE_KO_DURATION = 1800;
const CAPTION_Y = 1500;
const LABEL_X = (SAFE.left + SW - SAFE.right) / 2;
const LABEL_Y = 400;
const WHITE = "#FFFFFF";

const { cue, end: VOICE_END } = makeCues(WORDS);
const ease = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

const CUTS = [
  0,
  cue("못하는"), // 1  fast cut 2
  cue("사람들에게"), // 2  fast cut 3
  cue("의사들은 왜"), // 3
  cue("천오백십팔"), // 4
  cue("조선은"), // 5
  cue("트로페아"), // 6
  cue("음악도 없었습니다"), // 7
  cue("지치면"), // 8
  cue("며칠"), // 9
  cue("팔월엔"), // 10
  cue("의사들은 피가"), // 11
  cue("그래서 내린"), // 12
  cue("시는"), // 13
  cue("북이"), // 14
  cue("이번엔"), // 15
  cue("그래도"), // 16
  cue("마지막"), // 17
  cue("십자가를"), // 18
  cue("그리고 구월"), // 19
  cue("왜 시작됐는지는"), // 20
  cue("대체"), // 21
  DANCING_PLAGUE_KO_DURATION,
];
const C = CUTS;
type ShotProps = { start: number };
const at = (start: number, phrase: string) => cue(phrase, start) - start;

// ---------------------------------------------------------------------------
// Cast
// ---------------------------------------------------------------------------
/** Two black braids hanging beside the head (head coordinates, radius 88). */
const Braids = (
  <g>
    {[-1, 1].map((s) => (
      <g key={s}>
        {[0, 1, 2, 3].map((k) => (
          <ellipse key={k} cx={s * (84 + k * 3)} cy={10 + k * 34} rx={17} ry={21} fill={M.ink} />
        ))}
        <rect x={s * 96 - 9} y={128} width={18} height={12} rx={3} fill={M.pink} stroke={M.ink} strokeWidth={3} />
      </g>
    ))}
    <path d="M-80,-20 Q-40,-70 0,-62 Q40,-70 80,-20 Q60,-44 0,-40 Q-60,-44 -80,-20 Z" fill={M.ink} />
  </g>
);
/** The doctor's long white beard. */
const Beard = <path d="M-56,44 Q-60,150 0,190 Q60,150 56,44 Q30,70 0,64 Q-30,70 -56,44 Z" fill={WHITE} stroke={M.ink} strokeWidth={5} strokeLinejoin="round" />;
/** The doctor's beige-grey robe with a black collar (torso coordinates). */
const Robe = (
  <g>
    <rect x={-50} y={4} width={100} height={124} rx={30} fill={M.lilac} stroke={M.ink} strokeWidth={5} />
    <path d="M-34,6 L0,44 L34,6" fill="none" stroke={M.ink} strokeWidth={10} strokeLinejoin="round" />
  </g>
);

const TROFFEA: Pose & { skin: Skin } = { ...INK_MAIN, skin: skin(M.pink), hat: Braids };
const DOCTOR: Pose & { skin: Skin } = { ...INK_SIDE, skin: skin(M.cream), hat: Beard, chest: Robe };
const TOWN = (i: number): Pose & { skin: Skin } => ({ ...INK_SIDE, skin: skin(i % 2 ? M.lilac : M.cream) });

/** Dancing that will not stop: stiff, jerky, eyes fixed. `e` = energy (1 fresh, 0.3 spent). */
const dance = (f: number, seed: number, e = 1): Pose => {
  const t = f * 0.28 + seed * 2.1;
  const kick = Math.sin(t * 1.7 + seed) > 0.75 ? 1 : 0;
  return {
    walk: 0.9 * e,
    walkPhase: t * 1.1,
    jump: Math.abs(Math.sin(t)) * 22 * e + kick * 10,
    lean: Math.sin(t * 0.6) * 12 * e,
    headTilt: -Math.sin(t * 0.6 + 0.5) * 14 * e,
    squash: 1 + 0.06 * Math.sin(t * 2),
    hands: {
      l: [-150 + 40 * Math.sin(t * 0.8), -330 - 120 * e * (0.5 + 0.5 * Math.sin(t))],
      r: [150 - 40 * Math.cos(t * 0.8), -260 - 160 * e * (0.5 + 0.5 * Math.cos(t * 1.1))],
    },
    eyes: e > 0.5 ? "wide" : "squint",
    mouthShape: e > 0.5 ? "o" : "wobble",
    brow: 0.8,
    sweat: e < 0.9 ? 1 : 0,
  };
};

// ---------------------------------------------------------------------------
// Props and sets
// ---------------------------------------------------------------------------
const Txt: React.FC<{ x: number; y: number; size: number; children: React.ReactNode; color?: string; anchor?: "start" | "middle" | "end"; rot?: number }> = ({ x, y, size, children, color = M.ink, anchor = "middle", rot = 0 }) => (
  <text x={x} y={y} fontFamily={FONT} fontSize={size} fill={color} textAnchor={anchor} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>
    {children}
  </text>
);

/** Cobbles seen from the side, under the ground line. */
const Cobbles: React.FC<{ y?: number }> = ({ y = GROUND }) => (
  <g>
    <rect x={-400} y={y} width={SW + 800} height={SH} fill={M.floor} />
    <line x1={-400} y1={y} x2={SW + 400} y2={y} stroke={M.ink} strokeWidth={6} />
    {Array.from({ length: 3 }, (_, r) =>
      Array.from({ length: 14 }, (_, i) => (
        <rect key={`${r}-${i}`} x={-300 + i * 120 + (r % 2) * 60} y={y + 20 + r * 50} width={96} height={34} rx={14} fill={M.night} stroke={M.lilac} strokeWidth={5} />
      )),
    )}
  </g>
);

/** An Alsatian half-timbered house: white walls, black beams in crosses, a steep roof. */
const Timber: React.FC<{ x: number; w: number; h: number; y?: number; door?: boolean }> = ({ x, w, h, y = GROUND, door = true }) => {
  const floors = 3;
  const fh = h / floors;
  return (
    <g>
      <path d={`M${x - 16},${y - h} L${x + w / 2},${y - h - w * 0.75} L${x + w + 16},${y - h} Z`} fill={M.pink} {...STROKE} />
      <rect x={x} y={y - h} width={w} height={h} fill={WHITE} {...STROKE} />
      {Array.from({ length: floors }, (_, k) => {
        const top = y - h + k * fh;
        return (
          <g key={k}>
            <line x1={x} y1={top + fh} x2={x + w} y2={top + fh} stroke={M.ink} strokeWidth={10} />
            <line x1={x + w / 2} y1={top} x2={x + w / 2} y2={top + fh} stroke={M.ink} strokeWidth={10} />
            <line x1={x} y1={top} x2={x + w / 2} y2={top + fh} stroke={M.ink} strokeWidth={8} />
            <line x1={x + w} y1={top} x2={x + w / 2} y2={top + fh} stroke={M.ink} strokeWidth={8} />
          </g>
        );
      })}
      {door && <rect x={x + w / 2 - 34} y={y - 120} width={68} height={120} rx={30} fill={M.ink} />}
    </g>
  );
};

const Street: React.FC = () => (
  <g>
    <Timber x={-40} w={300} h={560} />
    <Timber x={300} w={260} h={640} door={false} />
    <Timber x={620} w={300} h={520} />
    <Timber x={960} w={260} h={600} door={false} />
    <Cobbles />
  </g>
);

/** A red rubber stamp that slams onto paper at local frame `t`. */
const Stamp: React.FC<{ x: number; y: number; t: number; text: string; size?: number; rot?: number; ring?: boolean }> = ({ x, y, t, text, size = 70, rot = -10, ring = false }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < t) return null;
  const s = spring({ frame: f - t, fps, config: { damping: 11, stiffness: 260 } });
  const sc = lerp(2.2, 1, s);
  const w = text.length * size * 1.02 + size * 0.7;
  const h = size * 1.5;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${sc})`} opacity={clamp01(s * 2)}>
      {ring ? (
        <circle r={h * 0.75} fill="none" stroke={M.pink} strokeWidth={10} />
      ) : (
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill="none" stroke={M.pink} strokeWidth={10} />
      )}
      <Txt x={0} y={size * 0.36} size={size} color={M.pink}>
        {text}
      </Txt>
    </g>
  );
};

/** The doctor's chart (진료 기록), the film's recurring paper. `lines` = how many prescriptions are written. */
const CHART_ROWS = ["처방 ① 더 춰라", "처방 ② 금지", "처방 ③ 기도"];
const Chart: React.FC<{ x: number; y: number; s?: number; rows?: number; write?: number; cause?: boolean; rot?: number; children?: React.ReactNode }> = ({ x, y, s = 1, rows = 0, write = 1, cause = false, rot = -2, children }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-360} y={-470} width={720} height={940} fill={WHITE} {...STROKE} />
    <rect x={-120} y={-500} width={240} height={60} rx={12} fill={M.lilac} {...STROKE} />
    <Txt x={0} y={-350} size={78}>
      진료 기록
    </Txt>
    <line x1={-300} y1={-310} x2={300} y2={-310} stroke={M.ink} strokeWidth={6} />
    <Txt x={-300} y={-230} size={50} anchor="start">
      환자: 트로페아 외
    </Txt>
    <Txt x={-300} y={-160} size={50} anchor="start">
      증상: 멈추지 않는 춤
    </Txt>
    {CHART_ROWS.map((r, i) => {
      if (i >= rows) return null;
      const last = i === rows - 1;
      const n = last ? Math.ceil(r.length * clamp01(write)) : r.length;
      return (
        <Txt key={r} x={-300} y={-60 + i * 100} size={56} anchor="start" color={i === 0 ? M.pink : M.ink}>
          {r.slice(0, n)}
        </Txt>
      );
    })}
    {[0, 1, 2].map((i) => (
      <line key={i} x1={-300} y1={-40 + i * 100} x2={300} y2={-40 + i * 100} stroke={M.lilac} strokeWidth={4} />
    ))}
    {cause && (
      <Txt x={-300} y={330} size={64} anchor="start">
        원인:
      </Txt>
    )}
    {cause && <line x1={-120} y1={345} x2={300} y2={345} stroke={M.ink} strokeWidth={6} strokeDasharray="18 14" />}
    {children}
  </g>
);

/** A quill, tip at 0,0. */
const Quill: React.FC<{ x: number; y: number; r?: number; s?: number }> = ({ x, y, r = -35, s = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <path d="M0,0 L-10,-60 Q-40,-260 20,-380 Q40,-250 10,-60 Z" fill={WHITE} {...STROKE} />
    <line x1={0} y1={0} x2={5} y2={-300} stroke={M.ink} strokeWidth={5} />
  </g>
);

/** Top-down cobbles for the bird's-eye shots. */
const TopCobbles: React.FC = () => (
  <g>
    <rect x={-200} y={-200} width={SW + 400} height={SH + 400} fill={M.floor} />
    {Array.from({ length: 22 }, (_, r) =>
      Array.from({ length: 12 }, (_, i) => (
        <rect key={`${r}-${i}`} x={-120 + i * 110 + (r % 2) * 55} y={-120 + r * 100} width={92} height={78} rx={26} fill={M.night} stroke={M.lilac} strokeWidth={5} />
      )),
    )}
  </g>
);

/** A shoe print seen from above. */
const Print: React.FC<{ x: number; y: number; r: number; s?: number; color?: string }> = ({ x, y, r, s = 1, color = M.pink }) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <ellipse cx={0} cy={-22} rx={26} ry={36} fill={color} stroke={M.ink} strokeWidth={4} />
    <ellipse cx={0} cy={34} rx={20} ry={22} fill={color} stroke={M.ink} strokeWidth={4} />
  </g>
);

/** A frame drum. */
const Drum: React.FC<{ x: number; y: number; s?: number; hit?: number; cross?: number }> = ({ x, y, s = 1, hit = 0, cross = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s * (1 + hit * 0.06)},${s * (1 - hit * 0.06)})`}>
    <rect x={-90} y={-60} width={180} height={120} fill={M.pink} {...STROKE} />
    <ellipse cx={0} cy={-60} rx={90} ry={26} fill={WHITE} {...STROKE} />
    {[-60, -20, 20, 60].map((zx) => (
      <line key={zx} x1={zx} y1={-40} x2={zx + 20} y2={50} stroke={M.ink} strokeWidth={5} />
    ))}
    {cross > 0 && (
      <g opacity={cross} transform={`scale(${lerp(1.6, 1, cross)})`}>
        <line x1={-130} y1={-120} x2={130} y2={110} stroke={M.pink} strokeWidth={26} strokeLinecap="round" />
        <line x1={130} y1={-120} x2={-130} y2={110} stroke={M.pink} strokeWidth={26} strokeLinecap="round" />
      </g>
    )}
  </g>
);

/** A music note (♪) drawn as shapes. */
const Note: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={-40} cy={60} rx={50} ry={36} transform="rotate(-20 -40 60)" fill={M.ink} />
    <rect x={2} y={-170} width={18} height={230} fill={M.ink} />
    <path d="M20,-170 Q90,-130 70,-50 Q60,-100 20,-110 Z" fill={M.ink} />
  </g>
);

/** The red shoe with a white cross on the toe (side view, toe to the right). */
const RedShoe: React.FC<{ x: number; y: number; s?: number; cross?: number; r?: number }> = ({ x, y, s = 1, cross = 1, r = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <path d="M-120,-20 Q-130,-90 -70,-100 L-10,-100 Q20,-50 90,-40 Q140,-30 140,0 L140,20 L-120,20 Z" fill={M.pink} {...STROKE} />
    <rect x={-128} y={14} width={276} height={22} rx={8} fill={M.ink} />
    <g opacity={clamp01(cross * 2)}>
      <rect x={55} y={-72} width={18} height={Math.max(0, 70 * clamp01(cross * 2))} fill={WHITE} stroke={M.ink} strokeWidth={3} />
      <rect x={34} y={-50} width={Math.max(0, 60 * clamp01(cross * 2 - 1))} height={18} fill={WHITE} stroke={M.ink} strokeWidth={3} />
    </g>
  </g>
);

/** Red shoes worn by a character standing at x (drawn over the feet). */
const WornShoes: React.FC<{ x: number; y?: number; s?: number }> = ({ x, y = GROUND, s = 0.3 }) => (
  <g>
    <RedShoe x={x - 34} y={y - 8} s={s} r={0} />
    <RedShoe x={x + 34} y={y - 8} s={s} r={0} />
  </g>
);

/** Counter (top left): a tear-off calendar page. */
const COUNTER: [number, number, string][] = [
  [C[4], C[10], "7월"],
  [C[10], C[18], "8월"],
  [C[18], C[21], "9월"],
];
const Counter: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const i = COUNTER.findIndex(([a, b]) => f >= a && f < b);
  if (i < 0) return null;
  const seg = COUNTER[i];
  const s = spring({ frame: f - seg[0], fps, config: { damping: 9, stiffness: 220 } });
  const prev = i > 0 && f - seg[0] < 12 ? COUNTER[i - 1][2] : null;
  const tear = clamp01((f - seg[0]) / 12);
  const page = (txt: string, extra: React.CSSProperties = {}) => (
    <div style={{ position: "absolute", inset: 0, background: WHITE, border: `5px solid ${M.ink}`, display: "flex", flexDirection: "column", alignItems: "center", ...extra }}>
      <div style={{ width: "100%", background: M.pink, borderBottom: `5px solid ${M.ink}`, color: WHITE, fontSize: 32, textAlign: "center", padding: "2px 0" }}>1518년</div>
      <div style={{ fontSize: 66, color: M.ink, lineHeight: 1.25 }}>{txt}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: SAFE.left + 10, top: SAFE.top + 10, width: 170, height: 140, fontFamily: FONT, transform: `scale(${0.75 + 0.25 * s})`, transformOrigin: "0 0", filter: OFFSET }}>
      {page(seg[2])}
      {prev && page(prev, { transform: `translate(${tear * 60}px, ${tear * 260}px) rotate(${tear * 40}deg)`, opacity: 1 - tear })}
    </div>
  );
};

/** A plain paper close-up (no stage), with a camera push. */
const Desk: React.FC<{ cam?: { s: number; x: number; y: number }; children: React.ReactNode }> = ({ cam = { s: 1, x: SW / 2, y: SH / 2 }, children }) => (
  <AbsoluteFill style={{ background: M.night }}>
    <AbsoluteFill style={{ transform: `translate(${SW / 2 - cam.x * cam.s}px, ${SH / 2 - cam.y * cam.s}px) scale(${cam.s})`, transformOrigin: "0 0" }}>
      <svg width={SW} height={SH} style={{ overflow: "visible" }}>
        {[[120, 300], [930, 1650], [980, 260]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={40} fill="none" stroke={M.lilac} strokeWidth={8} />
        ))}
        <g style={{ filter: OFFSET }}>{children}</g>
      </svg>
    </AbsoluteFill>
  </AbsoluteFill>
);

// ---------------------------------------------------------------------------
// Shots
// ---------------------------------------------------------------------------
// 1. "춤을 멈추지" Fast cut: a quill writes "더 춰라" on the chart.
const Shot1: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  const t = f / dur;
  const n = Math.min(4, Math.floor(f / 4) + 1);
  return (
    <Desk cam={{ s: lerp(1.5, 1.75, t), x: 540, y: 1100 }}>
      <Chart x={540} y={1000} rows={0} />
      <Txt x={540} y={1140} size={150} color={M.pink}>
        {"더 춰라".slice(0, n)}
      </Txt>
      <Quill x={360 + n * 85} y={1140} />
    </Desk>
  );
};

// 2. "못하는" Fast cut: Troffea's face, spinning.
const Shot2: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  const t = f / dur;
  return (
    <Stage moon={false} floor={false} spots={false} cam={{ s: lerp(2.3, 2.7, t), x: 540, y: 780 }}>
      <g transform={`rotate(${Math.sin(f * 0.9) * 14} 540 820)`}>
        <Character x={540} y={GROUND} {...TROFFEA} {...dance(f * 2, 1)} eyes="squint" mouthShape="wobble" fx="shock" lean={0} />
      </g>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${360 - i * 30},${640 + i * 60} q-60,30 -40,90`} stroke={M.ink} strokeWidth={10} fill="none" strokeLinecap="round" />
      ))}
    </Stage>
  );
};

// 3. "사람들에게," Fast cut: top-down, red footprints appear in a spiral.
const Shot3: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  const t = f / dur;
  const n = Math.min(16, Math.floor(f * 0.7) + 2);
  return (
    <Desk cam={{ s: lerp(1, 1.3, t), x: 540, y: 900 }}>
      <TopCobbles />
      {Array.from({ length: n }, (_, i) => {
        const a = i * 0.75;
        const r = 60 + i * 22;
        return <Print key={i} x={540 + Math.cos(a) * r} y={900 + Math.sin(a) * r} r={(a * 180) / Math.PI + 90 + (i % 2 ? 18 : -18)} s={0.9} />;
      })}
    </Desk>
  );
};

/** The InkDrop mascot on a cream badge. */
const Mascot: React.FC<{ x?: number; y?: number; s?: number; mood: "happy" | "shock" | "cheer" | "sad" }> = ({ x = 190, y = 1300, s = 0.8, mood }) => (
  <g>
    <circle cx={x} cy={y - 40 * s} r={110 * s} fill={WHITE} {...STROKE} />
    <InkDrop x={x} y={y} s={s} mood={mood} />
  </g>
);

// 4. "의사들은 왜 '더 춰라'라고 했을까요?" The doctor shows the prescription; Troffea dances behind.
const Shot4: React.FC<ShotProps> = () => {
  const { f, dur, pop } = useLocal();
  const p = pop(4);
  return (
    <Stage spots={false} moon={false} floor={false} cam={{ s: lerp(1.05, 1.15, f / dur), x: 540, y: 900 }} back={<Street />}>
      <Character x={760} y={GROUND} scale={0.75} {...TROFFEA} {...dance(f, 2)} />
      <Character x={330} y={GROUND} scale={1.05} {...DOCTOR} eyes="dot" mouthShape="open" mouthOpen={0.4} brow={-0.4} lean={4} hands={{ r: [150, -380], l: [-70, -200] }} />
      <g transform={`translate(${470},${640}) rotate(${-6 + Math.sin(f / 9) * 3}) scale(${0.62 * p})`}>
        <rect x={-230} y={-160} width={460} height={320} fill={WHITE} {...STROKE} />
        <Txt x={0} y={-60} size={60}>
          처방
        </Txt>
        <Txt x={0} y={80} size={110} color={M.pink}>
          더 춰라
        </Txt>
      </g>
      <Mascot x={880} y={1380} s={0.7} mood="shock" />
    </Stage>
  );
};

/** The Rhine on a map sheet, with Strasbourg. */
const MapSheet: React.FC<{ x: number; y: number; s?: number; rot?: number; dot?: number }> = ({ x, y, s = 1, rot = 2, dot = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-330} y={-420} width={660} height={840} fill={WHITE} {...STROKE} />
    <path d="M-60,420 Q-40,250 -90,120 Q-140,-20 -60,-150 Q0,-260 -20,-420" stroke={M.lilac} strokeWidth={26} fill="none" />
    <path d="M-330,60 Q-200,0 -100,30" stroke={M.lilac} strokeWidth={8} fill="none" strokeDasharray="20 14" />
    <path d="M-60,420 Q-40,250 -90,120 Q-140,-20 -60,-150 Q0,-260 -20,-420" stroke={M.ink} strokeWidth={4} fill="none" strokeDasharray="2 30" />
    <Txt x={60} y={-300} size={44} color={M.grey}>
      라인강
    </Txt>
    <g transform={`translate(-120,40) scale(${dot})`}>
      <circle r={34} fill={M.pink} {...STROKE} />
    </g>
    <Txt x={-120} y={140} size={56}>
      스트라스부르
    </Txt>
  </g>
);

// 5. "천오백십팔 년 여름, 지금의 프랑스 스트라스부르에서 있었던 일입니다." Map sheet.
const Shot5: React.FC<ShotProps> = ({ start }) => {
  const { f, dur, pop } = useLocal();
  const tCity = at(start, "스트라스부르에서");
  return (
    <AbsoluteFill>
      <Desk cam={{ s: lerp(1, 1.12, f / dur), x: 540, y: 960 }}>
        <MapSheet x={540} y={960} dot={pop(tCity)} />
      </Desk>
      <Label text="지금의 프랑스" x={LABEL_X} y={LABEL_Y} from={tCity + 4} to={9999} size={56} />
    </AbsoluteFill>
  );
};

// 6. "조선은 중종 임금 때였죠." A second sheet slides in: the Korean peninsula.
const KOREA =
  "M-150,-250 L-80,-290 L20,-310 L90,-350 L150,-365 L135,-315 L75,-260 L40,-205 L50,-160 L90,-100 L120,-30 L140,60 L145,150 L120,225 L60,245 L0,262 L-60,248 L-100,258 L-112,200 L-90,150 L-130,95 L-108,45 L-140,0 L-108,-40 L-160,-72 L-138,-120 L-172,-185 Z";
const Shot6: React.FC<ShotProps> = () => {
  const { f, pop } = useLocal();
  const slide = ease(f / 14);
  return (
    <AbsoluteFill>
      <Desk cam={{ s: 1.02 + f * 0.0015, x: 540, y: 960 }}>
        <MapSheet x={lerp(540, 330, slide)} y={960} s={lerp(1, 0.62, slide)} rot={-4} />
        <g transform={`translate(${lerp(1400, 760, slide)},${1000}) rotate(4) scale(0.62)`}>
          <rect x={-330} y={-420} width={660} height={840} fill={WHITE} {...STROKE} />
          <path d={KOREA} fill={M.floor} stroke={M.ink} strokeWidth={8} strokeLinejoin="round" transform="scale(1.15)" />
          <g transform={`translate(-60,-30) scale(${pop(16)})`}>
            <circle r={30} fill={M.pink} {...STROKE} />
          </g>
          <Txt x={0} y={360} size={64}>
            조선
          </Txt>
        </g>
      </Desk>
      <Label text="같은 해 · 중종 13년" x={LABEL_X} y={LABEL_Y} from={16} to={9999} size={56} />
    </AbsoluteFill>
  );
};

// 7. "트로페아 부인이 길 한복판에서 춤을 추기 시작했습니다." The street; she starts.
const Shot7: React.FC<ShotProps> = ({ start }) => {
  const { f, dur } = useLocal();
  const tGo = at(start, "춤을");
  const e = clamp01((f - tGo) / 10);
  const still: Pose = { eyes: "dot", mouth: 0.2, look: 12 };
  const pose = f < tGo ? still : { ...dance(f - tGo, 3, e), eyes: "wide" as const };
  return (
    <AbsoluteFill>
      <Stage spots={false} moon={false} floor={false} cam={{ s: lerp(1, 1.12, f / dur), x: 540, y: 920 }} back={<Street />}>
        <Character x={160} y={GROUND} scale={0.55} {...TOWN(1)} eyes="dot" look={14} />
        <Character x={540} y={GROUND} scale={1.05} {...TROFFEA} {...pose} />
        <Character x={920} y={GROUND} scale={0.55} {...TOWN(0)} eyes={f > tGo + 6 ? "wide" : "dot"} mouthShape={f > tGo + 6 ? "o" : "line"} look={-14} />
      </Stage>
      <Label text="트로페아 부인" x={LABEL_X} y={LABEL_Y} from={6} to={9999} size={56} />
    </AbsoluteFill>
  );
};

// 8. "음악도 없었습니다." A music note gets a red X; only her feet tap.
const Shot8: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  const x = ease((f - 10) / 8);
  return (
    <Stage spots={false} moon={false} floor={false} cam={{ s: lerp(1.6, 1.75, f / dur), x: 540, y: 1000 }} back={<Cobbles />}>
      <Note x={540} y={720} s={1.1} />
      {x > 0 && (
        <g transform={`translate(540,700) scale(${lerp(1.5, 1, x)})`} opacity={x}>
          <line x1={-160} y1={-160} x2={160} y2={160} stroke={M.pink} strokeWidth={34} strokeLinecap="round" />
          <line x1={160} y1={-160} x2={-160} y2={160} stroke={M.pink} strokeWidth={34} strokeLinecap="round" />
        </g>
      )}
      <Character x={540} y={GROUND + 230} scale={1.2} {...TROFFEA} {...dance(f, 5, 0.8)} />
    </Stage>
  );
};

// 9. "지치면 쓰러져 자고, 눈을 뜨면 또 췄습니다." Night and day, twice.
const Shot9: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  const cycle = dur / 2;
  const ph = (f % cycle) / cycle; // 0..1: dance, fall, sleep, wake
  const night = ph > 0.3 && ph < 0.75;
  const fall = ease((ph - 0.25) / 0.08);
  const up = ease((ph - 0.75) / 0.06);
  const asleep = ph > 0.3 && ph < 0.75;
  let pose: Pose;
  if (ph < 0.25) pose = dance(f, 6, 0.6);
  else if (ph < 0.75) pose = { kneel: fall, lean: -25 * fall, headTilt: 40 * fall, eyes: asleep ? "closed" : "squint", mouthShape: "line", mouth: 0, handsY: "hang", squash: 1 - 0.1 * fall };
  else pose = { ...dance(f, 6, 1), jump: 40 * (1 - up) + 20, eyes: "wide" };
  return (
    <Stage
      spots={false}
      moon={false}
      floor={false}
      cam={{ s: 1.08, x: 540, y: 920 }}
      back={
        <>
          {night ? <LightRings x={760} y={560} radii={[300, 210, 130]} colors={MOON} /> : <LightRings x={760} y={560} radii={[320, 230, 150]} colors={WARM} />}
          <circle cx={760} cy={560} r={70} fill={night ? M.cream : M.pink} stroke={M.ink} strokeWidth={6} />
          <Street />
        </>
      }
    >
      <g transform={asleep ? `rotate(${-70 * fall} 540 ${GROUND})` : undefined}>
        <Character x={540} y={GROUND} scale={1} {...TROFFEA} {...pose} />
      </g>
      {asleep &&
        [0, 1, 2].map((i) => {
          const z = ((f * 0.03 + i / 3) % 1);
          return (
            <Txt key={i} x={420 - z * 60} y={900 - z * 220} size={60 + z * 30}>
              Z
            </Txt>
          );
        })}
    </Stage>
  );
};

// 10. "며칠 만에 따라 추는 사람이 서른 명을 넘었죠." People join one by one; tally.
const Shot10: React.FC<ShotProps> = ({ start }) => {
  const { f, dur, pop } = useLocal();
  const tNum = at(start, "서른");
  const joined = Math.min(9, Math.floor(f / 7));
  const count = Math.min(30, Math.round(30 * clamp01(f / (tNum + 6))));
  return (
    <AbsoluteFill>
      <Stage spots={false} moon={false} floor={false} cam={{ s: lerp(1.15, 0.95, ease(f / dur)), x: 540, y: 900 }} back={<Street />}>
        {Array.from({ length: joined }, (_, i) => {
          const tj = i * 7;
          const slide = ease((f - tj) / 8);
          return <Character key={i} x={lerp(1300, 700 + (i % 5) * 130 - Math.floor(i / 5) * 60, slide)} y={GROUND - Math.floor(i / 5) * 90} scale={0.5} {...TOWN(i)} {...dance(f, 10 + i, 0.9)} />;
        })}
        <Character x={300} y={GROUND} scale={0.85} {...TROFFEA} {...dance(f, 3, 0.8)} />
      </Stage>
      <div style={{ position: "absolute", right: SAFE.right + 30, top: LABEL_Y - 60, fontFamily: FONT, fontSize: 130, color: M.pink, WebkitTextStroke: `10px ${M.ink}`, paintOrder: "stroke fill", transform: `scale(${0.8 + 0.2 * pop(tNum)})` }}>
        {count >= 30 ? "30+" : count}
      </div>
    </AbsoluteFill>
  );
};

/** A chronicle scroll with a number on it. */
const Scroll: React.FC<{ x: number; y: number; text: string; red?: boolean }> = ({ x, y, text, red }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-120} y={-150} width={240} height={300} fill={WHITE} {...STROKE} />
    <rect x={-140} y={-170} width={280} height={34} rx={17} fill={M.lilac} {...STROKE} />
    <rect x={-140} y={136} width={280} height={34} rx={17} fill={M.lilac} {...STROKE} />
    {[-90, -55].map((ly) => (
      <line key={ly} x1={-80} y1={ly} x2={80} y2={ly} stroke={M.lilac} strokeWidth={6} />
    ))}
    <Txt x={0} y={60} size={78} color={red ? M.pink : M.ink}>
      {text}
    </Txt>
  </g>
);

// 11. "팔월엔 오십 명이라는 기록도, 사백 명이라는 기록도 있습니다." Two records on a balance.
const Shot11: React.FC<ShotProps> = ({ start }) => {
  const { f, dur, pop } = useLocal();
  const t50 = at(start, "오십");
  const t400 = at(start, "사백");
  const tilt = f < t400 ? 8 * ease((f - t50) / 10) : lerp(8, -8, ease((f - t400) / 10)) + Math.sin((f - t400) / 6) * 3 * clamp01((f - t400 - 10) / 10);
  const bx = 540, by = 820;
  const arm = 300;
  const ly = by - Math.sin((tilt * Math.PI) / 180) * arm;
  const ry = by + Math.sin((tilt * Math.PI) / 180) * arm;
  return (
    <AbsoluteFill>
      <Desk cam={{ s: lerp(1, 1.08, f / dur), x: 540, y: 960 }}>
        <rect x={bx - 14} y={by} width={28} height={420} fill={M.ink} />
        <rect x={bx - 160} y={by + 400} width={320} height={40} fill={M.ink} />
        <line x1={bx - arm * Math.cos((tilt * Math.PI) / 180)} y1={ly} x2={bx + arm * Math.cos((tilt * Math.PI) / 180)} y2={ry} stroke={M.ink} strokeWidth={16} strokeLinecap="round" />
        <circle cx={bx} cy={by} r={22} fill={M.pink} {...STROKE} />
        {[
          [bx - arm, ly - 0, "50명", t50, false],
          [bx + arm, ry - 0, "400명", t400, true],
        ].map(([x, y, txt, t, red]) => (
          <g key={txt as string}>
            <line x1={x as number} y1={y as number} x2={x as number} y2={(y as number) + 60} stroke={M.ink} strokeWidth={6} />
            <g transform={`translate(0,${-(1 - pop(t as number)) * 300})`} opacity={(f >= (t as number)) ? 1 : 0}>
              <Scroll x={x as number} y={(y as number) + 230} text={txt as string} red={red as boolean} />
            </g>
          </g>
        ))}
      </Desk>
      <Label text="?" x={LABEL_X} y={LABEL_Y} from={t400 + 12} to={9999} size={90} />
    </AbsoluteFill>
  );
};

// 12. "의사들은 피가 뜨거워서 그렇다고 했습니다." A boiling red drop; the doctor peers.
const Shot12: React.FC<ShotProps> = () => {
  const { f, dur, pop } = useLocal();
  const wob = Math.sin(f / 3) * 0.04;
  return (
    <AbsoluteFill>
      <Stage spots={false} moon={false} floor cam={{ s: lerp(1.05, 1.15, f / dur), x: 540, y: 900 }} back={<LightRings x={640} y={760} radii={[420, 320, 230, 150]} colors={WARM} />}>
        <Character x={230} y={GROUND} scale={1} {...DOCTOR} eyes="wide" browRaise={0.8} mouthShape="o" lean={10} hands={{ r: [140, -300] }} />
        <g transform={`translate(640,${860}) scale(${(1 + wob) * pop(2)},${(1 - wob) * pop(2)})`}>
          <path d="M0,-260 Q120,-80 150,40 Q160,190 0,200 Q-160,190 -150,40 Q-120,-80 0,-260 Z" fill={M.pink} {...STROKE} />
          <ellipse cx={-50} cy={20} rx={22} ry={40} fill={WHITE} opacity={0.9} />
          {[0, 1, 2, 3].map((i) => {
            const b = ((f * 0.05 + i * 0.27) % 1);
            return <circle key={i} cx={-60 + i * 40} cy={120 - b * 300} r={10 + b * 12} fill="none" stroke={WHITE} strokeWidth={6} opacity={1 - b} />;
          })}
        </g>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${560 + i * 80},${560 - ((f * 3 + i * 20) % 60)} q20,-30 0,-60 q-20,-30 0,-60`} stroke={M.ink} strokeWidth={8} fill="none" strokeLinecap="round" />
        ))}
      </Stage>
      <Label text="뜨거운 피" x={LABEL_X} y={LABEL_Y} from={10} to={9999} size={60} />
    </AbsoluteFill>
  );
};

// 13. "그래서 내린 처방이 '더 춰라'였죠." The chart: prescription 1 is written and stamped.
const Shot13: React.FC<ShotProps> = ({ start }) => {
  const { f, dur } = useLocal();
  const tRx = at(start, "더");
  return (
    <Desk cam={{ s: lerp(1.05, 1.2, f / dur), x: 540, y: 900 }}>
      <Chart x={540} y={980} rows={1} write={(f - 4) / 26}>
        <Stamp x={170} y={-80} t={tRx + 4} text="①" ring size={80} />
      </Chart>
      <Quill x={lerp(250, 760, clamp01((f - 4) / 26))} y={900} />
    </Desk>
  );
};

/** The wooden stage at the horse market. */
const Platform: React.FC<{ x: number; y: number; w: number; build: number }> = ({ x, y, w, build }) => (
  <g>
    {Array.from({ length: 5 }, (_, i) => {
      const p = clamp01(build * 5 - i);
      return <rect key={i} x={x - w / 2 + (i * w) / 5} y={y - 40 - (1 - p) * 500} width={w / 5} height={40} fill={WHITE} {...STROKE} opacity={p > 0 ? 1 : 0} />;
    })}
    {[0.1, 0.5, 0.9].map((k) => (
      <rect key={k} x={x - w / 2 + k * w - 12} y={y} width={24} height={GROUND - y} fill={M.lilac} {...STROKE} opacity={build > 0.9 ? 1 : 0} />
    ))}
  </g>
);
/** A simple horse at a rail (side view, flat). */
const Horse: React.FC<{ x: number; y?: number; s?: number; dir?: 1 | -1 }> = ({ x, y = GROUND, s = 1, dir = 1 }) => {
  const f = useCurrentFrame();
  const nod = Math.sin(f / 10 + x) * 4;
  return (
    <g transform={`translate(${x},${y}) scale(${dir * s},${s})`}>
      {[-90, -60, 60, 90].map((lx) => (
        <rect key={lx} x={lx - 10} y={-130} width={20} height={130} fill={M.lilac} stroke={M.ink} strokeWidth={5} />
      ))}
      <ellipse cx={0} cy={-170} rx={130} ry={60} fill={M.lilac} {...STROKE} />
      <g transform={`rotate(${nod} 110 -200)`}>
        <path d="M90,-200 L150,-320 L210,-300 L230,-250 L170,-250 L130,-170 Z" fill={M.lilac} {...STROKE} />
        <circle cx={185} cy={-290} r={7} fill={M.ink} />
      </g>
      <path d="M-130,-180 Q-180,-150 -170,-90" stroke={M.ink} strokeWidth={14} fill="none" strokeLinecap="round" />
    </g>
  );
};

// 14. "시는 말 시장 앞에 무대를 세우고 악사들을 불렀습니다." The stage goes up; the band arrives.
const Shot14: React.FC<ShotProps> = ({ start }) => {
  const { f, dur } = useLocal();
  const tStage = at(start, "무대를");
  const tBand = at(start, "악사들을");
  const build = clamp01((f - tStage) / 18);
  const STAGE_TOP = GROUND - 200;
  const band = ease((f - tBand) / 12);
  const beat = Math.abs(Math.sin(f * 0.45));
  return (
    <AbsoluteFill>
      <Stage spots={false} moon={false} floor={false} cam={{ s: lerp(1.1, 1, ease(f / dur)), x: 540, y: 900 }} back={<><Timber x={-60} w={280} h={520} /><Timber x={820} w={300} h={560} /><Cobbles /></>}>
        <Horse x={140} s={0.7} />
        <Horse x={950} s={0.6} dir={-1} />
        <Platform x={540} y={STAGE_TOP} w={560} build={build} />
        {band > 0 && (
          <>
            <Character x={lerp(-200, 430, band)} y={STAGE_TOP - 40} scale={0.62} {...TOWN(1)} eyes="happy" mouth={0.6} hands={{ l: [-60, -260], r: [140, -250] }} />
            <Drum x={lerp(-80, 530, band)} y={STAGE_TOP - 150} s={0.5} hit={beat} />
            <Character x={lerp(1300, 680, band)} y={STAGE_TOP - 40} scale={0.62} {...TOWN(0)} eyes="closed" mouth={0.2} lean={-6} hands={{ l: [-100, -360], r: [-60, -320] }} />
            <line x1={lerp(1300, 680, band) - 150} y1={STAGE_TOP - 290} x2={lerp(1300, 680, band) - 40} y2={STAGE_TOP - 220} stroke={M.ink} strokeWidth={14} strokeLinecap="round" />
          </>
        )}
        {band > 0.9 &&
          [0, 1].map((i) => {
            const z = (f * 0.04 + i * 0.5) % 1;
            return (
              <g key={i} opacity={1 - z}>
                <Note x={620 + i * 120 + z * 40} y={STAGE_TOP - 400 - z * 200} s={0.4} />
              </g>
            );
          })}
      </Stage>
      <Label text="말 시장" x={LABEL_X} y={LABEL_Y} from={4} to={9999} size={56} />
    </AbsoluteFill>
  );
};

// 15. "북이 울리자, 오히려 더 늘었죠." Bird's-eye view: dancers multiply round the stage; ① fails.
const HEADS = Array.from({ length: 130 }, (_, i) => {
  const a = i * 2.39996;
  const r = 230 + Math.sqrt(i) * 52;
  return { x: 540 + Math.cos(a) * r, y: 960 + Math.sin(a) * r * 1.05, red: i % 17 === 0 };
});
const Shot15: React.FC<ShotProps> = ({ start }) => {
  const { f, dur } = useLocal();
  const n = Math.round(lerp(14, HEADS.length, ease(f / (dur * 0.75))));
  const tFail = at(start, "늘었죠");
  return (
    <AbsoluteFill>
      <Desk cam={{ s: lerp(1.25, 0.95, ease(f / dur)), x: 540, y: 960 }}>
        <TopCobbles />
        <rect x={360} y={840} width={360} height={240} fill={WHITE} {...STROKE} />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={360 + i * 90} y1={840} x2={360 + i * 90} y2={1080} stroke={M.lilac} strokeWidth={6} />
        ))}
        <circle cx={480} cy={960} r={34} fill={M.lilac} {...STROKE} />
        <circle cx={610} cy={960} r={34} fill={M.lilac} {...STROKE} />
        {HEADS.slice(0, n).map((h, i) => {
          const jig = Math.sin(f * 0.5 + i) * 8;
          return <circle key={i} cx={h.x + jig} cy={h.y + Math.cos(f * 0.45 + i * 1.3) * 8} r={26} fill={h.red ? M.pink : i % 3 ? WHITE : M.lilac} stroke={M.ink} strokeWidth={5} />;
        })}
      </Desk>
      <AbsoluteFill>
        <svg width={SW} height={SH}>
          <g transform={`translate(800,${SAFE.top + 160})`}>
            <rect x={-150} y={-70} width={300} height={140} fill={WHITE} {...STROKE} transform="rotate(4)" />
            <Txt x={0} y={20} size={52}>
              처방 ①
            </Txt>
          </g>
          <g style={{ filter: OFFSET }}>
            <Stamp x={800} y={SAFE.top + 170} t={tFail} text="실패" size={64} rot={-14} />
          </g>
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 16. "이번엔 춤도 음악도 금지했습니다." A notice is nailed up; the drum gets an X; ② stamped.
const Shot16: React.FC<ShotProps> = ({ start }) => {
  const { f, dur, pop } = useLocal();
  const tBan = at(start, "금지했습니다");
  const p = pop(2);
  return (
    <Stage spots={false} moon={false} floor={false} cam={{ s: lerp(1.05, 1.15, f / dur), x: 540, y: 880 }} back={<Cobbles />}>
      <rect x={180} y={GROUND - 700} width={720} height={700} fill={M.lilac} {...STROKE} />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={180} y1={GROUND - 560 + i * 140} x2={900} y2={GROUND - 560 + i * 140} stroke={M.ink} strokeWidth={5} />
      ))}
      <g transform={`translate(540,${GROUND - 420 - (1 - p) * 600}) rotate(-3)`}>
        <rect x={-260} y={-230} width={520} height={460} fill={WHITE} {...STROKE} />
        <circle cx={-220} cy={-190} r={12} fill={M.ink} />
        <circle cx={220} cy={-190} r={12} fill={M.ink} />
        <Txt x={0} y={-110} size={64}>
          알림
        </Txt>
        <Txt x={0} y={10} size={78} color={M.pink}>
          춤 금지
        </Txt>
        <Txt x={0} y={120} size={78} color={M.pink}>
          음악 금지
        </Txt>
        <Stamp x={170} y={170} t={tBan + 6} text="②" ring size={70} />
      </g>
      <Drum x={820} y={GROUND - 70} s={0.7} cross={ease((f - tBan) / 8)} />
    </Stage>
  );
};

// 17. "그래도 멈추지 않았죠." Under the notice, feet still tapping.
const Shot17: React.FC<ShotProps> = () => {
  const { f, dur } = useLocal();
  return (
    <Stage spots={false} moon={false} floor={false} cam={{ s: lerp(1.7, 1.85, f / dur), x: 540, y: 1000 }} back={<><rect x={180} y={GROUND - 700} width={720} height={700} fill={M.lilac} {...STROKE} /><rect x={280} y={GROUND - 650} width={520} height={460} fill={WHITE} {...STROKE} /><Txt x={540} y={GROUND - 400} size={78} color={M.pink}>춤 금지</Txt><Cobbles /></>}>
      {[0, 1, 2].map((i) => (
        <Character key={i} x={330 + i * 210} y={GROUND} scale={0.75} {...(i === 1 ? TROFFEA : TOWN(i))} {...dance(f, 20 + i * 3, 0.7)} />
      ))}
    </Stage>
  );
};

// 18. "마지막 방법은 기도였습니다." Candle light; Troffea kneels; ③.
const Shot18: React.FC<ShotProps> = ({ start }) => {
  const { f, dur } = useLocal();
  const tPray = at(start, "기도였습니다");
  const flick = Math.sin(f * 0.7) * 6;
  return (
    <AbsoluteFill>
      <Stage spots={false} moon={false} floor cam={{ s: lerp(1.1, 1.25, f / dur), x: 540, y: 900 }} back={<LightRings x={760} y={820} radii={[420, 310, 210, 120]} colors={WARM} />}>
        <rect x={730} y={880} width={60} height={GROUND - 880} fill={WHITE} {...STROKE} />
        <path d={`M760,${880} Q${730 + flick},820 760,${770 + flick} Q${790 + flick},820 760,880 Z`} fill={M.pink} stroke={M.ink} strokeWidth={5} />
        <Character x={420} y={GROUND} scale={1.05} {...TROFFEA} kneel={1} eyes="closed" mouth={0} brow={1} headTilt={-6} hands={{ l: [20, -330], r: [50, -330] }} shake={f < tPray ? 2 : 0.5} sweat={1} />
      </Stage>
      <AbsoluteFill>
        <svg width={SW} height={SH}>
          <g transform={`translate(800,${SAFE.top + 160})`}>
            <rect x={-150} y={-70} width={300} height={140} fill={WHITE} {...STROKE} transform="rotate(-3)" />
            <Txt x={0} y={20} size={52}>
              처방 ③
            </Txt>
          </g>
          <Stamp x={800} y={SAFE.top + 300} t={tPray + 4} text="기도" size={60} rot={10} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 19. "십자가를 그린 빨간 신을 신겨, 산 위 성지로 데려갔죠." The cross is painted; the climb.
const Shot19: React.FC<ShotProps> = ({ start }) => {
  const { f } = useLocal();
  const tHill = at(start, "산");
  if (f < tHill) {
    const paint = clamp01((f - 6) / 20);
    return (
      <Desk cam={{ s: lerp(1.25, 1.4, f / tHill), x: 540, y: 960 }}>
        <RedShoe x={520} y={1040} s={2.3} cross={paint} />
        <g transform={`translate(${640 + paint * 40},${780 + Math.sin(f) * 10}) rotate(30)`}>
          <rect x={-14} y={-300} width={28} height={260} fill={M.lilac} {...STROKE} />
          <path d="M-22,-40 L22,-40 L10,20 L-10,20 Z" fill={WHITE} {...STROKE} />
        </g>
      </Desk>
    );
  }
  const lf = f - tHill;
  const walk = lf * 3.2;
  return (
    <AbsoluteFill>
      <Stage
        spots={false}
        moon={false}
        floor={false}
        cam={{ s: 1, x: 540, y: 960 }}
        back={
          <>
            <path d="M-200,1500 L1300,700 L1300,1920 L-200,1920 Z" fill={M.floor} {...STROKE} />
            <g transform="translate(860,700)">
              <rect x={-80} y={-150} width={160} height={150} fill={WHITE} {...STROKE} />
              <path d="M-100,-150 L0,-250 L100,-150 Z" fill={M.pink} {...STROKE} />
              <rect x={-8} y={-330} width={16} height={90} fill={M.ink} />
              <rect x={-34} y={-305} width={68} height={16} fill={M.ink} />
              <rect x={-26} y={-70} width={52} height={70} rx={24} fill={M.ink} />
            </g>
          </>
        }
      >
        {Array.from({ length: 5 }, (_, i) => {
          const x = 380 + walk - i * 190;
          const y = 1500 - (x + 200) * (800 / 1500);
          return (
            <g key={i}>
              <Character x={x} y={y} scale={0.62} {...(i === 0 ? TROFFEA : TOWN(i))} walk={0.9} walkPhase={lf * 0.35 + i} lean={8} eyes="squint" sweat={1} />
              <WornShoes x={x} y={y} s={0.22} />
            </g>
          );
        })}
      </Stage>
      <Label text="성 비투스 성지" x={LABEL_X} y={LABEL_Y} from={4} to={9999} size={56} />
    </AbsoluteFill>
  );
};

// 20. "그리고 구월, 마침내 춤이 멈췄습니다." She sits still on the hilltop in her red shoes.
const Shot20: React.FC<ShotProps> = ({ start }) => {
  const { f, dur } = useLocal();
  const tStop = at(start, "마침내");
  const e = 1 - ease((f - tStop) / 14);
  const pose: Pose = e > 0.05 ? dance(f, 7, 0.3 * e) : { kneel: 0.6, eyes: "closed", mouth: 0.3, brow: 0.6, headTilt: 8, hands: { l: [-70, -150], r: [70, -150] } };
  return (
    <Stage spots={false} moon={false} floor={false} cam={{ s: lerp(1.05, 1.18, f / dur), x: 540, y: 960 }} back={<><LightRings x={540} y={620} radii={[420, 310, 210]} colors={WARM} /><path d="M-200,1250 Q540,1080 1300,1250 L1300,1920 L-200,1920 Z" fill={M.floor} {...STROKE} /></>}>
      <Character x={540} y={1160} scale={1.1} {...TROFFEA} {...pose} />
      <WornShoes x={540} y={1160} s={0.4} />
    </Stage>
  );
};

// 21. "왜 시작됐는지는 지금도 아무도 모릅니다." The full chart; the cause line stays blank.
const Shot21: React.FC<ShotProps> = ({ start }) => {
  const { f, dur, pop } = useLocal();
  const tNobody = at(start, "아무도");
  return (
    <Desk cam={{ s: lerp(1, 1.12, f / dur), x: 540, y: 960 }}>
      <Chart x={540} y={940} rows={3} cause rot={1}>
        <Stamp x={240} y={-80} t={-100} text="①" ring size={56} />
        <Stamp x={240} y={20} t={-100} text="②" ring size={56} />
        <Stamp x={240} y={120} t={-100} text="③" ring size={56} />
        <g transform={`translate(110,300) scale(${pop(tNobody)})`}>
          <Txt x={0} y={60} size={220} color={M.pink}>
            ?
          </Txt>
        </g>
      </Chart>
      <Mascot x={880} y={1560} s={0.6} mood="sad" />
    </Desk>
  );
};

// 22. "대체 무엇이 그 사람들을 춤추게 했을까요?" End card.
const Shot22: React.FC<ShotProps> = () => {
  const { f } = useLocal();
  const word = "원인 불명.";
  const typed = Math.min(word.length, Math.floor(f / 4) + 1);
  const under = clamp01((f - word.length * 4) / 12);
  return (
    <AbsoluteFill style={{ background: M.night }}>
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
        <LightRings x={540} y={860} radii={[520, 400, 290, 190]} colors={WARM} dots={{ r: 330, color: M.pink }} />
        <g style={{ filter: OFFSET }}>
          <Print x={180} y={560} r={-20} s={0.8} />
          <Print x={250} y={480} r={-10} s={0.8} />
          <Print x={860} y={1180} r={160} s={0.8} />
        </g>
      </svg>
      <div style={{ position: "absolute", top: 760, width: SW, textAlign: "center", fontFamily: FONT, fontSize: 180, lineHeight: 1.05, color: WHITE, WebkitTextStroke: `18px ${M.ink}`, paintOrder: "stroke fill" }}>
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
        <InkDrop x={540} y={1340} s={1.1} mood="cheer" />
      </svg>
    </AbsoluteFill>
  );
};

const SHOTS = [Shot1, Shot2, Shot3, Shot4, Shot5, Shot6, Shot7, Shot8, Shot9, Shot10, Shot11, Shot12, Shot13, Shot14, Shot15, Shot16, Shot17, Shot18, Shot19, Shot20, Shot21, Shot22];

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const SoundTrack: React.FC = () => (
  <>
    <Audio src={staticFile("voice/dancing-plague-ko.mp3")} volume={1} />
    <Audio src={staticFile("sfx/roomtone.wav")} volume={0.1} loop />
    <Sfx name="scribble" at={0} vol={0.35} len={C[1]} />
    <Sfx name="whoosh" at={C[1]} vol={0.3} />
    <Sfx name="whoosh" at={C[2]} vol={0.3} />
    {Array.from({ length: 6 }, (_, i) => <Sfx key={`fp${i}`} name="step" at={C[2] + i * 5} vol={0.25} len={8} />)}
    <Sfx name="dpk-feet" at={C[3]} vol={0.3} len={C[4] - C[3]} />
    <Sfx name="pop" at={C[3] + 4} vol={0.3} len={10} />
    <Sfx name="pop" at={cue("스트라스부르에서")} vol={0.35} len={10} />
    <Sfx name="whoosh" at={C[5]} vol={0.3} />
    <Sfx name="gong" at={C[5] + 16} vol={0.15} len={50} />
    <Sfx name="dpk-feet" at={cue("춤을", C[6])} vol={0.3} len={C[7] - cue("춤을", C[6])} />
    <Sfx name="hum" at={C[7]} vol={0.1} len={C[8] - C[7]} />
    <Sfx name="dpk-feet" at={C[7]} vol={0.35} len={C[8] - C[7]} />
    <Sfx name="stamp" at={C[7] + 10} vol={0.35} len={20} />
    <Sfx name="cricket" at={C[8] + 8} vol={0.2} len={40} />
    <Sfx name="dpk-feet" at={C[8]} vol={0.25} len={C[9] - C[8]} />
    {Array.from({ length: 9 }, (_, i) => <Sfx key={`j${i}`} name="pop" at={C[9] + i * 7} vol={0.18} len={8} />)}
    <Sfx name="dpk-crowd" at={C[9]} vol={0.2} len={C[10] - C[9]} />
    <Sfx name="clink" at={cue("오십")} vol={0.35} len={20} />
    <Sfx name="clink" at={cue("사백")} vol={0.4} len={20} />
    <Sfx name="dpk-bubble" at={C[11]} vol={0.35} len={C[12] - C[11]} />
    <Sfx name="scribble" at={C[12] + 4} vol={0.3} len={26} />
    <Sfx name="stamp" at={cue("더", C[12]) + 4} vol={0.45} len={20} />
    <Sfx name="clang" at={cue("무대를") + 2} vol={0.2} len={20} />
    <Sfx name="hooves" at={C[13]} vol={0.15} len={40} />
    <Sfx name="dpk-band" at={cue("악사들을")} vol={0.3} len={C[15] - cue("악사들을")} />
    <Sfx name="dpk-crowd" at={C[14]} vol={0.35} len={C[15] - C[14]} />
    <Sfx name="stamp" at={cue("늘었죠")} vol={0.45} len={20} />
    <Sfx name="slam" at={C[15] + 4} vol={0.35} len={20} />
    <Sfx name="impact" at={cue("금지했습니다")} vol={0.3} />
    <Sfx name="stamp" at={cue("금지했습니다") + 6} vol={0.4} len={20} />
    <Sfx name="dpk-feet" at={C[16]} vol={0.4} len={C[17] - C[16]} />
    <Sfx name="hum" at={C[17]} vol={0.12} len={C[18] - C[17]} />
    <Sfx name="stamp" at={cue("기도였습니다") + 4} vol={0.35} len={20} />
    <Sfx name="scribble" at={C[18] + 6} vol={0.25} len={20} />
    {Array.from({ length: 10 }, (_, i) => <Sfx key={`w${i}`} name="step" at={cue("산") + i * 6} vol={0.2} len={8} />)}
    <Sfx name="shimmer" at={cue("마침내")} vol={0.25} />
    <Sfx name="heartbeat" at={C[20]} vol={0.3} len={C[21] - C[20]} />
    <Sfx name="pop" at={cue("아무도")} vol={0.35} len={10} />
    {Array.from({ length: 6 }, (_, i) => <Sfx key={`ty${i}`} name="type" at={C[21] + i * 4} vol={0.4} len={6} />)}
    <Sfx name="shimmer" at={C[21] + 24} vol={0.3} />
  </>
);

export const DancingPlagueKo: React.FC = () => (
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
        <Flash at={cue("금지했습니다")} />
      </AbsoluteFill>
    </FontContext.Provider>
  </UiContext.Provider>
);

