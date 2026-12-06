// 몰래 만든 글자 (Hangul, 역사 한 방울). Written natively in Korean; see STORY.md.
// Every cut and sound is placed with cue("phrase") from the voice's word timings.
import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Character, EMOTE, Pose, Skin } from "../../components/Character";
import { INK_MAIN, INK_SIDE, InkDrop } from "../../components/mascot";
import { UiContext, clamp01, lerp } from "../../components/theme";
import { Captions, FontContext, GOLD, Label, LightRings, M, MEMPHIS_UI, OFFSET, SAFE, SH, SW, WARM, skin } from "../../components/memphis";
import { Flash, GROUND, Paper, STROKE, Sfx, SpeedLines, Stage, makeCues, useLocal } from "../../components/shortkit";
import { KO_FONT } from "../../components/korean";
import { WORDS } from "./words";

const FONT = KO_FONT;

export const HANGUL_DURATION = 1830; // 61 s at 30 fps: speech ends at 58 s, then a 3 s end card
const CAPTION_Y = 1490;
const LABEL_X = (SAFE.left + SW - SAFE.right) / 2;
const LABEL_Y = 330;

const { cue, end: VOICE_END } = makeCues(WORDS);

const CUTS = [
  0, // 1 brush draws ㄱ by candlelight
  cue("새 글자를"), // 2 letters pop off the page
  cue("만들었다면"), // 3 eyes at the door crack
  cue("천사백사십삼년"), // 4 palace in snow → Sejong at his desk
  cue("조정에"), // 5 twenty-eight letters
  cue("한자를"), // 6 the market: a commoner reads
  cue("그런데 두"), // 7 Choe Manri's procession
  cue("중국과"), // 8 the scroll unrolls
  cue("세종은 물러서지"), // 9 Sejong rises
  cue("너희가"), // 10 the book slams down
  cue("결국"), // 11 a night in jail
  cue("그리고"), // 12 autumn: the book is named
  cue("백성을"), // 13 what the name means
  cue("그런데 그"), // 14 the book vanishes
  cue("천구백사십년"), // 15 found in Andong
  cue("그날"), // 16 what if he had given in?
  VOICE_END + 4, // 17 end card
  HANGUL_DURATION,
];
type ShotProps = { start: number };
const at = (start: number, phrase: string) => cue(phrase, start) - start;

// ---------------------------------------------------------------------------
// Cast
// ---------------------------------------------------------------------------
/** Sejong's mark for the whole film: a black goatee and side whiskers. */
const Beard = (
  <g>
    <path d="M-26,78 Q0,150 26,78 Q0,96 -26,78 Z" fill={M.ink} />
    <path d="M-70,40 Q-74,70 -52,86 M70,40 Q74,70 52,86" fill="none" stroke={M.ink} strokeWidth={9} strokeLinecap="round" />
  </g>
);
/** The king's chest roundel: a white circle with a coiled ink dragon. */
const Roundel = (
  <g transform="translate(0,62)">
    <circle r={30} fill={M.cream} stroke={M.ink} strokeWidth={4} />
    <path d="M-16,8 Q-18,-14 0,-14 Q16,-14 14,0 Q12,12 0,10 Q-8,8 -6,0" fill="none" stroke={M.ink} strokeWidth={5} strokeLinecap="round" />
  </g>
);
/** Official's hat wings (no crown dome, so the drop tip stays visible). */
const Wings = (
  <g>
    <rect x={-188} y={-56} width={112} height={16} rx={8} fill={M.ink} />
    <rect x={76} y={-56} width={112} height={16} rx={8} fill={M.ink} />
    <rect x={-80} y={-60} width={160} height={14} rx={7} fill={M.ink} />
  </g>
);
/** A commoner's headband (manggeon). */
const Band = <rect x={-90} y={-44} width={180} height={16} rx={8} fill={M.ink} />;

const SEJONG: Pose & { skin: Skin } = { ...INK_MAIN, skin: skin(M.pink), hat: Beard, chest: Roundel };
const CHOE: Pose & { skin: Skin } = { ...INK_SIDE, skin: skin(M.cream), hat: Wings };
const OFFICIAL: Pose & { skin: Skin } = { ...INK_SIDE, skin: skin(M.lilac), hat: Wings };
const COMMONER: Pose & { skin: Skin } = { ...INK_SIDE, skin: skin(M.lilac), hat: Band };

// The letters of the first set (the four later lost are left out so viewers recognise them).
const JAMO = ["ㄱ", "ㅋ", "ㆁ", "ㄷ", "ㅌ", "ㄴ", "ㅂ", "ㅍ", "ㅁ", "ㅈ", "ㅊ", "ㅅ", "ㆆ", "ㅎ", "ㅇ", "ㄹ", "ㅿ", "ㆍ", "ㅡ", "ㅣ", "ㅗ", "ㅏ", "ㅜ", "ㅓ", "ㅛ", "ㅑ", "ㅠ", "ㅕ"];

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------
const Candle: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  const flick = 1 + 0.08 * Math.sin(f * 0.9) + 0.04 * Math.sin(f * 2.3);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <rect x={-22} y={-120} width={44} height={120} rx={6} fill={M.cream} {...STROKE} />
      <path d={`M0,-122 Q${-18 * flick},-150 0,${-122 - 60 * flick} Q${18 * flick},-150 0,-122 Z`} fill={M.pink} stroke={M.ink} strokeWidth={5} />
    </g>
  );
};

