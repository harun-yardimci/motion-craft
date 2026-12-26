# Changelog

## 2.20.0 (26 December 2026)

- Added `--storyboard`. It writes one sheet with a panel per shot and sentence, showing the time, the words, the transition and the camera move, so the plan can be approved before polishing.
- `holdFps` now works on every element, not only on `model`. Characters can move in steps of 12 or 8 drawings a second while the camera stays smooth. `anime-breeze` uses it and draws the same frames as before.
- Added a scored review loop to the delivery guide: compare with a reference, fix the weakest point, look again, five rounds at most. The final report now names skipped or simplified steps.

## 2.19.0 (24 December 2026)

- Added a voice check. `--listen voice.mp3 --text narration.txt` writes down what a recording or finished video says and names the words that differ. It runs on your machine with an optional recognizer; setup is described in `engine/listen.py`. English and Turkish numbers are compared as they are spoken.
- Added `readingTime` and `readingIssues` to the library. They report on-screen text that leaves before it can be read.
- The library now exports the stillness, reading and voice checks from `engine/index.mjs`.

## 2.18.0 (22 December 2026)

- Added walking and running to `kit.stage3D` with articulated hips, knees, ankles, arm swings and timed footsteps.
- Added two-link arm reaches that follow moving and rotating props, including two-handed catches and handoffs between actors.
- Added six voiced English scenes, two synthesized drum sounds and a footstep effect. Run `sh assets/build.sh action3d` on macOS to rebuild the videos and posters.

## 2.17.0 (22 December 2026)

- Added `kit.stage3D` for rigged humans, bears, rabbits and robots. Speech, reactions, camera cuts and prop close-ups follow the dialogue timeline.
- Added animated local `stretch` tracks to 3D parts, including the changing mouth shapes and blinking eyes of the new rigs.
- Added six English videos with sound covering two stories, two science lessons and two worked math problems. Rebuild them with `sh assets/build.sh dialogue3d` on macOS.

## 2.16.0 (22 December 2026)

- Added per-turn `reactions` for silent listeners. Their expressions and gestures follow the speaker through a pause while each character keeps a separate mouth track.
- Added six voiced English scenes with two stories, two science lessons and two worked math problems. Run `sh assets/build.sh conversations` on macOS to rebuild their videos and posters.

## 2.15.0 (22 December 2026)

- Added multi-speaker dialogue with cached voice profiles, recordings, eight performance presets, timed poses and subtitles. Use `--dub` to perform the lines.
- Added lip sync from aligned ARPAbet phonemes or estimated pronunciations, plus synthesized ocean, forest, rain and spacecraft ambience.
- Added a casting sheet for seeded alien, fish, bear and lion rigs and four English videos with sound. On macOS, run `sh assets/build.sh voices` to regenerate the MP4s and posters.

## 2.14.0 (22 December 2026)

- Switched recent gallery scenes to English, including narration, text, numeric formats, cues and previews. Localized projects can still set `narration.lang` and supply their own scripts.
- Added original anime, caricature, macro lighting and film noir shorts with editable camera and character motion.
- Added four English course videos covering an area proof, wave amplitude, equivalent fractions and volume. Run `sh assets/build.sh cinema` to rebuild all eight previews.

## 2.13.0 (22 December 2026)

