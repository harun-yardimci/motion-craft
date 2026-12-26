# Scene reference

## Scene file
```js
export const size = [1080, 1920];                 // optional, default 1280×720
export const theme = "night";                     // optional, see motion-and-style.md
export const narration = { text, audio, words, duration, lang }; // optional; the CLI can supply these too
export const music = { src: "audio/track.mp3", gain: 0.2 };       // optional, see audio.md

export function build(T, kit) {
  const t2 = T("part of the second sentence");
  return {
    scene: [ /* elements, drawn in order: later ones are on top */ ],
    transitions: [{ at: t2, type: "fade" }],
    bg: "#060A16", look: "cinema", sfx: true, camera: { /* optional */ },
  };
}
```
`build` may also return the element list alone. Paths (`src`, `audio`) are relative to the scene file. `narration.words` is a list of `[word, start, end]` or the path of a `.json`, `.srt` or `.vtt` file holding them.

Coordinates are pixels on the canvas, origin top-left. Where `x, y` sits on an element differs by type; the tables say so.

## Time
- `T("part of a sentence", +offset)` is the start of the sentence containing that text (case-insensitive). If the text occurs in two sentences the first wins, so pick a distinctive part.
- `T.w("two three words", +offset, after)` is the moment those words are spoken. A word matches by prefix, so `T.w("planet")` also finds "planets". `after` is a time in seconds: the search starts there, for a word that occurs more than once (`T.w("two", 0, T("The roots"))` finds the "two" in that sentence).
- `T.end` is the end of the narration. A narrated video runs 1.5 s past it; a video without narration (`--duration 8`) is exactly that long and `T.end` is its end.
- In a draft (text only) word times are estimated from the text, so `T.w`, captions and `sync` already work; they move when the real voice arrives.
- A phrase that is not in the narration is an error, which is the point: the scene cannot drift from the script.
- `--timing` prints when every sentence and word is spoken (estimated in a draft) and stops. Use it to choose offsets and the times for `--frames`.

## Every element
`{ type, show: [t0, t1], ... }`. Common fields:

