# Delivery

## Order of work
`--storyboard` to agree on the plan → `--preview` to build → `--lint` clean → `--frames` (one per scene and one per transition) → fix → **look at the new sheet again** → render → watch once with sound.

| Check | Catches | Does not catch |
| --- | --- | --- |
| `--storyboard` | the plan: which picture goes with which sentence, shot order, camera moves, a shot that says nothing | motion, anything between the drawn moments |
| `--preview` | timing against the voice, pacing, transitions in motion | sound effects (they are mixed only in the render) |
| `--lint` | text off the canvas, overlapping text, text under a focus card, empty stretches over 3 s | bad crops, low contrast, faces under captions, half-transparent overlaps |
| `--frames` | composition, crops, legibility, the look | motion and audio |
| `still:` line after a render (or `--still video.mp4`) | a video that stops moving: the share of frames that barely differ from the frame half a second earlier (limit 18 %) and the still stretches | whether the motion means anything |
| `--listen voice.mp3 --text narration.txt` | a recording that is cut off, garbled or says other words (optional local recognizer, about 1.6 GB; setup in `engine/listen.py`) | tone and stress; names are often misheard, so listen to the words it lists |
| `readingIssues()` in the library | text that leaves the screen before it can be read (15 letters a second + 0.5 s is comfortable, 20 is the limit) | captions that follow the voice; it needs the start and end time of each text |
| watching the MP4 | audio sync, effect levels, music ducking, pacing | - |

**Outputs** land in `./out` of the directory you run from (or `--out`): `<name>.mp4`, `<name>-preview.html`, `<name>-frames.png` plus one `<name>-frame-<t>.jpg` per time, and `<name>.srt` with `--subtitles`. The contact sheet lists frames in the order given, two per row for landscape and four per row for vertical, without time labels: keep your list of times next to it. A frame taken in the middle of a `dip` or `flash` transition is a plain black or white cell; that is the transition, not a failure.

Lint samples every 0.25 s. A value that changes (a counter) can be reported once per sampled value; it is one problem. Text inside a layer that is sliding during a transition is not counted as overflow, and the words of one kinetic or caption block are not counted as overlapping each other.

## Storyboard
`--storyboard` writes `<name>-storyboard.png` and prints the same list as text. A shot starts at a transition or at a camera cut (a keyframe with duration 0), and every sentence inside it gets a panel: shot 2 with three sentences is 2a, 2b, 2c. Each panel shows its time, the words, how the shot begins and what the camera does. It works on a rough scene: placeholders and draft timing are enough.

Read it before anyone else does. Each panel should show what its sentence says, neighbouring panels should differ, and the first and last ones should carry the claim. A `camera` note names moves of the scene camera and of a model's `orbit`. Without one those stay still, but a photo or an element can still move on its own. A change of picture made only with `show` windows does not open a new shot.

## Review loop
Looking at a frame once and calling it good is the usual way a weak shot survives. Work in rounds, five at most:

1. Draw the frames of the shot with `--frames`, the same times every round.
2. Put them next to the reference (the user's picture, video or an approved example). Without a reference, use the brief and the approved storyboard, and say that there was none.
3. Score each from 1 to 10, with one concrete observation per score:

   | Score | Question |
   | --- | --- |
   | Subject | Is it recognisable at a glance, with the right shape and proportions? |
   | Composition | One focal point, nothing cropped or crowded, safe areas free? |
   | Legibility | Can all text be read at phone size, with enough contrast? |
   | Style | Do color, light, line and level of detail match the reference and the other shots? |
   | Story | Does the frame show what the sentence says, without the caption? |

4. Fix the lowest score only, with one change. On a tie take the one that comes first in the table.
5. Draw the frames again. Raise a score only when the picture changed. If another score fell, undo the change and try something else.

Stop when every score is 8 or more, after five rounds, or when two rounds in a row bring no gain. Then report the rounds (lowest score, fix, new score) and what is still below 8. These are your own judgements, not measurements: they order the work and do not replace the user's eye. Motion and sound are outside the loop; check them in the preview and the final video.

## Composition checklist
- Vertical: nothing important in the top 12% or bottom 22%. Turn on the safe-area overlay in the preview (`G`). Raise credits with `creditY`.
- Smallest body text: 22 px landscape, 40 px vertical. Photo credits are exempt: they are drawn small at the bottom right on purpose (`creditSize`, `creditY` to adjust). Headlines on dark photos: display font, white, `shadow: true`, or a `scrim` on the photo.
- One focal point per scene. If a label, a counter and a caption compete, drop one.
- Credits readable but quiet; processed color or artist's impressions are labeled as such.
- Portrait photo → `frame`, not a landscape `photo`. Small or grainy image → `disc` or `frame`, not full-screen.
- No particles over counters or headlines.

## Images and rights
- Public domain, CC0 or CC BY only. No share-alike (SA), no "found on the web". Read the license from the source record on the day you download.
- Keep a `credits.json` (or a comment block) next to the images: file, source URL, author, license, date.
- The on-screen credit names the source. If the image is not the thing itself (a stand-in, a reconstruction, false color), the credit says so.
- No invented maps, documents, signatures or inscriptions.

## Size and platforms
- Output is H.264 + AAC, 30 fps by default (`--fps`), `yuv420p`, fast-start. Width and height must be even.
- Photo-heavy videos get large. If the file exceeds `--max-mb` (default 9.5) the engine re-encodes once more tightly; if it is still over, it prints a warning and `run()` returns `overLimit: true`. Shorten the video, slow the motion or reduce grain to get under a hard limit.
- `bloom`, `chroma`, `dissolve` and `glitch` raise render time per frame. `--workers 4` cuts total time by half or more.

## Reproducibility
- The same scene, narration and machine give the same SVG for every frame. Photos that spin or bend (`spin`, `depth`) can differ by a few pixel values between runs; this is the browser's rasterizer, not the scene.
- The body font is the system font (San Francisco on macOS, `system-ui` elsewhere), so text widths differ across operating systems. Display, hand, poster, geometric, mono and sans fonts are bundled and identical everywhere. For identical output on every machine, set `font` from `kit.font` on every text element.
- `compat` pins behavior for older scenes: `1.1` keeps the original drawing, `1.3` makes `dyn` pure. The CLI uses 1.3 for new scenes.

## Troubleshooting
| Message | Cause and fix |
| --- | --- |
| `not in the narration: "…"` | the phrase passed to `T` is not in the text; copy it from the narration exactly |
| `no word timing for: "…"` | `T.w` needs word times; give `--words`, or use `T` |
| `unknown transition: "…" (available: …)` | a misspelled name; the message lists the valid ones |
| `photo "id" (element 3): image file not found` | `src` is relative to the scene file |
| `Chrome not found` | install Chrome or Edge, or set `MK_CHROME` to the executable |
| `ffmpeg video encoding failed` | read the ffmpeg line above it: usually an unreadable audio file |
| `parallel capture is off` | the scene uses `dyn` with `compat` below 1.3; it renders on one page |
| lint reports `overflow` for text you want cut off | move it fully off-canvas or inside the frame; partial overflow is always reported |

Set `MK_DEBUG=1` for a stack trace.