- Added nine Turkish lessons in history, geography and astronomy. Each subject has a story, an explanation and a worked problem. Run `sh assets/build.sh atlas` to rebuild the gallery.
- Added eight Turkish science and geometry lessons. Pair a 3D demonstration with a worked problem in each subject. Run `sh assets/build.sh science` to rebuild the previews.
- Added eight Turkish lessons covering algebra, fractions, a multiple-choice quiz, intersecting lines, data comparisons, a word problem and reading comprehension. Rebuild the animated previews with `sh assets/build.sh lessons`.
- Added hierarchical `bones` for rigid 3D characters and a perspective `orbit` camera that moves independently of the model’s animation clock.
- Added three multi-character stories, a 3D drummer, a penguin duet and a stationary lighthouse. Rebuild their animated README previews with `sh assets/build.sh director`.
- Added side-view walking and running to the human rig, animated gaze, vowel-based mouth shapes and hand targets for sharing props.
- Added six editable scenes and a README gallery. Run `sh assets/build.sh cast` for the walk, sprint, radio dialogue, handoff, cable car and hopping robot.
- Added a `human` mascot with studio and street outfits. Animate the torso, wrists and crouch alongside the existing joints and speech cues.
- Added `offset` tracks for individual 3D parts and a `holdFps` setting for stop motion on a single model.
- Added six editable scenes with animated README previews. Rebuild both human cartoons, the underwater cartoon, the whiteboard lesson, the clay flower and the 3D camera with `sh assets/build.sh studio`.
- Added two original SVG characters, `pilot` and `cat`. Both use the existing mascot poses and speech timing. Use `rig` for head, shoulder, elbow and stride keyframes.
- Added `panel` backgrounds and `mascot.panel` crops with halftone, speed and impact effects.
- Added eight editable scenes with README previews. Use `sh assets/build.sh templates` for cartoons and idea cards, `sh assets/build.sh shorts` for the silhouette, pixel art and matchstick puzzle, and `sh assets/build.sh stories` for the 3D and product story galleries.
- Each visual regression case now has its own timeout. A partial test run leaves the full reference file intact.
- Fixed instant mascot pose changes at `blend: 0`. Invalid blend durations, speech ranges and inherited object names now fail scene validation.

## 2.12.1 (21 December 2026)
A calmer picture mascot. Only `mascot` with `poses` draws differently, and only while it talks; everything else draws the same (of the recorded SVG signatures only those of `owl-magnet` changed).
- **`mascot` with `poses`:** a character made of pictures has no mouth, so the signal that opens a drawn mouth on every syllable moved the whole figure instead: a nod of up to 2.2° and a stretch of 1.2 % that switched on and off with each syllable. It now sways slowly for as long as it talks (a nod of about 1.25° and a breath of 0.5 %, eased in and out over 0.18 s). `talk: true` covers the whole `show`, pauses included; `talk: [[t0, t1], …]` limits it to those ranges. Word times and `chatter` no longer change a picture mascot.

## 2.12.0 (20 December 2026)
Soft 3D objects and a check that a video keeps moving. Optional; existing scenes draw the same (the recorded SVG signatures of the older examples are unchanged).
- **`model`:** a soft-lit 3D object built from simple shapes (box, sphere, disc, cylinder, cone, bullet, any turned `lathe` profile, any flat outline made thick with `extrude`), drawn with the browser's WebGL by a small built-in renderer (no library): a warm key light, a cool fill, a highlight, a rim and a soft contact shadow. The object turns (`yaw`, `pitch`, `roll`, `spin`), floats (`bob`) and fades into the background (`fade`) with keyframes; a part can spin for ever (a fan, a propeller) or be glass. Its pose is part of the SVG record, so the visual test follows the motion without depending on the graphics card.
- **Stillness check:** every render now ends with a `still:` line, the share of the video that barely moved from the frame half a second earlier (limit 18 %) and the still stretches, with a warning over the limit; `motion.mjs --still video.mp4` checks any finished video. The limit was set on two versions of the same narrated short: the one its viewer called "too static" (19.8 %) and the approved rework (15.3 %).
- **Motion that keeps going** (`references/motion-and-style.md`): timing rules for shorts (entrances decelerate, exits accelerate and are shorter, staggers of 40–80 ms, a rest after each beat, arcs for long moves, one hero per frame, one stage for the whole video).
- Example: `flight-shelf.mjs` (a list short: a silver disc that flips, a bullet that races in and a propeller that spins up, each joining one shelf).

