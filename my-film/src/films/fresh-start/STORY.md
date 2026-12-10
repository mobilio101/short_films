# 월요일 말고, 오늘. (한걸음)

- Channel: 한걸음 (rules in `HANGEOLEUM.md`; format reference `src/films/when-where/`).
- Folder `src/films/fresh-start`, branch `film/fresh-start`. Stage: 렌더 대기 (stills approved by the user on 10 Dec 2026; upload info `upload.json`, render order `queue/fresh-start.json`). Voice `public/voice/fresh-start/line1-10.mp3`,
  word timings `words.ts`, animation `FreshStart.tsx` (composition `FreshStart`, 1650 frames, 55 s), captions
  `captions.ko.srt`, own sounds `make-sounds.py` -> `public/sfx/fresh-start/`, stills `stills.png` (approval at the stills, per the
  Approval rule in `SESSIONS.md`).
- Struggle: starting over / "월요일부터". One small step: tonight, draw the line yourself and walk for ten minutes.
- Length goal: about 50 s (1080×1920, 30 fps). Voice: ElevenLabs Brian, `eleven_multilingual_v2`, speed 0.92,
  stability 0.5 (same calm settings as the approved 한걸음 films), one clip per line.

## Facts and sources
Paper: Dai, H., Milkman, K. L. & Riis, J. (2014), "The Fresh Start Effect: Temporal Landmarks Motivate
Aspirational Behavior", *Management Science* 60(10):2563-2582, https://doi.org/10.1287/mnsc.2014.1901

What the film says, and where it comes from (all from the paper's abstract):
1. Google searches for "diet" rise after temporal landmarks, including **the start of a new week** (Study 1).
   Narration line 5.
2. Gym visits (Study 2) and commitments to pursue goals (Study 3) also rise after landmarks such as the start
   of a new year, a new month, a birthday or a holiday. Narration line 6 lists these behaviours and landmarks
   together, as the abstract does, and does not tie one landmark to one study.
3. The authors' explanation: landmarks split time into **new mental accounting periods**, which lets people
   set past failures aside ("the previous period") and start pursuing their goals. Narration line 7
   ("새 칸", "지난 실수는 지난 칸에").

What the film does **not** claim as research:
- "You can draw your own line tonight" and "walk ten minutes" (lines 8–9) are our own gentle suggestion,
  said as advice, never as "a study shows". The 2014 paper studies calendar landmarks; I did not confirm in
  the original that a self-made "today" landmark works, so the film does not say so.
- **No numbers, no percentages, no effect sizes, no university names.** No diet or health claims: the chicken
  is never called bad, and the step is a ten-minute walk.

How it was checked, honestly: the full paper could not be opened from this cloud session (the Wharton faculty
PDF, INFORMS, SSRN, Crossref and OpenAlex are all blocked by the network settings). Points 1 to 3 come from two
web searches that returned the abstract's content (ACM DL, Semantic Scholar, EconPapers and CiNii records of the
same abstract agree). Only what the abstract says is used. If the user allows `faculty.wharton.upenn.edu`, I
re-read the full text and fix anything that does not match before the render order is merged.

Other records of the paper:
- https://econpapers.repec.org/RePEc:inm:ormnsc:v:60:y:2014:i:10:p:2563-2582
- https://www.semanticscholar.org/paper/f2d7b7a5c53fa4ae79bc1ab03fe7be928de908db

## Script (Korean, 해요체 throughout; shadow lines in violet)
Hook as a question; Thursday night's "망했어"; the wasted weekend; the research (it's not just you); the turn
("꼭 월요일이어야 할까요?"); one step; the title. The last line answers the hook, so the Short loops.

| # | Narration | 게으른 나 (violet text) |
|---|---|---|
| 1 | 다이어트는 왜 꼭 월요일부터일까요? | |
| 2 | 목요일 밤, 치킨 한 조각에 이번 주 계획이 무너져요. | 이번 주는 망했어. |
| 3 | 그럼 꼭 이 말이 나오죠. 월요일부터 다시 하자. | 월요일부터 진짜로. |
| 4 | 그렇게 금요일, 토요일, 일요일은 그냥 흘려보내요. | 어차피 월요일부터니까. |
| 5 | 나만 그런 게 아니에요. 미국 연구팀이 구글 다이어트 검색을 살펴봤더니, 한 주가 막 시작될 때 늘었어요. | |
| 6 | 헬스장 가는 사람도, 목표를 다짐하는 사람도, 새해나 새 달, 생일 같은 날 뒤에 늘었고요. | |
| 7 | 연구팀은 이렇게 봤어요. 날짜가 시간을 새 칸으로 나눠 주면, 지난 실수는 지난 칸에 두고 새로 시작하기 쉬워진다고요. | |
| 8 | 근데 그 칸, 꼭 월요일에만 나눌 수 있을까요? 오늘 밤에 선을 그어도 돼요. | 월요일…인데? |
| 9 | 치킨은 지난 칸에 두고, 지금 딱 십 분만 걸어 보세요. | (shrinking) 월…요…일… |
| 10 | 새 출발은, 월요일 말고 오늘. | |

