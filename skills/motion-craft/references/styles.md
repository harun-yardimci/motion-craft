# Styles

Each recipe says which elements carry the style and where the engine stops. When a request needs something from a "not yet" line, say so instead of faking it. What to show and in which order, when the subject is abstract, is in [storytelling](storytelling.md).

## 1. Photo documentary and science explainer
The home style. Landscape or vertical, narration-led.
- **Carry it with:** `photo` (slow push or pan), `disc` for round objects, `frame` for portrait or small images, `depth` for a little parallax, `pin` locked to the photo for labels, `glass` and `lower` for facts, `counter` for one number, `focus` to lift a detail.
- **Theme and look:** `night` or `documentary`; `cinema` or `documentary` look. Transitions `fade`, `dip`, `dissolve`; one `zoom` or `iris` for a section change.
- **Pattern:** one photo per sentence or two; the label appears on the word that names it (`T.w`).
- **Not yet:** a locked pin does not follow a photo that is moved with `tx`/`rot`/`sc` or an entrance motion; lock pins only to photos that move by `from`/`to` or `spin`.
- Example: `examples/showcase.mjs`, `examples/venus-vertical.mjs`.

## 2. Vertical short with captions
`size = [1080, 1920]`, 15 to 60 seconds, word-level captions.
- **Carry it with:** `caption` with `look: "box"`, `"pop"`, `"karaoke"`, `"build"` or `"follow"` (spoken words white, the current word in the accent, the next ones grey, left-aligned: the documentary-short look) or `"select"` (words build up, key words get a selection box: for graphics on a plain background); `kinetic` with `sync: true` and `maxHeight` for the hook line; `disc` or `frame` for the subject; `kit.safe` for every position; music with `kit.beat.snap` for cuts.
- **Needs:** word times (from the TTS, or `--words subs.srt`).
- **Pattern:** hook headline in the first second, subject in the middle band, captions just above the bottom 22% (about y 1430 on 1920), credit raised with `creditY` out of the bottom 22%.
- **Not yet:** captions cannot be edited chunk by chunk (chunking is automatic: `maxWords`, `maxChars`); no emoji layer. For a sticker look, `kinetic` with `plate` writes the hook onto paper stickers, and `mark` with `kind: "arrow"` points at the subject (`examples/paper-note.mjs`).
- **No photos, an abstract subject:** one metaphor and a few objects that stay for the whole video; `stream` for things that move between places, `gates` for a crowd that is tested. Close with a `cta` whose `comment` is typed and sent when you want replies. See [storytelling](storytelling.md) and `examples/inbox-doormat.mjs` and `examples/prime-gates.mjs`.
- **Physics that needs a picture of space (gravity, orbits, how stars and planets form):** one `spacetime` sheet for the whole video, no cuts; the camera tilts, zooms and follows instead. Few labels, one headline per sentence, a line on screen saying the scale and the sheet are illustrative. See `examples/spacetime-solar.mjs`.
- **A list ("three odd ideas", "five things"):** one stage for the whole video (a shelf), one soft 3D `model` per item that comes in on an arc, does its one action when it is named and then joins the shelf, dimmed; the background color changes per item; at the end all of them light up. Say on screen that the objects are illustrative. See `examples/flight-shelf.mjs`.
- Example: `examples/short-video.mjs`.

## 3. Kinetic typography and beat-cut intros
Text is the picture. Works without narration (`--duration`), usually with music.
- **Carry it with:** `kinetic` (`by: word/char/line`, `fx: rise/pop/blur/reveal/type/track`, `keys`, `marker`), `mark` for hand-drawn underlines, circles and doodle arrows, `plate` on `kinetic` for paper stickers behind the lines, `path` with `tween` for a shape that turns into another, `burst`, `particles`, transitions `punch`, `whip`, `flash`, `glitch`, `sfx: true`.
- **Theme:** `poster`, `neon`, `newspaper`.
- **Pattern:** one idea per screen, three to seven words; cut on `kit.beat.snap`; with a voice, `sync: true` so words land when spoken.
- **Not yet:** letters are split by code point, not grapheme (combining marks and some emoji split badly with `by: "char"`); no text on a path.