## 2.11.0 (17 December 2026)
Gravity as a picture. Optional; existing scenes draw the same (the recorded SVG signatures of the older examples are unchanged).
- **`spacetime`:** the rubber-sheet picture of gravity, drawn in perspective as one grid that every mass bends into a well. Bodies sit on the sheet and stay still, orbit (Kepler speeds, around the centre or around another body) or are thrown under real gravity, so a slow stone falls in, a faster one misses and one at the right speed goes round. Bodies can dent the sheet themselves, drop onto it, grow, ignite, leave trails and orbit rings, carry velocity and gravity arrows and labels. A `cloud` of gas and dust collapses, spins up into a disk, feeds the centre and gathers into planets. The camera tilts, zooms and follows a body; `pace` slows the orbits while it is close; `ripples` send a shock ring across the sheet.
- Example: `spacetime-solar.mjs` (how the Solar System formed and why planets do not fall into the Sun, on one sheet without cuts).

## 2.10.0 (15 December 2026)
A sticker look for short hooks. All optional; existing scenes draw the same (the recorded SVG signatures of the older examples are unchanged).
- **`plate` on `kinetic`:** a paper sticker behind each line of a headline, with a `torn`, `cloud` or `round` edge. It pops in with the line's first letter and widens as the letters are typed, so the text is written onto it; the text turns dark on a light plate. Fill, padding, roughness, tilt per line and shadow can be set.
- **`mark` kind `arrow`:** a doodle arrow drawn like a pen stroke from one point to its tip: the line bows to one side, can loop once (`curl`), and the two strokes of the head follow. Works with `pen`.
- Example: `paper-note.mjs` (a hook typed onto stickers over a photo, a white second line and an arrow that curls down to the subject).

## 2.9.0 (13 December 2026)
Three ways to tell a short with pictures: a picture per sentence, an object that acts, and a character made of your own drawings. All optional; existing scenes draw the same (the recorded SVG signatures of the older examples are unchanged).
- **`storybook`:** one full picture per sentence, crossfading under a slow camera, with a shade that keeps the words readable and a credit per page. Photographs, paintings or your own illustrations. Example: `venus-storybook.mjs`.
- **`cutout`:** a picture with a transparent background that stands on the ground and acts: `drop`, `shake`, `bounce`, `turn`, or `still`. `pull` makes copies of a second picture fly in and stick to it, at places you name. Example: `owl-magnet.mjs`.
- **`mascot` with `poses`:** your own character, one cut-out picture per pose. It hops and squashes when the pose changes, breathes, nods while the voice speaks, and uses the same speech bubble as the drawn kinds. Example: `owl-magnet.mjs`.
- **SVG pictures:** any picture field now also takes an `.svg` file.

## 2.8.0 (13 December 2026)
A crowd tested gate by gate, an x-ray of two pictures, marked phrases and a comment call. All optional; existing scenes draw the same (the recorded SVG signatures of the older examples are unchanged).
- **`gates`:** things fall through a row of tests; the ones that fail turn red and pile up at the sides, the rest land in a tray. Give each item and the gate that stops it, or only the totals (the crowd drawn is then a sample, the numbers stay yours). Example: `prime-gates.mjs`.
- **`xray`:** two pictures of the same thing in the same place, the second shown through the first with a scanning line, a travelling lens or a fade; `crop` lines them up, `marks` label what is inside. Example: `venus-xray.mjs`.
- **`marks` in `code` and `terminal`:** a colored band behind one phrase (red for the failure, green for the rescue), opening when the voice names it. Example: `log-marks.mjs`.
- **`cta` with `comment`:** a comment field in which a word is typed and sent, for a close that asks for replies. Example: the end of `prime-gates.mjs`.

