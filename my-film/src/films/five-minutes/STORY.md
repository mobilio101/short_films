# 딱 5분만. (한걸음)

- Channel: 한걸음 (rules in `HANGEOLEUM.md`; format reference `src/films/test-hangeoleum/`, approved film `src/films/when-where/`).
- Folder `src/films/five-minutes`, branch `film/five-minutes`. Stage: 렌더 대기 (stills approved by the user on 6 Dec 2026; upload info `upload.json`, render order `queue/five-minutes.json`). The user chose to skip the
  "go" wait (6 Dec 2026): voice, `words.ts`, animation `FiveMinutes.tsx` and composition `FiveMinutes` (1560 frames, 52 s)
  are done; approval happens at the stills.
- Voice made: ElevenLabs Brian, `eleven_multilingual_v2`, speed 0.92, stability 0.5, one clip per line in
  `public/voice/five-minutes/line1-9.mp3`; word timings in `words.ts`. "5분" is read as "오 분" (written that way in
  the voice text so it is never misread) and shown as "5분" in captions. Captions: `captions.ko.srt`.
- Film sounds: shared ones from `scripts/make-sfx.mjs` plus this film's own (rain, bird, timer crank, timer tick,
  timer ring, drawer, thud) made in code by `make-sounds.py` into `public/sfx/five-minutes/`.
- Struggle: putting things off (미루기). One small step: open the file for five minutes, nothing more.
- Length goal: about 50 s (1080×1920, 30 fps). Voice: ElevenLabs Brian, `eleven_multilingual_v2`, the same calm
  settings as `when-where` (speed 0.92, stability 0.5), to be confirmed with the user after "go".

## Facts and sources
Paper: Sirois, F. & Pychyl, T. (2013), "Procrastination and the Priority of Short-Term Mood Regulation:
Consequences for Future Self", *Social and Personality Psychology Compass* 7(2):115-127,
doi 10.1111/spc3.12011. Accepted manuscript: https://eprints.whiterose.ac.uk/91793/

