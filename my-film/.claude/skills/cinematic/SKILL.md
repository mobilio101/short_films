---
name: cinematic
description: Camera, shot and story grammar for every video we make, in any tool (Remotion, HyperFrames, VideoHub canvas films, three.js, or AI video): every channel's Shorts and long-form films, and cosmetics ads and commercials. Use when planning shots, choosing which camera move fits a moment (push in, dolly zoom, crash zoom, whip pan, handheld, tracking, orbit), writing a shot list, moving a camera, choosing cuts or transitions, designing a new character's sheet or an AI model reference sheet, writing AI video prompts (Flow, Veo, Runway), planning an ad ("sell a feeling, not the product"), or structuring a script's hook, build, twist and ending. Gives a shot dictionary with when-to-use rules and Remotion code, a Shorts recipe, a long-form recipe and an ads recipe. Rules and code only, so Claude Code, Codex and OpenCode can all use it.
---

# Cinematic: camera, cuts and story for our films

Approved by the user, 2026-11-29. Channel rulebooks (`INKREDIBLE.md`, `SMIRKMAN.md`,
`HANGEOLEUM.md`) win where they disagree with this file; this file fills the gaps.

Master copy: `my-film/.claude/skills/cinematic/SKILL.md` (changed only by HQ or on the user's
request). After editing it, copy it to `~/.claude/skills/cinematic/` and
`~/.agents/skills/cinematic/` so every folder and Codex get the same version.

Sources: our own rulebooks, `research/ricks-clips-report.md` §5–6, the five must-haves in
`CLAUDE.md`, the HyperFrames `motion-doctrine` seam law (translated to Remotion), and a study
of 9 tutorial reels by Everygen and Promptwise (Facebook, Nov 2026): camera tricks, lens
choice, facial action units, the five-step story shape, twist sketches. §1f comes from an
Instagram reel on "6 camera moves, each one for a reason" (Nov 2026).

**Any tool:** the grammar is the same in Remotion, HyperFrames, a VideoHub canvas film
(`renderOut(t)`), three.js or an AI video prompt. Only the code changes; §2e has each move as a
pure function of time that ports to all of them.

**For AI video prompts** (Flow, Runway, etc., only where the user allows AI video): name the
technique, then say what the camera does, e.g. "Dolly zoom, pushing in on his face while the
room stretches behind him", "85 mm, head and shoulders, background soft". Every term in this
file works as prompt vocabulary too.

---

## 0. The three laws

1. **The camera always has a reason.** Every move answers "what should the viewer feel or
   notice now?" If there is no answer, hold still. A still frame before a payoff is a choice,
   idle wobble is not.
2. **One move per shot.** A shot pushes in, *or* tracks, *or* arcs. Combine two only for a
   climax.
3. **Momentum crosses the cut.** How shot A exits decides how shot B enters: same axis, same
   direction, similar speed, cut while both are still moving (§3).

---

## 1. Shot dictionary

### 1a. Shot size (how much we see)

| Size | Frame holds | Use it for |
|---|---|---|
| **Extreme wide (EWS)** | the whole place, people tiny | "where are we", chapter openings, scale, loneliness |
| **Wide (WS)** | whole body + surroundings | action, who stands where |
| **Medium (MS)** | waist up | talking, explaining, reactions |
| **Close-up (CU)** | face or one object | emotion, the key object of the story |
| **Extreme close-up (ECU)** | eyes, a detail, a number | the hook's first frame, a reveal, a clue |
| **Insert** | a hand, a document, a dial | proof: "here is the evidence" |

