# Mathematics

For lessons and explainers where the mathematics itself is on screen: typeset formulas, derivations that change step by step, graphs with moving points, labeled figures. Examples: `examples/math-equation.mjs`, `examples/math-tangent.mjs`, `examples/math-geometry.mjs`.

## Teaching patterns

Start with one question. Show the evidence, leave a moment to reason and check the answer in a second way. The examples below use English narration and the usual `build(T, kit)` entry point. Keep the data, on-screen wording and narration consistent when changing the problem. The engine renders the steps you supply. Check the reasoning before rendering.

| Teaching goal | What to edit | How to check the result |
| --- | --- | --- |
| [Keep a derivation on the board](../examples/algebra-board.mjs) | Each entry in `rows` holds a spoken sentence, LaTeX and a short reason. Align the equals signs and reserve the final row for substitution. | In the example, substituting 4 gives 2 × (4 + 3) = 14. |
| [Make a common denominator visible](../examples/fraction-fold.mjs) | The strips share one width. Keep the whole fixed as you add cuts. Move one copy of each colored piece onto the result strip. | Two blue quarters and one orange quarter cover exactly three of four cells. |
| [Give time to choose](../examples/percent-quiz.mjs) | Set `price`, `percent` and four distinct choices. Time the shrinking bar from the question to the first explanation. | Include the discount as a distractor. Only the amount due should light up. The video reveals the solution on a timer and accepts no input. |
| [Link a graph to an equation](../examples/line-meeting.mjs) | Set the positive slope `a` and intercept `b` for the pair y = ax and y = b − x. Keep the intersection inside the plotted range. | Both traces should meet at x = b/(a+1). Substitute this value in both lines and compare heights. |
| [Compare totals and changes](../examples/club-chart.mjs) | Each row of `classes` contains a class name and two monthly counts. Use three rows with a unique leader for each question. Both series start at zero. | Compare the second month's counts, then subtract the first month from the second for each class. |
| [Test the effect of one outlier](../examples/mean-median.mjs) | Use five sorted observations in the range 0–16. Change only the largest value. Keep both markers on the same scale. | The mean shifts by one fifth of the change. The third observation stays in place. |
| [Turn a story into arithmetic](../examples/bus-count.mjs) | Set `initial`, `on` and `off` within the seven passenger windows. Each stop changes both the visible passengers and the expression. | Count the windows with a face in them after the second stop. Check that this matches the final equation. |
| [Ask about event order](../examples/seed-story.mjs) | Write four events in `lines`, then a question and an answer. Hide the missing event in `labels` with a timed question mark and replay its illustration. | Check that the event is visible before the question and only revealed again after the thinking time. |

When adding a voice, use `--timing` to inspect the new sentence boundaries. For a multiple-choice lesson, check a frame before the question, another during the thinking time and a third after the answer. If the answer appears too early, move the reveal to the sentence that explains it.

## Science and solid geometry