## 2.7.0 (13 December 2026)
A storytelling guide, a caption look and things that move between places. All optional; existing scenes draw the same (the recorded SVG signatures of the older examples are unchanged).
- **Storytelling guide** (`references/storytelling.md`): how to plan a short about an abstract subject: one metaphor, the proof in the first seconds, objects that come back, a color for "problem" and one for "solved", a beat sheet and checks for the contact sheet.
- **Caption look `select`:** words appear as they are spoken and dim once said; the words in `keys` get a selection box with two handles that is dragged open. New caption field `past` (the color of words already said).
- **`stream`:** files, emails, cards, coins, dots or your own picture lie in places (`grid`, `pile`, `stack`, or `in` to vanish into one) and fly between them; each place's number is what lies in it at that moment, so the count always matches the picture. `copy` leaves the originals, `each` lets one thing stand for many. Example: `inbox-doormat.mjs`.

## 2.6.0 (6 December 2026)
Explainer elements, four charts, two mascot kinds, a word swap and an exploded view. All optional; existing scenes draw the same (the recorded SVG signatures of the older examples are unchanged).
- **`flow`:** a how-it-works diagram: nodes (box, pill, circle, database) with an icon and a second line that can change, arrows that draw themselves when first used, packets with labels that travel along them, the target pulsing on arrival, and `active` highlighting the node being talked about. Example: `how-dns-works.mjs`.
- **`race`:** a bar chart race: each series has a value per period, the bars grow, move between periods and glide past each other when the order changes, the scale follows the leader and the period counts along in the corner. Example: `population-race.mjs` (World Bank population, 1960–2020).
- **`code`:** a code window with syntax colors (js, ts, py, sh, json, css, html), line numbers and a title; typing with a cursor; versions as keyframes that morph into each other token by token while the window eases to the new height; `highlight` dims all but the lines being explained. The bundled JetBrains Mono is embedded for it. Example: `code-morph.mjs`.
- **`terminal`:** a CLI session: commands typed at a prompt, a spinner that turns into its result, output line by line (colored by ✓, error and warn), scrolling when full and a waiting cursor at the end. Example: `terminal.mjs`.
- **Charts:** `donut` (slices that sweep in, a counting centre, a legend of shares, `active` pulls a slice out), `gauge` (a needle that swings to the value, colored zones), `funnel` (stages that open out, with the share kept from the stage before) and `slope` (two columns of values joined by lines, `highlight` greys the others). Examples: `electricity-mix.mjs` (Ember data) and `signup-funnel.mjs`.
- **Mascot kinds `ghost` and `cube`:** a floating ghost with a rippling hem, and a box with an antenna that sways; both take every pose, blink, talk and speech bubble. Example: `mascot-kinds.mjs`.
- **`swap`:** a word that changes into the next in place: `morph` (shared letters slide, the rest fade with a blur), `slot` (letters roll like a reel) or `fade`, with a fixed prefix and suffix and a width that eases so the line never jumps. Example: `word-swap.mjs`.
- **`explode`:** an exploded view of a screenshot: the screen tilts, regions of it lift off as layers with labels joined to them, `active` raises the one being named, and it stacks back at `close`. Example: `exploded-screen.mjs`.

## 2.5.0 (5 December 2026)
Three-color captions and two animation principles. Existing scenes draw the same.
- **Caption look `follow`:** three colors (spoken words white, the current word in the accent, the words to come light grey), left-aligned with a soft shadow, punctuation kept, up to two lines, and no chunk ending on a short word such as "the" or "for". New caption fields `align` and `rest` (the color of words still to come, also for `karaoke`).
- **Squash and stretch, anticipation:** `emph: [{ fx: "squash", at }]` flattens an element on its base and stretches it back (for something that lands); the `anticipate` easing pulls back a little before a move. `motion-and-style.md` maps the animation principles (squash and stretch, anticipation, staging, pose to pose, follow through, slow in and out, arcs, secondary action, timing, exaggeration, solid drawing, appeal) to the fields that do each.

