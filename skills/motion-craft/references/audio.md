# Audio

The audio track is narration + optional music + optional sound effects, mixed by ffmpeg. With none of the extras, the narration passes through untouched.

## Sound effects
Thirteen effects are synthesized by ffmpeg; no audio files ship with the skill: `whoosh, swish, impact, pop, tick, ding, glitch, riser, shimmer, thud, air, shutter, type`.

- `sfx: true` in the `build` result gives every transition its own sound (calm transitions stay silent).
- One transition: `transitions[].sfx: "impact"` (plays even without the global `sfx: true`), or `false` to silence it.
- One element: `sfx: "pop"` (when it appears) or `{ name, at, gain }`.
- Free placement: `sounds: [{ at, name }]`, or your own file `{ at, src, gain }`.

Effects with a build-up (`whoosh`, `riser`) start early so their peak lands on the cut. Keep effects under the voice: one or two per scene at most.

## Music
```js
export const music = { src: "audio/track.mp3", gain: 0.2, start: 0, duck: true, fadeIn: 0.6, fadeOut: 1.4 };
```
or `--music track.mp3`. The music is lowered while the narration speaks (`duck: false` turns that off, a number sets the ratio), loops if it is shorter than the video and fades out at the end. Use only music you have the right to use, and credit it on screen if the license asks for it.

## Cutting to the beat
Tempo and beat times are computed from the music file (no model). In `build`:
```js
const t2 = kit.beat.snap(T("the second sentence"), 0.3);
```
moves the cut to the nearest beat if one is within 0.3 s, otherwise leaves it. Use the same variable for the transition's `at` and the elements' `show` edges. Also: `kit.beat.beats`, `.bpm`, `.near(t)`, `.between(t0, t1, every)`, and `loop: "beat"` on an element.

The render prints `music: 120 bpm, 39 beats, confidence 0.6`. Below 0.3 the track has no clear pulse: do not snap to it. Without music `snap` returns the time unchanged, so a scene works with and without a track.

## Subtitles
- `--subtitles` writes `<name>.srt` next to the video: short chunks when word times exist, sentences otherwise. From code: `srtOf(timing)`, `vttOf(timing)`, `subtitleCues(timing)`.
- `--words subs.srt` (or `.vtt`) derives approximate word times from an existing subtitle file, spreading each cue over its words by length. Good enough for `caption` looks, `kinetic` with `sync` and `T.w`. Real word alignment from the TTS is better when available.

## Narration timing, in order of quality
1. Word times `[[word, start, end]]`: exact; enables word-level captions and `T.w`.
2. Audio only: sentence starts are found from the silences in the recording.
3. Text only: about 17 characters per second, marked as draft; the video is silent. Use it to lay out the scene before the voice exists.
