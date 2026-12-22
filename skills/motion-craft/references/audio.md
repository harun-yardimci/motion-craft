# Audio

The audio track is narration + optional music + optional sound effects, mixed by ffmpeg. With none of the extras, the narration passes through untouched.

## Sound effects
FFmpeg synthesizes sixteen effects from code. Choose from `whoosh, swish, impact, pop, tick, ding, glitch, riser, shimmer, thud, air, shutter, type, step, lowDrum, highDrum`.

The [3D action examples](scene-reference.md#walking-running-and-reaching) use `step` on each footfall. The `lowDrum` and `highDrum` effects use decaying tones with fundamentals of 165 Hz and 330 Hz. In [Two Drums, Two Pitches](../examples/pitch-pals.mjs), each impact uses the same time as the hand reaching the drumhead.

- `sfx: true` in the `build` result gives every transition its own sound (calm transitions stay silent).
- One transition: `transitions[].sfx: "impact"` (plays even without the global `sfx: true`), or `false` to silence it.
- One element: `sfx: "pop"` (when it appears) or `{ name, at, gain }`.
- Free placement: `sounds: [{ at, name }]`, or your own file `{ at, src, gain }`.

Effects with a build-up (`whoosh`, `riser`) start early so their peak lands on the cut. Keep effects under the voice. Use a lower gain for repeated cues such as footsteps.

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

## Voice-over
No recording yet? Let a voice speak the text:

```bash
node scripts/motion.mjs scene.mjs --voice say:Samantha          # macOS system voice: free, offline (Turkish: say:Yelda)
node scripts/motion.mjs scene.mjs --voice openai:alloy          # needs OPENAI_API_KEY
node scripts/motion.mjs scene.mjs --voice elevenlabs:<voice id> # needs ELEVENLABS_API_KEY; returns exact word times
```

or `export const narration = { text, voice: "say:Samantha" }` in the scene. The recording goes to `<out>/<name>.voice.m4a` with its word times in `<name>.voice.json`, and every mode (preview, lint, frames, render) uses it. It is made once: the same text, voice and `--rate` (words per minute) are not spoken again, so iterating is fast. Change a word and it is spoken anew. `say -v '?'` lists the system voices; the newer "Premium" and "Enhanced" voices (System Settings → Accessibility → Spoken Content) sound far better than the defaults. The OpenAI and ElevenLabs paths send the narration text to that service; they were not tested in this release.

A system voice is a draft voice. For a published video, record a person or use a service voice, then pass the file with `--audio`.

## Word times from a recording
With `--audio` and no `--words`, the CLI finds word times in the recording itself: the pauses in the audio are matched to the breaks in the text (sentence ends strongly, commas weakly), and the words of each phrase share its time by length. Phrase starts land within a few milliseconds of the real ones when the speaker pauses at punctuation; word starts inside a phrase are estimates. That is enough for word-level captions, `kinetic` with `sync` and `T.w`. An aligner's word list (Whisper, the TTS service) is exact: pass it with `--words` when you have one.

## Narration timing, in order of quality
1. Word times `[[word, start, end]]`: exact; enables word-level captions and `T.w`.
2. Audio only: phrase starts from the pauses, word times estimated inside each phrase (above).
3. Text only: about 17 characters per second, marked as draft; the video is silent (it still carries a silent audio track). Use it to lay out the scene before the voice exists, or add `--voice`.

## Dialogue and lip sync

Export `dialogue` for a conversation. Use `narration` for a single voice-over. Keep the two workflows separate. See [Bubble School](../examples/bubble-school.mjs) and [Crew Check](../examples/orbit-roll-call.mjs).

- **Cast.** Each speaker ID maps to a profile with `kind`, `voice` and optional `speed` (multiplier), `pitch` (semitones), `gain` and default `emotion`. The same provider names work as with `--voice`. Only `--dub` requests voices or reads takes. A hosted voice sends that turn's text to the chosen provider. The local examples use `say` on macOS. Use recorded takes or a configured provider elsewhere.
- **Turns.** Each entry has `speaker`, `text` and optionally `pause` in seconds after the line. The default gap is 0.25 seconds. Set `dialogue.gap` to change it. Write reactions against `T.turns[i].start` and `.end`, even when two lines are identical. Playback is sequential. Subtitles follow the retimed words.
- **Listeners.** On a turn, use `reactions: {uma:"curious", pip:"happy"}` to give each silent character a different expression and gesture. Use other cast IDs and the same emotion names as for speakers. Reactions start with the line and last until the next line begins, including any pause. On the last line they end with the speaker. Only the speaker receives voice audio and lip sync. See [First Beat](../examples/first-beat.mjs) for three characters sharing a stage.
- **Performance.** Choose `neutral`, `calm`, `curious`, `excited`, `surprised`, `happy`, `sad` or `angry`. Each preset adjusts the speed, pitch, gain and pose. Final speed must be 0.5–2, pitch −12 to 12 semitones and gain 0–4. A turn's `pose` overrides its preset. A pose track on a mascot overrides automatic gestures. For a specific acting performance supply a recorded take.
- **Binding.** Set `speaker` on a mascot to inherit its kind, pose changes and mouth track. Only that character's turns open its mouth. The CLI caches each synthesized take, mixes a dialogue WAV and uses the same timings for animation and captions. For programmatic rendering, pass both `timing` and `audio` from `await prepareDialogue(spec.dialogue, {dub:true, specPath, name, outDir, lang})` to `run`.
- **3D dialogue.** Use [`kit.stage3D`](scene-reference.md#talking-3d-characters) with actor IDs matching the cast. The rig uses the speaker’s visemes for lip width and jaw opening and each listener’s reactions for facial expressions and gestures. Set cuts and camera moves relative to the turn times.
- **Ambience.** Return `ambience: "ocean"` or `ambience: {name:"forest", gain:0.1}` alongside `scene`. Rain, ocean, forest and spacecraft beds use generated noise or oscillators. Use the lowercase names `rain`, `ocean`, `forest` and `spacecraft`. The bed fades in and out in the MP4 mix. HTML previews play dialogue and music. Render the MP4 to hear the final ambience and effects.

### Timing a question and its answer

Give the question a `pause` in seconds, then reveal the next step at the answering turn’s `start`. Replacing a voice or recording will move that cue with the performance. In [The Mystery Box](../examples/balance-box.mjs), three pairs of weights lift during one answer. In [Garden Border](../examples/garden-border.mjs), the final tiles light up only after the second thinking pause. For a continuous demonstration, use the interval between cues to drive the diagram, as in [Shadow Lab](../examples/shadow-lab.mjs) and [Day and Night](../examples/midnight-spin.mjs).

### Phonemes

Use an aligned track for precise mouth timing. The example below gives one turn in `dialogue.turns`. Times are seconds relative to the source recording, before speed changes. The recording path is relative to the scene. A turn with `audio` bypasses synthesis.

```js
{
  speaker: "pip", text: "Moon.", audio: "takes/moon.wav",
  words: [["Moon", 0.1, 0.7]],
  phonemes: [["M", 0.1, 0.24], ["UW", 0.24, 0.57], ["N", 0.57, 0.7]],
}
```

Use ARPAbet symbols with optional stress digits. M, B and P close the lips, UW rounds them and IY stretches them. The engine blends adjacent shapes and keeps pauses silent. Aligned turn data is read during dubbing. Without it, the engine estimates phone durations within each word. Set `dialogue.pronunciations = {moon:"M UW N"}` to override the small English spelling rules. For other languages supply aligned phonemes. These estimates do not analyze individual sounds in the waveform.

A single narrator can use `{type:"mascot", kind:"human", speech:"phonemes"}` with word times, or supply `phonemes` directly on the mascot in **scene seconds**. Existing `talk` ranges and the human `speech:"vowels"` mode remain available.