What the film says, and where it comes from:
1. Procrastination is treated as a self-regulation failure in which **repairing your mood right now
   comes before your longer-term goal**. (The paper's title and abstract: "the priority of short-term
   mood repair"; procrastination "has a great deal to do with short-term mood repair and emotion
   regulation".) Narration line 4.
2. **The cost is passed on to the future self.** (Abstract: the consequences of procrastination are
   typically borne by the future self; the subtitle "Consequences for Future Self".) Narration line 5.

What the film does **not** claim as research:
- "Open the file for five minutes" (lines 7–8) is our own small, everyday suggestion, said as advice,
  never as "a study shows". The paper is a review and I could not confirm that it tests this.
- "시간이 없는 게 아니에요" (line 2) is shown by the story itself (he has time to clean the whole desk),
  not quoted from the paper.
- **No numbers, no effect sizes, no health claims.** Nothing about guilt, stress or illness.

How it was checked, honestly: the paper itself could not be opened from this cloud session
(eprints.whiterose.ac.uk, Wiley, OpenAlex, CiteSeerX, ResearchGate and bu.edu are all blocked by the
network settings). Points 1 and 2 come from web-search summaries of the title, abstract and the Wiley
and White Rose records, which agree with each other. If the user allows `eprints.whiterose.ac.uk`, I
re-read the abstract and full text before recording and fix anything that does not match.

Other sources (background only, nothing quoted in the film):
- https://compass.onlinelibrary.wiley.com/doi/abs/10.1111/spc3.12011 (publisher record)
- https://www.semanticscholar.org/paper/c98c1e261229b06df57f1ee4a785b51eaeec49a4

Safety: everyday tasks only (a report file), warm tone, no blame. The shadow is never mocked; he
just offers relief, and the hero chooses something else for five minutes.

## Script (Korean, 해요체 throughout; shadow lines in violet)
Hook as a question; the relief; what researchers say; tomorrow's heavier feeling; one step; the title.
The last line points back to the cleaning in the hook, so the Short loops.

| # | Narration | 게으른 나 (violet text) |
|---|---|---|
| 1 | 할 일 앞에서, 왜 갑자기 청소가 하고 싶어질까요? | |
| 2 | 보고서를 열려는 순간, 책상이 눈에 들어와요. 시간이 없는 게 아니에요. | 이것부터 치우고. |
| 3 | 치우고 나면 기분이 좀 나아져요. 막막하던 마음이 잠깐 조용해지거든요. | 봐, 훨씬 낫지? |
| 4 | 심리학자 시로이스와 파이킬은 미루기를 이렇게 봐요. 나중의 목표보다, 지금 기분 나아지는 걸 먼저 고르는 거라고요. | |
| 5 | 그런데 그 막막함은 없어지지 않아요. 내일의 나에게 그대로 넘어가요. | 내일의 내가 하겠지. |
| 6 | 다음 날 아침, 책상은 깨끗한데, 마음은 더 무거워요. | |
| 7 | 그러니까 기분이 좋아질 때까지 기다리지 말고, 딱 5분만 파일을 열어 보세요. 다 안 해도 돼요. | 5분…만…? |
| 8 | 첫 줄 하나를 쓰고 나면, 생각보다 할 만할지도 몰라요. | (shrinking) 청…소…는… |
| 9 | 청소는, 그다음에 해도 늦지 않아요. 딱 5분만. | |

About 280 syllables: roughly 50 s at a calm read.

## Scenes (designed for this film; only the look, the two characters and the split screen come from the format)
What makes this film its own: the **막막함 (the heavy feeling) is a visible thing**, a tangled grey-violet
scribble ball that floats above the laptop. The shadow does not argue; he *hides* it. The split screen
is used in a new way: **오늘 밤 (top) / 내일 아침 (bottom)**, so we watch the hidden ball arrive in
tomorrow. At the end the tangle unwinds into one straight line, which becomes the first line of text
and then the title underline.

Setting: a small room on a rainy evening. Light sources: the laptop screen, the desk lamp, rain-lit
window; later the morning window light. The hero is at a desk, the shadow stands behind his chair.

1. **Intro, 0–2 s, three cuts under 1 s each, camera pushing in** (under line 1): a blinking cursor on
   an empty white page "보고서.docx"; an amber hand grabbing a duster; the hero's face, eyebrows lifting
   with sudden energy, eyes sliding away from the screen.
2. **The desk catches his eye** (line 2): wide shot. The laptop opens; the scribble ball pops up above
   it with a soft thud and the laptop light dims a little. The shadow leans in from behind the chair
   and points at a pen holder: "이것부터 치우고." A wall clock reads 8:00 (plenty of time).
3. **The cleaning spree, the relief** (line 3): a quick, almost happy montage: pens lined up, the
   duster swishes, a spray bottle puffs, books squared. Each time, the shadow stuffs the scribble ball
   further away: into a drawer that he slams shut. The room gets brighter and tidier, the hero's
   eyebrows relax. Shadow, warm and smug: "봐, 훨씬 낫지?" The clock jumps to 11:00.
4. **What researchers say** (line 4): the scene freezes and turns into a simple balance scale drawn in
   thin grey lines: on the left a small cup of warm light labelled "지금 기분", on the right a far-off
   flag labelled "나중의 목표". The shadow drops a little weight on "지금 기분" and the scale tips. Small
   white label at the top: "Sirois & Pychyl, 2013". No numbers.
5. **Passed to tomorrow** (line 5): the screen splits: top "오늘 밤", bottom "내일 아침". Top: the hero
   turns off the lamp, the shadow pats the drawer: "내일의 내가 하겠지." The drawer slides down through
   the split line into the bottom panel, where a second, sleepy amber hero sits at the same desk in grey
   morning light.
6. **The heavier morning** (line 6): bottom panel fills the screen. The desk is spotless, but the drawer
   creaks open and the scribble ball floats out, now twice the size, hanging over the morning hero.
   Eyebrows sink. Quiet: rain has stopped, a bird outside, the clock ticks.
7. **Five minutes** (line 7): close-up. The hero takes a round kitchen timer from the desk (it has sat there all film, unused) and winds it
   to 5 (crank sound). He opens the laptop. The shadow, behind, tilts his head: "5분…만…?" and his slit
   eyes narrow, unsure.
8. **The first line** (line 8): typing. The scribble ball starts to unwind: a loose end of the line
   flies into the screen and becomes the first line of text. With each word, the ball gets smaller and
   so does the shadow ("청…소…는…" crumbles). The timer rings softly; the hero keeps typing.
9. **End card** (line 9): the duster lies on the corner of the clean desk, untouched for now. The last
   straight piece of the line flies up and becomes the violet underline under the title "딱 5분만." in
   white. The shadow is a pebble-sized blob by the timer. No fade to black; the loop goes back to the
   blinking cursor.

New props for this film: laptop with an empty document, the scribble ball (noise-jittered tangle),
desk drawer, duster, spray bottle, pen holder, wall clock, balance scale, kitchen timer, rainy window.
Change while animating: the timer sits on the desk from the start (no shelf), so it is in view the whole time;
on the scale, 게으른 나 stands between the post and the 지금 기분 pan so the labels stay clear.

## Mute test
Amber hero, black shadow with violet outline, dark room with one warm light, split screen: clearly
한걸음 without sound. The new scribble ball is this film's own image.

## Sound (all made in code, `scripts/make-sfx.mjs`)
Soft rain on glass, room tone, the laptop opening, a low thud when the scribble ball appears, duster
swishes, spray puffs, the drawer slam, the clock ticking, a morning bird made with a filtered sine
chirp, the kitchen-timer crank and ticking, keyboard taps, a gentle timer ring.

## Title and upload (draft)
- On screen and video title: **딱 5분만.** + search phrase, e.g. "딱 5분만. (미루는 습관 고치는 법)".
- Written: `upload.json` and `queue/five-minutes.json` (title "딱 5분만. (미루는 습관 고치는 법)", 52 s, channel `step`, ko).
