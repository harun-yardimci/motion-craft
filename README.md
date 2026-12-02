<p align="center">
  <img src="assets/hero.gif" alt="Motion Craft in ten seconds. Your script becomes a video: you give a script and a voice, the agent writes a scene file, you get an MP4. It makes photo explainers, shorts with captions, kinetic typography, quote cards, data stories and app walkthroughs, with no image or video model" width="100%">
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-18181b"></a>
  <img alt="Works with Claude Code" src="https://img.shields.io/badge/Claude%20Code-skill-d97757">
  <img alt="Works with Codex" src="https://img.shields.io/badge/Codex-skill-10a37f">
  <img alt="Works with Gemini CLI" src="https://img.shields.io/badge/Gemini%20CLI-extension-4285f4">
  <img alt="No image or video model" src="https://img.shields.io/badge/no%20generative%20media-code%20only-2563eb">
</p>

**Motion Craft** is an [agent skill](https://docs.claude.com/en/docs/claude-code/skills) that makes short videos from a script. You give your coding agent a text, a voice-over if you have one, and your own photos or screenshots; it writes a small scene file, checks it, and renders an MP4: titles that arrive with the voice, captions that follow each word, charts that grow when the number is spoken, app screens that open into one another, music and sound effects.

| You say | You get |
| --- | --- |
| *"Turn this script and voice-over into a 40-second explainer."* | A narrated video built on your photos, cut on the sentences of the voice |
| *"Make a vertical short with word-by-word captions."* | A 9:16 video with a hook headline and captions that highlight the spoken word |
| *"Quote card, 8 seconds, newspaper style."* | A typographic card that fits any sentence, with the key word marked |
| *"Explain these four numbers."* | A chart that fills in as the voice names each value, with a pen circling the one that matters |
| *"Solve 2x + 3 = 11 step by step."* | A typeset equation that turns into the next line as the voice explains each step, checked on a number line |
| *"Give a tour of this landing page screenshot."* | A camera that zooms into the headline, moves to the next region, scrolls down and outlines what the voice is talking about |
| *"Walk through these app screens."* | A finger taps, a card grows into the next screen, a sheet rises, tabs change |
| *"The second cut is late and the title is too long."* | The same video, fixed and re-rendered in seconds |

There is **no image or video model** behind it. A scene is a JavaScript file in which every frame is a pure function of time, drawn as SVG, captured with the Chrome you already have and encoded with FFmpeg. So the result is exact, repeatable and editable: change a word, a color or the format and render again. What it does not do: generate pictures, footage or voices. It composes what you give it.

**Companion skills:** [interface-craft](https://github.com/harun-yardimci/interface-craft) reviews and improves interfaces, [performance-craft](https://github.com/harun-yardimci/performance-craft) measures and fixes speed. The three are built the same way.

---

## Contents

- [How it works](#how-it-works)
- [What it makes](#what-it-makes): nine kinds of video, with examples
- [The toolbox](#the-toolbox): every element, motion, transition, look, theme and sound
- [How the agent checks its work](#how-the-agent-checks-its-work)
- [What the agent reports](#what-the-agent-reports)
- [What it will not do](#what-it-will-not-do)
- [Install](#install)
- [Usage](#usage)
- [The CLI](#the-cli)
- [Repository layout](#repository-layout)
- [Credits and license](#credits-and-license)

---

## How it works

1. **You give a script.** A voice-over file makes it a finished video; without one the agent works on a silent draft with estimated timing and you add the voice later. Photos and screenshots are yours; the agent can also look for public-domain images and credits them on screen.
2. **The agent writes a scene file.** One `.mjs` file, usually 10 to 60 lines. Every moment in it is tied to the narration, not to a number (abridged from [`data-story.mjs`](skills/motion-craft/examples/data-story.mjs)):

   ```js
   export const narration = { text: "Water does not always boil at one hundred degrees. In Denver, a mile up, it boils at ninety-five. …" };

   export function build(T, kit) {
     const t2 = T("In Denver");                      // when the sentence containing these words starts
     return { scene: [
       { type: "kinetic", text: "Where does water boil?", x: 80, y: 100, size: 62, keys: ["boil"], marker: true, show: [0, 1e9] },
       { type: "bars", x: 330, y: 230, w: 620, h: 330, dir: "right", suffix: " °C", at: t2, data, show: [0, 1e9] },
       { type: "mark", kind: "circle", x: 712, y: 498, w: 116, h: 44, pen: true, at: T("On the summit") + 1.6, show: [t2, 1e9] },
     ] };
   }
   ```

   Re-record the voice, and every cut, caption and chart moves with it.
3. **It previews, lints and looks.** A page plays the scene with sound; a lint finds text that overflows or overlaps; a contact sheet shows one frame per scene and per transition. See [how the agent checks its work](#how-the-agent-checks-its-work).
4. **It renders the MP4**, in parallel across several browser pages (10 to 15 seconds for a 24-second video on a laptop), with an `.srt` if you want one.

---

## What it makes

Every image here is a frame, a contact sheet or a GIF produced by the engine from the scenes in [`skills/motion-craft/examples`](skills/motion-craft/examples). Nothing was retouched. `sh assets/build.sh` rebuilds all of them.

### 1. Narrated explainers on real photos

![Four frames of a narrated explainer: a title revealed over a photo with a pointer locked to a detail and a lower third; a round object with two fact labels, one circled by hand; a photo under a spotlight; a bar chart with a highlighted word](assets/showcase.jpg)

> **How:** real things are photographs, with a slow push or pan and the credit on screen; drawing is kept for what a photo cannot be. The pointer is locked to a point *in the photo*, so it follows the camera move. Scene changes are bound to sentence starts, then moved to the nearest beat of the music. The photos here are NASA's; yours can be anything you have the right to use.
> **Uses:** `photo`, `disc`, `frame`, `pin`, `glass`, `lower`, `spotlight`, `mark`, `bars`, depth, music with beat snapping. Source: [`showcase.mjs`](skills/motion-craft/examples/showcase.mjs).

### 2. Vertical shorts with captions that follow the voice

<p>
  <img src="assets/short.gif" alt="A vertical video: a headline arrives word by word as it is spoken, and a caption at the bottom highlights the current word" width="24%" align="left">
</p>

Each headline word appears at the moment it is spoken (`sync: true`), the headline shrinks until it fits its box (`maxHeight`), and the caption highlights the current word. Four caption looks: `box`, `pop`, `karaoke`, `build`.

Everything is placed inside the safe area, so nothing sits under the platform's buttons. Word times come from your text-to-speech or aligner, or are estimated from an existing `.srt`; the render can write an `.srt` for upload.

**Uses:** `caption`, `kinetic`, `disc`, `kit.safe`, `--subtitles`. Source: [`short-video.mjs`](skills/motion-craft/examples/short-video.mjs), 18 lines.

<br clear="left">

### 3. Quote cards and kinetic typography

![Four frames of a vertical quote card in the newspaper theme: the words MEASURE TWICE, CUT ONCE arrive one by one in a heavy condensed face, the last word gets a red highlight, a marker underlines the block, and a source line slides in](assets/quote-card.jpg)

> **How:** text is the picture. The sentence is wrapped and shrunk until it fits its box, so any quote can be dropped in; the key word gets a highlighter; a marker draws the underline. No narration is needed: `--duration 8` gives exactly eight seconds. Change `--theme` and the same card becomes a poster, an archive clipping or a calm slide.
> **Uses:** `kinetic` (`by` word, letter or line; nine text motions), `mark` with `pen`, `lower`. Source: [`quote-card.mjs`](skills/motion-craft/examples/quote-card.mjs), 14 lines.

### 4. Data stories: one chart, explained

![Four frames of a data story: a title with a highlighted word and one bar; three bars filled in as places are named; a pen circling the lowest value while a counter shows 71 degrees; a handwritten note under the chart](assets/data-story.jpg)

> **How:** each bar arrives when the voice names its place, the counter runs while the number is spoken, a pen circles the value that matters and a note is written out by hand. The chart follows the narration; nothing is timed by hand.
> **Uses:** `bars`, `counter`, `mark` with `pen`, `write`; also `plane` (curves and points), `numberline`, `grid`, `arc`. Source: [`data-story.mjs`](skills/motion-craft/examples/data-story.mjs).

### 5. Math explainers

<p align="center">
  <img src="assets/math.gif" alt="An equation solved step by step: 2x + 3 = 11 becomes 2x + 3 - 3 = 11 - 3, then 2x = 8, then a fraction on both sides, then x = 4. The equals signs stay lined up, shared symbols stay in place and the rest fades in and out" width="70%">
</p>

> **How:** formulas are written in LaTeX and typeset into outlines, so they look the same on every machine. A derivation is one element with `steps`: the symbols two lines share stay or travel to their new places, the rest fade, and the equals signs stay lined up. Each step is tied to a sentence of the narration.

![Four frames of a calculus explainer: a parabola with a point riding it, a tangent line and a live slope readout; the point at x = 1 with slope 2.0; the area under the curve sweeping open; the integral formula gaining its value, one third](assets/math-tangent.jpg)

> A point rides the curve with its tangent and a live slope readout, the area sweeps open, and the integral gains its value when the voice says it.

![Four frames of a geometry explainer: a right triangle with labeled points, sides, a right-angle mark and an angle; the theorem a squared plus b squared equals c squared; the numbers 9 + 16; the answer c = 5 with a table of sides and squares](assets/math-geometry.jpg)

> **Uses:** `formula` (with `steps`), `plane` with `tracers`, `tangents` and `areas`, `numberline` with `jumps`, `point`, `segment`, `angle`, `vector`, `table`. Sources: [`math-equation.mjs`](skills/motion-craft/examples/math-equation.mjs), [`math-tangent.mjs`](skills/motion-craft/examples/math-tangent.mjs), [`math-geometry.mjs`](skills/motion-craft/examples/math-geometry.mjs). Reference: [math.md](skills/motion-craft/references/math.md).

### 6. Tours of a screenshot

<p align="center">
  <img src="assets/screen.gif" alt="A web page in a browser window arrives at an angle and straightens. The camera zooms into the headline and outlines it, moves to a preview card, scrolls down to feature cards and statistics, and ends on the middle pricing plan, where a finger taps the button" width="80%">
</p>

> **How:** one screenshot of an app or a web page, shown in a browser or phone frame, with a camera over it. `shots` say where the camera is for each sentence: the whole page, a region to zoom into, a scroll position. `highlight` outlines the region and dims the rest once the camera arrives; pins and a tapping finger stay locked to the page while it moves. The page can come in at an angle. The page here is a made-up product; use your own screenshot the same way.
> **Uses:** `screen` with `shots`, `highlight`, `chrome`, `angle`; `pin` and `pointer` locked with `on`. Source: [`screen-tour.mjs`](skills/motion-craft/examples/screen-tour.mjs), 24 lines.

### 7. App and product walkthroughs

<p>
  <img src="assets/app.gif" alt="An app walkthrough in a phone frame: a finger taps a day card, the card grows into the header of the next screen, a sheet rises over the page, and the view switches to another tab" width="24%" align="left">
</p>

A finger moves to the control and taps (`pointer`). The card it tapped grows into the header of the next screen (`morph`: two elements with the same key are treated as one object). A sheet rises over the page inside the phone's screen (`sheet` with an `area`), and tabs change with a soft fade (`tab`). `slideOver` and `slideBack` cover the push to a detail page and the way back.

The screens here are drawn so the example needs no files. With real screenshots each screen is a `frame`, and `focus` lifts the part the voice is talking about:

**Uses:** `pointer`, `morph`, `sheet`, `tab`, `slideOver`, `slideBack`, `focus`. Sources: [`app-walkthrough.mjs`](skills/motion-craft/examples/app-walkthrough.mjs), [`focus-card.mjs`](skills/motion-craft/examples/focus-card.mjs).

<br clear="left">

![Four vertical frames: a photo card; a region of it lifted forward as a tilted card with a label while the rest dims; a full-screen image with a lifted card that follows the pan; the card settled back](assets/focus-card.jpg)

### 8. Things that move, change and get drawn

![Four frames: a photo card halfway through its morph into the detail page; a page sliding over; a sheet rising with rounded corners; a pen drawing a circle around a star next to a rocket riding a dotted route](assets/morph.jpg)

> **How:** a shape can turn into another (`tween`), any element can ride along a route (`along`), a pen or a marker can draw a line as it appears (`pen`; your own picture of a hand works too), and photos get a slight parallax from a depth map (`depth`). Source: [`morph.mjs`](skills/motion-craft/examples/morph.mjs).

### 9. One scene, any style

![The same bar chart scene in six themes: night, newspaper, neon, poster, technical and pastel](assets/themes.jpg)

> **How:** scenes take colors and fonts from the theme, so `--theme newspaper` restyles a whole video: palette, background, fonts, film look and default transition. `--size 1080x1920` re-frames it, `--lang` sets number format and case rules.

---

## The toolbox

Everything the agent can reach for. `node scripts/motion.mjs --list` prints the names; the [scene reference](skills/motion-craft/references/scene-reference.md) has every field.

| | What is in it |
| --- | --- |
| **Photos and images** | `photo` (full screen, slow push or pan), `frame` (photo card), `disc` (round object), `image`, `stars`; 2.5D `depth`; on-screen `credit` |
| **Screenshots** | `screen`: a camera that zooms into regions, moves between them and scrolls over an app or web page, in a browser or phone frame, with region highlight and an angled view |
| **Call-outs** | `pin` (pointer locked to a point in a photo), `focus` (lift a region as a card), `spotlight`, `glass` label, `lower` third, `chip` |
| **Text** | `text`, `kinetic` (word, letter or line; fits a box; follows the voice), `caption` (four word-level looks), `write` (handwriting with a pen), `counter` |
| **Mathematics** | `formula` (LaTeX, step-by-step derivations), `plane` with tangents, areas and riding points, `numberline` with jumps, `point`, `segment`, `angle`, `vector`, `table` |
| **Charts and diagrams** | `bars`, `plane` (curves, points), `numberline`, `grid`, `arc`, `route` |
| **Drawing** | `rect`, `circle`, `poly`, `path` (with shape `tween`), `curve`, `arrow`, `icon` (1,500 Phosphor icons), `cross` |
| **Emphasis** | `mark` (underline, circle, box, strike, highlight, hand-drawn), `burst`, `particles` (dust, snow, rain, embers, confetti, bokeh) |
| **Pointers and tools** | `pointer` (finger or cursor that taps), `pen` on any drawn line (pen, marker, or your own picture of a hand) |
| **Element motion** | 14 entrances and exits, 7 emphasis moves, 6 loops, keyframes on any number with 30+ easing curves and springs, motion `along` a path, a moving `camera` |
| **Transitions (21)** | scene cuts, app-style page changes and `morph`, below |
| **Looks (11)** | film treatments over the whole frame, below |
| **Themes (10)** | `night`, `documentary`, `archive`, `newspaper`, `poster`, `neon`, `technical`, `calm`, `atlas`, `pastel` |
| **Audio** | narration, music lowered under the voice, 13 synthesized sound effects, beat detection with `kit.beat.snap`, `.srt` in and out |
| **Timing** | `T("words of a sentence")`, `T.w("spoken words")`, `T.end`; word times from TTS, an `.srt`, the recording's silences, or an estimate |

**All 21 transitions**, each caught mid-way between page A and page B:

![A grid of 21 transition snapshots: fade, wipe, push, whip, cover, zoom, blur, iris, clock, blinds, dissolve, flash, dip, punch, glitch, leak, morph, slideOver, slideBack, sheet, tab](assets/transitions.jpg)

**All 11 looks** on the same photo:

![A grid of eleven film looks on one photo: clean, cinema, documentary, old-film, black-white, faded, vivid, cold, neon, vhs, light-leak](assets/looks.jpg)

What the toolbox does **not** have yet is written down too, per style, in [styles.md](skills/motion-craft/references/styles.md): no video clips as elements, no negative bars or line charts, no geographic projection, no text on a path. The agent is told to say so rather than fake it.

---

## How the agent checks its work

![The preview page: the scene plays in the browser above a timeline that shows each sentence of the narration, the transitions with their names, the beats of the music and the sound effects](assets/preview.jpg)

| Check | Command | Catches |
| --- | --- | --- |
| **Preview** | `--preview` | Timing against the voice, pacing, transitions in motion. Plays in the browser with narration and music; the timeline shows sentences, transitions, beats and effects; arrow keys step by frame or by sentence; `G` shows the safe area |
| **Lint** | `--lint` | Text off the canvas, overlapping text, text hidden under a focus card, empty stretches over three seconds. Exit code 1 on issues |
| **Contact sheet** | `--frames 3,8,13` | Composition, crops, legibility: what lint cannot see. One frame per scene and one in the middle of each transition; looked at again after every fix |
| **Regression** | `npm test` | For the engine itself: the SVG of 126 moments across the fourteen example scenes is compared with a record, so a change cannot silently alter existing videos |

Lint output looks like this:

```text
$ node scripts/motion.mjs scene.mjs --lint
   4.25 s  overflow: "Surface temperature, °C"
   7.50 s  overlap: "465 °C" × "at the surface"
LINT: 2 issue(s)
```

The rules it holds itself to: no hand-typed times; real objects are photographs, not icons; every photo is credited and licensed; one emphasis at a time; nothing important under the platform UI on vertical video; lint clean is necessary, not sufficient.

---

## What the agent reports

When it hands over a video the agent says what it made, what it checked and what it did not. For the data story above:

> **Rendered** `out/data-story.mp4`: 14.8 s, 1280×720, 0.2 MB, draft timing (no voice-over yet).
> **Checked:** lint clean; contact sheet at 2.6, 5.4, 8.4 and 12.4 s looked at. After the first sheet I moved the circle 23 px left (it missed the value) and brought the handwritten note inside the frame.
> **Not checked:** nobody has watched it with sound; sound effects only exist in the render.
> **Sources:** no photos used. Values are approximate and labeled so on screen.
> **Next:** give me the recording and its word times and every cut will follow the voice.

---

## What it will not do

- **Generate images, footage or voices.** It composes what you give it: photos, screenshots, a voice-over file. Bring your own text-to-speech.
- **Edit existing video.** It cannot cut, grade or caption footage, and it cannot embed video clips.
- **Invent sources.** No made-up maps, documents or inscriptions, and no images without a license it can state.
- **Illustrated animation styles** such as whiteboard, claymation or pixel art. This skill is for photo-and-typography motion graphics.
- **Claim it watched the result.** Lint and frames are checked by the agent; a person still watches the final video once with sound, and the agent says when that has not happened.

Known limits of the engine: the body font is the system font, so text widths differ slightly between macOS, Linux and Windows unless a scene uses the bundled fonts (`kit.font`); photos that spin or bend can differ by a few pixel values between runs; photo-heavy videos get large, and the size cap re-encodes once rather than hitting an exact target.

---

## Install

The engine needs a current Node.js LTS, an installed Chrome or Edge, and one `npm install` in `scripts/`. That install fetches FFmpeg and the fonts; no browser is downloaded.

### Claude Code: plugin (recommended)

Inside a Claude Code session:

```text
/plugin marketplace add harun-yardimci/motion-craft
/plugin install motion-craft@motion-craft
```

Or from the terminal:

```bash
claude plugin marketplace add harun-yardimci/motion-craft
claude plugin install motion-craft@motion-craft
```

### Claude Code: manual

```bash
git clone https://github.com/harun-yardimci/motion-craft.git
cp -R motion-craft/skills/motion-craft ~/.claude/skills/
cd ~/.claude/skills/motion-craft/scripts && npm install   # once
```

To install it for a single project, copy it to `.claude/skills/` in that repository instead.

### OpenAI Codex

```bash
codex plugin marketplace add harun-yardimci/motion-craft
```

Codex CLI v0.122+. The repository root is the plugin; it reads the same `skills/` folder Claude Code does. Details in [docs/codex-setup.md](docs/codex-setup.md).

### Gemini CLI

```bash
gemini extensions install https://github.com/harun-yardimci/motion-craft
```

Details in [docs/gemini-setup.md](docs/gemini-setup.md).

### Other agents

Any agent that reads `SKILL.md` can take a plain copy of `skills/motion-craft`. With the [skills](https://skills.sh) CLI: `npx skills add harun-yardimci/motion-craft`.

---

## Usage

Describe the video; the skill activates when the request matches.

- *"Make a 30-second explainer about why Venus spins backwards. Here is the script and the voice-over."*
- *"Turn `script.txt` into a vertical short with word-by-word captions."*
- *"Make a quote card video from this sentence, newspaper style, 8 seconds, with music."*
- *"Walk through these three app screenshots and lift the part each sentence talks about."*
- *"The second cut is late and the title is too long. Fix it and show me the frames."*
- *"Re-render the same video in the neon theme, landscape."*

It also answers in other languages; narration can be in any language (`--lang tr`, `--lang de`, …).

---

## The CLI

The agent drives it, and you can too. Paths are relative to `skills/motion-craft`.

```bash
node scripts/motion.mjs examples/showcase.mjs --preview          # play it in the browser with sound
node scripts/motion.mjs examples/showcase.mjs --lint             # overflow, overlap, covered text, empty scene
node scripts/motion.mjs examples/showcase.mjs --frames 3,8,13    # contact sheet
node scripts/motion.mjs examples/showcase.mjs --workers 4        # render the MP4 (10 to 15 s for 24 s of video)
node scripts/motion.mjs scene.mjs --audio vo.mp3 --words vo.json --subtitles
node scripts/motion.mjs scene.mjs --size 1080x1920 --theme poster --music track.mp3
node scripts/motion.mjs scene.mjs --duration 12                  # no narration
node scripts/motion.mjs --list                                   # every theme, look, motion, transition and sound
node scripts/motion.mjs --help                                   # every option
```

| Option | Meaning |
| --- | --- |
| `--text`, `--audio`, `--words` | narration text, recording, and word times (`[[word, start, end]]` JSON, or `.srt`/`.vtt`) |
| `--duration` | exact length in seconds for a video without narration |
| `--preview`, `--lint`, `--frames` | the three checks; without them the video is rendered |
| `--workers N` | capture on N browser pages in parallel |
| `--subtitles` | also write `<name>.srt` |
| `--size WxH`, `--fps`, `--max-mb` | canvas, frame rate, size cap (re-encodes once when exceeded) |
| `--theme`, `--look`, `--style` | theme, film look, drawing style (1 = original flat, 2 = refined) |
| `--music` | music file; lowered under the voice, beat-detected for `kit.beat.snap` |
| `--lang` | narration language for case folding and number format (default `en`) |
| `--out` | output directory (default `./out`) |

The engine is also a library: `import { run, timingOf } from "./scripts/engine/index.mjs"`.

**Tests.** `cd skills/motion-craft/scripts && npm test` runs the unit tests and a visual regression test that compares a hash of the SVG at 126 moments across the examples with `test/golden.json`. The record depends on the machine's fonts; after an intentional drawing change run `MK_GOLDEN=write npm test`.

---

## Repository layout

```text
skills/motion-craft/
  SKILL.md                 workflow, commands, hard rules
  references/              scene reference, motion and style, audio, mathematics, styles, delivery
  scripts/
    motion.mjs             the CLI
    sync.mjs               copy the engine into another project and check the copy
    engine/                runtime.js and fx.js (drawing, in the browser), core.mjs (capture and encode),
                           timing.mjs, audio.mjs, themes.mjs, preview.js
    test/                  unit tests and visual regression
  examples/                fourteen scenes with their images and a music loop
assets/                    images in this README, all rendered by the engine (sh assets/build.sh)
docs/                      Codex and Gemini CLI setup
.claude-plugin/ .codex-plugin/ .agents/ gemini-extension.json   plugin manifests
```

Projects that vendor the engine use `node scripts/sync.mjs <dir>` to copy it and `--check` to detect a stale or hand-edited copy. Names from before 2.0 (Turkish CLI options, mode, theme and look names) still work; see the [changelog](CHANGELOG.md).

---

## Credits and license

MIT © 2026 Harun Yardimci. See [LICENSE](LICENSE) and [NOTICE](NOTICE).

The engine depends on [Playwright](https://github.com/microsoft/playwright) (Apache-2.0) to drive the installed browser, [ffmpeg-static](https://github.com/eugeneware/ffmpeg-static) for an FFmpeg build (GPL; set `FFMPEG_BIN` to use your own), [Phosphor Icons](https://phosphoricons.com) (MIT), [MathJax](https://www.mathjax.org) (Apache-2.0) for formulas, and six open fonts through [Fontsource](https://fontsource.org) (SIL OFL): Fraunces, Kalam, Anton, Space Grotesk, JetBrains Mono and Inter.

Example images are public-domain NASA images (NASA/SDO; NASA, Mariner 10; NASA/JPL, Magellan); NASA does not endorse this project. The example music loop was synthesized with FFmpeg.