| Field | Meaning |
| --- | --- |
| `show` | `[start, end]` in seconds; `1e9` for "until the end" |
| `fade` | fade in/out length, default 0.45 s; `0` appears instantly |
| `opacity` | number or keyframes |
| `tx, ty, rot, sc`, `ox, oy` | translate, rotate (degrees), scale, with pivot `ox, oy`; all take keyframes |
| `in`, `out`, `emph`, `loop`, `tone` | motion and color, see motion-and-style.md |
| `along`, `progress`, `orient` | ride along a path, see motion-and-style.md |
| `morph` | key that pairs this element with one in the next scene for a `morph` transition |
| `shadow`, `glow`, `blur` | soft drop shadow, glow, blur in px |
| `holdFps` | redraw the element only this many times a second, see [Held drawings](#held-drawings) |
| `hud` | `true` keeps the element fixed on screen when a camera moves |
| `sfx` | sound when the element appears, see audio.md |
| `id` | lets `pin`, `spotlight` and `focus` attach to this element |

**Keyframes.** Any numeric field can be `[[t0, v0], [t1, v1, duration, "easing"]]`: at `t1` the value starts moving from `v0` to `v1` over `duration` (default 0.6 s). Text fields take `[[t, "text"], …]` and switch in steps. Easing names: `--list`.

**`dyn`.** A JS function body that returns fields for time `t`: `dyn: "return { x: 400 + 80 * Math.sin(t) }"`. `t`, `val`, `C` (palette) and `ease` are in scope. Return the same fields on every frame.

### Held drawings
Hand-drawn animation often keeps a drawing for two or three frames. Set `holdFps` on any element to get that look: its movement, `dyn`, mouth, loops, emphasis and `in` / `out` motion advance in steps, while the camera, fades and transitions stay smooth.

```js
{ type: "mascot", kind: "pilot", x: 640, y: 660, size: 400, holdFps: 12 }
```

- Render at a multiple of the rate. With `--fps 24`, 12 holds each drawing for two frames and 8 for three. At the default 30 fps use 15 or 10; 12 would alternate between two and three frames.
- Give every part of one character the same rate. The steps are counted from the start of the video, so parts with different `show` times still change together.
- Hold characters, hair, cloth and effects. Leave backgrounds, captions and photos on every frame.
- Feet and ground must share a clock. If a held character walks over a ground that moves by keyframes, hold the ground too, or its feet slide.
- A `model` counts its steps from its own `show[0]` and holds only its parts and angles; its `x`, `y` and entrance stay smooth.

Example: `examples/anime-breeze.mjs` holds the hair, scarf and blink at 12.

## Photo layer
| Type | Fields |
| --- | --- |
| `photo` | `src, from: [focusX, focusY, zoom], to, scrim: left/right/bottom/full, dim, credit, creditY, creditSize, depth` full-screen photo with a slow push or pan from `from` to `to` (focus is 0–1 of the image) |
| `frame` | `src, x, y, w, h, rx, from, to, label, credit, stroke, width, depth` photo card with a shadow |
| `disc` | `src, x, y, r, sx, sy, sr, spin, light, halo, ring, credit, depth` round object (planet, coin, lens). `sx, sy, sr` are the centre and radius of the circle inside the source image, as fractions of its width |
| `pin` | `x, y, lx, ly, text, color, size` pointer at `x, y` with a label centred at `lx, ly`. To lock it to a photo, give the photo an `id` and write `on: "id", u, v` (0–1 in the image); it then follows the pan, zoom and spin. Do not move a locked pin with `tx`/`ty` |
| `glass` | `x, y, text, size, color, accent` dark glass label, centred on `x, y` (keep `x` at least half the label's width from the edge) |
| `stars` | `n` starfield background |
| `image` | `src, x, y, w, h, fit, clip` plain image (logos, diagrams); no pan, no credit |
| `screen` | `src, x, y, w, h, chrome, url, shots, angle` a screenshot with a camera that zooms, pans and scrolls over it (below) |
| `video` | `src, x, y, w, h, start, from, rate, fit: cover/contain, hold: last/first/none, chrome: browser/phone, url, rx, audio, volume` a video clip (a screen recording, a product shot) playing in a box (below) |

**A camera over a screenshot.** `screen` shows a screenshot of an app or a web page through a viewport and moves a camera over it. Example: `examples/screen-tour.mjs`. The same camera tours any large picture, such as a painting, a map or a group photo: no `chrome`, `x: 0, y: 0, w: W, h: H, rx: 0, shadow: false`, one `{ u, v, zoom }` shot per detail tied to its sentence, and a `spotlight` with `on` on the detail being described (`examples/last-supper.mjs` visits the thirteen figures of Leonardo's Last Supper).

```js
{ id: "page", type: "screen", src: "img/site.png", chrome: "browser", url: "example.com", x: 110, y: 40, w: 1060, h: 590, show: [0, 1e9],
  shots: [[0, "full"],
          [T("The headline"), { u: 0.04, v: 0.07, w: 0.48, h: 0.18, highlight: true }, 1.1],
          [T("Scroll down"), { scroll: 0.6 }, 1.2]] }
```

| Field | Meaning |
| --- | --- |
| `x, y, w, h` | the window on the canvas (default: the whole canvas with a margin) |
| `chrome` | `"browser"` (title bar with `url`), `"phone"` (a bezel) or none |
| `shots` | `[[t, shot, duration, easing], …]`: where the camera is from time `t`; it travels there in `duration` (default 1 s) |
| a shot | `"full"`: the page fitted to the window's width, from the top · `{ scroll: v }`: same width, scrolled so `v` (0–1 of the page height) is centred · `{ u, v, w, h }`: a region of the image (0–1), fitted into the window (`fit`, default 0.86, leaves a margin) · `{ u, v, zoom }`: a centre and a magnification |
| `highlight: true` in a shot | once the camera arrives, the region is outlined and the rest dims (`dim`, default 0.35); a color instead of `true` sets the outline |
| `angle: { x, y }` | turn the screen (degrees, keyframes) for an angled view; it is a parallel projection without a vanishing point |

Regions are fractions of the **image**, not of the canvas: measure them on the screenshot (x / image width, y / image height). A long page is one tall screenshot; `scroll` and regions move over it. `pin`, `pointer`, `spotlight` and `focus` lock to a point of the page with `on: "page", u, v` and follow the camera. Keep each shot at least a second and a half after the camera arrives; go from region to region in reading order and return to `"full"` when the context matters.

**Video clips.** `video` plays a clip inside a box: `{ type: "video", src: "img/recording.mp4", chrome: "browser", url: "example.com", x: 200, y: 100, w: 880, h: 544, start: T("The page opens"), show: [0.3, 1e9] }`. Example: `examples/screen-recording.mjs`.

- `start` is when playback begins (default: when the clip appears); before it the first frame is held, so the frame can be on screen while the narration introduces it. `from` skips seconds at the beginning of the file; `rate` changes the speed (2 = twice as fast).
- When the clip runs out, `hold: "last"` (default) keeps its last frame, `"first"` goes back to the first, `"none"` hides it.
- `audio: true` mixes the clip's own sound in, from the moment playback starts (`volume`, default 1). Clips are silent by default: screen recordings usually are, and the narration should not compete.
- Line the clip up with the narration by choosing `start`, `from` and `rate` so each event in the recording lands on its sentence; check it on the contact sheet. Pins, labels and call-outs go on top as separate elements.
- The frames are decoded by FFmpeg before rendering, so any format FFmpeg reads works; long clips use memory (keep a clip under about a minute; `maxSeconds` caps it, default 120).

**Depth (2.5D).** `depth: "sphere"` (planets, balls; `disc` uses its own circle), `"floor"` (landscape: bottom near, top far; `horizon`), `"center"` (central object near; `cx, cy, r`) or `{ src: "depth.png" }` (grayscale map, white is near). Tuning: `amp` (px, default 14), `period`, `x`, `y`. Keep `amp` between 10 and 20: more bends faces and straight lines. A pin locked to a depth photo can drift by a few pixels.

**Pitfalls.** Do not make a portrait photo a landscape `photo` (faces get cropped): use `frame`. Do not show a small or grainy image full-screen: use `disc` or `frame`.

## Focus card
`focus` lifts a region of a `photo`, `frame` or `disc` (typically an app screenshot) out of its source: cropped, enlarged, rounded, on a light backing with a soft shadow and a slight tilt. The card rises from where the region sits and follows the source as it pans, like a locked pin. Example: `examples/focus-card.mjs`.

```js
{ id: "screen", type: "frame", src: "img/home.png", x: 240, y: 330, w: 600, h: 1300, show: [0, t2] },
{ type: "focus", on: "screen", u: 0.05, v: 0.15, w: 0.9, h: 0.2, dim: 0.4, label: "daily calories", show: [T("calories"), t2 - 0.5] },
```

| Field | Meaning |
| --- | --- |
| `on` | `id` of the source |
| `u, v, w, h` | the region as 0–1 fractions of the source image: top-left corner and size |
| `scale`, `tilt` | enlargement (default 1.2) and tilt in degrees (default −2) |
| `rx`, `pad`, `fill` | corner radius (default 12% of the short side), backing around the crop in px, backing color |
| `stroke`, `width` | border; default thin white, `"none"` removes it |
| `dx, dy` | shift the lifted card in px |
| `dim`, `defocus` | darken (0–1) or blur (px) the rest of the source while the card is up. `dimAll: true` darkens the whole frame |
| `label`, `labelAt`, `labelSize` | glass label attached to the card: `bottom` (default), `top`, `tl`, `tr`, `bl`, `br` |
| `safe`, `margin`, `clamp` | keep the card inside `kit.safe` or a `margin` (default 24), shrinking if needed; `clamp: false` turns this off |
| `in`, `out` | default `"lift"`: starts exactly over the region, comes forward with a slight overshoot, settles back on exit |
| `lift` | drive the lift by hand: `[[t0, 0], [t1, 1, 0.6, "outBack"]]` |

- End the card half a second before its source fades, so it is seen settling back.
- `dim` darkens everything written before the focus element. Write titles and captions after it.
- The region must stay in frame while the card is down: choose a `from`/`to` that keeps it on screen (lint reports it).
- One focus card at a time. It is an emphasis, not decoration.

## Text
| Type | Fields |
| --- | --- |
| `text` | `text, x, y, size, weight, color, anchor: start/middle/end, font, tracking` one line; `y` is its vertical centre, `anchor` (default `start`) says which end `x` is |
| `kinetic` | `text, x, y, size, by: word/char/line, fx, at, step, dur, maxWidth, maxHeight, sync, anchor, valign, keys, accent, marker, upper, leading, plate` headline that arrives piece by piece. `keys: ["word"]` colors key words; `marker: true` draws a highlighter behind them. `plate: true` (or `{ fill, edge: torn/cloud/round, pad, padY, rough, tilt, grow, shadow, opacity, seed }`) puts a paper sticker behind each line: it pops in with the line's first piece and widens as the pieces arrive (`grow: false`: whole line at once), so typed text is written onto it; the text turns dark on a light plate and white on a dark one unless `color` is given; `tilt` is degrees, or a list with one per line. `sync: true` brings each word in when the narration says it (needs word times; the headline's words must occur in the narration in order). `maxHeight` shrinks the text until it fits the box. `x` is the left edge, centre or right edge by `anchor` (default `start`); `y` is the centre of the first line, or of the whole block with `valign: "middle"`. `at` (default `show[0]`) is when the first piece starts, `step` the delay between pieces, `dur` how long each takes. Without `fx` the theme's text motion is used |
| `caption` | no `look`: one-line classic caption. With `look: pop/box/karaoke/build/follow/select`: short-video captions, word by word, `size, y, maxWords, maxChars, maxWidth, accent, plate, upper, keys, align: left/middle/right, rest, past` (needs word times). `follow` has three colors: the words already spoken in `color` (white), the word being spoken in `accent`, the words still to come in `rest` (light grey); it is left-aligned, has a soft shadow instead of an outline, keeps punctuation, holds up to two lines (7 words, 40 characters) and does not end a chunk on a short word such as "the" or "for". `select` is for plain backgrounds: each word appears when it is spoken and stays, dimmed to `past` (default `C.soft`), while the current one is in `color` (default `C.ink`); words in `keys` keep the full color and get a selection box with two handles in `accent`, dragged open as they are spoken. Without `keys` there are no boxes; give one key word per sentence. Over a photo use `box` or `follow`, or add `shadow: true`. `rest` also works with `karaoke` (a solid color instead of the faded words). A chunk holds at most `maxWords` (default 4) words and `maxChars` (default 26) characters; each sentence is cut into balanced chunks, so it never ends on a lone word. The `.srt` from `--subtitles` uses longer lines (38 characters) |
| `lower` | `x, y, title, sub, size, accent` lower third; `x, y` is its top-left corner, `size` the title size. The plate is always dark with light text, in every theme |
| `chip` | `text, x, y, size, fill, color, anchor` pill label, vertically centred on `y`; `x` is its left edge unless `anchor: "middle"` (or `"end"`). With `icon`, `fly`, `tilt` or `float` it becomes a feature chip (see [Story elements](#story-elements)) |
| `write` | `text, x, y, size, write: [t0, duration], font, tilt, pen` handwriting that is written out |
| `counter` | `from, to, count: [t0, t1], decimals, prefix, suffix, plain, x, y, size, anchor` number that counts; centred on `x, y` unless `anchor: "start"` or `"end"` |

**Fitting text of unknown length.** `size` is the largest the text may be. It is wrapped at `maxWidth` first; if the lines are then taller than `maxHeight`, the size goes down in small steps (to `minScale`, default 0.4 of `size`) and it is wrapped again. To fill a box, give a generous `size`.

**Captions need word times.** With a recording, pass the TTS word times or `--words subs.srt`. Without them the engine prints a warning and draws no caption. In a text-only draft the estimated word times are used.

Fonts: `kit.font.display` (the theme's headline face: a serif in most themes, a condensed poster face in `newspaper` and `poster`, a geometric sans in `neon`, `technical` and `pastel`), `.sans`, `.geo`, `.mono`, `.poster`, `.hand`. On a dark background use the display font in white with `shadow: true`.

## Story elements
| Type | Fields |
| --- | --- |
| `panel` | `x, y, w, h, fill, ink, border, effect, seed` comic background with an optional character crop through `mascot.panel` |
| `mascot` | `kind, x, y, size, color, accent, pose, talk, blink, breathe, flip, look, say, bubble, blend, seed, rig, panel` a code-drawn character (below). `x, y` is the ground point between its feet, `size` its height |
| `compare` | `before: { label, value, lines, fill, color, valueColor }, after: { … }, title, at, dur, dir: right/left/down/up, peek, x, y, w, h, size, lineSize, titleSize, align: left/center, valign, font, italic, accent, handleAt, handle, rx` before and after, the second revealed by a sliding divider (below) |
| `timeline` | `steps: [{ date, title, text, at, color }], x, y, dir: down/right, gap, at, step, size, dateSize, textSize, maxWidth, keep, accent, color, soft, track, r, lineWidth, font` steps on a line that draws itself as each one arrives (below) |
| `cta` | `src, brand, button, sub, x, y, at, iconSize, brandSize, buttonSize, subSize, accent, color, buttonColor, pulse, burst, glow, font, italic, gap, comment, placeholder, commentAt, cps, commentWidth, fieldColor` the closing call to action of a promo: app icon, name, a pulsing button and a small line, centred on `x, y` (below) |
| `chip` (feature chip) | `text, x, y, size, anchor, icon: true or a Phosphor name, fly: right/left/up/down, at, tilt, float, fill, color, accent, iconFill` a feature card that springs in from the side it travels from and floats gently |

**Mascot.** A character drawn in code: shaded body, eyes that look and blink, brows, a mouth that talks, chunky arms with mitten hands, a ground shadow. Example: `examples/mascot.mjs`.

```js
{ type: "mascot", kind: "sprout", x: 540, y: 1480, size: 720, color: "#FF9F5A", show: [0, 1e9],
  pose: [[0, "wave"], [T("Ever wondered"), "curious"], [T("The leaves"), "explain"], [T("A big tree"), "surprised"], [T("So when"), "celebrate"]],
  talk: true,
  say: [[0.2, "Hi, I'm Sprout!"], [T("Ever wondered"), "Ever wondered how water climbs a tall tree?"]],
  bubble: { sync: true, size: 50, w: 900, y: 560 } }
```

- `kind` picks the character: `sprout` (a bean-shaped buddy with a leaf on its head; `accent` is the leaf), `ghost` (a floating sheet with a rippling hem and short arms; it bobs above its shadow; pale by default) or `cube` (a little box with a lighter top, a darker side and an antenna whose ball sways; blue by default, `accent` is the ball). `color` is the body. See `examples/mascot-kinds.mjs` for these three and the rig section below for `pilot`, `cat` and `human`. Kinds live in a registry (`MK.mascots` in `scripts/engine/toons.js` and `elements.js`): a new kind only draws the pose parameters it is given, so every kind gets the same poses, talking, blinking and bubble.
- **Your own character:** `poses: { curious: "img/a.png", explain: "img/b.png", … }` replaces the drawn kinds with one cut-out picture per pose (PNG, WebP or SVG with a transparent background). The names are yours; `pose` then uses them, and the first one is the default. Draw every pose at the same scale on the same canvas, feet at the bottom edge: the whole picture height is `size`. The figure hops on each change and breathes. It has no mouth, so `talk` does not follow the syllables: the figure sways slowly (a nod of about a degree, eased in and out) for as long as it talks, which is its whole `show` with `talk: true` or the ranges of `talk: [[t0, t1], …]`. `say`, `bubble` and `flip` work as below; `color`, `accent`, `blink`, `look` and `chatter` do nothing. Example: `examples/owl-magnet.mjs`.
- `pose` is a name or keyframes `[[t, name], …]`; each change blends over `blend` seconds (default 0.42, set to 0 for an instant cut) with a squash and stretch. Poses: `idle`, `wave`, `curious`, `explain`, `surprised` (one hop), `celebrate` (bounces, happy eyes), `think` (hand at the chin), `sad`. Tie each pose to its sentence with `T(…)`.
- `talk: true` moves the mouth while the narration speaks inside the element's `show`, syllable by syllable from the word times (estimated in a draft). `talk: [[t0, t1], …]` limits it to ranges; with no word times, or `chatter: true`, the mouth chatters inside them.
- `blink` (default on) blinks every few seconds and after each pose change; a number sets the mean gap in seconds, `false` turns it off. `breathe: false` stops the idle breathing and sway. `look: [[t, [x, y]]]` overrides where the eyes look (−1 to 1). `flip: true` mirrors it.
- `say` is the speech bubble's text, a string or `[[t, "text"], …]`; `""` closes it. The box is sized for the whole text, so it does not grow while typing. `bubble`: `x, y` (centre of the box; default above the head), `w` (maximum width), `size`, `cps` (characters per second, default 28), `sync: true` (each word appears when it is spoken), `fill`, `color`, `font`. Keep the bubble's text the same as the narration when `sync` is on.
- A mascot is for explainers and kids' content, not for a real person or a real product's mascot.

**Before and after.** `compare` fills a box (default the whole canvas) with the "before" panel; at `at` a divider sweeps across (`dir`, default `right`) and reveals the "after" panel. `peek: true` (or `{ at, amount, dur }`) pulls the divider back part of the way once, so the eye can compare, and returns. Each panel has a stamped `label`, a big `value` and a few `lines` (the first one bold), in its own `fill` and `color`; `title` is drawn on both panels in each panel's color, so it stays readable as the divider crosses it. Example: `examples/compare.mjs`.

**Timeline.** `timeline` puts `steps` on a vertical (`dir: "down"`, default) or horizontal (`dir: "right"`) line starting at the first dot `x, y`. Each step arrives at its own `at` (tie it to the narration with `T.w("1989")`), or at `at` + i × `step`; the line draws itself to the new dot just as it arrives, the dot pops in and the newest one pulses, and the text slides in. A faint track shows the steps to come (`track: false` hides it). Example: `examples/timeline.mjs`.

- A long list: move the `camera` with the steps (the dots are `gap` apart, so the camera's `y` keyframes are `[step.at, y + i * gap]`), keep fixed titles `hud: true`, and give `keep: 2` so only the newest steps keep their text (older ones fade before they scroll under the title).
- Horizontal: `gap` defaults to spreading the steps across the canvas; `maxWidth` (default 0.88 × `gap`) wraps each step's text.

**Promo close.** `cta` stacks the app icon (`src`, a PNG/JPEG/WebP; rounded and shadowed), the brand name, a button and a `sub` line, centred on `x, y`. At `at` the icon springs in with a burst and a glow, the name rises, the button pops and then pulses (a ring leaves it every 1.3 s), the sub-line fades in. Feature chips fly in before it: `{ type: "chip", text: "Works offline", icon: true, fly: "left", at: T.w("offline"), x: 1010, anchor: "end", y: 1380, size: 40 }` (`icon: true` is a check mark; a Phosphor name draws that icon). Example: `examples/promo.mjs`, which also shows the app screen in a phone (`screen` with `chrome: "phone"`, `angle` and zoom shots). Use the product's real screenshots and icon, never a drawn interface.

**Comment call.** `cta` with `comment: "97"` draws a comment field with a plain silhouette beside it: the word is typed at `commentAt` (default 1 s after `at`; `cps` characters per second, default 9), the send button lights up, is pressed and turns into a check mark. Put the question in `brand`, time `commentAt` to the sentence that asks for the comment, and leave out `button`. `placeholder` is the grey text before typing (`false` for none; default "Add a comment…", so translate it for another language). Example: the end of `examples/prime-gates.mjs`.

**Top three.** A countdown needs no special element: a card (`rect`), a rank (`text`), a one-bar `bars` chart per row on a shared `max`, rows arriving third to first, and a `burst` on the winner. Example: `examples/top-three.mjs`.

### Procedural characters

Start with the species and a numeric seed. Reuse the same seed for every shot of that character. All four rigs accept the usual mascot pose, gaze, blink, speech, flip and color controls. Use `color` for the body and `accent` for details.

```js
{ type: "mascot", kind: "alien", seed: 4, x: 640, y: 605, size: 430, pose: "wave" }
```

| Kind | What changes |
| --- | --- |
| `alien` | Seeds 4, 3 and 1 give one, two and three eyes. Ear shape, antenna angle, palette and head width also vary. |
| `fish` | The tail and fin move independently. The seed sets body depth, stripe count and palette. The fish faces right unless flipped. |
| `lion` | A layered mane with variable tufts, a moving tail and whiskers. |
| `bear` | Rounded ears, paws and a scarf. Vary the seed for ear size, eye spacing and fur. |

The alien, bear and lion accept `rig.head`, `armL`, `armR`, `bendL` and `bendR` in degrees or numeric keyframes. The fish swims in place. Animate its `x` and `y` to travel. For a [speaking cast](audio.md#dialogue-and-lip-sync), set `speaker` on the mascot and put its kind in the cast profile.

### Cartoon rigs and comic panels

Use `kind: "human"` with `outfit: "studio"` (default, sweater and glasses) or `"street"` (hoodie and cap). Set `color` for the top, `accent` for trim, and `pants`, `hair` and `skin` for the other colors. The feet sit at `y`. Use `ground: false` when the figure rides a moving platform and the shadow belongs on a separate layer. See [two hosts](../examples/studio-duet.mjs) and [the skater](../examples/street-ollie.mjs).

Use `kind: "pilot"` for an anime host or `kind: "cat"` for a retro cartoon. The pilot takes `hair`, `skin` and `iris` colors in addition to `color` (jacket) and `accent` (scarf). For the cat, `color` sets the shorts and cheeks, `accent` the shoes and bow tie.

```js
const answer = T("Cevap havlu");
const host = {
  type: "mascot", kind: "pilot", x: 320, y: 660, size: 400,
  pose: [[0, "think"], [answer, "explain"]],
  rig: { head: [[0, -8], [answer, 4, 0.2]], armL: 20, bendL: 15 },
  panel: { x: 48, y: 80, w: 544, h: 580, effect: "tone", border: 6 },
};
```

The rig overrides only the named joints. Each value can be a number or numeric keyframes such as `[[0, 0], [start, 80, 0.3]]`. Directions refer to the unflipped drawing. `flip` mirrors the result.

| Field inside `rig` | Meaning |
| --- | --- |
| `armL`, `armR` | Shoulder angle in degrees. 0 hangs down, 90 points out, 180 points up. |
| `bendL`, `bendR` | Elbow angle relative to its upper arm. Positive angles continue the outward rotation. |
| `head` | Clockwise tilt in degrees relative to the torso. |
| `lean` | Human only. Rotate the torso about the hips in degrees. |
| `crouch` | Human only. From 0 (standing) to 1 (squat). The knees bend to keep the feet in place. |
| `wristL`, `wristR` | Human only. Rotate each hand relative to its forearm in degrees, with the same sign convention as the elbow. |
| `lookX`, `lookY` | Human only. Animated gaze overrides the corresponding component of `look`. |
| `stride` | Cycle position. Animate from 0 to 1 linearly for two steps. Without `gait`, move `x` by 0.28 × `size` per cycle over the same interval for a walk to the right. See [retro-strut](../examples/retro-strut.mjs). |

Use `type: "panel"` for a standalone rectangle or give any mascot a `panel` object to clip the character and bubble to its interior. The top left is `x, y` and the dimensions are `w, h` in canvas pixels. The default box fills the frame. Keep the mascot coordinates in canvas space. Changing its `size` and `y` inside a fixed panel creates a close-up. See [manga-page](../examples/manga-page.mjs).

- `effect` accepts `tone` (default dot screen), `speed` (moving streaks), `impact` (radial lines) or `plain`.
- `fill` colors the paper and `ink` colors both pattern and border. Set `border: 0` for a borderless crop.
- `seed` selects a repeatable pattern for speed and impact lines, drawn at 12 fps. The character still moves at the output frame rate.

#### Walking, running and reaching

`kind: "human"` has two views. The default front view supports `crouch` and palm targets. Setting `gait` selects a side view. In both views `outfit: "studio"` uses flat shapes, `outfit: "street"` adds ink outlines, and `flip: true` mirrors the actor.

| Side view | Default cycles per second | Distance per cycle | Time on the ground for each foot |
| --- | --- | --- | --- |
| `gait: "walk"` | 1 | 0.64 × `size` | 50% |
| `gait: "run"` | 1.5 | 1.12 × `size` | 32% |

`rig.stride` replaces the default clock with a cycle position. Advance the character’s `x` by the distance above for every whole cycle, or scroll the ground back by that amount. Split the distance between the two for a tracking shot. Reverse the direction for a mirrored actor. Keep the same easing on position and cycle tracks to avoid foot sliding. See [Park walk](../examples/park-walk.mjs) and [Night run](../examples/night-run.mjs).

In profile the near arm is `R`. Arms swing opposite the legs unless you key their angles. The gait controls the knees and the angle of the shoes. Use the front view for a separate crouch. A human without `gait` keeps the original front-view `stride` distance of 0.28 × `size`.

**Palm targets.** `reachL` and `reachR` are top-level fields on the front-facing human. Each takes `[x, y]` in scene pixels before any outer transform such as `tx`, `ty` or `sc`. Each coordinate can be a number or numeric keyframes. The solver accounts for placement, size, mirroring, torso tilt and pose changes. A target controls the shoulder, elbow and wrist on that side. An unreachable target stops at the arm’s limit. Check the contact frame before rendering.

```js
const target = [640, 268];
const pair = [438, 842].map((x, i) => ({
  type: "mascot", kind: "human", x, y: 623, size: 542,
  flip: i === 1, reachR: target,
}));
```

In [Pass it on](../examples/relay-star.mjs) each hand has its own approach and exit. The prop copies the first hand’s tracks up to contact and the second hand’s tracks after release.

**Dialogue.** Use `rig.lookX` and `rig.lookY` with values from −1 to 1 to animate gaze. Use `talk` to assign speaking ranges. Add `speech: "vowels"` to vary mouth shape with the vowel groups in each timed word. Turkish uses separate vowels including `ı` and `i`. This is an approximation from spelling. With no word times or with `chatter: true`, the regular jaw rhythm takes over. See [Moon radio](../examples/radio-pair.mjs).

## Explainers
| Type | Fields |
| --- | --- |
| `flow` | `nodes: [{ id, label, sub, icon, x, y, w, h, shape: box/pill/circle/db, at, color, fill }], edges: [{ from, to, at, dur, curve, dashed, arrow, label, labelSide, color, packets, packetColor }], active, at, step, size, speed, accent, color, fill, soft, labelFill` a how-it-works diagram: boxes, arrows that draw themselves, packets that travel along them (below) |
| `explode` | `src, x, y, w, h, layers: [{ region: [x, y, w, h], src, fill, r, label }], at, dur, close, gap, angle, squash, scale, labels, active, size, accent` a screen pulled apart into layers that lift off in 3D, each named (below) |
| `swap` | `text: [[t, "fast"], [t2, "simple"], …], fx: morph/slot/fade, prefix, suffix, x, y, size, anchor, weight, font, color, accent, dur, step` a word that changes into the next in place (below) |
| `stream` | `places: [{ id, x, y, w, h, label, labelAt: top/bottom, layout: grid/pile/stack/in, cols, start, color, box, count }], moves: [{ at, from, to, n, dur, fly, copy }], item: file/card/mail/coin/dot or { src, ratio }, itemSize, itemColor, each, arc, size, accent, color, soft, font, prefix, suffix, decimals` things that travel between places, with counts that always match the picture (below) |
| `gates` | `total, things, gates: [{ label, left, at }]` or `items: [{ text, out }], gates: [{ label, at }], label, passLabel, x, y, w, h, at, step, spread, size, itemSize, color, soft, fill, good, bad, prefix, suffix` a crowd that is tested gate by gate: the ones that fail drop to the sides, the rest land in a tray (below) |
| `xray` | `src, inside, x, y, w, h, rx, crop, insideCrop, fx: scan/lens/fade, dir: down/up/right/left, at, dur, close, ghost, lens, r, marks: [{ u, v, text, at, side, lx, ly }], size, accent, color, credit, creditY, creditSize, creditColor` a second picture that shows through the first: the inside behind the outside (below) |
| `storybook` | `pages: [{ src, at, focus, zoom, credit }], x, y, w, h, rx, zoom, drift, fade, shade: top/bottom/both/none, shadeOpacity, shadeColor, creditSize, creditY` one full picture per sentence, crossfading under a slow camera (below) |
| `cutout` | `src, x, y, size, w, move: still/drop/shake/turn/bounce or [[t, move], …], tilt, flip, breathe, shadow, shadowW, spot: color or { color, r, opacity }, pull: { src, at, n, size, spread, to, step, dur, angle }, seed` a picture with a transparent background that acts (below) |
| `spacetime` | `bodies: [{ id, pos: [x, y] / orbit: { r, phase, phaseAt: [t, deg], period, speed, dir, around } / throw: { from, speed, v, at, hit }, size, color, src, halo, glow, mass, width, drop, ignite, grow: [t0, t1], collect, ring, ringOpacity, trail, trailColor, at, until, fade, opacity, label, labelSide: above/below/out, labelAt, labelUntil, arrows: [{ kind: velocity/gravity, at, until, label, color, length }] }], masses: [{ x, y, follow, mass, width }], cloud: { at, n, radius, height, disk, collapse, spin, feed, form, colors, mass, until }, camera: [[t, { tilt, zoom, x, y, follow }, dur]], pace: [[t, rate, dur]], ripples: [{ at, x, y, size, dur, color, flash }], grid: { step, x, y, points, color, width, opacity, glow }, fade, center, depth, gm, kepler` the rubber-sheet picture of gravity in perspective: masses bend one grid, bodies orbit, fall or are thrown on it, a cloud can collapse into a disk and gather into planets (below) |
| `model` | `bones: [{ id, parent, at, rot }], orbit: { azimuth, elevation, distance, target, roll, focal }, parts: [{ bone, shape: box/sphere/disc/cylinder/cone/bullet/lathe/extrude, w, h, d, r, depth, length, nose, tail, profile, points, segments, color, shine, at: [x, y, z], offset: [dx, dy, dz], rot: [x, y, z], scale, spin: { axis, speed, at }, opacity }], holdFps, x, y, size, yaw, pitch, roll, spin, bob, fade, fadeColor, light, shadow` a soft-lit 3D object built from simple shapes, drawn with WebGL (below) |
| `code` | `code: "…" or [[t, "…"], …], lang: js/ts/py/sh/json/css/html/plain, x, y, w, h, size, lineHeight, title, chrome, lineNumbers, highlight, marks, typing, dur, light, font, fill, rx, shadow` a code window with syntax colors; each new version morphs from the one before (below) |
| `terminal` | `lines: [{ cmd, at, cps, wait, out: ["…" or { text, color }], step, spin: "text" or { text, dur, done } }], marks, prompt, x, y, w, h, rows, size, lineHeight, title, chrome, light, cursor, font, fill, rx, shadow` a terminal session: commands typed at a prompt, spinners, output, scrolling (below) |
| `race` | `series: [{ label, values, color }], keys, times, at, step, top, x, y, w, h, size, gap, prefix, suffix, decimals, swap, max, grid, period: { x, y, size, color, opacity } or false, rx` a bar chart race: values move through the periods and the bars re-sort (below) |

**Flow diagram.** `flow` places `nodes` at their centres `x, y` (sized to the label unless `w, h` are given; `icon` is a Phosphor name, `sub` a small second line that may be keyframes such as `[[0, "cache: empty"], [t, "cache: 93.184.215.14"]]`). Each node pops in at its own `at`, or at `at` + i × `step`. An edge draws itself over `dur` (default 0.5 s) starting at its `at` (default just after both ends exist), with an arrowhead; `curve` bends it (a fraction of its length, negative to the other side), `dashed: true` for a reply, `label` puts a pill at its middle. `packets: [t, …]` or `[{ at, label, color, dur }]` send a dot (with a small label) along the edge, with a short trail, and the target pulses when it arrives; `speed` is the default travel time (0.9 s). `active: [[t, "id"], …]` highlights the node being talked about (`""` for none). Tie everything to the narration with `T(…)`. Example: `examples/how-dns-works.mjs`.

```js
{ type: "flow", show: [0, 1e9], at: 0.4, nodes: [{ id: "app", label: "App", icon: "device-mobile", x: 200, y: 360 }, { id: "api", label: "API", icon: "cloud", x: 640, y: 360 }, { id: "db", label: "Database", shape: "db", x: 1080, y: 360 }],
  edges: [{ from: "app", to: "api", at: T("The app"), packets: [T("The app") + 0.4] }, { from: "api", to: "db", at: T("The API"), packets: [T("The API") + 0.4] }],
  active: [[0, ""], [T("The app"), "app"], [T("The API"), "api"]] }
```

**Stream.** `stream` shows a number of things (files, emails, coins) lying in `places` and moving between them. `x, y` is a place's centre, `w × h` its box (`box: false` hides it), `start` how many things it holds at the beginning. `layout`: `grid` (rows; they overlap when the box is too small), `pile` (a loose heap), `stack` (one on top of the other) or `in` (they shrink into the place and are not drawn there, for "into the app"). A move takes the last `n` things of `from` (default all of them) to `to`; the first leaves at `at` and the last lands at `at + dur` (default 1.2 s), each flying for `fly` seconds over a curve (`arc`). `copy: true` leaves the originals where they are (a backup). A place's number is what lies in it at that moment, times `each` (`each: 10`: one envelope stands for ten; say so in a label); `count: false` hides it. `label` and `color` can be keyframes, so a place can change its name or turn from red to green. `labelAt: "bottom"` keeps the number clear of things that arrive from above. At most 300 things. A move that takes more than the place holds is an error. Example: `examples/inbox-doormat.mjs`.

```js
{ type: "stream", item: "file", show: [0, 1e9], places: [{ id: "disk", label: "on my disk", x: 320, y: 380, w: 420, h: 300, start: 24 }, { id: "app", label: "in the app", x: 960, y: 380, w: 420, h: 300, layout: "pile" }],
  moves: [{ at: T.w("upload"), from: "disk", to: "app", dur: 1.6 }, { at: T("Take them back"), from: "app", to: "disk", n: 10 }] }
```

**Bar chart race.** `race` draws horizontal bars for `series`, each with one value per period (`keys` names the periods, such as years). The values move from one period to the next between `times` (or `at` + i × `step`, default 1.5 s), the bars grow at the start, and whenever one passes another the two glide to their new places over `swap` seconds (default 0.45). Only the `top` bars are shown (default 8); one that drops out fades below. The scale follows the leader unless `max` fixes it, with round grid lines (`grid: false` hides them), and the current period is written large in the corner (counting through the years when the keys are numbers; `period: false` hides it). Use real data and say where it comes from. Example: `examples/population-race.mjs`.

**Storybook.** `storybook` shows one full picture per sentence. Each page starts at its `at` (the first one at `show[0]`) and crossfades over `fade` seconds (default 0.5). The camera moves in on odd pages and out on even ones by `zoom` (default 0.1, or per page), towards `focus: [u, v]`. The same picture twice with another `zoom` and `focus` is a closer look. `shade` darkens the side the text sits on. Text is separate: one `kinetic` with `sync: true` per sentence. Each page has its own `credit`. Keep one look across the pages. Example: `examples/venus-storybook.mjs`.

```js
{ type: "storybook", show: [0, 1e9], zoom: 0.14, pages: [{ src: "img/sun.jpg", credit: "NASA/SDO" }, { src: "img/venus-clouds.jpg", at: T("The second planet"), credit: "NASA, Mariner 10" }] }
```

**Cut-out.** `cutout` stands a picture with a transparent background on the ground: `x, y` is the point under it, `size` its height, `w` the width it may use (default 1.6 × `size`). `move` is one name or keyframes: `drop` (falls in and bounces; before a first `drop` it is not on stage), `shake` (about 1.3 s), `bounce` (two hops), `turn` (keeps rocking), `still`. `spot` puts a soft disc behind it. `pull` makes copies of a second picture fly in from outside the frame and stick: `n` of them around the object (`spread`), or exactly at `to: [[right, up], …]`, measured in heights of the object from its ground point. They move with it when it shakes. Crop the picture close: empty space below it makes it float. Example: `examples/owl-magnet.mjs`.

```js
{ type: "cutout", src: "img/magnet.svg", x: 330, y: 1400, size: 400, show: [0, 1e9], move: [[0.2, "drop"], [T("Shake"), "shake"]], pull: { src: "img/paper-clip.svg", at: T("Paper clips"), to: [[-0.43, 0.03], [0.43, 0.04]] } }
```

**Spacetime.** `spacetime` draws gravity as a stretched sheet seen in perspective: one grid that every mass bends into a well (deeper for more `mass`, wider for more `width`), with the bodies sitting on it. World units: the sheet runs from −2.6 to 2.6 across and from −2.4 (near) to 5 (far, faded into the horizon by `fade`); the centre `(0, 0)` lands on `center` (default the middle of the screen, a little above). A body is placed one of three ways: `pos` (still; keyframes allowed), `orbit` (a circle of radius `r` round the centre or round another body with `around`; speed from `period` or `speed`, otherwise Kepler's law, so inner bodies go faster; `phaseAt: [t, degrees]` puts it at that angle at that moment, 0 = right, 90 = far side, −90 = nearest the camera) or `throw` (real gravity from a point mass `gm` at the centre: `from` and `speed` as a share of the circular speed there, 1 = a circle, less falls in, a little less misses; it disappears when it reaches `hit`). A body with `mass` dents the sheet itself; `drop` lets it fall onto the sheet first, `grow` builds it up, `ignite` makes a star glow before it appears, `opacity` keyframes hide it (and its well) for a while. `trail` keeps a throw's whole path or an orbit's last seconds; `ring` draws the orbit. `arrows` point along the motion (`velocity`) or at what it orbits (`gravity`). `cloud` is a cloud of gas and dust above the centre: it falls in over `collapse`, spins up and flattens into a disk over `spin`, feeds the middle over `feed`, and over `form` gathers into the bodies marked `collect` (each takes the dust nearest its orbit). `camera` keys move tilt (0 = from straight above, 60 = low), `zoom`, the point looked at (`x, y`) or a body to `follow`; `pace` slows or speeds every orbit without touching the voice (useful while the camera is close). `ripples` send a ring across the sheet from a flash. Everything is illustrative: say so on screen (scale, speeds and the sheet itself). Example: `examples/spacetime-solar.mjs`.

```js
{ type: "spacetime", show: [0, 1e9], camera: [[0, { tilt: 50 }], [T("Throw"), { tilt: 28 }, 3]],
  masses: [{ x: 0, y: 0, mass: 1, width: 0.105 }],
  bodies: [{ id: "sun", pos: [0, 0], size: 0.13, src: "img/sun.jpg", halo: "#FF8A2B" },
    { id: "earth", orbit: { r: 0.52 }, size: 0.04, color: "#2F7BEA", mass: 0.16, trail: 2, label: "EARTH", labelSide: "out", arrows: [{ kind: "gravity", at: T.w("pulls") }] },
    { id: "stone", throw: { from: [-0.95, 0], speed: 0.66, at: T.w("Throw") }, size: 0.04, trail: true, trailColor: "#FFC845" }] }
```

**3D model.** `model` draws one object in soft 3D: matte colors with a faint highlight, a warm key light from the top left, a cool fill, a rim, and a soft contact shadow (`shadow: true`). It is built from `parts`, each a simple shape in its own units: `box` (`w, h, d`), `sphere` (`r`), `disc` (a coin facing the camera: `r, depth`), `cylinder` and `cone` (upright: `r, h`), `bullet` (along x, nose to the left: `length, r, nose, tail`), `lathe` (any turned shape along x: `profile: [[x, r], …]`, r = 0 closes an end) or `extrude` (a flat outline `points: [[x, y], …]` made `depth` thick). A part sits at `at`, turned by `rot` (degrees) and sized by `scale`; `spin: { axis, speed, at }` turns it for ever from `at` (a fan, a propeller, a wheel); `opacity` below 1 makes it glass. One part can be written straight on the element (`{ type: "model", shape: "bullet", … }`). The whole object stands at `x, y` (its centre), `size` pixels per unit, and turns by `yaw`, `pitch` and `roll` (degrees, keyframes; `spin` adds degrees a second to the yaw, `bob` floats it). `fade` (0–1, keyframes) mixes it into `fadeColor` (default the background), to dim an object that is no longer the subject. The picture is drawn with the browser's WebGL, so the object layers, fades and moves along with everything else. A model is a drawing, not a photograph: use it for what no free photo shows well, or for a deliberate toy-like look, and say "illustrative models" on screen. Example: `examples/flight-shelf.mjs`.

**Moving parts.** Give an individual part an `offset` in model units. Each axis accepts a number or numeric keyframes. The renderer adds it to `at` before turning the whole model. Positive Y goes up and positive Z points toward the viewer at zero rotation. This ring slides out, holds and returns as in [Inside the lens](../examples/lens-assembly.mjs).

```js
const ring = {
  shape: "disc", r: 0.64, depth: 0.1, at: [0, -0.12, 0.97],
  offset: [0, 0, [[0, 0], [1.1, 0.95, 1.34, "inOutSine"], [3.56, 0, 1.36]]],
};
```

**Stop motion.** Set `holdFps` on the model to a positive rate. The model samples its position, angles, part offsets, spins and opacity on a clock that starts at `show[0]` (default 0). At 24 fps, choose 8 for three frames per pose, or 12 for two. Other elements and outer transforms keep the scene clock. Omit `holdFps` for continuous motion. See [Clay bloom](../examples/clay-bloom.mjs).

```js
{ type: "model", x: 540, y: [[0, 640], [T("One"), 800, 0.5, "outExpo"]], size: 250, pitch: 12, yaw: [[0, 20], [T.w("silver"), 200, 0.7, "inOutSine"]], bob: 6, shadow: true,
  parts: [{ shape: "disc", r: 1, depth: 0.18, color: "#E6EAF4", shine: 0.9 }, { shape: "box", w: 1, h: 0.07, d: 0.03, at: [0, 0, 0.1], color: "#FAFAFF" }] }
```

**Gates.** `gates` drops a crowd through a row of tests. Two ways to give the numbers. With `items: [{ text, out }]` every thing is real: `out` is the index of the gate that stops it (leave it out for the ones that pass) and all counts follow from that; at most 160 items. With `total` and a `left` for each gate (how many are still in after it) the things drawn are a sample (`things`, default 80, at most 160) in which each gate stops about the same share, while the numbers shown are yours and count up to exactly `left`; a gate that lets anything through keeps at least one thing. `left` can only go down. The header counts the crowd as it arrives (`label`), the tray counts the ones that got through (`passLabel`). `x, y` is the top left of the whole element. Tie each gate's `at` to its sentence, at least a second apart; without it they follow every `step` seconds (1.3). The label of a gate should say what passes ("not a multiple of 2"), because the number on it is how many did. Use `funnel` instead when only the totals matter. Example: `examples/prime-gates.mjs`.

```js
{ type: "gates", show: [0, 1e9], total: 1200, label: "applications", passLabel: "offers",
  gates: [{ label: "complete", left: 800, at: T("First") }, { label: "interviewed", left: 90, at: T("Then") }, { label: "references checked", left: 12, at: T("Last") }] }
```

**X-ray.** `xray` puts two pictures of the same thing in the same place and lets the second (`inside`) show through the first (`src`). `fx: "scan"` (default) reveals it behind a glowing line that moves in `dir`; `"lens"` opens a round window of radius `r` that travels along `lens: [[t, [u, v]], …]` (0 to 1 across the box); `"fade"` dissolves the outside. `at` and `dur` time the reveal, `close` puts the outside back, `ghost: 0.2` keeps a trace of the outside over the inside. The two must line up: choose the same region of each with `crop` and `insideCrop` (`[u, v, w, h]`, shares of the picture); pictures are never stretched. `rx` at half the width makes a round box. `marks` point at places inside (`u, v`), each with a line to a label beside the box. The box defaults to the whole canvas. Use real pictures of the real thing (a product and its teardown photo, a building and its plan, a planet and its radar map), with the credit on screen, and say so if they do not show the same specimen or side. Example: `examples/venus-xray.mjs`.

```js
{ type: "xray", show: [0, 1e9], src: "img/venus-clouds.jpg", inside: "img/venus-radar.jpg", insideCrop: [0.045, 0.045, 0.91, 0.91], x: 350, y: 70, w: 580, h: 580, rx: 290, at: T("But radar"), credit: "NASA · NASA/JPL" }
```

**Code.** `code` draws a code window (title bar with `title`, line numbers, syntax colors for `lang`; `light: true` for a light window) in the bundled monospace font with ligatures off. `x, y` is the top left (default centred). Give `code` as keyframes to step through versions: each new one morphs from the one before over `dur` (default 0.8 s): tokens that stay slide to their new place, removed ones fade out, new ones fade in, and the window eases to the new height. `typing: 34` types the first version at 34 characters per second, with a blinking cursor (`true` is 40). `highlight: [[t, [3, 5]], [t2, []]]` puts a band behind lines 3 to 5 and dims the rest; turn it off (`[]`) before a morph. `marks` colors single phrases instead of lines (next paragraph). Example: `examples/code-morph.mjs`.

**Marked phrases.** `marks: [{ text, at, color, line, out }]` on a `code` or `terminal` draws a colored band behind one phrase, opening from the left at `at` (default as soon as the phrase is on screen; never before it) and leaving at `out`. `color` is `yellow` (default), `red`, `green`, `blue` or a CSS color. Every line that contains the phrase gets the band unless `line` (1-based) picks one. In `code`, a mark waits until a morph or the typing of its line is finished. A phrase that occurs nowhere is an error. Use it for a log line: red on the failure, green on the rescue. Example: `examples/log-marks.mjs`.

**Terminal.** `terminal` plays a session in a window: each of `lines` types its `cmd` at the prompt (`prompt`, default `"$ "`) at `cps` characters per second (default 22), waits `wait` seconds, runs a `spin` spinner for `dur` seconds that turns into its `done` line (default "✓ " + the text), then prints `out` one line every `step` seconds. A line with no `at` starts just after the one before; tie the commands to the narration with `T(…)`. Output lines that start with ✓, PASS or done are green, ✗, error or fail red, warn yellow; `{ text, color }` sets a color. When the window is full (`rows`, default 12, or `h`) it scrolls; after the last line a fresh prompt waits with a blinking cursor (`cursor: false` hides it). Leading spaces are kept. Example: `examples/terminal.mjs`.

**Donut, gauge, funnel, slope.** `donut`'s slices sweep in clockwise from the top, one every `step` seconds; `center` is a short text or a number that counts up (`{ value: 29500, label: "TWh in total" }`, sized to fit the hole); the legend shows each share (`values: true` for the values instead). `active: [[t, index], …]` pulls one slice out and dims the rest (`-1` for none). `gauge` swings its needle in from `min` with a small overshoot (the number itself never passes the value); `bands` colors the arc by zone, and the number takes the color of its zone; `value` keyframes move the needle later. `funnel` opens each stage out from the centre at `at` + i × `step` or at its own `times[i]`; widths follow the values with a floor (`minWidth`, default 0.3 of `w`), the value sits inside (dark or white, whichever reads on the color), the label to the left and the share kept from the stage before (`↓ 45%`) to the right. `slope` puts `left` and `right` over two axes and draws each line from left to right, labels pushed apart so none overlap; `highlight: [[t, ["Coal", "Wind"]]]` keeps those lines in color and greys the rest. Use real data and name the source on screen; say so when numbers are an example. Examples: `examples/electricity-mix.mjs` (donut, slope, gauge), `examples/signup-funnel.mjs`.

**Word swap.** `swap` changes one word into the next at each `text` keyframe (tie them to `T.w("simple")`). `fx: "morph"` (default) slides the letters the two words share to their new places and fades the rest with a blur; `"slot"` rolls each letter up like a slot machine reel, one a little after another (`step`, default 0.045 s), with a small overshoot; `"fade"` crossfades. `prefix` and `suffix` stay fixed around it in `color`; the word is in `accent`. Its width eases from one word to the next, so a centred line (`anchor: "middle"`) or the suffix never jumps. Example: `examples/word-swap.mjs`.

**Exploded view.** `explode` takes one screenshot (`src`, drawn `w` × `h` centred on `x, y`) and pulls it apart: at `at` the screen tilts (`angle`, default 45°, `squash` 0.55, `scale` 0.82) and then each layer lifts off it by `gap` (over `dur`, default 1.6 s); at `close` it stacks back into the flat screen. Layer 0 is the bottom (usually the whole screen); every other layer is a `region` of the image (`[x, y, w, h]` as 0–1 of the image, measured on the screenshot) with corner radius `r`, so the parts sit exactly in place when stacked. `fill` draws a plain card instead (or behind a transparent image). Labels stand in a column to the right, joined to their layer; `active: [[t, index]]` lifts one layer a little higher, colors its label line and dims the rest. Use the product's real screenshot. Example: `examples/exploded-screen.mjs`.

### Talking 3D characters

Use `kit.stage3D(T, options)` for a voiced scene with a shared perspective camera. It returns a regular `{scene, bg, look}` object. Spread it into the return value to add synthesized effects or ambience. The cast in [dialogue and lip sync](audio.md#dialogue-and-lip-sync) supplies the voices. Give every speaker and listener a matching ID in `actors`.

```js
export const size = [1280, 720], compat = 1.3;
export const dialogue = {
  cast: { rue: { voice: "say:Karen" }, moss: { voice: "say:Daniel" } },
  turns: [
    { speaker: "rue", text: "Did you see that?", emotion: "curious", reactions: { moss: "surprised" } },
    { speaker: "moss", text: "A firefly!", emotion: "excited", reactions: { rue: "happy" } },
  ],
};
export function build(T, { stage3D }) {
  const reply = T.turns[1];
  return stage3D(T, {
    title: "A light in the dark",
    actors: {
      rue:  { kind: "rabbit", at: [-1.6, 0, 0], yaw: 22, skin: "#FFEBD4" },
      moss: { kind: "bear", at: [1.6, 0, 0], yaw: -22, color: "#419F84" },
    },
    shots: [
      [0, 5, 10, 10.8, [0, 1.7, 0]],
      [reply.start, -24, 6, 6, [1.5, 2.1, 0]],
      [reply.end, -8, 9, 10.8, [0, 1.7, 0], 1.2],
    ],
  });
}
```

- Each actor has a root at its feet, a chest, a head, shoulders, elbows and facial joints. Use `kind` of `human` (default), `robot`, `bear` or `rabbit`. Customize `skin`, `color`, `accent`, `hair` and the human `hat` flag. Orient actors toward each other with `yaw`. Override local head yaw and pitch with `look` and `tilt` in degrees or numeric keyframes.
- Write a shot as `[start, azimuth, elevation, distance, [targetX, targetY, targetZ], travelSeconds]`. Start at zero and list shots in time order. Omit travel time for a cut. For a move, the camera begins travelling at `start`. Give it time to arrive before the next shot. Use `T.turns[i].start` or `.end` to keep cuts in sync after dubbing. See [The Firefly Trail](../examples/firefly-trail.mjs) and [A Stowaway in Bay Seven](../examples/cargo-chirp.mjs).
- Supply `parts` and `bones` for props in the same coordinate system. The floor is at Y = 0. In a scene without inserts, set a part’s `bone` to `"moss.elbow1"` to move it with the forearm. For a clean view of freestanding props, use `inserts: [[start, end], …]` with ordered, disjoint time ranges. The insert uses only the prop hierarchy. See the overhead views in [Hidden Cubes](../examples/hidden-cubes.mjs) and [Token Odds](../examples/token-odds.mjs).
- Set `sky`, `floor`, `bar` and `highlight` to six-digit hex colors. Put decorative scene elements in `backdrop`. The title and optional `caption` accept text keyframes. Captions default to the current line.
- Use `stretch: [x, y, z]` on any model part for animated multipliers of its local scale. Each axis takes a positive number or numeric keyframes. A cylinder grows along its local Y axis, even after rotation. [Inside a Seed](../examples/seed-window.mjs) offsets each growing segment by half its length to anchor one end. The 3D mouth uses the same mechanism for the width and opening of each viseme.

### Walking, running and reaching

Give a `stage3D` actor a fixed starting `at: [x,y,z]` and a sequence of `moves`. Each move sets the time interval, the destination `to: [x,z]` on the same horizontal plane, a `gait` of `"walk"` (default) or `"run"` and an optional final `face` angle in degrees. The actor turns toward the destination, travels at constant speed and turns back to its original yaw unless you set `face`. Leave a short gap between trips for the pivot. The trip duration controls speed and the distance determines the step count. A run has a flight phase. Set `steps: false` on the actor to mute its footfalls.

A grip targets a point on a prop. Define the prop in `bones` and use its ID in `grips`. For example, this scene uses the two-speaker dialogue above. The rod moves exactly as far as the walker. Change the arrival time by editing the dialogue.

```js
export function build(T, { stage3D }) {
  const start = 0, end = T.turns[1].start;
  return stage3D(T, {
    title: "Carry the light",
    bones: [{ id: "rod", at: [[[0, -2.3], [start, -0.3, end-start, "linear"]], 1.4, 0.43] }],
    parts: [{ bone: "rod", shape: "cylinder", r: 0.08, h: 0.72, color: "#FFC843" }],
    actors: {
      rue: {
        kind: "rabbit", at: [-3, 0, 0], yaw: 90,
        moves: [{ start, end, to: [-1, 0], gait: "walk" }],
        grips: [{ side: -1, prop: "rod", start, end: T.end + 1.5 }],
      },
      moss: { kind: "bear", at: [1, 0, 0], yaw: -38 },
    },
    shots: [[0, 0, 9, 11, [-1, 1.7, 0]], [end, -15, 10, 10, [0, 1.65, 0]]],
  });
}
```

- `side` is the sign of the shoulder's local X coordinate, either `-1` or `1`. An optional `offset: [x,y,z]` is measured from the prop pivot in the prop's local axes. The shoulder and elbow aim the palm at this point on every frame. Keep the target within 0.858 units of the shoulder for full contact. The arm straightens at its limit.
- The hand approaches before `start` and releases after `end`. Set `blend` to control each transition in seconds (default 0.22). Keep these windows separate for successive grips on the same hand. Different hands can hold the same prop. [Moon Mail](../examples/moon-mail.mjs) uses two handles. [Relay Clock](../examples/relay-clock.mjs) transfers the baton at a single instant.
- The author animates the prop. A grip follows its position and rotation. For contact between characters, target one invisible bone with two small opposing offsets, as in [Island Steps](../examples/island-steps.mjs). Use `floor: false` to supply your own ground.
- [Push and Coast](../examples/coast-cart.mjs) synchronizes wheel spin and travel. [The Runaway Ball](../examples/park-pass.mjs) uses a rolling ball and a parabolic pass. [Two Drums, Two Pitches](../examples/pitch-pals.mjs) shares hit times between arm targets and sound effects.

### 3D joints and camera orbits

For a rigid character, list `bones` in parent-first order on a `model`. Each bone has a unique `id`, an optional `parent`, a pivot `at` in its parent’s coordinates and `rot` in degrees around local X, Y and Z. Each vector takes three numbers or numeric tracks. A root is relative to the model. A child’s pivot travels with the parent. Attach any number of parts to a joint by setting their `bone` field. Their `at` and `offset` then use that joint’s coordinates. Unattached parts stay in model space.

```js
const arm = {
  type: "model", fade: 0, size: 165,
  bones: [
    { id: "shoulder", at: [0, 0.65, 0], rot: [0, 0, [[0, 10], [1, 65, 0.5]]] },
    { id: "elbow", parent: "shoulder", at: [0, -0.65, 0], rot: [0, 0, 30] },
  ],
  parts: [
    { bone: "shoulder", shape: "cylinder", at: [0, -0.325, 0], r: 0.1, h: 0.65 },
    { bone: "elbow", shape: "cylinder", at: [0, -0.3, 0], r: 0.09, h: 0.6 },
    { bone: "elbow", shape: "sphere", at: [0, -0.6, 0], r: 0.15, color: "#FF6449" },
  ],
};
```

See [Tempo](../examples/drum-bear.mjs) for a shoulder, elbow and mallet. [Hello, floe!](../examples/snow-hello.mjs) gives the two actors separate root bones and draws both with a shared depth buffer. The parts are rigid. For soft deformation, use a different mesh or draw a new pose.

Add `orbit` to use a perspective camera. At the default `distance` and `focal`, objects on the target plane measure `size` pixels per model unit. Camera tracks keep running between poses when `holdFps` is set. Omit `orbit` for the original orthographic view.

| Field in `orbit` | Default | Meaning |
| --- | --- | --- |
| `azimuth` | 0 | Horizontal angle in degrees. Zero looks from positive Z. Positive angles move the camera toward positive X. |
| `elevation` | 12 | Height angle in degrees. 0 is level and 90 looks down. |
| `roll` | 0 | Bank the camera in degrees. |
| `target` | `[0,0,0]` | Point in model space after the whole model’s rotation, projected at the model’s `x, y`. Each coordinate can be animated. |
| `distance` | 8 | Positive distance from the target in model units. Animate it to move toward or away from the subject. |
| `focal` | 8 | Positive constant. Larger values narrow the field of view at a fixed distance. |

With `orbit` the model’s own `pitch` defaults to zero and the key light stays in the scene as the camera moves. Leave space between the nearest part and the camera. Geometry closer than 0.05 units to the camera is clipped. Check the lowest and highest angles as well as the closest shot. [North Point](../examples/beacon-orbit.mjs) is a fully static set with an animated camera.

## Mathematics
`formula` (typeset LaTeX, step-by-step derivations), `point`, `segment`, `angle`, `vector`, `table`, and the `plane` and `numberline` extras (tracers, tangents, areas, jumps) are described in [math.md](math.md).

## Charts and diagrams
| Type | Fields |
| --- | --- |
| `bars` | `x, y, w, h, data: [{ label, value, color }], max, at, step, dir: up/right, prefix, suffix, decimals` bar chart that grows (non-negative values) |
| `donut` | `data: [{ label, value, color }], x, y, r, thick, gap, at, step, dur, center: "text" or { value, label, prefix, suffix, decimals, size }, legend: right/below/false, values, active, size, prefix, suffix, decimals` a donut whose slices sweep in one after another, with a legend of shares (below) |
| `gauge` | `value` (or keyframes), `min, max, x, y, r, thick, sweep, bands: [{ to, color }], label, prefix, suffix, decimals, ticks, at, dur, track, hub, valueSize, size` a dial whose needle swings to the value (below) |
| `funnel` | `data: [{ label, value, color }], x, y, w, h, at, step, times, dur, gap, minWidth, drop, labelColor, prefix, suffix, decimals, size` stages that open out from the centre, with the share kept from the stage before (below) |
| `slope` | `data: [{ label, from, to, color }], left, right, x, y, w, h, min, max, at, step, dur, highlight, prefix, suffix, decimals, size` two columns of values joined by lines that draw left to right (below) |
| `price` | `values: [[t, v], [t, v, duration, easing], …]` (or `value`), `x, y, size, prefix, suffix, decimals, label, base, roll, flash, change: both/abs/pct/false, spark: true or { w, h, x, y }, up, down, colorize, font, anchor` a price with rolling digits (below) |
| `ticker` | `y, h, items: [{ label, value, change, decimals }], speed, size, gap, fill, up, down` a tape of symbols scrolling sideways, repeating |
| `plane` | `x, y, w, h, xmin, xmax, ymin, ymax, step, ticks, curves: [{ fn: "Math.sin(x)", color, draw, show }], dots: [{ x, y, label, color, show }]` coordinate plane |
| `numberline` | `x, y, w, min, max, step, marks: [{ v, label, color, show }]` |
| `grid` | `x, y, cell, cols, rows, filled, fill, highlightRow, highlightCol` unit grid |
| `arc` | `x, y, r, a0, a1, wedge, fill, stroke, width` angle arc or pie wedge (degrees, counter-clockwise) |
| `route` | `points, draw, color, width, dash, label, head, straight` route whose tip pulses as it is drawn |

**Prices.** `price` shows a number the way a trading screen does. Example: `examples/price-ticker.mjs`.

- `values` is the price over time, like keyframes: `[[0, 124.1], [T("Strong results") + 0.8, 131.45, 2.2, "inOutCubic"]]` moves from 124.10 to 131.45 over 2.2 s. Tie each move to its sentence.
- The digits roll like an odometer (`roll: false` switches it off). A digit that would spin faster than about half a digit per frame is shown settled, so quick moves stay legible.
- Color and arrow follow the change against `base` (default: the first value): green ▲ up, red ▼ down (`up`, `down` set the colors; `colorize: false` keeps the number in the ink color). `change` shows the change in points and percent under the number.
- `flash` (default on) glows green or red behind the number when a move starts. `spark` draws the price so far as a small line, on a scale fixed by all its values, with the base as a dashed line.
- The bundled sans with tabular figures is the default, so digits never jump sideways.
- Numbers follow `--lang`: `$1,234.56` in English, `1.234,56` in Turkish.
- Made-up companies and numbers must say so on screen or in the narration; real prices need a source and a date.

## Drawing and emphasis
| Type | Fields |
| --- | --- |
| `rect`, `circle` | `x, y, w, h, rx` / `x, y, r`, `fill, stroke, width, fillOpacity, grad` |
| `poly`, `path`, `curve` | `points` or `d`, `fill, stroke, width, dash, draw` (`draw` 0–1 draws the line progressively). A `path` with `tween: true` and `d: [[t0, shapeA], [t1, shapeB, duration, "easing"]]` morphs from one outline into the next (one sub-path per shape; closed shapes should end with `Z`). Without `tween` a keyed `d` switches in steps |
| `arrow` | `x1, y1, x2, y2, stroke, width` |
| `pointer` | `x, y` (keyframes) or `on, u, v`; `kind: finger/cursor, size, color, tap: [t, …], tilt` a pointing finger or mouse cursor whose tip sits on the point. At each `tap` time it presses down and a ring spreads from the tip. A tap that causes a transition goes at least half the transition's duration before its `at` (transitions are centred on `at`); let it leave before the cut |
| `icon` | `name, x, y, size, color, weight, badge` a Phosphor icon by name, centred on `x, y`, on a round badge unless `badge: false`. Not for people or real objects |
| `cross` | `x, y, w, draw` a cross-out |
| `spotlight` | `x, y, r` (or `w, h, rx`, or `on, u, v`), `dim, feather` darkens everything outside a region |
| `mark` | `kind: underline/circle/box/strike/highlight, x, y, w, h, at, dur, color` hand-drawn emphasis around a box you give by hand (`x, y` top-left). `kind: "arrow"` takes `x1, y1, x2, y2` instead (tip at `x2, y2`): a doodle arrow whose line bows to one side (`bend`, a share of its length, default 0.3; negative for the other side), loops once on the way with `curl: true`, and gets its two head strokes once the line has arrived (`head: false` leaves them out, `headSize`); `width` and `color` as for the others, `shadow: true` on a photo. For a word inside a `kinetic` headline, whose position you do not know, use `keys` with `marker: true` instead |
| `burst` | `x, y, r, n, at, kind: lines/ring` accent burst |
| `particles` | `kind: dust/snow/rain/embers/confetti/bokeh, n, color, speed`. Do not run particles over a counter or a headline |

**A tool that draws the line.** `pen: true` on a `path`, `poly`, `curve`, `route` or `mark` puts a pen on the tip of the line while it is being drawn; it arrives when the line starts and leaves when it is complete. `pen: "marker"` is a felt marker in the line's color. `penAngle` (degrees, default 35) and `penSize` adjust them. For a hand, a brush or a piece of chalk, bring your own picture: `pen: { src: "img/hand.png", tip: [0.08, 0.92], w: 320 }`. `tip` is where the drawing point sits in the picture, as 0–1 from its top-left corner; `w` is its width on a 1280-wide canvas; `angle` turns it. Use a transparent PNG or WebP (a photo of a real hand with the background removed works best; the skill ships no hand of its own). The handwriting element `write` has its own pen. One tool on screen at a time.

## Camera
`camera: { x: [[t, v], …], y: …, z: … }` moves a virtual camera over the scene: `x, y` is the world point at the centre of the frame, `z` the zoom. Elements with `hud: true` stay fixed. Fast camera moves get motion blur. See [Birthday cut](../examples/birthday-cut.mjs) for an instant cut followed by a pullback, [Kite rescue](../examples/kite-rescue.mjs) for tracking with fixed captions and [Match point](../examples/net-point.mjs) for following a rally. For perspective changes within a single model use [orbit](#3d-joints-and-camera-orbits).

## Angles and directions
Screen `y` grows downward. `y = cy − R·sin(a)` is counter-clockwise. Claims about direction ("rises in the west", "turns clockwise") must match what is drawn.