## 2.4.0 (4 December 2026)
Story elements and a painting tour. All optional; existing scenes draw the same (the 137 recorded SVG signatures are unchanged).
- **`mascot`:** a character drawn in code, with a `kind` registry (`sprout` ships: a shaded bean-shaped buddy with a leaf, mitten hands and big glossy eyes). Eight poses (`idle`, `wave`, `curious`, `explain`, `surprised`, `celebrate`, `think`, `sad`) keyed to the narration, blended with squash and stretch; blinking and idle breathing; `talk: true` opens the mouth syllable by syllable from the word times; `say` with `bubble` types the text into a speech bubble, or reveals each word as it is spoken (`sync`). Example: `mascot.mjs`.
- **`compare`:** before and after, the second panel revealed by a sliding divider with a handle, an optional `peek` back; label, big value, lines and a shared `title` per panel. Example: `compare.mjs`.
- **`timeline`:** vertical or horizontal steps (`date`, `title`, `text`) that arrive on their own times; the line draws itself to each dot, the newest dot pulses, `keep` fades older steps for a long list under a camera. Example: `timeline.mjs`.
- **`cta`:** the close of a promo: app icon with a burst and glow, the name, a button that pops and pulses, a sub-line. **Feature chips:** `chip` with `icon`, `fly`, `tilt` or `float` flies in from the side and floats. Example: `promo.mjs` (phone screen at an angle with zoom shots, chips, call to action), plus `top-three.mjs`, a countdown from existing elements.
- **Painting tour:** `last-supper.mjs` moves the camera over one large painting, zooming in on each of the thirteen figures as the narration describes them (a frameless `screen` with `{ u, v, zoom }` shots, a spotlight locked to the painting, a lower third per figure and a row of thirteen dots for where we are). The image is the public-domain copy from Wikimedia Commons.
- `bars` skips an empty label. The visual regression test can run a scene as a draft with estimated word times (`draft: true`).

## 2.3.0 (2 December 2026)
- **Voice-over:** `--voice say:Samantha` (macOS system voice, free and offline), `openai:<voice>` or `elevenlabs:<voice id>` speaks the narration; or `narration.voice` in the scene. The recording and its word times are cached, so every mode reuses them. The OpenAI and ElevenLabs paths need their API key and were not tested in this release.
- **Word times from any recording:** with `--audio` and no `--words`, the CLI matches the recording's pauses to the breaks in the text and spreads each phrase's words by length (`wordsFromAudio`). Phrase starts are exact to a few milliseconds when the speaker pauses at punctuation; captions, `sync` and `T.w` now work with a plain recording.
- **Subtitles:** long sentences are cut into balanced pieces, so no chunk is left with a single word.
- **`video`:** a clip (a screen recording, a product shot) plays inside a box, a browser frame or a phone frame. `start` sets when playback begins on the narration, `from` and `rate` trim and speed it, `hold` decides what stays after the end, `audio: true` mixes its sound in. Frames are decoded by FFmpeg at the render frame rate. Example: `screen-recording.mjs`.
- **`price` and `ticker`:** a price with digits that roll like an odometer, green or red with the change in points and percent, a glow when it moves and a small line of the day; and a scrolling tape of symbols. Example: `price-ticker.mjs`.
- **`--timing`** prints when every sentence and word is spoken (estimated in a draft) and stops.
- **On-screen captions** in new scenes (compat 1.3) are cut into balanced chunks, so a sentence never ends on a lone word; older scenes keep the earlier split.
- `plane` takes `tickSize`; a point readout uses `(x, y)` in English and `(x; y)` where the decimal mark is a comma.
- Docs, from a first-time-user trial of 2.3: transitions are centred on `at` (a causing tap goes at least half the duration earlier); caption chunk defaults; `T.w`'s `after`; the vertical caption height (the short-video example sat in the bottom 22%); doubled backslashes in formulas; `align: "="` on a step without "="; silent drafts still have an audio track.
- **Codex install:** the docs now say to run `codex plugin add` after adding the marketplace (tested with Codex CLI 0.171).