## 4. Quote cards, news cards, lower thirds
A sentence, a source, maybe a portrait. Often no narration.
- **Carry it with:** `kinetic` with `anchor: "middle"`, `valign: "middle"`, `maxWidth` and `maxHeight` (fits quotes of unknown length), `keys` plus `marker: true` to highlight the key word, `text` for a source line or `lower` for name and role, `frame` for a portrait.
- **Length:** no narration, so give `--duration 8`; the video is exactly that long.
- **Theme:** `newspaper`, `poster`, `calm`, `archive`.
- Example: `examples/quote-card.mjs`.
- **Pattern for many cards:** one scene file that reads `process.env` or a JSON file for the text and is rendered once per card with a different `--out`.
- **Not yet:** no built-in batch mode or template registry; the loop is yours.

## 5. Data stories and lessons
One chart at a time, explained by the voice.
- For two periods on a shared scale, start with [club-chart](../examples/club-chart.mjs). To explain what a single outlier changes, try [mean-median](../examples/mean-median.mjs). For a quiz or a story with a recall question, see [Teaching patterns](math.md#teaching-patterns).
- **Whiteboard feel:** lines and marks drawn with `pen: true`, `pen: "marker"` or your own hand picture (`pen: { src, tip }`), `write` for handwriting, `sketch: true` in the `build` result for a slight hand-drawn wobble.
- **Carry it with:** `bars` (growing columns or rows), `counter`, `plane` with `curves` and `dots`, `numberline`, `grid`, `arc` (angles, pie wedges), `route` on a plain background, `write` for hand-written notes, `spotlight` to isolate a part.
- **Theme:** `calm` or `technical`.
- **Pattern:** the value appears when the narration says it; highlight one bar, not all.
- Example: `examples/data-story.mjs`.
- **Prices and markets:** `price` (rolling digits, green or red with the change, a small line of the day) and `ticker` (a scrolling tape). Example: `examples/price-ticker.mjs`.
- **Timelines and rankings:** `timeline` (steps that arrive with the narration; vertical or horizontal; a camera and `keep` for long lists). A top-3 countdown is cards, `text` and one-bar `bars` rows on a shared `max`. Examples: `examples/timeline.mjs`, `examples/top-three.mjs`.
- **Not yet:** `bars` does not draw negative values; no line, area, scatter or stacked charts as elements (draw simple ones with `plane` curves or `path`); no automatic axis labels or legends; `arc` cannot draw a full 360° circle in one piece.

## 6. Math explainers
The mathematics itself is on screen and changes as the voice explains it.
- **Carry it with:** `formula` (LaTeX, with `steps` for a derivation), `plane` with `tracers`, `tangents` and `areas`, `numberline` with `jumps`, `point`, `segment`, `angle`, `vector`, `table`. Fields and patterns: [math.md](math.md).
- **Theme:** `calm` or `technical`; `night` for a chalkboard feel.
- **Pattern:** one step per sentence; equals signs lined up (`align: "="`); the answer checked a second way (number line, table, figure).
- **Not yet:** 3D, automatic constructions, formulas written stroke by stroke.
- Examples: `examples/math-equation.mjs`, `examples/math-tangent.mjs`, `examples/math-geometry.mjs`.

## 7. Product and feature walkthroughs
Screenshots and product photos with call-outs.
- **Carry it with:** `screen` for a screenshot the camera moves over (zoom into a region, go to the next, scroll a long page; `highlight` outlines what is being discussed), `frame` for a still screenshot, `focus` to lift the part being described (with `dim` and a `label`), `pin` and `spotlight` for call-outs, `kinetic` for benefit lines, `lower` for the product name, music. Between screens use the app's own grammar: `slideOver` into a detail screen, `slideBack` out of it, `sheet` for a modal, `tab` between tabs, and `morph` when a thumbnail or card becomes the next screen's hero. A `pointer` that taps the control a moment before the transition makes the cause visible.
- **Theme:** `calm`, `night` or brand colors through `kit.C` overrides in the scene.
- Screen recordings play with `video` (in a browser or phone frame); line each part of the recording up with its sentence using `start`, `from` and `rate`.
- **Promo close:** feature chips that fly in beside the phone (`chip` with `icon`, `fly`), then `cta` (app icon, name, pulsing button, sub-line, a burst on entry). Example: `examples/promo.mjs`: hook line → app screen in a phone at an angle, zooming to what each sentence names → chips → call to action.
- **Before and after:** `compare` (a divider sweeps across and reveals the new state, with an optional peek back). Example: `examples/compare.mjs`.
- **Not yet:** logos and app icons must be PNG, JPEG or WebP (`image`, `cta.src`); no price-plan card component (show a real pricing page with `screen`); one `cta` layout (icon, name, button, sub-line, stacked).
- Examples: `examples/screen-tour.mjs`, `examples/screen-recording.mjs`, `examples/app-walkthrough.mjs`, `examples/focus-card.mjs`, `examples/morph.mjs`, `examples/promo.mjs`, `examples/compare.mjs`.

## 8. Route and map stories
A journey drawn over a map image.
- **Carry it with:** a real map as `photo` (licensed, credited), `route` with `draw` keyed to the narration, a marker that rides it (`along` with the same keyframes as `draw`), `pin` for stops, `camera` to follow the route by hand, `atlas` theme.
- **Not yet:** no geographic coordinates or projection (points are pixels on your map image); the camera does not follow a route automatically; labels are not de-cluttered. Never draw an invented map.

## 9. Character explainers
A code-drawn mascot tells the story, usually vertical, for kids, onboarding or a light explainer. No photos needed for the character; real things it talks about are still photographs.
- **Carry it with:** `mascot` (`pose` per sentence, `talk: true` so the mouth follows the voice, `say` with `bubble: { sync: true }` so the bubble types what is spoken), plain shapes for a backdrop (`rect` with a gradient, `path` hills, clouds), `chip` for one number, `burst` and `particles` for the payoff.
- **Theme:** `pastel` or `calm`.
- **Pattern:** one pose per sentence; the bubble holds the sentence being spoken; at most one badge or number beside the character at a time.
- **Limits.** The mouth opens by syllable. The human, pilot and cat can step in place or cross the stage. Use the [side-view gait and palm targets](scene-reference.md#walking-running-and-reaching) for walking, running and passing props. Individual finger grips and phoneme-specific lip shapes need custom drawings.
- **Your own character:** `mascot` with `poses` takes one cut-out picture per pose instead of the drawn kinds.
- Examples: `examples/mascot.mjs`, `examples/owl-magnet.mjs`.

## 10. Illustrated shorts
One short fact in three or four sentences, vertical, told with pictures you already have (photographs, paintings, your own illustrations). Pick one of three looks per video and keep it to the end; vary it between videos:
- **A picture per sentence:** `storybook` full screen, white `kinetic` text on the shaded side. For places, history, scenes.
- **One object that acts:** `cutout` on a plain ground with a `spot`, dark text above. For "what does this thing do": let `move` and `pull` show it.
- **A character who tells it:** `mascot` with `poses` beside the object, one pose per sentence. For a series with a fixed host.
- **Pace:** the text must be readable without sound: about 2 s for a short sentence, 3 to 4 s for a long one, and hold the last one. Slow the voice or cut words, do not speed the text up.
- **Honesty:** a painting or an illustration of a real event is a depiction: never present it as a photograph of it, and credit it.
- Examples: `examples/venus-storybook.mjs`, `examples/owl-magnet.mjs`.

## 11. Story-to-benefit ads (narrative shorts)
A 20 to 45 second vertical short (`1080x1920`) where a relatable human trap, research finding, or micro-story turns directly into the product's core benefit — never random trivia followed by "download for more".
- **Carry it with:** a pinned `kinetic` hook with `plate` at the top safe band (`y ≈ 310`), one physical proof element that changes state on the turn (`plane` curve + `dots`, `gauge` + `emph: shake` + `sfx: impact`, `stream` draining away, or `compare` before/after), `counter` for the surprising cost, `chip` badges for the product mechanism, `caption` (`look: "follow"` at `y ≈ 1410`), and a closing `cta` (or `screen` inside a phone frame with real screenshots).
- **Theme and look:** `night` with one high-contrast brand accent (plus red for the trap/problem, green/accent for the solved state); `clean` look; `sfx: true`.
- **Beat sheet:**
  1. **Hook & trap (0–25%):** Name a scene the viewer recognizes immediately (highlighting a whole book, checking one message, "just 5 minutes" at 23:40).
  2. **Hidden mechanism / proof (25–55%):** Show the measurable cost (`-70%` in 48 hours, `23 min` focus loss, `42` clips scrolled and `0` kept).
  3. **Turn = product benefit (55–82%):** The exact mechanism that breaks the trap IS the product's feature (1–3–7 day recall curve, airplane mode / zero ads, 3-minute discovery stop).
  4. **Close (82–100%):** `cta` with the app icon, one-line promise, and low-friction action.
- **Not yet:** keep all copy concrete and honest; never invent research statistics or fake app UIs (`screen` must use real screenshots).
- Examples: `examples/story-forgetting-curve.mjs`, `examples/story-focus-cost.mjs`, `examples/story-scroll-swap.mjs`.

## 12. Cartoons and comics

Start with a [mascot and its rig](scene-reference.md#cartoon-rigs-and-comic-panels). The same poses work across styles. Choose the shot that tells the story.

| Story | Motion | Example |
| --- | --- | --- |
| A storybook walk | Match the ground motion to the planted shoe and let distant trees drift more slowly. | [Leaf by leaf](../examples/park-walk.mjs) |
| A sprint | Give the road and the gait the same speed changes. Check frames in the air and at toe-off. | [Night run](../examples/night-run.mjs) |
| A spoken exchange | Give each line a speaker. Drive the mouth, subtitles and listener’s reaction from the same transcript. | [Moon radio](../examples/radio-pair.mjs) |
| Passing a prop | Share the position of the prop between the palms during the exchange. Keep the prop within reach of both actors. | [Pass it on](../examples/relay-star.mjs) |
| Two human presenters | Use `outfit: "studio"` and give each host a color. Cue the shoulders, head and wrists as each voice enters. | [Call and response](../examples/studio-duet.mjs) |
| Sports cartoon | Use `outfit: "street"`. Share a jump arc across the character and board, bend the knees before takeoff and absorb the landing. | [Kick push](../examples/street-ollie.mjs) |
| Underwater cartoon | Phase the movement along the arms by varying the control points of matching SVG curves. Keep the face on the same motion path. | [Eight arms](../examples/reef-eight.mjs) |
| An anime character notices something | Move the near skyline faster than the distant one. Let the eyes follow a light, then lift the head and hand. | [Anime signal](../examples/anime-signal.mjs) |
| A silent retro title | Use the same beat for step length, opposing arm swings and the arrival of letters. Hold the final pose clear of the title. | [Retro strut](../examples/retro-strut.mjs) |
| A manga joke | Keep the setup visible. Change the clock, then replace the establishing shot with a cropped reaction. Save impact lines for the punchline. | [Manga page](../examples/manga-page.mjs) |
| Two hosts trading lines | Give each turn a speaker and two poses. Derive `talk` ranges and bubble text from the same transcript so only one mouth moves. | [Towel riddle](../examples/riddle-duet.mjs) |

Check a planted foot, the highest hop, the widest hand gesture and the instant a panel changes. The panel clips its contents, so a bubble can be cut off even with clean canvas lint.

## 13. Vertical idea cards

For a Deepstash-style lesson, write one short thought per card. Open with a recognizable situation, offer a new way to see it and close with a small action the viewer can take now. Keep the headline readable with the sound off.

Edit [idea-deck.mjs](../examples/idea-deck.mjs). Each `voice` is one unique sentence in the transcript. The `cards` array also controls the number of slides, page labels, headings, body copy and rosettes. Keep a common baseline and margins across cards. Vary the accent and the number of petals. Check text fit at the longest heading and read the last card before the progress line fills.

## 14. Short stories without photos

| Request | Starting point | What to adjust |
| --- | --- | --- |
| A silhouette fable | [Shadow wing](../examples/shadow-wing.mjs) | Keep the subject dark against a bright sky. Set the takeoff and glide with two narration cues. Move each layer by a different distance. |
| A pixel art progress story | [Pixel garden](../examples/pixel-garden.mjs) | Paint the original sprite with one character per pixel. Align each jump, bloom and score change to the same checkpoint. |
| A pause-and-solve puzzle | [One match](../examples/match-puzzle.mjs) | Leave enough time to guess. Move a single physical piece and hold the result long enough to check the arithmetic. |

## 15. Whiteboard, stop motion and 3D assembly

- **Whiteboard.** In [Cross the gap](../examples/whiteboard-bridge.mjs), each sentence has its own drawing pass. Use `write` for the question, then draw one continuous `path` per stroke with `pen: "marker"`. Divide the time between two `T(…)` cues among the strokes. Check that a single pen is visible and the final drawing reads without narration.
- **Clay stop motion.** In [Hello, spring!](../examples/clay-bloom.mjs) the model advances at `holdFps: 8`. Add pieces with instantaneous opacity changes, then use a short `offset` move to settle them into place. Export at 24 fps for three frames per pose.
- **3D assembly.** In [Inside the lens](../examples/lens-assembly.mjs), all parts share one `model` and rotate together. Separate them along a common axis with individual `offset` tracks. Frame the widest spread and check that each part returns to its seat.

- **Miniature landscape.** [Snow line](../examples/alpine-tram.mjs) moves a gondola through a 3D mountain scene. Derive its X and Y travel from the slope of the cable and keep the hanger on the wire.
- **Toy character.** [Four hops](../examples/pocket-bot.mjs) shares a horizontal track between all parts. Give the feet and the spring-loaded body separate vertical tracks so the feet stay put through the landing.

## 16. Staging a story

Start with the moment the viewer needs to see. Set the positions of the actors and prop at that instant. Then choose what the preceding shot should hide and where the camera should end.

| Shot | Scene | Direction |
| --- | --- | --- |
| Surprise reveal | [A birthday wish](../examples/birthday-cut.mjs) | Use a zero-duration key to cut to the candle. Pull back to include the two guests on their line. |
| Rescue | [Kite rescue](../examples/kite-rescue.mjs) | Follow the kite from the child to the cat. Make the jump peak at the catch and keep the captions on `hud`. |
| Visual joke | [Match point](../examples/net-point.mjs) | Time the paddle and hand to the bounce. Push in on the ball, then return to both reactions. |
| 3D call and response | [Hello, floe!](../examples/snow-hello.mjs) | Give each actor a root bone. Offset the first two bows, then cue both together. |
| 3D performance | [Tempo](../examples/drum-bear.mjs) | Attach the mallet to the forearm. Check the contact frame against the drum skin from the side. |
| Moving camera, still subject | [North Point](../examples/beacon-orbit.mjs) | Keep parts fixed. Sweep `orbit.azimuth`, raise `elevation` and pull away as the platform comes into view. |

## 17. Film and animation techniques

- [Anime portrait](../examples/anime-breeze.mjs) — At 24 fps, set `holdFps: 12` on the hair and blink for a two-frame hold ([held drawings](scene-reference.md#held-drawings)). Give long locks and cloth different pivot points and delays. Keep the camera on continuous time.
- [Editorial caricature](../examples/pepper-pop.mjs) — Exaggerate one feature. Pivot the head and hat together, then give the hat a separate vertical track at the sneeze. Scrub either side of `hit` to check the eye change.
- [Reflective objects](../examples/steel-cradle.mjs) — Combine radial gradients, curved dark shapes, narrow white reflections and a blurred image below the object. This is a stylized studio shot using idealized pendulum motion. The lighting is drawn in SVG.
- [Noir](../examples/noir-crossing.mjs) — Track the background, platform and foreground at different speeds. Put the cut at the instant the post covers the character and shadow. Keep one spot color visible on either side of the cut.

## 18. Online course formats

Choose a format based on the action the learner should take. These are videos. Use the narration cues to leave thinking time before showing a solution.

| Learner action | Starting scene | What to keep in sync |
| --- | --- | --- |
| Explain a formula | [Digital chalkboard](../examples/square-proof.mjs) | Match each colored region to one term. Show both cross terms before simplifying. |
| Predict a change | [Wave lab](../examples/wave-lab.mjs) | Drive the curve, markers, guides and slider with one amplitude track. Keep wavelength fixed. |
| Choose and justify | [Fraction quiz](../examples/fraction-quest.mjs) | Allow time to choose, count the remaining eighths, group by twos and then reveal the equivalent fraction. Update the script and labels together when changing the example. |
| Count hidden objects | [Volume stack](../examples/volume-stack.mjs) | Start overhead, rotate to reveal depth and add the next layer in a different color. Check the answer against the final part count. |

## Choosing
- A visual proof, virtual experiment, quiz or 3D counting activity → 18.
- A close-up in anime, caricature, macro lighting or film noir → 17.
- Multiple actors, changing shots or a perspective orbit → 16.
- A whiteboard lesson, clay animation, toy, 3D landscape or assembly → 15.
- A silhouette fable, pixel animation or visual puzzle → 14.
- A sequence of short lessons or insights → 13.
- An original anime scene, human rig, underwater cartoon, manga page or dialogue → 12.
- Has real photos and a voice → 1 (or 2 if vertical).
- For social feeds, under a minute → 2.
- A friendly character should tell it, no photos needed → 9.
- No photos, strong lines, music → 3.
- One sentence and a source → 4.
- Numbers are the story → 5.
- A formula, a graph or a figure is the subject → 6.
- Screenshots of an app or product → 7.
- "From A to B" → 8.
