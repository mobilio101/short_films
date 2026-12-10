# Script hypotheses (NOT verified rules)

Status: 10 Dec 2026. None of these has been tested on our channels yet. The internet advice about
"humanizing" AI scripts is mostly tool marketing with no sources (a search found no independent study
showing it raises retention), so we do not copy it into the rulebooks. We test our own ideas instead.

Rule of use: sessions may follow these as *defaults*, but nobody writes "proven" about them. After
uploads exist, each one is tested (see "How we test") and then either promoted into `CLAUDE.md` or dropped.

## Hypotheses
| # | Idea | Why we think it may help | Confidence |
|---|---|---|---|
| H1 | Read the script aloud once; fix every sentence you stumble on. Short spoken sentences. | Narration is heard, not read; stumbles break the flow. | Medium (common craft sense, not measured by us) |
| H2 | First sentence is a question. | Already in Must-have 5; viewers decide in the first seconds. | Medium |
| H3 | Concrete detail over general words (a name, a number, an object) | Specific images are easier to picture and remember. | Medium |
| H4 | One idea per sentence; no filler openers ("Did you know that…", "In today's video…") | Shorts leave no time; fillers add nothing. | Medium |
| H5 | A turn in the middle (a twist, a "but") so the second half is not a list | Keeps attention after the hook. | Low-Medium |
| H6 | The last line loops back to the first question (replay) | Already used in Mincemeat. Replays may count for the algorithm. | Low (we do not know yet) |
| H7 | Facts we cannot confirm are left out, not softened | Protects trust; keeps true stories honest. | High for honesty, unknown for views |

## Things we do NOT use
- AI-detector scores or "humanizer" tools as a quality check (detectors give false positives).
- Any claim like "humanized scripts get 40% more retention" (no source, vendor marketing).

## How we test
1. After the first uploads, pick one hypothesis per channel.
2. Same channel, same length, same format: 5 videos that follow it and 5 that do not.
3. Compare the median of: share watched to the end, early swipe-away, subscribers gained
   (YouTube Studio retention graph).
4. Decide the threshold *before* looking (for example +10 points in median share watched).
5. Promote to `CLAUDE.md` only after 10 videos per channel, and note the result in
   `channels/<channel>/RESULTS.md`.

## Why it is policy-safe
YouTube's July 2025 "inauthentic content" rule targets mass-produced, repetitive videos, not AI use as
such. Our protection is that every film has its own research, sources, script and scenes (Must-have 1).