## 2.2.0 (2 December 2026)
Mathematics. All optional; existing scenes draw the same.
- **`formula`:** LaTeX typeset with MathJax into outlines (fractions, roots, integrals, matrices), identical on every machine. `steps` turns one line into the next: the glyphs both lines share travel to their new places, the rest fade; `align: "="` keeps the equals signs lined up.
- **`plane`:** axis names, `areas` under a curve that sweep open, `tangents`, `tracers` (a point riding the curve with a live x, y or slope readout), and a curve whose `fn` turns into another.
- **Figures:** `point`, `segment` (label beside the side, tick marks for equal sides), `angle` (arc or right-angle square), `vector`, `table` (fills in cell by cell).
- **`numberline`:** `jumps`, arcs that hop from one value to another.
- Lint checks formulas as boxes. New reference `math.md`; examples `math-equation.mjs`, `math-tangent.mjs`, `math-geometry.mjs`.
- **`screen`:** a screenshot of an app or web page with a camera over it: `shots` zoom into regions, move between them and scroll, tied to the narration; `highlight` outlines a region and dims the rest; `chrome: "browser"` or `"phone"`; `angle` for a tilted view. `pin`, `pointer`, `spotlight` and `focus` lock to points of the page. Example: `screen-tour.mjs`.
- **Drawing hand removed:** `pen: "hand"` is gone; `pen: { src, tip }` puts a picture of your own on the tip of a line.

## 2.1.0 (1 December 2026)
All optional; existing scenes draw the same (the 57 recorded SVG signatures are unchanged).
- **Morph transition** (`type: "morph"`): an outgoing and an incoming element with the same `morph: "key"` travel and resize as one object while the old drawing dissolves into the new; unmatched elements fade. Shapes and images stretch, text keeps its proportions.
- **Page transitions:** `slideOver`, `slideBack`, `sheet` and `tab`, modelled on app navigation.
- **Shape tween:** a `path` with `tween: true` and a keyed `d` morphs from one outline into the next.
- **Motion along a path:** `along` (an element id, `{ d }` or `{ points }`), `progress` and `orient` on any element.
- **Drawing tool:** `pen: true` or `"marker"` on a `path`, `poly`, `curve`, `route` or `mark` puts a pen or a felt marker on the tip of the line while it is drawn. `pen: { src, tip, w, angle }` uses a picture of your own (a hand, a brush, chalk) instead; the skill ships no hand illustration.
- **Pointer:** a new `pointer` element, a pointing finger or a mouse cursor that moves to a point and taps (`tap: [t]`), with a ring spreading from its tip.
- **Page transitions inside a device frame:** `area` on `slideOver`, `slideBack` and `sheet` confines the transition to a region such as a phone's screen; `sheet` with `settle: false` stays a partial sheet.
- **Fix:** `slideBack` raised the outgoing page above everything, hiding elements that span the cut; it now sits just above the incoming page.
- Examples: `morph.mjs`, `intro.mjs`, `quote-card.mjs`, `data-story.mjs`, `app-walkthrough.mjs`. `assets/build.sh` rebuilds every image in the README from the examples.

