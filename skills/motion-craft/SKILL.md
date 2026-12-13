---
name: motion-craft
description: Make a short narrated motion-graphics video (MP4) from real photos, text and data, entirely in code - no image or video model. The scene is a pure function of time drawn as SVG, timed to the voice-over sentence by sentence or word by word, captured with the installed Chrome and encoded with ffmpeg. Use for requests like "make an explainer video about X", "turn this script/voice-over into a video", "add a voice-over", "read this text aloud in the video", "make a vertical short / reel / TikTok with captions", "animate these photos with narration", "kinetic typography intro", "quote card video", "animated bar chart video", "product feature walkthrough from screenshots", "zoom into parts of this screenshot", "tour of a web page / landing page", "pan and scroll over an app screen", "put this screen recording in the video", "play a clip inside the video", "ekran görüntüsünde yakınlaş / gezdir", "app screen transitions / page transitions", "morph one object into another", "animate an object along a path", "a hand or pen that draws", "a finger that taps the screen", "stock price / exchange rate video", "price ticker", "a mascot that explains", "before / after", "timeline", "how it works diagram", "flow chart with arrows", "bar chart race", "donut / pie chart", "gauge", "funnel", "slope chart", "rotating / morphing words", "exploded view of an app screen", "files / emails / coins moving from one place to another with a count", "filter a crowd through tests", "see inside / x-ray", "highlight a line in a log", "comment call to action", "explain this with a metaphor", "bunu bir benzetmeyle anlat", "code walkthrough video", "terminal / CLI demo", "top 3 countdown", "app promo with a download button", "maskot", "önce / sonra", "zaman çizelgesi", "counter that rolls like an odometer", "math explainer", "solve this equation step by step", "animate this formula / derivation", "graph with a tangent", "geometry proof video", "matematik anlatım videosu", "denklemi adım adım çöz", "add captions that follow the voice", "cut the video to the beat", "bu metinden video yap", "seslendirmeye oturan video", "dikey kısa video", "altyazılı video", "fotoğraflardan tanıtım videosu". Also use to preview, lint, re-time or restyle a scene made with it. For hand-drawn illustrative animation styles with no photos (whiteboard, claymation, pixel art) prefer animation-styles if installed. Not for editing existing video footage, screen recording, or generating images.
---

# Motion Craft

Infer the mode from the request; do not present a menu:
- **Create**: write a scene file for the script, preview, lint, check frames, render.
- **Revise**: change an existing scene (timing, wording, style, format) and re-verify only what the change touches.
- **Review**: lint and frame-check a scene and report issues; do not edit.

The engine lives in `scripts/` (paths below are relative to this skill). Run `cd scripts && npm install` once: it fetches ffmpeg and fonts and drives the Chrome or Edge already on the machine; no browser is downloaded. If `node scripts/motion.mjs --list` prints names, setup is done.

## Workflow
1. **Frame the video.** Fix four things before writing: format (`1280x720` landscape default, `1080x1920` vertical), length (the narration decides it: about 17 characters per second), style (see [styles](references/styles.md)) and what real material exists (photos, screenshots, numbers). When the subject is abstract and has no obvious picture, plan it with [storytelling](references/storytelling.md) first: one metaphor, the proof up front, a few objects that stay. Ask only when the script or the material is missing.
2. **Get the narration and its timing.** Best: a recording plus word times (`[[word, start, end]]` JSON from the TTS or an aligner, or an `.srt`). A recording alone works: word times are found from its pauses. No recording: `--voice say:Samantha` (macOS, free) or `openai:…` / `elevenlabs:…` speaks the text and the video gets a voice; say that a system voice is a draft voice. Without any voice the timing is estimated and the video is silent. Never hand-type times: every moment is `T("part of a sentence")` or `T.w("words")`, so re-recording the voice re-times the video.
3. **Collect real images** before writing the scene. A real object is a photograph; drawing is only for what a photo cannot be (bars, timelines, arrows, angles, routes). Use public-domain, CC0 or CC BY sources, put the credit on screen (`credit`) and record source and license next to the files. No invented maps, documents or inscriptions.
4. **Write the scene** as one `.mjs` file: `export function build(T, kit)` returns `{ scene: [...], transitions, bg, look, sfx }`. Start from the closest file in `examples/` (`showcase` explainer, `short-video`, `quote-card`, `data-story`, `app-walkthrough`, `focus-card`, `morph`, `intro` title sequence, `math-equation`, `math-tangent`, `math-geometry`, `screen-tour` over a screenshot, `screen-recording` with a video clip, `price-ticker` for prices, `mascot` for a talking character, `compare` before/after, `timeline`, `top-three` countdown, `promo` app ad with a call to action, `how-dns-works` flow diagram, `population-race` bar chart race, `code-morph` code that changes, `terminal` a CLI session, `electricity-mix` donut, slope and gauge, `signup-funnel`, `word-swap` a word that morphs or rolls, `mascot-kinds`, `exploded-screen` a screen pulled apart into layers, `inbox-doormat` a vertical short built on one metaphor, with things that move between places, `prime-gates` a crowd tested gate by gate with a comment call at the end, `venus-xray` an inside picture behind an outside one, `log-marks` marked phrases in a log and a code file). Take colors, fonts and the safe area from `kit` (`kit.C`, `kit.font`, `kit.safe`) so a theme change restyles everything. Element and field tables: [scene reference](references/scene-reference.md).
5. **Preview**: `node scripts/motion.mjs scene.mjs --preview` writes `out/<name>-preview.html` and opens it: the scene plays with its audio, with sentences, transitions and beats on the timeline. Iterate here; it takes no render. In a headless session add `--no-open` and tell the user where the page is.
6. **Lint**: `--lint` must print `LINT: clean` (text overflowing the canvas, overlapping text, text covered by a focus card, empty stretches over 3 s). Exit code 1 means issues.
7. **Check frames**: `--frames t1,t2,…` writes a contact sheet. `--timing` prints when each sentence and word is spoken, to pick the times: one inside every scene and one in the middle of every transition, and look at the sheet: lint cannot see a bad crop, a face under a caption or an ugly composition. After any fix, look at the sheet again.
8. **Render**: no mode flag renders the MP4 (`--workers 4` is two to three times faster). Add `--subtitles` for an `.srt`. Someone must watch the final video once with sound; say so if you could not.

