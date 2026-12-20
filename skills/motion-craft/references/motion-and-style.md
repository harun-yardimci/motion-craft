# Motion and style

All of this is optional. `node scripts/motion.mjs --list` prints every name; `examples/showcase.mjs` uses many of them together.

## Element motion
| Field | Use |
| --- | --- |
| `in`, `out` | `"rise"` or `{ fx: "pop", dur, dist }`; `ease` and `delay` apply to `in` only. The name is the direction of travel: `rise` comes from below on entry and leaves upward on exit. When set, the plain fade on that edge is dropped |
| `emph` | `[{ fx: "pulse", at, dur, amp }]` a one-off accent: pulse, shake, wiggle, bounce, tada, flash, nod, squash (flattens on its base and stretches back, for something that lands) |
| `loop` | `"float"` or `{ fx, amp, period }` continuous gentle motion: float, breathe, sway, drift, blink, beat (pulses on each music beat) |
| `tone` | `"mono"`, `"sepia"`, `"faded"`, `"vivid"`, `"dim"`, `"invert"`: color treatment of one element |
| easing | fourth item of a keyframe: `[[t0, 0], [t1, 1, 0.8, "outBack"]]` (outExpo, spring, outBounce …; `anticipate` pulls back a little before the move) |

**Along a path.** `along: "routeId"` (the `id` of a `path` or `route`), or `along: { d }` / `{ points, straight }`, makes the element ride that path: the centre of its box sits on the path at `progress` (0–1, keyframes; without it, 0 → 1 over the element's `show` window). `orient: true` turns it to face the direction of travel; a number adds degrees (an icon that points up-right needs `orient: 45`). Use the same keyframes for a route's `draw` and the rider's `progress` so the marker stays on the tip.

Entrances and exits: fade, rise, drop, slideRight, slideLeft, pop, zoom, stamp, blur, spin, flip, swing, wipe, iris (and `lift` for focus cards).

Rules of thumb: one entrance style per scene, at most one emphasis at a time. Photos enter with `fade` or a transition, never `pop`, `spin` or `flip`. `kit.stagger(n, t0, step)` returns start times for a list arriving one after another.

## The principles of motion, in this engine
Disney's animation principles, the ones that carry over to explainer video, and the field that does each. A video is not an interface: a move here can take half a second or more, but it must be over before the sentence it belongs to ends.

| Principle | In a video | How |
| --- | --- | --- |
| Squash and stretch | Something that lands or bounces gets weight | `in: "drop"` then `emph: [{ fx: "squash", at: <landing> }]` (it pivots on the element's base); the mascot squashes on every pose change. Not on photos, screenshots or paragraphs |
| Anticipation | A small wind-up before a big move, so the eye is ready | the `"anticipate"` easing on a keyframe move or a camera move: `x: [[t, 200], [t2, 900, 1.2, "anticipate"]]`. Only for big moves; a wind-up on every move is noise |
| Staging | One thing at a time | `spotlight`, `focus`, the camera; at most one emphasis at a time and one new element per sentence |
| Pose to pose | Set the key positions, let the engine fill in the frames | keyframes `[[t, value, duration, easing]]` tied to `T(…)` |
| Follow through and overlapping action | Things overshoot and settle; parts arrive one after another, not together | `spring` / `outBack`; `kit.stagger(n, t0, step)` for a group; the mascot's leaf lags behind its hop |
| Slow in and slow out | Nothing starts or stops at full speed | every move has an easing; `linear` only for constant motion (ticker, drift, a progress bar) |
| Arcs | A thing travelling across the frame moves on a curve | `along: { points: [[x0, y0], [xm, ym], [x1, y1]] }` with the middle point above the line (smooth unless `straight`), instead of separate straight x and y keyframes |
| Secondary action | A small motion that supports the main one and never competes with it | `loop: "float"` on a resting card, the mascot's blink and breathing, `particles` after a reveal |
| Timing | The duration sets the feel | entrances 0.4–0.7 s, emphasis 0.4–0.8 s, camera moves 1–1.5 s; hold a result at least 1.5 s after it arrives |
| Exaggeration | Push the one moment that matters past real, so it lands | `kinetic` `keys` in the accent color, `emph: "tada"` or `"pulse"`, a `burst`: once per scene |
| Solid drawing | Flat things get depth and volume | `angle` on a `screen`, `depth` on a `photo`, card shadows (`--style 2`), the mascot's shading |
| Appeal | The sum of the details | one theme, one entrance style per scene, a contact sheet looked at before rendering |

## Motion that keeps going
A short that stops moving loses its viewer, even when every sentence is right. These rules, gathered from motion-design guides, keep a list or explainer alive without clutter:
- **Entrances decelerate** (`outExpo`, `outCubic`, 0.4–0.5 s), **exits accelerate** (`inCubic`, 0.25–0.35 s), moves on screen ease at both ends (`inOutSine`). Entrances take 30–50 % longer than exits.
- **A group arrives 40–80 ms apart**, and the whole stagger stays under half a second.
- **Rest at least 0.3 s** after each beat before the next motion starts. Do not move text the viewer is still reading.
- **Nothing crosses more than a third of the screen in a straight line:** give it an arc (a middle point above the line, or `along`).
- **One hero per frame.** Other objects stay, dimmed (`fade` on a `model`, lower opacity on a picture).
- **One stage for the whole video.** A shelf, a sheet, a desk: one place that stays while the subjects come and go, so the video never cuts to blank. Each subject does one action when it is named, then joins the stage.
- **The subject never freezes.** A slow turn (8–12° a second), a float of a few pixels, a camera drift.

After a render the engine measures this: it prints how much of the video stood still (`still: 12.4 % of the video`, limit 18 %) and the stretches of a second or more where nothing moved. `motion.mjs --still video.mp4` checks any finished video.

## Transitions
```js
transitions: [{ at: t2, type: "whip", dur, dir, x, y, sfx }]
```
A transition is centred on `at`: it plays from `at − dur/2` to `at + dur/2`. Anything that causes it on screen (a tap, a click) belongs at least `dur/2` before `at`. Elements that end at `at` (`show[1] = at`) are the outgoing scene, elements that start at `at` (`show[0] = at`) are the incoming one; bind all three to the same `T(…)` variable. Elements that span the cut (background, captions) stay put.

| Mood | Types |
| --- | --- |
| Calm narration | `fade`, `dip`, `dissolve`, `blur` |
| Section change | `wipe`, `push`, `cover`, `zoom`, `iris`, `clock`, `blinds` |
| Emphasis, energy | `whip`, `punch`, `flash`, `glitch`, `leak` |
| App navigation | `slideOver` (a detail page slides in over the list), `slideBack` (it slides away again), `sheet` (a page rises from the bottom with rounded corners), `tab` (the new page fades in with a small side shift) |
| One object carries over | `morph` (see below) |

Do not mix more than two or three types in one video. `dissolve` and `glitch` cost render time per frame.

Page transitions move whole scenes, so each page needs its own opaque background: start the incoming scene with a full-canvas `rect` (`{ type: "rect", x: 0, y: 0, w: kit.W, h: kit.H, fill, stroke: "none" }`). `slideOver` and `slideBack` take `dir`; `sheet` takes `top` (where the sheet's edge rests before it settles, as a fraction of the height, default 0.06) and `rx`.

Inside a device frame, give the transition an `area: { x, y, w, h, rx }` (the phone's screen): pages then travel by the area's size and are clipped to it, so nothing slides across the bezel. `sheet` with `settle: false` stops as a partial sheet over the page below; keep that page's elements on screen past the cut so they stay underneath. Example: `examples/app-walkthrough.mjs`.

### Morph
```js
{ type: "frame", src: "img/venus.jpg", x: 470, y: 220, w: 340, h: 340, show: [0, t2], morph: "hero" },      // the card in the grid
{ type: "frame", src: "img/venus.jpg", x: 90,  y: 110, w: 520, h: 520, show: [t2, t3], morph: "hero" },     // the same image on the detail page
// …
transitions: [{ at: t2, type: "morph" }]
```
With a `morph` transition, an outgoing and an incoming element that carry the same `morph: "key"` are treated as one object: it travels and resizes from its old box to its new one while the old drawing dissolves into the new. Everything without a partner fades out in the first half and in during the second.

- The key is its own field, not `id`: ids stay unique so `pin`, `spotlight` and `focus` can find their source.
- Shapes and images (`frame`, `rect`, `image`, `circle`, `disc`, `photo`) stretch to the new box. Text (`text`, `kinetic`, `chip`, `glass`, `counter`, `lower`, `icon`) keeps its proportions and scales by the smaller factor; `morph: { key, fit: "scale" }` forces that for any element.
- Both elements must be fully drawn at the cut. A `kinetic` headline that has not started arriving has no box yet and simply fades; give the incoming element `at` before the cut, or use `text`.
- Works best when the two are the same thing in two places (the same photo, the same title, the same card). Morphing unrelated things reads as a glitch.
- Default duration 0.9 s. Example: `examples/morph.mjs`.

## Look
A film treatment over the whole frame: `look: "cinema"` or `{ preset: "cinema", grain: 0.2 }`. Fields: `grade` (cinema, warm, cold, faded, vivid, night, mono, sepia), `vignette`, `grain`, `leak`, `bloom`, `chroma`, `scanlines`, `flicker`, `dust`, `letterbox`.

Presets: `clean`, `cinema`, `documentary`, `old-film`, `black-white`, `faded`, `vivid`, `cold`, `neon`, `vhs`, `light-leak`. `bloom` and `chroma` cost render time; measure on long videos.

## Themes
`export const theme = "night"` (or `--theme`) sets palette, background, fonts, look and default transition together. What is applied without you asking: the palette and background, the body font, the look, the type of any transition written without `type`, and the motion of any `kinetic` written without `fx`. Element entrances are not automatic: write `in: kit.motion.in` to use the theme's.

| Theme | Character |
| --- | --- |
| `night` | dark, photo-first documentary; white text, amber accent |
| `documentary` | warm and measured; cream text, brick accent, slow reveals |
| `archive` | old footage: sepia paper, flicker, dissolves |
| `newspaper` | white paper, black ink, red accent; hard and fast |
| `poster` | yellow ground, huge black headlines, punchy cuts |
| `neon` | night purple, cyan and pink, glow, glitch cuts |
| `technical` | blueprint: blue paper, white lines, monospace, everything is drawn in |
| `calm` | light ground, soft colors, gentle motion; good for lessons |
| `atlas` | deep teal with sand accent; maps and routes |
| `pastel` | soft pink and blue, round and bouncy; kids and lifestyle |

## The kit
`build(T, kit)` receives:
- `kit.C`: the palette (`bg, ink, soft, accent, teal, red, yellow, green, purple, grid, chip, paper`). Take colors from here, not literals, so a theme change restyles the scene.
- `kit.font`: `display, body, sans, geo, mono, poster, hand`.
- `kit.safe`: `{ x, y, w, h }` the safe area. Landscape: a 6% margin on every side. Vertical: 6% at the sides, the top 12% and the bottom 22% left free for platform UI (for 1080×1920: `{ x: 65, y: 230, w: 950, h: 1267 }`).
- `kit.W`, `kit.H`, `kit.motion` (the theme's default entrance, text motion and transition).
- `kit.stagger(n, t0, step)`, `kit.beat` (see audio.md).

## Style numbers
`--style 2` (default in the CLI) draws shapes with thin, light outlines, soft card shadows and a gradient background. `--style 1` is the original flat look with heavy outlines; it exists so older scenes render unchanged.