Each example uses one `build(T, kit)` function. The 3D scenes construct their meshes in code. For the camera and movable joints, see [3D joints and camera orbits](scene-reference.md#3d-joints-and-camera-orbits). When changing an exercise, update the spoken quantities, the given values, the units and the answer together.

- **Physics.** In [pendulum-energy](../examples/pendulum-energy.mjs) the lowest point sets the zero of potential energy. The fraction of energy stored as height is (1 − cos θ) / (1 − cos θ₀). Subtract it from 1 to get the kinetic fraction. The swing follows the narration, so its playback duration cannot be used to measure the period. [fall-speed](../examples/fall-speed.mjs) marks the centre of a ball at equal intervals of a slowed fall. For release from rest without drag, use mgh = mv²/2. The trail should spread out as the ball falls.
- **Chemistry.** [methane-shape](../examples/methane-shape.mjs) places four hydrogens at equal distances from the carbon. Each pair of bond directions has cosine −1/3, giving an angle of about 109.5°. The gold edges are construction guides. [UCLA's tetrahedral carbon illustration](https://www.chem.ucla.edu/~harding/IGOC/T/tetrahedral_carbon.html) explains the geometry. In [methane-moles](../examples/methane-moles.mjs), use the exercise's rounded values of 12 and 1 g/mol for carbon and hydrogen. Count four hydrogen contributions before dividing the sample mass by the molar mass.
- **Biology.** [dna-pairs](../examples/dna-pairs.mjs) uses a schematic helix and a shared color key. The complementary pairs are A–T and G–C. [NHGRI's base pair glossary](https://www.genome.gov/genetics-glossary/Base-Pair) describes the pairing rule. In [dna-share](../examples/dna-share.mjs), the denominator is the total number of bases across both strands of paired DNA. If A is p percent, T is also p percent and G and C each take (100 − 2p)/2 percent. A single strand alone need not have these proportions.
- **Geometry.** In [cube-net](../examples/cube-net.mjs), the lid inherits the rear wall's hinge motion. Six congruent squares are sufficient to calculate surface area. In [prism-diagonal](../examples/prism-diagonal.mjs), view the base from above before using its diagonal as one leg of a second right triangle. Use model coordinates to measure lengths because perspective changes the projected lengths.

## Formulas
```js
{ type: "formula", tex: "x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}", x: 640, y: 300, size: 64, color: C.ink, show: [t1, t2] }
```
`tex` is LaTeX, typeset with MathJax into outlines (no fonts needed, identical on every machine). In a JavaScript string every backslash is doubled: `"\\frac{1}{2}"`. A single backslash disappears without an error when JavaScript reads the string: `"\;"` arrives as `;` and is drawn as a semicolon, `"\frac"` breaks. If a formula shows a stray symbol, check the backslashes.

| Field | Meaning |
| --- | --- |
| `tex` | one formula. Must be a fixed string (it is typeset before rendering starts; it cannot be computed in `dyn`) |
| `steps` | a derivation: `[[t0, "2x + 3 = 11"], [t1, "2x = 8", duration, "easing"], …]` (duration default 0.8 s) |
| `x, y` | the centre of the formula's box. `anchor: "start"` / `"end"` put `x` at its left or right edge; `baseline: true` makes `y` the baseline |
| `align: "="` | `x` is the left edge of the first equals sign, so the lines of a derivation stay lined up on it. A step without an equals sign is placed by `anchor` instead (centred by default): give every step an `=` to keep them lined up |
| `size` | the em size in px (default 56). A fraction is about 2.3 em tall, an integral about 2.5 em |
| `color` | default ink. One term in another color: `\\textcolor{#D9534F}{c}` (not `\\color`, which colors everything after it) |
| `reveal` | `true` (or seconds per glyph): the first line arrives glyph by glyph from `at` |
| `in`, `out`, `emph`, `loop` | work as on any element |

**How a step changes.** The glyphs the old and the new line have in common, in order, travel to their new places; the rest of the old line fades out and the rest of the new line fades in. Write each step so that what stays is literally the same: from `2x + 3 = 11` to `2x = 11 - 3` the `2x`, `=` and `11` stay and `- 3` appears. Tie every step to the narration (`T("take three")`), one idea per step. A step with too many changes at once reads as a jumble: split it.

**What MathJax accepts:** fractions, roots, powers and indices, sums and integrals with limits, Greek letters, `\\begin{bmatrix}` and `\\begin{cases}`, `\\text{…}` for words, `\\,` and `\\quad` for spacing. An error in the LaTeX stops the run with MathJax's message.

Lint treats a formula as one box: it reports a formula that leaves the canvas or overlaps other text.

## Graphs
`plane` draws a coordinate plane; these fields put mathematics on it. `fn` is a JavaScript expression in `x` (`"x * x"`, `"Math.sin(x)"`).

| Field | Meaning |
| --- | --- |
| `xlabel`, `ylabel` | axis names |
| `curves: [{ fn, color, draw, show }]` | a curve; `draw` 0–1 draws it in. `fn` may be keyframes `[[t0, "x*x"], [t1, "x*x*x", 1]]`: one function turns into another |
| `areas: [{ fn, from, to, color, opacity, show }]` | the region between the curve and the x axis; `from` and `to` take keyframes, so the area can sweep open |
| `tangents: [{ fn, at, length, color, show }]` | the tangent line at `x = at` (keyframes), `length` in x units |
| `tracers: [{ fn, x, label, decimals, guides, color, show }]` | a point that rides the curve at `x` (keyframes), with dashed guides to the axes. `label`: `"x"`, `"y"`, `"xy"`, `"slope"` (live values) or your own text |
| `dots: [{ x, y, label, color, show }]` | fixed points |

Give a tracer and its tangent the same keyframe list and they move together. Numbers follow `--lang`: `(2.4, −0.24)` in English, `(2,4; −0,24)` where the decimal mark is a comma. Tick labels are 16 px by default; `tickSize` (and `labelSize` for the axis names) make them larger, for example 22 on a 1280 canvas.

`numberline` takes `jumps: [{ from, to, label, color, draw, show }]`: an arc with an arrowhead hopping from one value to another, for addition, subtraction and intervals.

## Figures
| Type | Fields |
| --- | --- |
| `point` | `x, y, label, labelAt: tr/tl/br/bl/t/b/l/r, r, color` a named point |
| `segment` | `x1, y1, x2, y2, label, labelSide: 1/-1, ticks, draw, dash, color, width` a side with its name or length beside it; `ticks: 2` marks equal sides; `label` takes text keyframes |
| `angle` | `x, y` (the vertex) and `p1: [x, y], p2: [x, y]` (a point on each ray), or `a0, a1` in degrees counter-clockwise; `r, label, right: true` (a square for a right angle), `fill, draw, reflex` |
| `vector` | `x1, y1, x2, y2, label, draw, color, width` an arrow with a filled head |
| `table` | `x, y, rows: [[…], …], cellW (number or one per column), cellH, header, at, step, highlight: [[row, col], …], highlightAt` a table that fills in cell by cell |

Labels are italic, as in a textbook figure (`italic: false` for upright). Fill a figure with `poly` (`closed: true`, low `opacity`) underneath its `segment`s. Figures are in canvas pixels: choose a scale (for example 100 px per unit) and keep true proportions; a 3-4-5 triangle must measure 3, 4 and 5.

## Patterns
- **Solve an equation:** one `formula` with `steps` and `align: "="`, a `chip` naming the operation of each step, a `numberline` with `jumps` to check the answer.
- **Show a rate of change:** a `plane` with a curve, a tracer with `label: "slope"` and a tangent on the same keyframes, the derivative as a `formula` beside it.
- **Show an area:** an `areas` entry whose `to` sweeps, then a `formula` whose last step adds the value.
- **Prove with a figure:** `point`s, `segment`s drawn one by one, `angle` marks, then the statement as a `formula` that turns from letters into numbers.
- **Handwritten feel:** `pen: true` on `path` and `mark`, `write` for notes, `sketch: true` in the `build` result.

## Rules
- Mathematics on screen must be correct: check every step and every number; a slope label, an area or a side length is a claim.
- One step per sentence. The viewer reads a formula more slowly than a sentence: leave it on screen at least two seconds after it settles.
- Formulas are large: at least 48 px em in landscape, 64 in vertical. Do not shrink a formula to fit; break the derivation into more steps.
- Place geometric points yourself. Use a separate `formula` for LaTeX labels. Formula reveals work glyph by glyph. For solid geometry, use `model` with explicit coordinates.