About 280 syllables: roughly 50 s at a calm read.

### 번역투로 들릴 수 있는 문장 5개 (user review, KOREAN_STYLE.md review loop)
1. 7번 "날짜가 시간을 새 칸으로 나눠 주면" — 논문 개념(mental accounting period)을 옮긴 말이라 딱딱할 수 있어요.
2. 5번 "미국 연구팀이 구글 다이어트 검색을 살펴봤더니" — "연구팀이 ~했더니" 이야기체로 썼지만 명사가 길게 이어져요.
3. 10번 "새 출발은, 월요일 말고 오늘." — "fresh start"를 옮긴 느낌이 날 수 있어요.
4. 2번 "치킨 한 조각에 이번 주 계획이 무너져요." — 사물 주어("계획이")가 영어식으로 들릴 수 있어요.
5. 6번 "헬스장 가는 사람도, 목표를 다짐하는 사람도, ~뒤에 늘었고요." — 나열이 길고 "~뒤에 늘었다"가 번역 문장처럼 들릴 수 있어요.

## Scenes (designed for this film; only the look, the two characters and the split screen come from the format)
What makes this film its own: **the days are stepping stones (징검다리) across a dark night stream.** The hero
stands on 목 (Thursday). Far to the right, the 월 (Monday) stone glows like a small sunrise, the only bright
thing in the world, and the shadow keeps pointing at it. The film's step is literal: at the end the hero draws
a glowing chalk line across his own Thursday stone, leaves the chicken box on the "old" side and steps over.
No calendar, no sticky note, no couch (those belonged to `when-where`).

Light sources: the open fridge (intro, line 2), the phone, the glowing Monday stone, the hero's chalk line,
and a streetlight on the walk at the end.

1. **Intro, 0–2 s, three cuts under 1 s each, camera pushing in** (under line 1): a chicken box lid lifting,
   warm fridge light on it; a phone note "다이어트 1일차" getting a line through it; the hero's face, eyebrows
   sliding down.
2. **Thursday night** (line 2): split screen. Bottom: the hero at a small kitchen table at night, the fridge
   door open, one drumstick in his hand, then the plan on his phone dims. Top: the shadow rises behind the
   fridge door, medium size: "이번 주는 망했어."
3. **The stream appears** (line 3): the kitchen floor turns into dark water and the table into the 목 stone;
   a row of stones appears to the right: 금, 토, 일, and far away 월, glowing. The shadow points at it:
   "월요일부터 진짜로." He grows.
4. **The weekend washes away** (line 4): the shadow tosses snack wrappers and boxes onto 금, 토, 일, each stone
   dimming and sinking a little; the hero just watches Monday's glow. The shadow, now huge, lounges across the
   stones: "어차피 월요일부터니까."
5. **The research, full screen** (lines 5–7): the camera rises; the stream becomes a long winding row of a
   year's stones. Line 5: above every stone that starts a week, a small search bar pops up with "다이어트".
   Line 6: a gym door with footprints and a pledge card pop up above other stones: a 1월 1일 stone with a tiny
   firework, a "1일" stone, a stone with a birthday cake. No charts, no numbers. Line 7: thin glowing lines
   drop between the stones, cutting the row into 칸; wrappers on the old side stay behind as the line falls.
6. **The turn** (line 8): back to the split screen on Thursday night. The hero looks down at his own stone,
   picks up a piece of chalk (it glows amber). Top: the shadow squints, "월요일…인데?"
7. **The one step** (line 9): the hero draws a line across the 목 stone; the chicken box slides to the left
   half (지난 칸). He puts on his shoes and steps over to the right half. In the top panel the word 월요일
   falls apart letter by letter and the shadow shrinks with each one.
8. **Ten minutes, tonight** (line 10): full screen: the stone becomes a pavement under one streetlight; the
   hero walks into the light; a tiny shadow, pebble-sized, trails behind. Title "월요일 말고, 오늘." in white
   with the violet underline drawing in. The loop returns to the chicken box.

New props: fridge with glow, kitchen table, chicken box and drumstick, phone note, stepping stones with day
letters, the Monday glow, snack wrappers, search bar, gym door, pledge card, birthday cake, firework, chalk,
streetlight pavement.

## Sound (all made in code)
Shared sounds from `scripts/make-sfx.mjs` (room tone, pop, whoosh, scribble, step, shimmer, puff, cricket, hum)
plus this film's own made by `make-sounds.py` into `public/sfx/fresh-start/`: fridge hum, night stream, chalk
scrape, box slide, splash plop for the wrappers.

## Title and upload (draft)
- On screen: **월요일 말고, 오늘.** Video title: "월요일 말고, 오늘. (다이어트 월요일부터 하는 이유)".
- Upload info: `upload.json` (copied into `queue/fresh-start.json`).
