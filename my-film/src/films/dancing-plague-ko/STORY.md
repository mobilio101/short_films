# 춤 전염병 (1518년 스트라스부르), 역사 한 방울

- Channel: 역사 한 방울 (Korean). Shares the topic line with Inkredible's `dancing-plague`
  (`channels/TOPICS.md`), but this is a **separate film**: script written natively in Korean
  (`KOREAN_STYLE.md`), its own angle, its own scenes. The English STORY.md was used only for facts and
  sources; its script and shot list were not used.
- Angle: **"처방전" (the prescriptions)**. The film is built like a doctor's chart: 처방 ① "더 춰라",
  처방 ② "금지", 처방 ③ "기도", and the last line of the chart, **원인: 아무도 모름**. The English film
  follows a day counter and ends on the band; this one follows the three cures and ends on the empty
  "원인" line. Korean touch: one line places 1518 in 조선 history (중종 13년).
- Length: 60 s (1800 frames). Korean script 467 characters; fitted speed 1.18× (limit 1.2×).
- Voice: ElevenLabs Brian, `eleven_v3`, stability 0.5, emotion tags. Raw 70.2 s, pauses over 0.45 s
  trimmed, fitted with `scripts/fit-voice.py … dancing-plague-ko 58 0.45`: speech ends at 58.0 s.
  Voice: `public/voice/dancing-plague-ko.mp3`, timings: `words.ts`.
- Captions and on-screen text: Black Han Sans (`KO_FONT`), `maxWords={2}`.
- End card: **원인 불명.**

## Facts (checked online, 10 Dec 2026)

| Fact | What we say | Source |
|---|---|---|
| Start | July 1518 (usually 14 July), Strasbourg (then Holy Roman Empire, now France). A woman, named Frau Troffea in four of six chronicles, starts dancing in the street. | Wikipedia; Britannica; National Geographic; History.com |
| How she danced | For about a week, stopping only to sleep; no music. | Wikipedia ("for a week only stopping to sleep"); History.com |
| Spread | "Within days more than thirty" joined. | Wikipedia (citing Pennant-Rea); History.com |
| How many | By August **between 50 and 400**. Sources disagree, so the script names both numbers as "records say". | Wikipedia; History.com; Britannica |
| Doctors' answer | Contemporary explanation: **overheated blood**; physicians prescribed that the afflicted "dance themselves free of it". | Wikipedia; History.com |
| What the city did | A stage before the **horse market**, musicians (pipes, drums, horns). Wikipedia marks the guild-hall and helper details as "claims", so we leave those out. | History.com; Public Domain Review (search snippet, the site is blocked from this machine); National Geographic |
| It backfired; ban | "This backfired, and the council was forced to ban public dancing." | Wikipedia |
| Prayer, red shoes | Dancers were sent to the shrine of Saint Vitus (Saverne); by contemporary accounts they wore **red shoes with painted crosses**; in September the last dancers were led to a **mountaintop chapel**. | Wikipedia; National Geographic; History.com |
| End | The outbreak ended in **September 1518**. | Wikipedia; History.com; National Geographic |
| Cause | Unknown. Leading theory: stress-induced mass psychogenic illness (John Waller); ergot poisoning suggested but doubted. **The film says only "아무도 모릅니다".** | Wikipedia; Britannica; History.com |
| 조선 in 1518 | 1518 = 무인년, **중종 13년** (중종 반정 1506; 기묘사화 1519 = 중종 14년). | 조선왕조실록 중종실록 연표 (general reference) |

**Left out on purpose (not confirmed):** any death count ("15 a day" is from later accounts; the city's
own records do not mention deaths, Wikipedia "Veracity"); one exact number of dancers; any cause; the
guild halls and hired strongmen; Troffea's husband; the day she stopped.

**Dramatic licence** (core facts true): "그래도 멈추지 않았죠" (the ban did not end it; the end came only
after the shrine in September), "북이 울리자" (the band played pipes and drums), the acting, the stamps on the
chart (our visual device, not a historical document).

### Sources
- Wikipedia, Dancing plague of 1518: https://en.wikipedia.org/wiki/Dancing_plague_of_1518
- Britannica, dancing plague of 1518: https://www.britannica.com/event/dancing-plague-of-1518
- National Geographic, "dancing plague of 1518": https://www.nationalgeographic.com/history/article/dancing-plague-of-1518-strasbourg-choreomania
- History.com, "What Was the Dancing Plague of 1518?": https://www.history.com/articles/what-was-the-dancing-plague-of-1518
- Public Domain Review, "The Dancing Plague of 1518": https://publicdomainreview.org/essay/the-dancing-plague-of-1518/ (not reachable from this machine; used only through search snippets)