/** A brush, tip at 0,0, pointing down-left. */
const Brush: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = -30 }) => (
  <g transform={`translate(${x},${y}) scale(${s}) rotate(${rot})`}>
    <path d="M0,0 Q-22,-40 -16,-80 L16,-80 Q22,-40 0,0 Z" fill={M.ink} />
    <rect x={-14} y={-330} width={28} height={256} rx={10} fill={M.lilac} {...STROKE} />
  </g>
);

/** A scroll seen from the front; `open` 0..1 unrolls it downward. */
const Scroll: React.FC<{ x: number; y: number; w?: number; len: number; open: number }> = ({ x, y, w = 360, len, open }) => {
  const h = 20 + len * open;
  return (
    <g transform={`translate(${x},${y})`}>
      <rect x={-w / 2} y={0} width={w} height={h} fill={M.cream} {...STROKE} />
      {Array.from({ length: Math.floor(h / 46) }, (_, i) => (
        <line key={i} x1={-w / 2 + 40} y1={40 + i * 46} x2={w / 2 - 40 - (i % 3) * 30} y2={40 + i * 46} stroke={M.lilac} strokeWidth={12} strokeLinecap="round" />
      ))}
      <rect x={-w / 2 - 20} y={-18} width={w + 40} height={36} rx={18} fill={M.ink} />
      <rect x={-w / 2 - 20} y={h - 18} width={w + 40} height={36} rx={18} fill={M.ink} />
    </g>
  );
};