Rule of thumb: go **wide → closer** to explain, **close → wide** to reveal ("and then we see
how big it really was").

### 1b. Angle (where the camera stands)

| Angle | Feeling | Use it for |
|---|---|---|
| **Eye level** | neutral, honest | narration, everyday moments |
| **Low (camera below the subject)** | power, threat, heroism | the main character, a looming ship, an authority |
| **High (camera above)** | weakness, being watched, overview | a victim, a crowd, a map-like view |
| **Overhead / top-down** | a plan, a diagram, fate | maps, tables, "the plan" scenes |
| **Dutch (tilted 5–15°)** | something is wrong | the moment the plan fails; use rarely |
| **Over the shoulder** | we are with this person | conversations, someone reading a letter |
| **POV** | we *are* the character | looking through a periscope, a keyhole, a scope |

SMIRKMAN default: low (about 1 m) and wide (about 64° FOV). Ricks-style feel: close and low,
main character fills about half the frame.

### 1c. Camera moves

| Move | What it does | Meaning | Typical length |
|---|---|---|---|
| **Push in** | camera moves toward the subject | "pay attention", tension rises | 2–6 s, eased |
| **Pull out** | camera moves away | reveal, consequence, ending | 3–8 s |
| **Track (truck) left/right** | camera slides sideways | travel, passing time, following a walker | 3–8 s |
| **Arc / orbit** | camera circles the subject | importance, a "hero object" moment | 4–10 s |
| **Crane up / down** | camera rises or sinks | rise = conclusion or freedom; sink = we go into the detail | 3–6 s |
| **Pan / tilt** | camera turns in place | look from A to B, connect two things | 1–3 s |
| **Whip pan** | very fast pan with blur | energetic jump to a new place or time | 0.2–0.4 s |
| **Shake (impact)** | 2–6 frames of decaying jitter | explosion, slam, a shocking line | 0.1–0.3 s |
| **Rack focus** | focus jumps from near to far | shift attention without cutting | 0.5–1 s |
| **Dolly zoom** | push in while widening FOV (or the reverse): the face stays the same size, the room stretches behind | vertigo, sudden realisation; once per film at most | 1–2 s |
| **Crash zoom** | a sudden, very fast punch into a face or object (2–6 frames), then hold | comedy beat, shock, "wait, what?" | 0.1–0.3 s + hold |
| **Handheld** | low, slightly unsteady camera that breathes and jitters with the action (not random wobble: it follows the subject) | panic, danger, chaos, "this is real" | 2–5 s |
| **Snorricam** | camera locked to the character: they stay fixed in frame while the world swings around them | drunk, dizzy, panic, a party, running away | 2–5 s |
| **Parallax drift** | layers move at different speeds | makes flat 2D art feel 3D (Inkredible, woodcut) | whole shot |

**Never:** a constant slow zoom on every shot (feels like a slideshow), random wobble with no
cause, a move that ends and then sits still before a cut (dead beat).

### 1f. Pick the move from the feeling ("the camera moves when the story moves")

The common mistake: the same move on every shot (all slow drone orbits = "it looks like a
real-estate ad"; all slow zooms = a slideshow). Decide what the viewer should feel at this
moment, then take the move from this menu:

| Feeling / story beat | Move | How to make it read | AI prompt wording |
|---|---|---|---|
| **Tension**, "pay attention" | Push in | slow, eased, ends on the eyes or the key object | "slow push in toward his face, 85mm" |
| **Shock**, sudden realisation | Dolly zoom | the background must visibly stretch or shrink while the face keeps its size; otherwise it just reads as a push in | "dolly zoom: camera pushes in while the background stretches away behind her, face stays the same size" |
| **Comedy**, "wait, what?" | Crash zoom | wide → tight face in 2–6 frames, then **hold** on the reaction | "sudden crash zoom from a wide shot straight into his shocked face, then hold" |
| **Transition** to a new place or time | Whip pan | under 1 s in total; blur both sides of the seam in the same direction; never linger on the blurred empty frame | "fast whip pan to the right with motion blur" |
| **Panic**, danger, chaos | Handheld | low angle, shaky, close to the action | "handheld camera, low angle, shaky, close to the ground as he scrambles" |
| **The chase**, travel | Tracking | camera moves alongside at the subject's speed, subject stays in the same part of the frame | "side tracking shot moving with her as she runs" |
| **Finale**, scale, the big picture | Orbit / drone arc | use it **once**, for the ending (or the opening wide), never as the default move | "slow aerial orbit around the tiny figures in the vast desert" |
| **Calm**, intimacy, "hold this moment" | Still (locked-off) | no move at all, 1–2 s; the stillness is the effect | "locked-off static camera, no movement" |

- A strong 30–60 s film uses 4–6 **different** moves, each tied to a beat, plus at least one
  still moment.
- Open wide (orbit or EWS) and close with the same kind of shot = a satisfying bookend.
- Teaching films and ads: put the move's name and its feeling on screen as it happens
  ("1 PUSH IN · TENSION").
- Match the film's feeling: a calm beauty ad uses push in, slow track, rack focus and stillness;
  save crash zooms, whip pans and handheld for energetic, comic or tense films.

### 1d. Lens (focal length): "small numbers show the world, big numbers show the feeling"

A shot size alone does not decide the look; the lens does. Same subject, different lenses:

| Lens (full-frame) | Vertical FOV (three.js `fov`) | Look | Use it for |
|---|---|---|---|
| **24 mm** wide | about 53° | the whole place, the person small, lines stretch | establishing, "where are we"; bad for faces (distorts) |
| **50 mm** normal | about 27° | close to what the eye sees | natural, honest scenes, narration |
| **85 mm** portrait | about 16° | head and shoulders, background soft | emotion, interviews, the character's moment |
| **200 mm** telephoto | about 7° | just the eyes, background pulled flat right behind | tension, "someone is watching from far away" |

- **In 3D:** a long lens is a narrow `fov` **plus** the camera moved far back so the subject keeps
  its size. The background then looks big and close behind the subject (compression).
- **In 2D layers:** fake a wide lens with big parallax differences between layers; fake a long
  lens with small differences, a larger, blurrier background, and very little camera travel.
- Pair a long lens with shallow focus (blurred background); a wide lens with everything sharp.

### 1e. Easing

- Default move: ease in and out (`Easing.bezier(0.45, 0, 0.55, 1)`).
- Something arriving: fast start, soft landing (`Easing.out(Easing.cubic)`).
- Something leaving into a cut: soft start, fast end (`Easing.in(Easing.cubic)`), so the next
  shot can pick up the speed (§3).
- Physical objects (a box landing, a head turning): `spring()` with damping 12–20.

---

## 2. Remotion code patterns

### 2a. One camera for 2D layer scenes (Inkredible, woodcut, maps)

Move the *world*, not each element. Everything lives inside one container that the camera
transforms; layers get a depth factor for parallax.

```tsx
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';

type Cam = {x: number; y: number; zoom: number; rot?: number};

// Keyframed camera: frames -> camera values, eased between keys.
export const useCamera = (keys: {f: number; cam: Cam}[]): Cam => {
  const frame = useCurrentFrame();
  const fs = keys.map((k) => k.f);
  const ease = Easing.bezier(0.45, 0, 0.55, 1);
  const pick = (get: (c: Cam) => number) =>
    interpolate(frame, fs, keys.map((k) => get(k.cam)), {
      easing: ease,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  return {x: pick((c) => c.x), y: pick((c) => c.y), zoom: pick((c) => c.zoom), rot: pick((c) => c.rot ?? 0)};
};

// depth 0 = far background (moves least), 1 = subject, >1 = foreground (moves most).
export const Layer: React.FC<{cam: Cam; depth: number; children: React.ReactNode}> = ({cam, depth, children}) => {
  const z = 1 + (cam.zoom - 1) * depth;
  return (
    <AbsoluteFill
      style={{
        transform: `scale(${z}) translate(${-cam.x * depth}px, ${-cam.y * depth}px) rotate(${(cam.rot ?? 0) * depth}deg)`,
        transformOrigin: '50% 50%',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
```

Push in on the subject over 4 s (120 frames at 30 fps):
`useCamera([{f: 0, cam: {x: 0, y: 0, zoom: 1}}, {f: 120, cam: {x: 40, y: -20, zoom: 1.35}}])`.

### 2b. Impact shake (deterministic, no `Math.random`)

```tsx
import {random, useCurrentFrame} from 'remotion';

export const useShake = (hitFrame: number, strength = 18, frames = 8) => {
  const f = useCurrentFrame() - hitFrame;
  if (f < 0 || f > frames) return {x: 0, y: 0};
  const decay = 1 - f / frames;
  return {
    x: (random(`sx${hitFrame}-${f}`) - 0.5) * 2 * strength * decay,
    y: (random(`sy${hitFrame}-${f}`) - 0.5) * 2 * strength * decay,
  };
};
```

### 2e. Moves as pure functions of time (Remotion, HyperFrames, VideoHub canvas, three.js)

Each returns camera values for second `t`; no state, no `Math.random` (seeded noise only), so
every renderer gets the same frame. In Remotion pass `t = frame / fps`; in a canvas film use the
`t` of `renderOut(t)`; in HyperFrames drive the same numbers from the timeline.

```ts
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
// smooth seeded noise in [-1, 1]
const noise = (x: number, seed: number) => {
  const h = (n: number) => { const s = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return s - Math.floor(s); };
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return (h(i) * (1 - u) + h(i + 1) * u) * 2 - 1;
};

// Crash zoom: from zoom 1 to `to` in `dur` seconds (2–6 frames), then hold.
export const crashZoom = (t: number, t0: number, to = 2.6, dur = 0.12) =>
  1 + (to - 1) * (1 - Math.pow(1 - clamp((t - t0) / dur), 3));

// Whip pan: x offset in screen widths plus horizontal blur in px. Cut to the next shot at the midpoint.
export const whipPan = (t: number, t0: number, dur = 0.3, dir = 1) => {
  const p = clamp((t - t0) / dur);
  const speed = Math.sin(Math.PI * p); // 0 → 1 → 0
  return {x: dir * easeInOut(p), blur: 60 * speed};
};

// Handheld: breathing drift plus small jitter; strength 0–1 (panic ≈ 0.8, documentary ≈ 0.3).
export const handheld = (t: number, strength = 0.6, seed = 1) => ({
  x: (noise(t * 0.7, seed) * 14 + noise(t * 6, seed + 1) * 4) * strength,
  y: (noise(t * 0.6, seed + 2) * 10 + noise(t * 6.5, seed + 3) * 3) * strength,
  rot: noise(t * 0.8, seed + 4) * 1.2 * strength,
});

// Dolly zoom in 3D: move the camera from distance d0 to d1 and keep the subject's size by
// changing the field of view: fov = 2·atan(h / (2·d)), h = subject height in view.
export const dollyZoomFov = (d: number, h: number) => (2 * Math.atan(h / (2 * d)) * 180) / Math.PI;
// In 2D layers: scale the subject layer by 1 and the background by 1/zoom (it shrinks while
// the subject stays), or the reverse, so the background visibly stretches.

// Tracking: subject x stays fixed; background layers slide at depth-dependent speeds (see 2a Layer).
// Orbit: 3D see 2c (pos = target + [R·sin θ, h, R·cos θ]); 2D fake with layered parallax plus a
// slight scale change.
```

### 2c. 3D worlds (SMIRKMAN / three.js)

- Animate camera **position and look-at target separately**; ease both with the same curve.
- Arc = move position along a circle around the target:
  `pos = target + [R·sin(θ), h, R·cos(θ)]`, with θ interpolated over the shot.
- Prefer **arcs** over straight push-ins: foreground, characters and background slide past each
  other (parallax), which reads as "real 3D" (SMIRKMAN rule).
- Keep the floor visible and running toward the camera so depth is obvious.
- Use the world's focus distance for depth of field (SMIRKMAN: `World3D` `focus`).

### 2d. Transitions

- **Dissolve (crossfade) 10–20 frames:** default between long moving shots (Ricks style).
- **Hard cut:** the intro, a shock, a punchline.
- **Match cut:** shape or motion in A continues in B (a coin spinning → a planet spinning). Best
  transition we have; plan one per film.
- **Whip / push-through:** both shots blur in the same direction at the seam (§3).
- In Remotion use `@remotion/transitions` (installed, 4.0.543): `TransitionSeries` with
  `linearTiming` / `springTiming`, and presentations from `@remotion/transitions/fade`,
  `/slide`, `/wipe`. Or overlap two `<Sequence>`s and interpolate opacity.

```tsx
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';

<TransitionSeries>
  <TransitionSeries.Sequence durationInFrames={240}><ShotA /></TransitionSeries.Sequence>
  <TransitionSeries.Transition presentation={fade()} timing={linearTiming({durationInFrames: 15})} />
  <TransitionSeries.Sequence durationInFrames={270}><ShotB /></TransitionSeries.Sequence>
</TransitionSeries>
```

  A transition overlaps the two shots, so the total is shorter than the sum of the
  sequences (240 + 270 − 15 = 495 frames).

---

## 3. Cut grammar (the seam law)

1. **Same axis, same direction.** If A exits moving left, B enters moving left. Pushing in (Z
   forward) is answered by pushing in, never by pulling out.
2. **Cut mid-motion on both sides.** A move that settles to rest before the cut, or a shot that
   starts from rest after it, kills momentum.
3. **Match speed.** Exit with an ease-in, enter with the mirrored ease-out over the same
   distance.
4. **One dominant direction per film** (the "current", e.g. left-to-right = time moves on).
   Other directions are saved for meaning: **up** = a conclusion or reveal, **Z forward** =
   going deeper into the same idea, **pull back** = arrival of something bigger.
5. **No ping-pong:** never two consecutive seams in opposite directions without a visible cause
   (an impact, a door slam, a chapter break).
6. **Sound leads picture:** start the next scene's sound 4–8 frames before its picture (J-cut),
   or let a sound ring over the cut (L-cut). Cuts on a beat or a word feel deliberate.
7. **Stillness before the climax:** hold the frame still for 0.5–1 s before the biggest reveal,
   then move. Contrast makes the payoff land.

---

## 4. Shorts recipe (9:16, 30–60 s)

| Time | Picture | Camera | Story beat |
|---|---|---|---|
| 0–2 s | 2–3 hard cuts, each under 1 s: ECU detail → character → wide | every cut pushes in | **Hook as a question** in the first sentence, first word at 0.0 s |
| 2–~70% | long moving shots, 6–10 s each, dissolves | one move per shot; arcs and tracks | **Build:** "So… / But… / Then…", someone doubts or laughs |
| ~70% | a close-up or insert of the key object | stillness, then a slow push | **Pivot:** "You see…" — the real reason |
| ~85–93% | reveal shot | pull out or crane up | **Payoff:** "So…" — the consequence |
| last 2 s | a clean final image | slow drift that matches frame 1 | **Ending:** one plain line, no "subscribe"; sound stops so it loops |

- Keep the subject in the middle 60% of the frame: captions sit around 70% height and the
  YouTube UI covers the edges.
- About 7 scene changes per minute; no dead air.
- Mute test: the channel's signature (character, look, recurring gag) must be visible in the
  first 3 seconds.

## 5. Long-form recipe (16:9, 8–20 min)

- **Cold open (0–30 s):** the most dramatic moment of the story first, then "But how did we get
  here?" Fast cuts like a Short.
- **Promise (30–60 s):** say what the viewer will learn or see by the end (an open loop).
- **Chapters of 2–4 min**, each with its own place and palette, opened by an establishing shot
  (EWS or a map fly-in) and closed by a pull-out.
- **Re-hook every 60–90 s:** a new question, a surprise, a "but this was only the beginning".
- **Camera:** longer moves (8–15 s), one continuous camera feel inside a chapter; map flyovers
  between chapters (`remotion-maps`, cesium/maplibre).
- **Rhythm:** alternate calm explaining sections (slow tracks, eye level) with tense sections
  (push-ins, low angles, shorter shots).
- **Ending:** answer the opening loop, pull out to the widest shot of the film, short reflection
  line.

## 6. Character sheet (required for every new recurring character)

Make it as stills in code (same components the films use), saved with the character:

1. **Turnaround:** front, 3/4 front, side, 3/4 back, back, all at the same scale on one line.
2. **Expressions:** neutral, happy, surprised, angry, scared, smug/thinking (at least 6).
   Build each one from facial **action units** (FACS, Ekman & Friesen 1978), so expressions are
   precise and the same every time instead of "kind of smiling":

   | Expression | Action units (what moves) |
   |---|---|
   | Real smile | AU6 cheeks raise (eyes crinkle) + AU12 lip corners pull up. AU12 alone = a fake, polite smile |
   | Sad | AU1 inner brows up + AU4 brows together + AU15 lip corners down |
   | Surprise | AU1 + AU2 whole brows up + AU5 upper lids up + AU26 jaw drops |
   | Fear | AU1 + AU2 + AU4 + AU5 + AU7 lids tense + AU20 lips stretch sideways + AU26 |
   | Anger | AU4 brows down and together + AU5 + AU7 + AU23 lips tighten |
   | Disgust | AU9 nose wrinkles + AU15 + AU16 lower lip down |
   | Contempt / smug | AU12 + AU14 dimple, on **one side only** |

   For a simple cartoon face map them to the parts we draw: brows (AU1/2/4), eyelids (AU5/7),
   cheeks (AU6), mouth corners (AU12/14/15/20), jaw (AU26). A fake smile (AU12 without AU6) is a
   useful acting choice for a liar or a salesman.
3. **Mouth shapes** if the character talks: closed, A/E, O, U/W, F/V, M/B/P.
4. **Hands / poses:** pointing, holding an object, walking cycle key poses.
5. **Colour chips** (hex) and line weight; **size chart** next to another character and a door.
6. **Silhouette test:** the character filled black must still be recognisable.
7. **Originality check:** list what makes it ours (head shape, eyes, outline, colours) and what
   it must never look like (an existing IP).
8. **Reference sheet for AI tools** (ads, only where AI video is allowed): three panels only:
   close-up of the face, full body front, full body back, on a **mid-grey background** (white
   flattens the light). Twenty random poses on white make the character drift between shots.
   For vertical ads make every image 9:16: generate the face first, let the user pick one,
   then generate front and back **with that face attached as the reference image** so all
   three show the same person.

**Location sheet:** every recurring place also gets a sheet (wide view, the main corner, a
detail, the light at the time of day) instead of describing it again in each shot.

**Look line for each shot:** camera move + lens + light + film look, e.g. "slow push in, 85 mm,
warm low window light from the left, soft 35 mm film grain". Camera moves alone are not enough.

## 6b. Story shapes (pick one per film)

1. **Five-step Hollywood shape** (works at 50 s and at 15 min): (1) **hook**; (2) **rising
   action**: the hero wants one thing, the world says no; (3) **midpoint**: halfway through it
   gets worse, a new problem or a reveal, so viewers can't leave; (4) **climax**: all or
   nothing; (5) **resolution**: every question answered, **almost** (leave one small open
   question or a final twist).
2. **Ricks shape** (Shorts explainers): hook → "So / But / Then" → "You see…" at ~70% → "So…"
   payoff → plain closing line that loops.
3. **Twist sketch** (comedy, 20–30 s): a normal situation → a threat → the expected outcome is
   set up → the twist flips who it was really about. No explanation after the twist; cut on the
   reaction. (The best-performing reel we studied was this shape.)
4. **Teacher and student** (tutorials, product explainers, ads): the student asks the viewer's
   question ("Why is my video so boring?"), the teacher names one idea, a 2–4 s demo shows it
   with the name on screen, repeat 3–4 times, the student checks "So…?" and the teacher sums up
   in one line.
5. **Gag chain** (music or ambience, no story): one character walks through a place and meets a
   new visual gag every 2–3 s; the camera follows at the same speed the whole time.

**On-screen labels:** when a film teaches steps, show the step name big ("1 HOOK",
"DOLLY ZOOM", "85 MM") the moment it starts, while the story keeps playing underneath.

**Ads and commercials:** hook question → show the problem → 3 quick demos of the product with
labels → one-line summary → a clear call to action (for social posts: "Comment WORD and we'll
send you…").

**Sell a feeling, not the product** (cosmetics, food, lifestyle): first write the product's
feeling in three words (e.g. a raw honey lip balm = warm, natural, handmade). Every choice
follows it: location (a sunlit farmhouse kitchen, a beehive), light (golden, low), props
(honey dripping, wood, linen), sound (wooden spoon, bees, a jar lid). Plan each shot as
"camera position, what is where, what happens when". The product appears in use (in a hand,
on lips) and only at the end as a clean hero shot. Finish with sound design and one colour
grade across all shots.

## 7. Shot list format (write before building scenes)

```
#  | time      | size | angle | move           | subject            | line / sound            | seam out
1  | 0.0–0.7   | ECU  | low   | push in fast   | the jar's crack    | "What if a jar…"        | hard cut
2  | 0.7–1.4   | CU   | eye   | push in        | character's face   | (gasp)                  | hard cut
3  | 1.4–9.0   | WS   | low   | arc left 30°   | the whole workshop | "In 1943…"              | dissolve, moving left
```

## 8. Checklist before stills go to the user

- [ ] Every shot has a size, angle and one move with a reason.
- [ ] Moves are picked from the feeling (§1f), not the same move on every shot; orbit/drone at most once.
- [ ] First 2 s: 2–3 cuts under 1 s each, all pushing in, under the first narration line.
- [ ] Seams: same direction across each cut, no ping-pong, no dead beats.
- [ ] At least one match cut and one moment of stillness before the payoff.
- [ ] Subject inside the safe middle area (Shorts) and clear of captions.
- [ ] Shorts: ending loops. Long-form: re-hook at least every 90 s.
- [ ] Characters match their sheet (proportions, colours, expressions built from action units).
- [ ] Each shot's lens fits its job (wide = place, 50 mm = natural, 85 mm = emotion, long = tension).
- [ ] The film follows one story shape from §6b, with a midpoint turn if longer than 40 s.
- [ ] Mute test passes.
