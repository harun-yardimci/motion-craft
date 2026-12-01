<p align="center">
  <img src="assets/hero.gif" alt="A narrated video made by Motion Craft: a title reveals over a photo of Venus, two fact labels pop in and one is circled by hand, then an iris transition opens onto a radar image with a spotlight" width="100%">
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-18181b"></a>
  <img alt="Works with Claude Code" src="https://img.shields.io/badge/Claude%20Code-skill-d97757">
  <img alt="Works with Codex" src="https://img.shields.io/badge/Codex-skill-10a37f">
  <img alt="Works with Gemini CLI" src="https://img.shields.io/badge/Gemini%20CLI-extension-4285f4">
  <img alt="No image or video model" src="https://img.shields.io/badge/no%20generative%20media-code%20only-2563eb">
</p>

**Motion Craft** is an [agent skill](https://docs.claude.com/en/docs/claude-code/skills) that lets your coding agent make short narrated videos: real photos with slow camera moves, titles that arrive word by word, captions that follow the voice, charts that grow when the number is spoken, transitions, music and sound effects. You say *"turn this script into a 40-second vertical video"* and get an MP4.

There is no image or video model behind it. A scene is a small JavaScript file in which **every frame is a pure function of time**, drawn as SVG, captured with the Chrome you already have and encoded with FFmpeg. That has three consequences an agent can work with:

- **Timing comes from the narration, not from numbers.** A cut is written as `T("Venus hides")`: "when the sentence containing these words starts". Re-record the voice and the whole video re-times itself.
- **Every frame can be checked.** The agent previews the scene with sound, runs a lint for text that overflows or overlaps, and looks at a contact sheet before it renders.
- **Everything stays editable.** Changing a word, a color, a photo or the format is a one-line edit and a re-render, not a new generation.

**Companion skills:** [interface-craft](https://github.com/harun-yardimci/interface-craft) reviews and improves interfaces, [performance-craft](https://github.com/harun-yardimci/performance-craft) measures and fixes speed. The three are built the same way.

---

## Contents

- [What it makes](#what-it-makes)
- [What a scene looks like](#what-a-scene-looks-like)
- [How the agent works](#how-the-agent-works)
- [Styles it covers](#styles-it-covers)
- [What it will not do](#what-it-will-not-do)
- [Install](#install)
- [Usage](#usage)
- [The CLI](#the-cli)
- [Repository layout](#repository-layout)
- [Credits and license](#credits-and-license)

---

## What it makes

Every image below is a frame or a contact sheet produced by the engine from the scenes in [`skills/motion-craft/examples`](skills/motion-craft/examples). Nothing was retouched.

### 1. A narrated explainer from real photos

![Four frames of the showcase example: a kinetic title over a photo of the Sun with a locked pointer and a lower third; Venus as a round object with two fact labels, one circled by hand; a radar image with a spotlight; a bar chart of surface temperatures with a highlighted word](assets/showcase.jpg)

> **Why it looks like this:** real things are photographs (here NASA images, credited on screen); drawing is kept for what a photo cannot be, such as bars, routes and hand-drawn marks. The pointer on the Sun is locked to a point in the photo, so it follows the slow push-in. Scene changes are bound to sentence starts and then moved to the nearest beat of the music. Source: [`showcase.mjs`](skills/motion-craft/examples/showcase.mjs), 49 lines.

### 2. A vertical short with captions that follow the voice

<p>
  <img src="assets/short.gif" alt="A vertical video: the headline 'A day on Venus is longer than its year' arrives word by word as it is spoken, and a caption at the bottom highlights the current word" width="24%" align="left">
</p>

Each headline word appears at the moment it is spoken (`sync: true`), the headline shrinks until it fits its box (`maxHeight`), and the caption highlights the current word (`look: "box"`). Positions come from the safe area, so nothing sits under the platform's buttons.

Word times come from your text-to-speech or aligner, or are estimated from an existing `.srt`. The same run can write an `.srt` for upload (`--subtitles`).

Source: [`short-video.mjs`](skills/motion-craft/examples/short-video.mjs), 18 lines.

<br clear="left">

### 3. A detail lifted out of a photo or a screenshot

![Four vertical frames: a photo card of the Sun; a region of it lifted forward as a tilted card with an 'active region' label while the rest dims; a full-screen radar image of Venus with a lifted card that follows the pan; the card settled back](assets/focus-card.jpg)

> **Why:** when the narration talks about one part of an image (a region of a photo, a number in an app screenshot), the `focus` element lifts that part forward and dims the rest, then settles it back. The card follows its source while the photo pans. Source: [`focus-card.mjs`](skills/motion-craft/examples/focus-card.mjs).

### 4. Morph, page transitions, a finger that taps, a hand that draws

<p>
  <img src="assets/morph.gif" alt="A grid of three photo cards; a finger taps the Venus card, which grows and travels into a large picture on a detail page while its title grows with it; a second page slides in over the first; a sheet rises from the bottom with a bar chart" width="49%" align="left">
</p>

Two elements in consecutive scenes that share a `morph` key are treated as one object: the card in the grid travels and grows into the hero image of the next page, and its title goes with it.

Page changes use the grammar of app navigation: `slideOver` into a detail page, `slideBack` out of it, `sheet` for a page that rises from the bottom, `tab` between tabs.

A `path` can turn from one outline into another (`tween`), and any element can ride along a route (`along`). A finger or cursor can tap what happens next (`pointer`), and a pen, a marker or a hand can draw a line or circle a word as it appears (`pen`).

Source: [`morph.mjs`](skills/motion-craft/examples/morph.mjs).

<br clear="left">

![Four frames: the Venus card halfway through its morph into the detail page; a page sliding over; a sheet rising with rounded corners; a hand drawing a circle around a star next to a rocket riding a dotted route](assets/morph.jpg)

### 5. One scene, ten themes

![The same bar chart scene in six themes: night, newspaper, neon, poster, technical and pastel](assets/themes.jpg)

> **Why:** scenes take colors and fonts from the theme (`kit.C`, `kit.font`), so `--theme newspaper` restyles the whole video: palette, background, fonts, film look and default transition. Ten themes and eleven looks ship with the skill.

### 6. A preview with sound before any render

![The preview page: the scene plays in the browser above a timeline that shows each sentence of the narration, the transitions with their names, the beats of the music and the sound effects](assets/preview.jpg)

> **Why:** rendering to find out that a cut is half a second late is slow. `--preview` opens the scene in the browser with its narration and music. The timeline shows sentences, transitions, beats and effect times; arrow keys step frame by frame or sentence by sentence; `G` shows the safe area on vertical video.

---

## What a scene looks like

```js
export const size = [1080, 1920], theme = "night";
export const narration = { text: "A day on Venus is longer than its year. The planet spins slowly, and it spins backwards.",
                           audio: "vo.mp3", words: "…" };

export function build(T, kit) {
  const t2 = T("The planet");                       // start of the second sentence, wherever the voice puts it
  return {
    scene: [
      { type: "disc", src: "img/venus.jpg", x: 540, y: 1180, r: 330, show: [0, 1e9], credit: "NASA, Mariner 10" },
      { type: "kinetic", text: "A day on Venus is longer than its year", x: 540, y: 520, size: 120,
        maxWidth: 900, maxHeight: 300, sync: true, keys: ["day", "year"], show: [0, t2] },
      { type: "caption", look: "box", y: 1560, show: [0, 1e9] },
    ],
    transitions: [{ at: t2, type: "fade" }],
  };
}
```

A scene is a list of elements with a `show` window. Numeric fields can be keyframed (`[[t0, 0], [t1, 1, 0.8, "outBack"]]`), elements can carry entrances, exits, emphasis and loops, and a 30-plus element vocabulary covers photos, text, captions, charts, routes and hand-drawn marks. The full tables are in the skill's [scene reference](skills/motion-craft/references/scene-reference.md).

---

## How the agent works

1. **Frame the video:** format, length (the narration decides it), style and what real material exists.
2. **Get the narration and its timing.** Word times are best, audio alone works (sentence starts are found from the silences), and text alone gives a silent draft with estimated timing.
3. **Collect real images** with a license it can state, and put the credit on screen.
4. **Write the scene**, starting from the closest example, with every time taken from the narration.
5. **Preview** with sound and iterate without rendering.
6. **Lint:** text off the canvas, overlapping text, text hidden under a focus card, empty stretches over three seconds.
7. **Look at a contact sheet** with one frame per scene and one per transition, because lint cannot see a bad crop or a face under a caption. After a fix it looks again.
8. **Render**, in parallel across several browser pages, and report what it verified and what it did not (for example "not watched with sound").

The rules it holds itself to are short: no hand-typed times; real objects are photographs; every photo is credited; one emphasis at a time; nothing important under the platform UI on vertical video; lint clean is necessary, not sufficient.

---

## Styles it covers

| Style | Carried by | Not yet |
| --- | --- | --- |
| Photo documentary, science explainer | `photo`, `disc`, `frame`, depth, locked `pin`, `focus` | pins do not follow photos moved by transforms |
| Vertical short with captions | `caption` looks, `kinetic` with `sync`, safe area, beat-snapped cuts | per-chunk caption editing |
| Kinetic typography, beat-cut intros | `kinetic`, `mark`, `burst`, punchy transitions, synthesized effects | text on a path, grapheme-aware letter splitting |
| Quote cards, news cards, lower thirds | `kinetic` with `maxHeight`, `lower`, `frame`, `mark` | built-in batch mode |
| Data stories and lessons | `bars`, `counter`, `plane`, `numberline`, `arc`, `route` | negative bars, line and area charts, legends |
| Product and feature walkthroughs | `frame`, `focus`, `spotlight`, `pin`, `morph`, `slideOver`, `sheet`, `tab` | video clips as elements |
| Route and map stories | `route`, a marker riding it (`along`), `pin`, `camera`, `atlas` theme | geographic projection, route-following camera |

The "not yet" column is part of the skill: [styles.md](skills/motion-craft/references/styles.md) tells the agent where the engine stops, so it says so instead of faking it.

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
node scripts/motion.mjs examples/showcase.mjs --workers 4        # render the MP4 (about 10 s for 24 s of video)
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

**Tests.** `cd skills/motion-craft/scripts && npm test` runs the unit tests and a visual regression test that compares a hash of the SVG at 71 moments across the examples with `test/golden.json`. The record depends on the machine's fonts; after an intentional drawing change run `MK_GOLDEN=write npm test`.

---

## Repository layout

```text
skills/motion-craft/
  SKILL.md                 workflow, commands, hard rules
  references/              scene reference, motion and style, audio, styles, delivery
  scripts/
    motion.mjs             the CLI
    sync.mjs               copy the engine into another project and check the copy
    engine/                runtime.js and fx.js (drawing, in the browser), core.mjs (capture and encode),
                           timing.mjs, audio.mjs, themes.mjs, preview.js
    test/                  unit tests and visual regression
  examples/                six scenes with their images and a music loop
assets/                    images in this README, all rendered by the engine
docs/                      Codex and Gemini CLI setup
.claude-plugin/ .codex-plugin/ .agents/ gemini-extension.json   plugin manifests
```

Projects that vendor the engine use `node scripts/sync.mjs <dir>` to copy it and `--check` to detect a stale or hand-edited copy. Names from before 2.0 (Turkish CLI options, mode, theme and look names) still work; see the [changelog](CHANGELOG.md).

---

## Credits and license

MIT © 2026 Harun Yardimci. See [LICENSE](LICENSE) and [NOTICE](NOTICE).

The engine depends on [Playwright](https://github.com/microsoft/playwright) (Apache-2.0) to drive the installed browser, [ffmpeg-static](https://github.com/eugeneware/ffmpeg-static) for an FFmpeg build (GPL; set `FFMPEG_BIN` to use your own), [Phosphor Icons](https://phosphoricons.com) (MIT) and six open fonts through [Fontsource](https://fontsource.org) (SIL OFL): Fraunces, Kalam, Anton, Space Grotesk, JetBrains Mono and Inter.

Example images are public-domain NASA images (NASA/SDO; NASA, Mariner 10; NASA/JPL, Magellan); NASA does not endorse this project. The example music loop was synthesized with FFmpeg.