/** A bound book, front cover. */
const Book: React.FC<{ x: number; y: number; s?: number; title?: string; rot?: number }> = ({ x, y, s = 1, title = "", rot = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s}) rotate(${rot})`}>
    <rect x={-150} y={-200} width={300} height={400} fill={M.lilac} {...STROKE} />
    {[-140, -60, 20, 100].map((yy) => (
      <line key={yy} x1={-150} y1={yy} x2={-120} y2={yy} stroke={M.ink} strokeWidth={6} />
    ))}
    <rect x={-50} y={-170} width={130} height={300} fill={M.cream} stroke={M.ink} strokeWidth={5} />
    {title && (
      <text x={15} y={-120} fontFamily={FONT} fontSize={58} fill={M.ink} textAnchor="middle" style={{ writingMode: "vertical-rl" } as React.CSSProperties}>
        {title}
      </text>
    )}
  </g>
);

/** A block of unreadable Chinese-character-like glyphs, drawn as strokes (no font needed). */
const HanjaBlock: React.FC<{ x: number; y: number; seed: number; s?: number }> = ({ x, y, seed, s = 1 }) => {
  const r = (k: number) => ((Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  const strokes = Array.from({ length: 7 }, (_, k) => {
    const horiz = r(k) > 0.45;
    const a = -34 + r(k + 10) * 68;
    return horiz ? `M${-34 + r(k + 20) * 10},${a} L${34 - r(k + 30) * 10},${a}` : `M${a},${-34 + r(k + 20) * 10} L${a + (r(k + 40) - 0.5) * 20},${34}`;
  });
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {strokes.map((d, i) => (
        <path key={i} d={d} stroke={M.ink} strokeWidth={8} strokeLinecap="round" fill="none" />
      ))}
    </g>
  );
};

/** Palace roof silhouette across the screen. */
const PalaceRoof: React.FC<{ y: number }> = ({ y }) => (
  <g>
    <path d={`M40,${y} Q300,${y - 70} 540,${y - 190} Q780,${y - 70} 1040,${y} L980,${y + 40} L100,${y + 40} Z`} fill={M.ink} />
    <rect x={170} y={y + 40} width={740} height={60} fill={M.lilac} {...STROKE} />
    {[230, 380, 540, 700, 850].map((x) => (
      <rect key={x} x={x - 22} y={y + 100} width={44} height={GROUND - y - 100} fill={M.cream} {...STROKE} />
    ))}
  </g>
);

const Snow: React.FC<{ n?: number; leaves?: boolean }> = ({ n = 26, leaves }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = ((i * 173) % 1100) + Math.sin(f / 18 + i) * 20;
        const y = ((i * 97 + f * (leaves ? 5 : 3)) % 1500) + 150;
        return leaves ? (
          <path key={i} d="M0,-14 Q14,0 0,14 Q-14,0 0,-14 Z" fill={i % 3 ? M.pink : M.lilac} stroke={M.ink} strokeWidth={3} transform={`translate(${x},${y}) rotate(${f * 4 + i * 40})`} />
        ) : (
          <circle key={i} cx={x} cy={y} r={7 + (i % 3) * 3} fill={M.cream} stroke={M.ink} strokeWidth={3} />
        );
      })}
    </g>
  );
};

const BigText: React.FC<{ text: string; x: number; y: number; size: number; color?: string; s?: number; rot?: number }> = ({ text, x, y, size, color = M.pink, s = 1, rot = 0 }) => (
  <div
    style={{
      position: "absolute",
      left: x - 450,
      width: 900,
      top: y - size * 0.6,
      textAlign: "center",
      fontFamily: FONT,
      fontSize: size,
      lineHeight: 1.2,
      color,
      WebkitTextStroke: `${Math.max(8, size / 12)}px ${M.ink}`,
      paintOrder: "stroke fill",
      transform: `scale(${s}) rotate(${rot}deg)`,
    }}
  >
    {text}
  </div>
);

// ---------------------------------------------------------------------------
// Shots
// ---------------------------------------------------------------------------
// 1. "임금이 몰래" Candlelight; a brush draws a red ㄱ.
const Shot1: React.FC<ShotProps> = () => {
  const { f } = useLocal();
  const draw = clamp01((f - 4) / 16);
  const push = 1.6 + 0.4 * clamp01(f / 28);
  const tipX = draw < 0.5 ? lerp(380, 640, draw * 2) : 640;
  const tipY = draw < 0.5 ? 820 : lerp(820, 1080, (draw - 0.5) * 2);
  return (
    <Stage floor={false} moon={false} spots={false} cam={{ s: push, x: 540, y: 900 }}>
      <LightRings x={820} y={760} radii={[520, 380, 260, 160]} colors={WARM} />
      <rect x={300} y={720} width={480} height={460} fill={M.cream} {...STROKE} />
      <path d="M380,820 L640,820 L640,1080" fill="none" stroke={M.pink} strokeWidth={46} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      <Candle x={860} y={1120} s={0.9} />
      <Brush x={tipX} y={tipY} s={1} rot={-28} />
    </Stage>
  );
};

// 2. "새 글자를" Cut: letters pop off the page.
const Shot2: React.FC<ShotProps> = () => {
  const { f, pop } = useLocal();
  const letters = ["ㄱ", "ㄴ", "ㅁ", "ㅅ", "ㅇ"];
  const spots = [[300, 700], [740, 640], [520, 900], [260, 1080], [780, 1040]];
  return (
    <AbsoluteFill>
      <Stage floor={false} moon={false} spots={false} cam={{ s: 1.05 + 0.15 * clamp01(f / 15), x: 540, y: 880 }}>
        <LightRings x={540} y={880} radii={[560, 420, 300]} colors={WARM} dots={{ r: 360, color: M.pink }} />
        <rect x={190} y={560} width={700} height={660} fill={M.cream} {...STROKE} />
      </Stage>
      {letters.map((l, i) => (
        <BigText key={l} text={l} x={spots[i][0]} y={spots[i][1]} size={210} s={pop(i * 2, 7)} rot={(i % 2 ? 1 : -1) * 8} color={i === 0 ? M.pink : M.cream} />
      ))}
    </AbsoluteFill>
  );
};

// 3. "만들었다면, 신하들은 가만히 있었을까요?" Eyes at a door crack; the mascot gasps.
const Shot3: React.FC<ShotProps> = () => {
  const { f, pop } = useLocal();
  const push = 1 + 0.25 * clamp01(f / 70);
  const p = pop(4, 10);
  const look = Math.sin(f / 9) * 10;
  return (
    <AbsoluteFill>
      <Stage floor={false} moon={false} spots={false} cam={{ s: push, x: 540, y: 900 }}>
        <rect x={60} y={380} width={430} height={1100} fill={M.lilac} {...STROKE} />
        <rect x={590} y={380} width={430} height={1100} fill={M.lilac} {...STROKE} />
        {[480, 700, 920, 1140, 1360].map((yy) => (
          <g key={yy}>
            <line x1={60} y1={yy} x2={490} y2={yy} stroke={M.ink} strokeWidth={5} />
            <line x1={590} y1={yy} x2={1020} y2={yy} stroke={M.ink} strokeWidth={5} />
          </g>
        ))}
        <rect x={490} y={380} width={100} height={1100} fill={M.ink} />
        {[640, 860, 1080].map((yy, i) => (
          <g key={yy} transform={`translate(${540 + look},${yy})`}>
            {[-24, 24].map((dx) => (
              <g key={dx}>
                <ellipse cx={dx} cy={0} rx={22} ry={28} fill="#FFFFFF" stroke={M.ink} strokeWidth={3} />
                <circle cx={dx + look * 0.6} cy={4} r={9} fill={M.ink} />
              </g>
            ))}
            {i === 1 && <path d="M-46,-40 L-4,-30 M46,-40 L4,-30" stroke={M.cream} strokeWidth={6} strokeLinecap="round" />}
          </g>
        ))}
      </Stage>
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
        <g style={{ filter: OFFSET }}>
          <circle cx={850} cy={560} r={110 * p} fill={M.night} stroke={M.ink} strokeWidth={6} />
          <g transform={`scale(${p})`} style={{ transformOrigin: "850px 560px" }}>
            <InkDrop x={850} y={630} s={0.85} mood="shock" />
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// 4. "천사백사십삼년 겨울, 조선의 세종대왕은" Snow on the palace, then Sejong at his desk.
const Shot4: React.FC<ShotProps> = ({ start }) => {
  const { f } = useLocal();
  const tKing = at(start, "세종대왕은");
  if (f < tKing) {
    return (
      <AbsoluteFill>
        <Stage moon={{ x: 820, y: 400 }} cam={{ s: 1 + 0.08 * clamp01(f / 60), x: 540, y: 900 }}>
          <PalaceRoof y={700} />
          <Snow />
        </Stage>
        <Label text="조선 · 1443년 겨울" x={LABEL_X} y={LABEL_Y} from={3} to={9999} />
      </AbsoluteFill>
    );
  }
  const lf = f - tKing;
  return (
    <AbsoluteFill>
      <Stage moon={false} cam={{ s: 1.2 + 0.08 * clamp01(lf / 40), x: 520, y: GROUND - 260 }}>
        <LightRings x={760} y={GROUND - 300} radii={[480, 350, 230]} colors={WARM} />
        <Character x={430} y={GROUND} scale={0.95} {...SEJONG} kneel={0.6} look={16} brow={-0.3} mouth={0.2} hands={{ l: [130, -250], r: [190, -270] }} />
        <rect x={420} y={GROUND - 160} width={420} height={40} fill={M.lilac} {...STROKE} />
        <rect x={450} y={GROUND - 120} width={30} height={120} fill={M.lilac} {...STROKE} />
        <rect x={780} y={GROUND - 120} width={30} height={120} fill={M.lilac} {...STROKE} />
        <rect x={560} y={GROUND - 190} width={200} height={34} fill={M.cream} stroke={M.ink} strokeWidth={4} />
        <Candle x={800} y={GROUND - 160} s={0.7} />
      </Stage>
      <Label text="세종대왕" x={LABEL_X} y={LABEL_Y} from={tKing + 2} to={9999} />
    </AbsoluteFill>
  );
};

// 5. "조정에 미리 알리지도 않고 새 글자 스물여덟 자를 내놓았습니다." Twenty-eight letters pop into a grid.
const Shot5: React.FC<ShotProps> = ({ start }) => {
  const { f, pop } = useLocal();
  const t28 = at(start, "스물여덟");
  const step = Math.max(1, (t28 + 8) / 28);
  const n = Math.min(28, Math.max(0, Math.floor(f / step)));
  return (
    <AbsoluteFill>
      <Stage floor={false} moon={false} cam={{ s: 1 + 0.06 * clamp01(f / 90), x: 540, y: 900 }}>
        <LightRings x={540} y={880} radii={[560, 420, 300]} colors={WARM} />
        <g transform="translate(540,880) rotate(-1.5)">
          <Paper w={820} h={900} />
        </g>
      </Stage>
      {JAMO.map((j, i) => {
        if (i >= n) return null;
        const col = i % 6;
        const row = Math.floor(i / 6);
        return <BigText key={i} text={j} x={225 + col * 126} y={530 + row * 165} size={104} color={i < 17 ? M.ink : M.pink} s={pop(Math.round(i * step), 9)} />;
      })}
      <Label text={`${n}자`} x={LABEL_X} y={LABEL_Y} from={2} to={9999} size={64} />
    </AbsoluteFill>
  );
};

// 6. "한자를 모르는 백성도 쉽게 읽고 쓰게 하려는 글자였죠." A commoner sweats over Hanja, then beams at Hangul.
const Shot6: React.FC<ShotProps> = ({ start }) => {
  const { f, pop } = useLocal();
  const tEasy = at(start, "쉽게");
  const happy = f >= tEasy;
  return (
    <Stage moon={false} cam={{ s: 1.1, x: 540 + Math.min(f, 60) * 0.8, y: GROUND - 280 }}>
      <LightRings x={560} y={GROUND - 420} radii={[480, 350, 230]} colors={happy ? GOLD : WARM} />
      <Character x={380} y={GROUND} scale={1} {...COMMONER} look={18} {...(happy ? EMOTE.joy : { ...EMOTE.fear, kneel: 0 })} sweat={happy ? 0 : 1} />
      <g transform={`translate(720,${GROUND - 420})`}>
        {happy ? (
          <g transform={`scale(${pop(tEasy, 8)})`}>
            <Paper w={300} h={360} />
          </g>
        ) : (
          <g>
            <Paper w={300} h={360} />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <HanjaBlock key={i} x={-75 + (i % 2) * 150} y={-110 + Math.floor(i / 2) * 110} seed={i + 3} s={1} />
            ))}
          </g>
        )}
      </g>
      {happy && (
        <text x={720} y={GROUND - 380} textAnchor="middle" fontFamily={FONT} fontSize={110} fill={M.pink} stroke={M.ink} strokeWidth={6} paintOrder="stroke" transform={`scale(${pop(tEasy + 3, 8)})`} style={{ transformOrigin: `720px ${GROUND - 420}px` }}>
          가나다
        </text>
      )}
    </Stage>
  );
};

// 7. "그런데 두 달 뒤, 집현전 학자 최만리가 신하들과 함께 상소를 올렸습니다." The procession.
const Shot7: React.FC<ShotProps> = ({ start }) => {
  const { f } = useLocal();
  const tChoe = at(start, "최만리가");
  const march = Math.min(f, 70) * 7;
  return (
    <AbsoluteFill>
      <Stage moon={false} cam={{ s: 0.95, x: 540, y: GROUND - 240 }}>
        <g transform={`translate(${-march},0)`}>
          {[0, 1, 2, 3].map((i) => (
            <Character key={i} x={900 + i * 230} y={GROUND} scale={0.72} {...(i === 0 ? CHOE : OFFICIAL)} seed={i + 5} walk={1} walkPhase={f * 0.45 + i} brow={-0.7} eyes="glare" look={-14} handsY={190} held={i === 0 ? <Scroll x={0} y={-20} w={150} len={30} open={1} /> : undefined} />
          ))}
        </g>
      </Stage>
      <Label text="집현전 학자 최만리 · 1444년" x={LABEL_X} y={LABEL_Y} from={tChoe} to={9999} size={44} />
    </AbsoluteFill>
  );
};

// 8. "중국과 다른 글자를 만드는 건, 스스로 오랑캐가 되는 일입니다!" The scroll unrolls to the floor.
const Shot8: React.FC<ShotProps> = ({ start }) => {
  const { f } = useLocal();
  const tShout = at(start, "오랑캐가");
  const open = clamp01((f - 4) / 26);
  const push = 1.05 + 0.25 * clamp01((f - tShout) / 12);
  return (
    <AbsoluteFill>
      <Stage moon={false} cam={{ s: push, x: 500, y: GROUND - 330 }}>
        <LightRings x={480} y={GROUND - 400} radii={[460, 330, 210]} colors={WARM} />
        <Character x={420} y={GROUND} scale={1} {...CHOE} {...(f >= tShout ? EMOTE.rage : { brow: -0.6, mouthShape: "open" as const, mouthOpen: 0.5 })} look={18} hands={{ l: [120, -330], r: [230, -330] }} />
        <Scroll x={760} y={GROUND - 340} w={260} len={420} open={open} />
      </Stage>
      {f >= tShout && <SpeedLines at={tShout} />}
    </AbsoluteFill>
  );
};

// 9. "세종은 물러서지 않았습니다." Sejong rises from the throne; tilt up.
const Shot9: React.FC<ShotProps> = () => {
  const { f } = useLocal();
  const rise = clamp01(f / 24);
  return (
    <Stage moon={false} spots={false} cam={{ s: 1.5, x: 540, y: lerp(GROUND - 60, GROUND - 360, clamp01(f / 30)) }}>
      <LightRings x={540} y={GROUND - 380} radii={[560, 430, 310, 200]} colors={GOLD} />
      <rect x={330} y={GROUND - 520} width={420} height={520} rx={20} fill={M.lilac} {...STROKE} />
      <Character x={540} y={GROUND} scale={1} {...SEJONG} kneel={lerp(0.6, 0, rise)} brow={-0.8} eyes="dot" mouth={-0.2} look={0} fists hands={{ l: [-80, -170], r: [80, -170] }} />
    </Stage>
  );
};

// 10. "너희가 운서를 아느냐? 내가 바로잡지 않으면, 누가 바로잡겠느냐!" The book slams; officials reel.
const Shot10: React.FC<ShotProps> = ({ start }) => {
  const { f, pop } = useLocal();
  const tSlam = at(start, "아느냐");
  const tWho = at(start, "누가");
  const slam = f >= tSlam;
  const bookY = slam ? GROUND - 190 : lerp(GROUND - 520, GROUND - 460, clamp01(f / 10));
  const reel = slam ? Math.min(1, pop(tSlam, 8)) : 0;
  return (
    <AbsoluteFill>
      <Stage moon={false} cam={{ s: 1.05 + (f >= tWho ? 0.12 * clamp01((f - tWho) / 10) : 0), x: 560, y: GROUND - 300 }}>
        <LightRings x={330} y={GROUND - 400} radii={[460, 330, 210]} colors={WARM} />
        <rect x={180} y={GROUND - 170} width={420} height={40} fill={M.lilac} {...STROKE} />
        <Character x={300} y={GROUND} scale={0.95} {...SEJONG} {...(f >= tWho ? EMOTE.point : { brow: -0.9, mouthShape: "open" as const, mouthOpen: 0.6 })} look={18} />
        <Book x={460} y={bookY} s={0.4} rot={slam ? -90 : -80} />
        {[0, 1, 2].map((i) => (
          <Character key={i} x={700 + i * 150} y={GROUND} scale={0.62} {...(i === 0 ? CHOE : OFFICIAL)} seed={i + 5} look={-16} {...EMOTE.shock} lean={-10 - reel * 18} jump={reel * 20 * (1 - clamp01((f - tSlam - 10) / 10))} />
        ))}
      </Stage>
      <Flash at={tSlam} />
      {slam && <SpeedLines at={tSlam} dir={1} />}
    </AbsoluteFill>
  );
};

// 11. "결국 반대한 신하들은 의금부에 갇혔다가 이튿날에야 풀려났습니다." Bars; night to day; the door opens.
const Shot11: React.FC<ShotProps> = ({ start }) => {
  const { f } = useLocal();
  const tNext = at(start, "이튿날에야");
  const tFree = at(start, "풀려났습니다");
  const sky = clamp01((f - tNext + 6) / 18); // 0 = moon, 1 = sun
  const open = clamp01((f - tFree) / 10);
  return (
    <AbsoluteFill>
      <Stage moon={false} cam={{ s: 1, x: 540, y: GROUND - 300 }}>
        <g transform={`translate(0,${sky * 300})`}>
          <LightRings x={760} y={480} radii={[240, 170, 110]} colors={WARM} />
          <circle cx={760} cy={480} r={70} fill={M.cream} stroke={M.ink} strokeWidth={6} />
        </g>
        <g transform={`translate(0,${(1 - sky) * 300})`} opacity={sky}>
          <LightRings x={300} y={480} radii={[240, 170, 110]} colors={GOLD} />
          <circle cx={300} cy={480} r={70} fill={M.pink} stroke={M.ink} strokeWidth={6} />
        </g>
        {[0, 1, 2].map((i) => (
          <Character key={i} x={350 + i * 190} y={GROUND} scale={0.7} {...(i === 1 ? CHOE : OFFICIAL)} seed={i + 5} {...(open > 0.5 ? { ...EMOTE.sad, walk: 1, walkPhase: f * 0.3 } : EMOTE.sad)} />
        ))}
        <g transform={`translate(${open * 560},0)`}>
          <rect x={200} y={GROUND - 560} width={680} height={24} fill={M.ink} />
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={210 + i * 80} y={GROUND - 560} width={20} height={560} fill={M.ink} />
          ))}
        </g>
      </Stage>
      <Label text="하룻밤" x={LABEL_X} y={LABEL_Y} from={4} to={9999} />
    </AbsoluteFill>
  );
};

// 12. "그리고 천사백사십육년 가을, 세종은 이 글자를 '훈민정음'," Autumn leaves; the title is stamped.
const Shot12: React.FC<ShotProps> = ({ start }) => {
  const { f, pop } = useLocal();
  const tName = at(start, "'훈민정음'");
  return (
    <AbsoluteFill>
      <Stage moon={false} cam={{ s: 1 + 0.1 * clamp01(f / 120), x: 540, y: 900 }}>
        <LightRings x={540} y={860} radii={[540, 400, 280]} colors={GOLD} />
        <Book x={540} y={900} s={f >= tName ? 1.4 + 0.12 * (1 - Math.min(1, pop(tName, 8))) : 1.4} title={f >= tName ? "훈민정음" : ""} />
        <Snow n={18} leaves />
      </Stage>
      <Label text="1446년 가을" x={LABEL_X} y={LABEL_Y} from={3} to={9999} />
      <Flash at={tName} />
    </AbsoluteFill>
  );
};

// 13. "백성을 가르치는 바른 소리라는 이름으로 세상에 내놓았습니다." The meaning, then pages fly to the people.
const Shot13: React.FC<ShotProps> = ({ start }) => {
  const { f, pop } = useLocal();
  const tOut = at(start, "세상에");
  const parts = [
    { big: "훈", small: "가르치다", at: 0 },
    { big: "민", small: "백성", at: at(start, "백성을") + 2 },
    { big: "정", small: "바르다", at: at(start, "바른") },
    { big: "음", small: "소리", at: at(start, "소리라는") },
  ];
  if (f < tOut) {
    return (
      <AbsoluteFill style={{ background: M.night }}>
        <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
          <LightRings x={540} y={900} radii={[540, 400, 280]} colors={WARM} />
        </svg>
        {parts.map((p, i) => (
          <React.Fragment key={i}>
            <BigText text={p.big} x={240 + (i % 2) * 520} y={620 + Math.floor(i / 2) * 420} size={220} color={M.cream} s={pop(p.at, 9)} />
            <BigText text={p.small} x={240 + (i % 2) * 520} y={820 + Math.floor(i / 2) * 420} size={64} color={M.pink} s={pop(p.at + 4, 9)} />
          </React.Fragment>
        ))}
      </AbsoluteFill>
    );
  }
  const lf = f - tOut;
  return (
    <Stage moon={false} cam={{ s: 1, x: 540, y: GROUND - 300 }}>
      <LightRings x={540} y={GROUND - 400} radii={[520, 380, 260]} colors={GOLD} />
      {[0, 1, 2, 3, 4].map((i) => {
        const t = clamp01((lf - i * 3) / 22);
        return (
          <g key={i} transform={`translate(${lerp(540, 150 + i * 200, t)},${lerp(GROUND - 520, GROUND - 330, t) - Math.sin(t * Math.PI) * 220}) rotate(${t * 360})`}>
            <rect x={-40} y={-50} width={80} height={100} fill={M.cream} {...STROKE} />
          </g>
        );
      })}
      {[0, 1, 2, 3, 4].map((i) => (
        <Character key={i} x={150 + i * 200} y={GROUND} scale={0.55} {...COMMONER} skin={skin(i % 2 ? M.cream : M.lilac)} seed={i + 30} {...(lf > 14 + i * 3 ? EMOTE.joy : { mouth: 0.3 })} />
      ))}
    </Stage>
  );
};

// 14. "그런데 그 원리를 적은 책은 오백 년 가까이 자취를 감췄다가," The book goes into a box; years spin.
const Shot14: React.FC<ShotProps> = () => {
  const { f } = useLocal();
  const { durationInFrames: d } = useVideoConfig();
  const sink = clamp01((f - 4) / 14);
  const shut = f >= 20;
  const year = f < 22 ? 1446 : Math.round(lerp(1446, 1940, clamp01((f - 22) / Math.max(1, d - 30))));
  return (
    <AbsoluteFill>
      <Stage floor={false} moon={false} cam={{ s: 1.05, x: 540, y: 1000 }}>
        <LightRings x={540} y={960} radii={[500, 360, 230]} colors={WARM} />
        {!shut && <Book x={540} y={lerp(700, 1080, sink)} s={0.6} title="훈민정음" />}
        <rect x={250} y={1000} width={580} height={360} fill={M.lilac} {...STROKE} />
        <rect x={shut ? 230 : 230 - 300 * (1 - clamp01((f - 14) / 6))} y={970} width={620} height={50} fill={M.lilac} {...STROKE} opacity={f >= 14 ? 1 : 0} />
        {shut &&
          Array.from({ length: 14 }, (_, i) => (
            <circle key={i} cx={270 + ((i * 97) % 540)} cy={980 - ((f * 1.5 + i * 23) % 120)} r={6} fill={M.lilac} opacity={0.8} />
          ))}
      </Stage>
      <Label text={`${year}년`} x={LABEL_X} y={560} from={18} to={9999} size={100} color={year === 1940 ? M.pink : M.cream} />
    </AbsoluteFill>
  );
};

// 15. "천구백사십년 안동에서야 다시 나타났습니다." A pin on Andong, then the box opens with rings of light.
const Shot15: React.FC<ShotProps> = ({ start }) => {
  const { f, pop } = useLocal();
  const tAppear = at(start, "다시");
  if (f < tAppear) {
    return (
      <AbsoluteFill>
        <Stage floor={false} moon={false} cam={{ s: 1 + 0.1 * clamp01(f / 40), x: 560, y: 860 }}>
          <g transform="translate(540,880) rotate(1.5)">
            <Paper w={760} h={980} />
          </g>
          {/* a simple outline of the southern peninsula */}
          <path d="M330,430 L470,400 L600,440 L720,400 L840,430 L860,470 L800,560 L760,640 L740,720 L770,800 L790,900 L800,1000 L780,1100 L740,1180 L680,1230 L600,1210 L540,1250 L470,1220 L420,1240 L400,1150 L430,1080 L390,1000 L420,920 L380,860 L330,820 L360,760 L300,700 L250,640 L280,560 L240,500 Z" fill={M.cream} stroke={M.ink} strokeWidth={6} strokeLinejoin="round" />
          <g transform={`translate(700,960) scale(${pop(6)})`}>
            <path d="M0,0 C-40,-60 -46,-90 -46,-110 A46,46 0 1 1 46,-110 C46,-90 40,-60 0,0 Z" fill={M.pink} {...STROKE} />
            <circle cx={0} cy={-110} r={16} fill={M.cream} stroke={M.ink} strokeWidth={5} />
          </g>
          <text x={640} y={990} fontFamily={FONT} fontSize={48} fill={M.ink} textAnchor="end" opacity={clamp01((f - 10) / 6)}>안동</text>
        </Stage>
        <Label text="안동 · 1940년" x={LABEL_X} y={LABEL_Y} from={4} to={9999} />
      </AbsoluteFill>
    );
  }
  const lf = f - tAppear;
  const lid = clamp01(lf / 10);
  return (
    <AbsoluteFill>
      <Stage floor={false} moon={false} cam={{ s: 1.05 + 0.1 * clamp01(lf / 40), x: 540, y: 940 }}>
        <LightRings x={540} y={900} radii={[560 * lid + 60, 420 * lid + 40, 280 * lid + 20, 160 * lid + 10]} colors={GOLD} dots={{ r: 360, color: M.pink }} />
        <rect x={250} y={1000} width={580} height={360} fill={M.lilac} {...STROKE} />
        <g transform={`rotate(${-lid * 70} 230 1000)`}>
          <rect x={230} y={970} width={620} height={50} fill={M.lilac} {...STROKE} />
        </g>
        <Book x={540} y={lerp(1080, 780, clamp01((lf - 4) / 14))} s={0.6} title="훈민정음" />
      </Stage>
      <Label text="훈민정음 해례본" x={LABEL_X} y={LABEL_Y} from={tAppear + 4} to={9999} />
    </AbsoluteFill>
  );
};

// 16. "그날 세종이 물러섰다면, 지금 우리는 무슨 글자로 이 이야기를 읽고 있을까요?"
// A page of unreadable Hanja-like strokes wobbles, then turns back into Hangul; Sejong smiles at us.
const Shot16: React.FC<ShotProps> = ({ start }) => {
  const { f, pop } = useLocal();
  const tNow = at(start, "지금");
  const tRead = at(start, "이야기를");
  if (f < tRead) {
    const shake = f >= tNow ? Math.sin(f * 1.4) * 4 : 0;
    return (
      <Stage floor={false} moon={false} cam={{ s: 1 + 0.1 * clamp01(f / 100), x: 540 + shake, y: 900 }}>
        <LightRings x={540} y={880} radii={[540, 400, 280]} colors={WARM} />
        <g transform="translate(540,880) rotate(-1)">
          <Paper w={800} h={900} />
        </g>
        {Array.from({ length: 30 }, (_, i) => (
          <HanjaBlock key={i} x={240 + (i % 5) * 150} y={520 + Math.floor(i / 5) * 130} seed={i + 11} s={0.95} />
        ))}
        {f >= tNow && (
          <text x={540} y={1400} textAnchor="middle" fontFamily={FONT} fontSize={160} fill={M.pink} stroke={M.ink} strokeWidth={8} paintOrder="stroke" transform={`scale(${pop(tNow, 8)})`} style={{ transformOrigin: "540px 1340px" }}>
            ?!
          </text>
        )}
      </Stage>
    );
  }
  const lf = f - tRead;
  return (
    <Stage moon={false} cam={{ s: 1.2 + 0.2 * clamp01(lf / 60), x: 540, y: GROUND - 330 }}>
      <LightRings x={540} y={GROUND - 420} radii={[540, 400, 280, 170]} colors={GOLD} dots={{ r: 360, color: M.pink }} />
      <Candle x={830} y={GROUND} s={0.9} />
      <Character x={480} y={GROUND} scale={1} {...SEJONG} look={0} eyes="happy" mouth={0.9} brow={0.2} headTilt={-6} hands={{ l: [-90, -170], r: [90, -170] }} />
    </Stage>
  );
};

// 17. End card: "훈민정음." with the red underline; loops back to the brush in shot 1.
const Shot17: React.FC<ShotProps> = () => {
  const { f } = useLocal();
  const text = "훈민정음.";
  const typed = Math.min(text.length, Math.floor(f / 3) + 1);
  const under = clamp01((f - text.length * 3) / 10);
  return (
    <AbsoluteFill style={{ background: M.night }}>
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
        <LightRings x={540} y={860} radii={[520, 400, 290, 190]} colors={WARM} dots={{ r: 300, color: M.pink }} />
        <g style={{ filter: OFFSET }}>
          <Brush x={560 + Math.sin(f / 8) * 30} y={720} s={0.7} rot={-28} />
        </g>
      </svg>
      <div style={{ position: "absolute", top: 780, width: SW, textAlign: "center", fontFamily: FONT, fontSize: 170, lineHeight: 1.05, color: M.cream, WebkitTextStroke: `16px ${M.ink}`, paintOrder: "stroke fill" }}>
        {text.slice(0, typed)}
      </div>
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
        <path
          d={Array.from({ length: 41 }, (_, i) => `${i ? "L" : "M"}${200 + i * 17},${1010 + Math.sin(i * 0.6 + f * 0.3) * 14}`).join(" ")}
          fill="none"
          stroke={M.pink}
          strokeWidth={16}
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

const SHOTS = [Shot1, Shot2, Shot3, Shot4, Shot5, Shot6, Shot7, Shot8, Shot9, Shot10, Shot11, Shot12, Shot13, Shot14, Shot15, Shot16, Shot17];

// ---------------------------------------------------------------------------
// Year counter, top left: 1443 → 1444 → 1446 → 1940. Hidden while the big year label spins (14).
// ---------------------------------------------------------------------------
const YearCounter: React.FC = () => {
  const f = useCurrentFrame();
  if (f < CUTS[3] || f >= CUTS[15] || (f >= CUTS[13] && f < CUTS[14])) return null;
  const steps: [number, number][] = [
    [CUTS[3], 1443],
    [CUTS[6], 1444],
    [CUTS[11], 1446],
    [CUTS[14], 1940],
  ];
  const [last, year] = steps.filter(([c]) => c <= f).pop()!;
  const k = clamp01((f - last) / 8);
  const s = 1 + 0.25 * (1 - k) * Math.sin(k * Math.PI);
  return (
    <div style={{ position: "absolute", left: SAFE.left, top: 212, fontFamily: FONT, fontSize: 46, color: M.ink, background: M.cream, border: `5px solid ${M.ink}`, boxShadow: `6px 6px 0 ${M.shadow}`, padding: "2px 14px", transform: `scale(${s})`, transformOrigin: "left center" }}>
      {year}년
    </div>
  );
};

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const SoundTrack: React.FC = () => {
  const C = CUTS;
  return (
    <>
      <Audio src={staticFile("voice/hangul.mp3")} volume={0.9} />
      <Audio src={staticFile("sfx/roomtone.wav")} volume={0.1} loop />
      {/* intro: three cuts */}
      <Sfx name="whoosh" at={0} vol={0.25} />
      <Sfx name="scribble" at={4} vol={0.3} len={20} />
      {Array.from({ length: 5 }, (_, i) => <Sfx key={`p${i}`} name="pop" at={C[1] + i * 2} vol={0.22} len={8} />)}
      <Sfx name="creak" at={C[2]} vol={0.3} len={40} />
      {/* winter, the 28 letters */}
      <Sfx name="hiss" at={C[3]} vol={0.12} rate={0.6} len={90} />
      {Array.from({ length: 14 }, (_, i) => <Sfx key={`j${i}`} name="pop" at={C[4] + 2 + i * 6} vol={0.14} len={6} rate={1.1 + (i % 3) * 0.1} />)}
      <Sfx name="shimmer" at={cue("쉽게")} vol={0.3} />
      {/* the petition */}
      {Array.from({ length: 8 }, (_, i) => <Sfx key={`m${i}`} name="step" at={C[6] + i * 8} vol={0.28} len={8} />)}
      <Sfx name="whoosh" at={C[7] + 4} vol={0.3} />
      <Sfx name="impact" at={cue("오랑캐가")} vol={0.22} />
      <Sfx name="rumble" at={C[8]} vol={0.3} />
      <Sfx name="boom" at={cue("아느냐")} vol={0.3} len={40} />
      <Sfx name="impact" at={cue("아느냐")} vol={0.2} />
      {/* jail */}
      <Sfx name="slam" at={C[10] + 2} vol={0.4} />
      <Sfx name="cricket" at={C[10] + 10} vol={0.25} len={60} />
      <Sfx name="creak" at={cue("풀려났습니다")} vol={0.35} len={40} />
      {/* autumn, the name */}
      <Sfx name="stamp" at={cue("'훈민정음'")} vol={0.45} len={20} />
      <Sfx name="shimmer" at={cue("'훈민정음'") + 4} vol={0.3} />
      {[cue("백성을"), cue("바른"), cue("소리라는")].map((t, i) => <Sfx key={`w${i}`} name="pop" at={t} vol={0.25} len={8} />)}
      <Sfx name="whoosh" at={cue("세상에")} vol={0.3} />
      <Sfx name="cheer" at={cue("세상에") + 12} vol={0.15} len={40} />
      {/* lost and found */}
      <Sfx name="slam" at={C[13] + 20} vol={0.35} />
      <Sfx name="tick" at={C[13] + 22} vol={0.2} len={C[14] - C[13] - 24} />
      <Sfx name="pop" at={C[14] + 6} vol={0.3} len={10} />
      <Sfx name="creak" at={cue("다시")} vol={0.3} len={30} />
      <Sfx name="shimmer" at={cue("다시") + 6} vol={0.35} />
      {/* the question */}
      <Sfx name="static" at={cue("지금")} vol={0.15} len={cue("이야기를") - cue("지금")} />
      <Sfx name="shimmer" at={cue("이야기를")} vol={0.3} />
      {Array.from({ length: 5 }, (_, i) => <Sfx key={`t${i}`} name="type" at={C[16] + i * 3} vol={0.4} len={6} />)}
      <Sfx name="shimmer" at={C[16] + 18} vol={0.3} />
    </>
  );
};

export const Hangul: React.FC = () => (
  <UiContext.Provider value={MEMPHIS_UI}>
    <FontContext.Provider value={KO_FONT}>
      <AbsoluteFill style={{ background: M.night }}>
        {SHOTS.map((Shot, i) => (
          <Sequence key={i} from={CUTS[i]} durationInFrames={CUTS[i + 1] - CUTS[i]}>
            <Shot start={CUTS[i]} />
          </Sequence>
        ))}
        <YearCounter />
        <Captions words={WORDS} y={CAPTION_Y} maxWords={2} hideAfterMs={(VOICE_END / 30) * 1000 + 200} />
        <SoundTrack />
      </AbsoluteFill>
    </FontContext.Provider>
  </UiContext.Provider>
);
