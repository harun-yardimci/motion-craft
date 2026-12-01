# Motion and style

All of this is optional. `node scripts/motion.mjs --list` prints every name; `examples/showcase.mjs` uses many of them together.

## Element motion
| Field | Use |
| --- | --- |
| `in`, `out` | `"rise"` or `{ fx: "pop", dur, dist }`; `ease` and `delay` apply to `in` only. The name is the direction of travel: `rise` comes from below on entry and leaves upward on exit. When set, the plain fade on that edge is dropped |
| `emph` | `[{ fx: "pulse", at, dur, amp }]` a one-off accent: pulse, shake, wiggle, bounce, tada, flash, nod |
| `loop` | `"float"` or `{ fx, amp, period }` continuous gentle motion: float, breathe, sway, drift, blink, beat (pulses on each music beat) |
| `tone` | `"mono"`, `"sepia"`, `"faded"`, `"vivid"`, `"dim"`, `"invert"`: color treatment of one element |
| easing | fourth item of a keyframe: `[[t0, 0], [t1, 1, 0.8, "outBack"]]` (outExpo, spring, outBounce …) |

Entrances and exits: fade, rise, drop, slideRight, slideLeft, pop, zoom, stamp, blur, spin, flip, swing, wipe, iris (and `lift` for focus cards).

Rules of thumb: one entrance style per scene, at most one emphasis at a time. Photos enter with `fade` or a transition, never `pop`, `spin` or `flip`. `kit.stagger(n, t0, step)` returns start times for a list arriving one after another.

## Transitions
```js
transitions: [{ at: t2, type: "whip", dur, dir, x, y, sfx }]
```
Elements that end at `at` (`show[1] = at`) are the outgoing scene, elements that start at `at` (`show[0] = at`) are the incoming one; bind all three to the same `T(…)` variable. Elements that span the cut (background, captions) stay put.

| Mood | Types |
| --- | --- |
| Calm narration | `fade`, `dip`, `dissolve`, `blur` |
| Section change | `wipe`, `push`, `cover`, `zoom`, `iris`, `clock`, `blinds` |
| Emphasis, energy | `whip`, `punch`, `flash`, `glitch`, `leak` |

Do not mix more than two or three types in one video. `dissolve` and `glitch` cost render time per frame.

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