## 2.0.0 (1 December 2026)
The project becomes **motion-craft**, an agent skill for Claude Code, Codex and Gemini CLI. The engine's drawing is unchanged: every example renders the same SVG as 1.5.0.
- **Skill layout:** `skills/motion-craft/` holds `SKILL.md`, five reference documents, the engine (`scripts/engine`), the CLI (`scripts/motion.mjs`) and examples. Plugin manifests for Claude Code, Codex and Gemini CLI.
- **English everywhere:** documentation, CLI options, messages, lint output, theme and look names, code comments. The earlier Turkish names keep working: CLI options (`--denetle`, `--kareler`, …), `run()` modes (`denetle`, `kareler`, `onizle`, `iz`), themes (`gece`, `belgesel`, …) and looks (`sinema`, `eski-film`, …). Called with the earlier mode names, the engine also keeps the earlier output file names.
- **Language:** the CLI defaults to `--lang en` (was `tr`); `run()` keeps `tr` as its default so existing callers are unaffected. Numbers in `counter` and `bars` follow the language (`1,234.5` in English, `1.234,5` in Turkish).
- **Sync:** `sync.mjs` writes `VERSION.json` and replaces a copy made by an earlier version (`SURUM.json`).
- **Drafts:** in a text-only draft the CLI estimates word times, so captions, `sync` and `T.w` work before the voice exists. A scene with a caption and no word times prints a warning instead of silently drawing nothing.
- **Exact length:** a video without narration (`--duration 8`) is exactly that long (`run({ tail: 0 })`); narrated videos keep the 1.5 s tail.
- `narration.words` in a scene may be a path to a `.json`, `.srt` or `.vtt` file. `--help` lists every option. `--subtitles` writes the `.srt` only when rendering.
- The preview opens on Linux and Windows too.

## 1.5.1 (1 December 2026)
- **Compatibility fix:** since 1.3.1 a missing audio file was an error in every mode, which stopped lint and contact sheets for scenes whose recordings are not on the machine. It is now an error only when rendering the video; lint and frames warn and go on. `timingOf` no longer stops on a missing file when a duration is given: with word times the file is not read, otherwise sentence times are spread by character count with a warning.

## 1.5.0 (1 December 2026)
All optional; existing scenes draw the same.
- **Preview** (`--preview`): a page that plays the scene in the browser with its audio. Sentences, transitions, beats and effect times on the timeline; frame-by-frame and sentence-by-sentence navigation; safe-area overlay for vertical video.
- **Parallel capture** (`--workers N`, `run({ workers })`): frames are drawn on several pages and fed to ffmpeg in order. The showcase example renders in 11 s instead of 25 s with four pages.
- **Subtitles:** `--subtitles` writes an `.srt`; `srtOf`, `vttOf`, `subtitleCues`. `--words x.srt` / `wordsFromSubtitles` derives approximate word times from an existing subtitle file.
- **`kinetic`:** `sync: true` lands each word when the narration says it; `maxHeight` shrinks the text to fit a box.
- **Visual regression test:** `run({ mode: "signature" })` returns a hash of the SVG at given times; `test/visual.test.mjs` compares the examples with `test/golden.json`.
- Example: `examples/short-video.mjs`.

## 1.4.0 (1 December 2026)
- **Focus card** (`focus`): a region of a `photo`, `frame` or `disc` is cropped, enlarged and lifted out with rounded corners, a light backing, a soft shadow and a slight tilt. The card follows the source as it pans.
- **Lift:** `in` / `out: "lift"` (default for focus). The card starts exactly over its region, comes forward with a slight overshoot and settles back on exit.
- **Dim and defocus:** `dim` darkens and `defocus` blurs the rest of the source while the card is up.
- **Label and bounds:** `label` attaches a glass label to the card; `safe` or `margin` keeps the card inside the safe area.
- **Lint:** text covered by a focus card and a card that leaves the canvas are reported.
- New element only: scenes without `focus` draw the same.