Report: the output path, duration and size, what you verified (lint, which frames you looked at) and what you did not (for example "not watched with sound"). Never claim a check you did not run.

## Commands
```bash
node scripts/motion.mjs scene.mjs --preview                      # live preview with audio
node scripts/motion.mjs scene.mjs --lint                         # overflow, overlap, covered text, empty scene
node scripts/motion.mjs scene.mjs --frames 1,5,9                 # contact sheet at those seconds
node scripts/motion.mjs scene.mjs --audio vo.mp3 --words vo.json --workers 4 --subtitles
node scripts/motion.mjs scene.mjs --voice say:Samantha --subtitles  # speak the text (cached), word times included
node scripts/motion.mjs scene.mjs --size 1080x1920 --theme night --look cinema --music track.mp3
node scripts/motion.mjs scene.mjs --duration 12                  # no narration: exactly 12 s (title card, music-led intro)
node scripts/motion.mjs --list                                   # every theme, look, motion, transition, sound name
```
Narration can also live in the scene: `export const narration = { text, audio, words, duration, lang }` (`words` is a `[[word, start, end]]` list or a path to a `.json`/`.srt` file). The scene file can live anywhere; call the CLI by its full path. Output goes to `./out` of the current directory unless `--out` is given. `--help` lists every option. `--lang` (default `en`) sets case folding and number format; pass `tr`, `de` and so on for other languages.

## Reference routing (load only what the task needs)
- [Scene reference](references/scene-reference.md): scene file shape, `T` and `T.w`, keyframes and `dyn`, every element type with its fields (photo layer, focus card, text and captions, story elements: mascot, before/after, timeline, call to action; explainers: flow diagram, bar chart race, code, terminal; donut, gauge, funnel and slope charts; word swap; exploded view; a stream of things between places; a crowd tested gate by gate; an x-ray of two pictures; charts, drawing primitives), camera.
- [Storytelling](references/storytelling.md): planning a short about an abstract subject: metaphor, opening proof, returning objects, meaning of colors, beat sheet, checks.
- [Motion and style](references/motion-and-style.md): entrances, exits, emphasis (including squash and stretch), loops, easing (including anticipation), the animation principles mapped to fields, motion along a path, the 21 transitions and when to use which (scene cuts, app-style page changes, `morph` between matching elements), looks (film treatment), themes and the `kit`.
- [Audio](references/audio.md): synthesized sound effects, music and ducking, beat detection and snapping cuts to the beat, subtitles in and out.
- [Mathematics](references/math.md): typeset `formula` (LaTeX), derivations that change step by step, graphs with moving points, tangents and areas, figures with labeled points, sides and angles, number-line jumps, tables.
- [Styles](references/styles.md): recipes for documentary, vertical short with captions, kinetic typography, quote and news cards, data stories, product walkthroughs and promos, route maps and character explainers: which elements carry each style and what the engine cannot do yet.
- [Delivery](references/delivery.md): the verification checklist, composition pitfalls, image and licensing rules, size and platform limits, troubleshooting.

## Hard rules
- Never write a time as a number when it comes from the narration. Use `T(…)`, `T.w(…)`, `T.end`, or `kit.beat.snap(…)` of those.
- A scene boundary uses one variable for both sides: the outgoing elements' `show[1]`, the incoming elements' `show[0]` and the transition's `at`.
- Real things are photographs. Do not draw a pyramid as a triangle or a planet as a flat circle, and do not use an icon for a person.
- Every photo has an on-screen credit. Processed color, artist's impressions and stand-in images say so in the credit. No share-alike (SA) or unlicensed images.
- Vertical video: keep content out of the top 12% and bottom 22% (platform UI); use `kit.safe`. Smallest body text is 22 px in landscape and 40 px in vertical.
- Motion serves the narration: at most one emphasis at a time, one entrance style per scene, two or three transition types per video. Photos enter with `fade` or a transition, never `pop`, `spin` or `flip`.
- Sound effects stay under the voice: one or two per scene at most. Only music you have the right to use.
- `dyn` returns the same fields every frame; do not return a field conditionally.
- Do not rely on a font that exists only on this machine (for example hieroglyphs): use an image of the glyphs.
- Lint clean is necessary, not sufficient: you look at the contact sheet before rendering and again after every fix.
- Do not claim the video was watched, or that audio is in sync, unless it was checked.