### YouTube check
Korean search (10 Dec 2026) turned up articles and long videos about "춤 전염병 / 무도병", no Short built
around the doctors' prescriptions. Most titles push "죽을 때까지 춤췄다"; our film makes no death claim
and is built on the three cures and the unanswered cause.

## Voiceover script (as recorded; emotion tags removed)

Ending style: ~습니다 with occasional ~죠 (as in `myeongnyang`).

춤을 멈추지 못하는 사람들에게, 의사들은 왜 "더 춰라"라고 했을까요? 천오백십팔 년 여름, 지금의 프랑스
스트라스부르에서 있었던 일입니다. 조선은 중종 임금 때였죠. 트로페아 부인이 길 한복판에서 춤을 추기
시작했습니다. 음악도 없었습니다. 지치면 쓰러져 자고, 눈을 뜨면 또 췄습니다. 며칠 만에 따라 추는 사람이
서른 명을 넘었죠. 팔월엔 오십 명이라는 기록도, 사백 명이라는 기록도 있습니다. 의사들은 피가 뜨거워서
그렇다고 했습니다. 그래서 내린 처방이 "더 춰라"였죠. 시는 말 시장 앞에 무대를 세우고 악사들을
불렀습니다. 북이 울리자, 오히려 더 늘었죠. 이번엔 춤도 음악도 금지했습니다. 그래도 멈추지 않았죠.
마지막 방법은 기도였습니다. 십자가를 그린 빨간 신을 신겨, 산 위 성지로 데려갔죠. 그리고 구월, 마침내
춤이 멈췄습니다. 왜 시작됐는지는 지금도 아무도 모릅니다. 대체 무엇이 그 사람들을 춤추게 했을까요?

Changes before recording: first draft was 541 characters (1.26×, too fast); cut "음악도 없었고, 아무 말도
없었습니다" to "음악도 없었습니다", "당황한 시는" to nothing, "오백 년이 지난 지금도" to "지금도", "성 비투스 성지" to
"산 위 성지" (the name stays on screen as a label).

### 번역투로 들릴 수 있는 문장 5개 (please check by ear)
1. "춤을 멈추지 못하는 사람들에게, 의사들은 왜 "더 춰라"라고 했을까요?" (long subject + quote inside one question)
2. "천오백십팔 년 여름, 지금의 프랑스 스트라스부르에서 있었던 일입니다." ("지금의 ~" can sound like a textbook translation)
3. "팔월엔 오십 명이라는 기록도, 사백 명이라는 기록도 있습니다." ("~라는 기록도 있다" is close to "records say")
4. "북이 울리자, 오히려 더 늘었죠." (no subject: 누가 늘었는지 바로 들리는지)
5. "십자가를 그린 빨간 신을 신겨, 산 위 성지로 데려갔죠." (relative clause before 신; 주어 "시는" 생략)

### KOREAN_STYLE checklist
- [x] No "~라는 사람이": 트로페아 부인이 (name only).
- [x] No 그는/그녀는/그들은; subjects dropped where clear.
- [x] No passive (~에 의해, ~되어졌다).
- [x] One idea per sentence, each one breath.
- [x] Spoken numbers: 천오백십팔 년, 서른 명, 오십 명, 사백 명, 팔월, 구월.
- [x] Facts match the table; nothing added for sound.

## Cast and look
- **트로페아 부인** (main, red `INK_MAIN`): two black braids hanging from the sides of the head (no cap
  over the drop tip). From the shrine on she wears **red shoes with white crosses** (kept to the end).
- **의사** (white `INK_SIDE`): long white beard and a beige-grey robe with a black collar.
- **Townspeople**: white and beige-grey `INK_SIDE`.
- **Musicians**: beige-grey with a drum and a pipe.
- **InkDrop mascot**: shocked in the hook, nervous by the chart, cheering on the end card.
- **The chart (진료 기록)**: a white paper sheet with black lines and red stamps, our recurring device:
  처방 ① 더 춰라 → 처방 ② 금지 → 처방 ③ 기도 → 원인: ?
- **Counter** (top left, a tear-off calendar page): `1518년 7월` → `8월` → `9월` (9월 from the red shoes on: the hilltop chapel was in September).
- No shadow (no single inner struggle).

## Scene list (cut on `cue()` from the word timings, `DancingPlagueKo.tsx`)