## 1.3.1 (1 December 2026)
Fixes from a code review. Existing scenes draw the same.
- **Render:** ffmpeg's exit is watched from the start, so an encoding error is reported instead of hanging or passing a broken file as success. The video is written to a temporary file and moved into place when finished. The browser and ffmpeg are closed on every error path.
- **Contact sheet:** a single frame (`--frames 5`) works.
- **CLI:** unknown options, missing values, non-numeric values, missing files and conflicting modes are rejected before the scene loads. Errors are one line (`MK_DEBUG=1` for a stack).
- **Video without narration:** `--duration` / `narration.duration`. Empty text no longer crashes.
- **Pre-flight checks** in every mode: size, fps, frame times, output name, missing images (named by element), missing audio, unknown effect names.
- **Music:** a silent or beat-less track no longer hangs beat detection. With `start`, the beat grid matches what ffmpeg actually plays after the first loop.
- **Sound effects:** an explicit `sfx` on a transition plays without the global `sfx: true`. An effect that would start before 0 is trimmed so its peak still lands on the cut.
- **Timing:** with word times and no audio, the duration comes from the last word; malformed word lists are reported.
- **Drawing fixes:** `</script>` in scene text no longer breaks the page; `fade: 0` no longer yields `NaN` opacity; a negative `step` in `plane` / `numberline` is an error instead of a hang; `bars` with all-zero values, `caption` (`box`) with punctuation-only words and numbers with four or more decimals are fixed; an unknown `particles.kind` is an error.
- **`dyn` (compat 1.3):** each frame starts from the element's original values, so the result no longer depends on capture order.
- **Lint:** an empty stretch that runs to the end of the video is reported; issues are sorted by time.
- **Sync:** `--check` also verifies the version record and leftover files.

## 1.3.0 (30 November 2026)
- **Sound effects:** 13 effects synthesized with ffmpeg, no audio files shipped. `sfx: true` gives transitions their own sound; `sfx` on an element; `sounds: [{ at, name | src, gain }]`.
- **Music:** `export const music = { src, gain, duck, start }` or `--music`. Lowered under the narration, loops when short, fades out at the end.
- **Beat:** tempo and beat times are computed from the music. `kit.beat.snap(t, tolerance)` moves a cut to the nearest beat; `kit.beat.beats`, `.bpm`, `.between(t0, t1)`; `loop: "beat"`.
- **Depth (2.5D):** `depth: "floor" | "center" | "sphere" | { src }` on `photo`, `frame` and `disc`. No model involved.
- **Compat level:** `--compat` / `export const compat` / `run({ compat })`. From 1.2 the hand and display fonts take the Turkish dotless "ı" from the right font file.

## 1.2.0 (30 November 2026)
Motion layer and themes. All optional: scenes that do not use the new fields draw as before.
- **Transitions:** 16 scene transitions through `transitions: [{ at, type }]`: fade, wipe, push, whip, cover, zoom, blur, iris, clock, blinds, dissolve, flash, dip, punch, glitch, leak. They work in screen space under a moving camera too.
- **Element motion:** `in` / `out` (14 motions), `emph` (7), `loop` (5), `tone` (6).
- **Easing:** fourth item of a keyframe, `[t, value, duration, "outBack"]`; more than 30 curves including springs.
- **New elements:** `kinetic`, `lower`, `bars`, `particles`, `route`, `spotlight`, `mark`, `burst`.
- **Captions:** `caption` with `look: "pop" | "box" | "karaoke" | "build"`.
- **Look:** color grade, vignette, grain, light leak, bloom, chromatic shift, scanlines, flicker, dust, letterbox; 11 presets.
- **Themes:** 10 themes (palette, background, fonts, look, default transition). `build(T, kit)` receives the palette, safe area and fonts.
- New fonts, embedded only when used: Anton, Space Grotesk, JetBrains Mono, Inter.
- `--fps`, `--list`. A misspelled element type, motion or transition name is a clear error at load.

## 1.1.0 (30 November 2026)
- **Fix:** once `dyn` set opacity to 0 the element was never drawn again; `dyn` now runs before opacity.
- `pin` locks to a photo with `on` + `u`, `v` (camera and spin included).
- `credit` on `frame`; credits are readable on light backgrounds.

## 1.0.0 (30 November 2026)
- The engine was split out of the project it was written for and no longer knows any project-specific path.
- Photo layer: `photo`, `frame`, `disc`, `pin`, `glass`, `stars`.
- Free canvas size, vertical contact sheet, language setting, external audio and timing.