| # | Time (s) | Narration | Picture |
|---|---|---|---|
| 1 | 0.0–0.8 | 춤을 멈추지 | **Fast cut 1**: close on a quill writing "더 춰라" on the chart, push-in. |
| 2 | 0.8–1.2 | 못하는 | **Fast cut 2**: Troffea's face spinning, squinting, motion lines, push-in. |
| 3 | 1.2–2.2 | 사람들에게, | **Fast cut 3**: top-down cobbles; red footprints appear in a spiral, push-in. |
| 4 | 2.2–5.6 | 의사들은 왜 … 했을까요? | The bearded doctor holds up the prescription, Troffea dances behind; InkDrop shocked. |
| 5 | 5.6–10.0 | 천오백십팔 년 여름 … 일입니다 | Map sheet: the Rhine, a red dot "스트라스부르"; tag "지금의 프랑스". Counter appears: 1518년 7월. |
| 6 | 10.0–12.4 | 조선은 중종 임금 때였죠 | A second sheet slides in: the Korean peninsula; tag "같은 해 · 중종 13년". |
| 7 | 12.4–16.4 | 트로페아 부인이 … 시작했습니다 | Alsatian street (half-timbered houses); Troffea starts dancing; tag "트로페아 부인". |
| 8 | 16.4–18.0 | 음악도 없었습니다 | Silence: a big music note gets a red X; only her feet tap. |
| 9 | 18.0–21.4 | 지치면 쓰러져 자고 … 또 췄습니다 | Time-lapse: she drops asleep (zzz) under moon rings, springs up under sun rings, twice. |
| 10 | 21.4–24.2 | 며칠 만에 … 서른 명을 넘었죠 | Townspeople join in a line behind her one by one; tally pops "30+". |
| 11 | 24.2–28.4 | 팔월엔 오십 명 … 사백 명 … | Counter → 8월. Two chronicle scrolls on a balance scale, "50명" and "400명", tipping; "?" tag. |
| 12 | 28.4–30.9 | 의사들은 피가 뜨거워서 | A big red blood drop on flat heat rings, bubbling; doctor peers in; tag "뜨거운 피". |
| 13 | 30.9–33.8 | 그래서 내린 처방이 "더 춰라" | The chart: "처방 ① 더 춰라" written, red stamp slams. |
| 14 | 33.8–37.5 | 시는 말 시장 앞에 … 불렀습니다 | Horse-market square: stage planks drop in, drummer and piper climb up; tag "말 시장". |
| 15 | 37.5–39.7 | 북이 울리자, 오히려 더 늘었죠 | Bird's-eye view of the square: dancing heads multiply around the stage; "실패" stamp on ①. |
| 16 | 39.7–42.1 | 이번엔 춤도 음악도 금지 | A notice is nailed up: "춤 금지 · 음악 금지"; a drum gets a red X; stamp ②. |
| 17 | 42.1–44.1 | 그래도 멈추지 않았죠 | Low close-up under the notice: feet still tapping. |
| 18 | 44.1–46.1 | 마지막 방법은 기도였습니다 | Candle light rings; Troffea kneels, hands together; stamp ③. |
| 19 | 46.1–49.6 | 십자가를 그린 빨간 신 … 성지로 | Counter → 9월. Close: a white cross brushed onto a red shoe; then a line of dancers climbs a hill to a small chapel (tag "성 비투스 성지"). |
| 20 | 49.6–52.8 | 그리고 구월, 마침내 춤이 멈췄습니다 | Troffea sits still on the hilltop in her red shoes; quiet. |
| 21 | 52.8–55.9 | 왜 시작됐는지는 … 아무도 모릅니다 | The full chart: ①②③ stamped, last line "원인:" stays blank, a big red "?" drops in; InkDrop nervous. |
| 22 | 55.9–60.0 | 대체 무엇이 … 했을까요? | End card **원인 불명.** with the wavy red underline; InkDrop cheers. Loops to the hook's chart. |

## Must-haves check
1. **Our own**: own Korean script, own angle (the chart of three cures), own scenes (map with 조선, chart,
   balance scale, bird's-eye square, hill procession). Not a recut of the English film.
2. **One topic**: shared Inkredible/역사 한 방울 line in `TOPICS.md` (`dancing-plague-ko`).
3. **Mute test**: newsprint paper, ink-blot red hero, InkDrop mascot, red tags, top-left counter, end card.
4. **Fast intro**: three cuts in the first 2.2 s (0.8 s, 0.4 s, 1.0 s), each pushing in.
5. **Hook as a question**: "…의사들은 왜 "더 춰라"라고 했을까요?"

## Upload
- Stills and script approved by the user (2026-12-10). Title (user's pick): **의사의 처방은 '더 춰라'였다**.
- Upload info: `upload.json`; captions: `captions.ko.srt`; render order: `queue/dancing-plague-ko.json` (channel `drop`, language `ko`).
- Full render happens on the laptop only.
