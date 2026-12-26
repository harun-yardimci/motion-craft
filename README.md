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

**Motion Craft** is an [agent skill](https://docs.claude.com/en/docs/claude-code/skills) that makes short videos from a script. Give your coding agent a script, an optional voice-over and any photos or screenshots you want to use. It writes a small scene file, checks the frames and renders an MP4. Titles, captions, charts and character gestures can all follow the narration. The [cartoons, comics and idea cards](#cartoons-comics-and-idea-cards) are drawn entirely in code.

| You say | You get |
| --- | --- |
| *"Turn this script and voice-over into a 40-second explainer."* | A narrated video built on your photos, cut on the sentences of the voice |
| *"Make a vertical short with word-by-word captions."* | A 9:16 video with a hook headline and captions that highlight the spoken word |
| *"Quote card, 8 seconds, newspaper style."* | A typographic card that fits any sentence, with the key word marked |
| *"Explain these four numbers."* | A chart that fills in as the voice names each value, with a pen circling the one that matters |
| *"Show the stock's day, up on the news and down on the rumor."* | A price whose digits roll, green or red with the change, a small line of the day and a ticker tape |
| *"Solve 2x + 3 = 11 step by step."* | A typeset equation that turns into the next line as the voice explains each step, checked on a number line |
| *"Give a tour of this landing page screenshot."* | A camera that zooms into the headline, moves to the next region, scrolls down and outlines what the voice is talking about |
| *"A little character explains it, in a vertical reel."* | A code-drawn mascot that changes pose on each sentence, talks with the voice and types what it says in a speech bubble |
| *"Make a retro cartoon title sequence."* | A [jointed cat](#cartoons-comics-and-idea-cards) walks to the beat and jumps when the title is complete |
| *"Tell the joke as a manga page."* | A clock jumps from midnight to morning, then a reaction shot fills the last panel |
| *"Give me three Deepstash-style idea cards."* | A vertical deck with one idea per card, animated artwork and a concrete action at the end |
| *"Use my own character. Here are its poses."* | Your pictures, one per pose: it hops from pose to pose, sways gently while it talks and can have a speech bubble |
| *"One picture per sentence, like a storybook."* | Full-screen pictures that crossfade under a slow camera, the words on a soft shade, a credit on each |
| *"Before and after, then a timeline, then a top 3."* | A divider that sweeps across to reveal the after; steps that arrive on their words; a countdown |
| *"End the app promo on a download button."* | The app screen in a phone, feature chips flying in, then the icon, name and a pulsing button |
| *"How does DNS work? Draw it."* | Boxes and arrows that draw themselves, a question that travels from server to server and the answer coming back |
| *"Show the refactor, then the terminal."* | Code typed in and morphing into its next version token by token; commands typed at a prompt with their output |
| *"Pull this app screen apart and name the parts."* | The screenshot tilts and lifts into layers, each one labelled as the voice names it |
| *"Put the 99 candidates through four tests."* | A crowd that falls through gates: the ones that fail pile up at the sides, the rest land in a tray, every count exact |
| *"Show what is inside it."* | Two pictures of the same thing lined up, the inside revealed by a scanning line or a travelling lens |
| *"End by asking for a comment."* | A comment field in which the word is typed and sent |
| *"Walk through these app screens."* | A finger taps, a card grows into the next screen, a sheet rises, tabs change |
| *"The second cut is late and the title is too long."* | The same video, fixed and re-rendered in seconds |

No recording? `--voice say:Samantha` speaks the text with a system voice (or an OpenAI or ElevenLabs voice), and captions follow it word by word.

There is **no image or video model** behind it. A scene is a JavaScript file in which every frame is a pure function of time, drawn as SVG, captured with the Chrome you already have and encoded with FFmpeg. Change a word, a color or a joint angle and render again. Photos and footage come from your files. Optional text-to-speech uses the voice provider you select.

**Companion skills:** [interface-craft](https://github.com/harun-yardimci/interface-craft) reviews and improves interfaces, [performance-craft](https://github.com/harun-yardimci/performance-craft) measures and fixes speed. The three are built the same way.

---

## Contents

- [One video, start to finish](#one-video-start-to-finish): a real run, from the request to the report
- [What it makes](#what-it-makes)
  - [Talking characters and ambient sound](#talking-characters-and-ambient-sound)
    - [Walking, running and passing objects in 3D](#walking-running-and-passing-objects-in-3d)
    - [3D dialogue and camera angles](#3d-dialogue-and-camera-angles)
  - [Film and animation techniques](#film-and-animation-techniques)
  - [Online course formats](#online-course-formats)
  - [Lessons and worked problems](#lessons-and-worked-problems)
  - [Science and geometry](#science-and-geometry)
  - [History, geography and astronomy](#history-geography-and-astronomy)
  - [Cartoons, comics and idea cards](#cartoons-comics-and-idea-cards)
  - [Shadow theatre, pixel art and a puzzle](#shadow-theatre-pixel-art-and-a-puzzle)
  - [Character stories and moving cameras](#character-stories-and-moving-cameras)
  - [Walk cycles, dialogue and shared props](#walk-cycles-dialogue-and-shared-props)
  - [Human rigs, whiteboard and stop motion](#human-rigs-whiteboard-and-stop-motion)
  - [3D explainers](#3d-explainers)
  - [Product stories](#product-stories)
- [The toolbox](#the-toolbox): every element, motion, transition, look, theme and sound
- [How the agent checks its work](#how-the-agent-checks-its-work)
- [What it will not do](#what-it-will-not-do)
- [Install](#install)
- [Usage](#usage)
- [The CLI](#the-cli)
- [Repository layout](#repository-layout)
- [Credits and license](#credits-and-license)

---

## One video, start to finish

How the agent turns a request into a video, with the real files and outputs of one run ([`data-story.mjs`](skills/motion-craft/examples/data-story.mjs)).

**1. You ask.**

> *"Make a short chart video: water boils at 100 °C at sea level, 95 in Denver, 88 in La Paz and 71 on Everest. Circle the Everest value and end on why cooking takes longer up high."*

**2. The agent writes the narration and a scene file.** Every moment is a sentence of the narration, not a number of seconds (abridged; `data` is the four values):

```js
export const theme = "calm";
export const narration = { text:
  "Water does not always boil at one hundred degrees. In Denver, a mile up, it boils at ninety-five. " +
  "On the summit of Everest it boils at only seventy-one. That is why food takes longer to cook in the mountains." };

export function build(T, kit) {
  const { C, font } = kit;
  const t2 = T("In Denver"), t3 = T("On the summit"), t4 = T("That is why");   // sentence starts
  return { scene: [
    { type: "kinetic", text: "Where does water boil?", x: 80, y: 100, size: 62,
      font: font.display, keys: ["boil"], marker: true, show: [0, 1e9] },
    { type: "bars", x: 330, y: 230, w: 620, h: 330, dir: "right", suffix: " °C", data,
      at: t2 - (t3 - t2) / 2, step: (t3 - t2) / 2, show: [0, 1e9] },       // a bar per place, as it is named
    { type: "counter", from: 100, to: 71, count: [t3, t3 + 1.4], suffix: " °C",
      x: 1100, y: 250, size: 64, show: [t3, 1e9] },
    { type: "mark", kind: "circle", x: 712, y: 498, w: 116, h: 44, color: C.red,
      pen: true, at: t3 + 1.6, show: [t3 + 1.6, 1e9] },                    // a pen circles 71 °C
    { type: "write", text: "longer cooking up high", x: 660, y: 640, size: 38, color: C.red,
      write: [t4 + 0.3, 1.8], show: [t4 + 0.3, 1e9] },                      // handwritten, letter by letter
  ] };
}
```

When the real voice-over arrives, `T("On the summit")` moves to wherever the speaker says it, and so does everything tied to it.

**3. It previews, lints and looks.** The first draft did not pass:

```text
$ node scripts/motion.mjs data-story.mjs --lint
  10.50 s  overflow: "longer cooking up high"
LINT: 1 issue(s)
```

The handwritten note ran off the right edge. Lint cannot see everything, so the agent also looks at a contact sheet: there the circle missed the 71 °C label. It moved the note under the chart and the circle 23 px left and 11 px down, linted again (`LINT: clean`) and looked again:

![Four frames of the data story: the first bar; three bars as places are named; a pen circling 71 °C while the counter shows 71 °C; the handwritten note under the chart](assets/data-story.jpg)

**4. It renders and reports.** `--workers 4` renders on four browser pages at once. What it tells you:

> **Rendered** `out/data-story.mp4`: 14.8 s, 1280×720, 0.2 MB, draft timing (no voice-over yet).
> **Checked:** lint clean; contact sheet at 2.6, 5.4, 8.4 and 12.4 s. After the first sheet I moved the circle 23 px left (it missed the value) and brought the handwritten note inside the frame.
> **Not checked:** nobody has watched it with sound.
> **Sources:** no photos used. Values are approximate and labeled so on screen.
> **Next:** give me the recording and its word times and every cut will follow the voice.

---

## What it makes

Every preview below comes from an [example scene](skills/motion-craft/examples). Run `sh assets/build.sh` for the silent gallery and `sh assets/build.sh voices` for the voiced examples on macOS.

### Talking characters and ambient sound

Open a poster to watch the **MP4 with sound**. The scenes use local macOS voices, hand-coded character rigs and synthesized ambience. Each source file includes the cast and dialogue.

#### Walking, running and passing objects in 3D

Open a poster to hear the dialogue and effects. Each scene uses the same [walking and reaching controls](skills/motion-craft/references/scene-reference.md#walking-running-and-reaching). The characters plant their feet, turn, swing their arms and reach for moving objects. Footsteps follow the landings.

| [Moon Mail · Play with sound](assets/moon-mail.mp4) | [The Runaway Ball · Play with sound](assets/park-pass.mp4) |
| --- | --- |
| [![Pip delivers a glowing parcel to Sol on a dark runway](assets/moon-mail.jpg)](assets/moon-mail.mp4) | [![Nia sends a yellow ball through the air to Gus](assets/park-pass.jpg)](assets/park-pass.mp4) |
| [Space story source](skills/motion-craft/examples/moon-mail.mjs) · A rabbit races to the moon port. A robot takes the parcel by its other handle and lights the runway for a lander. | [Park story source](skills/motion-craft/examples/park-pass.mjs) · Chase a rolling ball, kick it over the grass and catch it with two paws. The catch brings two new teammates together. |
| **[Push and Coast · Play with sound](assets/coast-cart.mp4)** | **[Two Drums, Two Pitches · Play with sound](assets/pitch-pals.mp4)** |
| [![Zoe walks with both hands on a cart while Max waits at the other end](assets/coast-cart.jpg)](assets/coast-cart.mp4) | [![Ray and Bea play two drums an octave apart](assets/pitch-pals.jpg)](assets/pitch-pals.mp4) |
| [Physics lesson source](skills/motion-craft/examples/coast-cart.mjs) · Watch the striped wheels after Zoe lets go. The cart coasts, slows down and stops before Max pushes it back. | [Music lesson source](skills/motion-craft/examples/pitch-pals.mjs) · Hear 165 Hz and 330 Hz separately, then together. The same cues drive each hand strike and its synthesized note. |
| **[Island Steps · Play with sound](assets/island-steps.mp4)** | **[Relay Clock · Play with sound](assets/relay-clock.mp4)** |
| [![Ivy crosses the numbered stepping stones with a robot guide](assets/island-steps.jpg)](assets/island-steps.mp4) | [![Kai runs toward Mia with a gold relay baton](assets/relay-clock.jpg)](assets/relay-clock.mp4) |
| [Number line problem source](skills/motion-craft/examples/island-steps.mjs) · Predict the landing spot. Walk four spaces right, turn back two and check the answer with a high five. | [Elapsed time problem source](skills/motion-craft/examples/relay-clock.mjs) · Time two runners and watch the baton change hands. Add the two split times during the thinking pause. |

To render all six English videos and posters on macOS, run `sh assets/build.sh action3d`. For one scene, try the following commands from the repository root.

```sh
node skills/motion-craft/scripts/motion.mjs skills/motion-craft/examples/relay-clock.mjs --dub --fps 24 --subtitles
node skills/motion-craft/scripts/motion.mjs skills/motion-craft/examples/park-pass.mjs --dub --frames 2.2,5.8,6.2,7.1
```

#### 3D dialogue and camera angles

These six English shorts share a [3D stage](skills/motion-craft/references/scene-reference.md#talking-3d-characters). The characters, sets and props are WebGL geometry built in JavaScript. Every scene has a cast, a script and a camera plan. Change a voice and the cuts follow the new line timings.

| [The Firefly Trail · Play with sound](assets/firefly-trail.mp4) | [A Stowaway in Bay Seven · Play with sound](assets/cargo-chirp.mp4) |
| --- | --- |
| [![A bear and a rabbit follow lights through a forest campsite](assets/firefly-trail.jpg)](assets/firefly-trail.mp4) | [![A robot and a child welcome a tiny passenger in the cargo bay](assets/cargo-chirp.jpg)](assets/cargo-chirp.mp4) |
| [Forest story source](skills/motion-craft/examples/firefly-trail.mjs) · Moss and Rue lose their light. The camera cuts between their faces, then follows the fireflies toward camp. | [Three-voice story source](skills/motion-craft/examples/cargo-chirp.mjs) · A rock sneezes. A reverse angle reveals an egg, and a third voice joins the crew. |
| **[Do Magnets Always Attract? · Play with sound](assets/magnet-turn.mp4)** | **[Inside a Seed · Play with sound](assets/seed-window.mp4)** |
| [![Two magnets with red ends facing each other on Ada and Ben’s table](assets/magnet-turn.jpg)](assets/magnet-turn.mp4) | [![A rabbit and a teacher inspect roots and leaves through the side of a planter](assets/seed-window.jpg)](assets/seed-window.mp4) |
| [Physics lesson source](skills/motion-craft/examples/magnet-turn.mjs) · Watch the red poles repel. An overhead shot shows one magnet turn through 180 degrees before the pair snaps together. | [Plant lesson source](skills/motion-craft/examples/seed-window.mjs) · Follow a root below the soil, tilt up with the shoot and move in for the leaves unfolding. |
| **[Hidden Cubes · Play with sound](assets/hidden-cubes.mp4)** | **[Token Odds · Play with sound](assets/token-odds.mp4)** |
| [![A child and a robot separate two layers of a stack of cubes](assets/hidden-cubes.jpg)](assets/hidden-cubes.mp4) | [![Two friends count red and blue tokens on a tray](assets/token-odds.jpg)](assets/token-odds.mp4) |
| [Volume problem source](skills/motion-craft/examples/hidden-cubes.mjs) · How many cubes are in the stack, including the ones hidden behind the front row? Count a layer from above, then multiply by the number of layers. | [Probability problem source](skills/motion-craft/examples/token-odds.mjs) · A red token leaves the tray. Use the pause to predict how the chance of drawing blue changes. |

On macOS, run `sh assets/build.sh dialogue3d` to regenerate these six MP4s and posters. To change the cast or camera, open a source file and edit `dialogue.cast`, `actors` or `shots`. The [stage recipe](skills/motion-craft/references/scene-reference.md#talking-3d-characters) includes a two-speaker example.

#### Stories, lessons and worked problems

Watch the listener as well as the speaker. A friend can raise an eyebrow, think through a problem or celebrate while someone else is talking. Each poster opens a video. The source links lead to standalone JavaScript scenes.

| [Harbor Light · Play with sound](assets/harbor-light.mp4) | [First Beat · Play with sound](assets/first-beat.mp4) |
| --- | --- |
| [![Bea and Kit watch a boat turn away from the rocks as the beacon lights up](assets/harbor-light.jpg)](assets/harbor-light.mp4) | [![A lion, a bear and an alien play a wood block, drum and bell on stage](assets/first-beat.jpg)](assets/first-beat.mp4) |
| [Story source](skills/motion-craft/examples/harbor-light.mjs) · The lighthouse goes dark. Watch Bea and Kit follow a boat with their eyes as they find a way to bring it home. | [Musical story source](skills/motion-craft/examples/first-beat.mjs) · Uma has stage fright. Her friends leave room for a drum in their rhythm. Each tap cues a hand movement, a note and a sound. |
| **[Shadow Lab · Play with sound](assets/shadow-lab.mp4)** | **[Day and Night · Play with sound](assets/midnight-spin.mp4)** |
| [![Two rays pass the edges of a block and mark its shadow on a screen](assets/shadow-lab.jpg)](assets/shadow-lab.mp4) | [![An alien and a teacher track a town on the dark side of a rotating Earth](assets/midnight-spin.jpg)](assets/midnight-spin.mp4) |
| [Physics lesson source](skills/motion-craft/examples/shadow-lab.mjs) · Can the same block cast two different shadows? Ivy moves it toward a lamp while Gus traces the light rays. | [Astronomy lesson source](skills/motion-craft/examples/midnight-spin.mjs) · Follow a red dot from noon through midnight and sunrise. Earth turns beneath a fixed boundary between light and dark. |
| **[The Mystery Box · Play with sound](assets/balance-box.mp4)** | **[Garden Border · Play with sound](assets/garden-border.mp4)** |
| [![A box and three unit weights balance seven weights](assets/balance-box.jpg)](assets/balance-box.mp4) | [![A bear and a lion work out the dimensions of a flower bed inside a tiled border](assets/garden-border.jpg)](assets/garden-border.mp4) |
| [Algebra problem source](skills/motion-craft/examples/balance-box.mjs) · How heavy is the box? Try it during the pause. Nia removes matching weights, then Max checks the answer. | [Geometry problem source](skills/motion-craft/examples/garden-border.mjs) · Fin counts the entire garden. May helps him subtract the flower bed to find how many tiles the path needs. |

#### Short conversations

| [Bubble School · Play with sound](assets/bubble-school.mp4) | [The Forest Mystery · Play with sound](assets/forest-echo.mp4) |
| --- | --- |
| [![An alien asks a striped fish why bubbles rise](assets/bubble-school.jpg)](assets/bubble-school.mp4) | [![A bear and a lion find the acorn that made a noise in the woods](assets/forest-echo.jpg)](assets/forest-echo.mp4) |
| [Ocean science](skills/motion-craft/examples/bubble-school.mjs) · Follow a rising bubble as Nova and Fin discover buoyancy. | [Storytelling](skills/motion-craft/examples/forest-echo.mjs) · A worried question, a startled lion and a falling acorn. Listen for the birds. |
| **[Crew Check · Play with sound](assets/orbit-roll-call.mp4)** | **[Bus Stop 08 · Play with sound](assets/rain-check.mp4)** |
| [![Three differently drawn aliens count their eyes](assets/orbit-roll-call.jpg)](assets/orbit-roll-call.mp4) | [![Two friends spot a blue van across a rainy street](assets/rain-check.jpg)](assets/rain-check.mp4) |
| [Counting](skills/motion-craft/examples/orbit-roll-call.mjs) · Three seeds give one alien rig three faces. Count their eyes before liftoff. | [Human close-up](skills/motion-craft/examples/rain-check.mjs) · Watch the lips close on “bus” and round on “blue” as the rain falls. |

Choose a character by setting `kind` to `alien`, `fish`, `lion` or `bear`. Change the numeric `seed` for a new variation. Keep it fixed to reuse the same design in another shot. A character can also take its kind and voice from the cast.

[![Character sheet with three seeded variations of an alien, fish, lion and bear](assets/creature-casting.jpg)](skills/motion-craft/examples/creature-casting.mjs)

Render the [casting sheet](skills/motion-craft/examples/creature-casting.mjs) with `MC_KIND` set to one species to see twelve variations. Omit the variable to compare all four.

```sh
MC_KIND=alien node skills/motion-craft/scripts/motion.mjs skills/motion-craft/examples/creature-casting.mjs --frames 0.5
```

Use the chosen seeds in a speaking scene. Set `emotion` for the speaker and `reactions` for the listeners. Listeners hold their reactions through the pause. Only the speaker gets lip sync.

```js
export const dialogue = {
  cast: {
    pip: { kind: "alien", voice: "say:Samantha", pitch: 1 },
    sol: { kind: "bear", voice: "say:Daniel", speed: 0.95 },
  },
  turns: [
    { speaker: "pip", text: "What was that?", emotion: "curious", pause: 0.4, reactions: { sol: "surprised" } },
    { speaker: "sol", text: "Just the rain.", emotion: "calm", reactions: { pip: "happy" } },
  ],
};
export function build(T) {
  return { bg: "#D6EFFB", ambience: "rain", scene: [
    { type: "mascot", speaker: "pip", seed: 4, x: 350, y: 610, size: 450 },
    { type: "mascot", speaker: "sol", seed: 8, x: 930, y: 610, size: 450, flip: true },
  ] };
}
```

From the repository root, run the following after installing the engine dependencies.

```sh
# Draft with estimated timing, no voice requests
node skills/motion-craft/scripts/motion.mjs skills/motion-craft/examples/bubble-school.mjs --timing
# Speak both parts and export subtitles on macOS
node skills/motion-craft/scripts/motion.mjs skills/motion-craft/examples/bubble-school.mjs --dub --subtitles
# Rebuild the six stories, lessons and worked problems on macOS
sh assets/build.sh conversations
# Rebuild all twenty-two voiced videos and posters on macOS
sh assets/build.sh voices
```

Use [dialogue and lip sync](skills/motion-craft/references/audio.md#dialogue-and-lip-sync) for recorded takes, other voice providers and precise phoneme timing. Without aligned phonemes, the engine estimates mouth shapes from word times and pronunciations.

### Film and animation techniques

Open a title for the complete scene. The portraits, props, lighting and sets are drawn in JavaScript. Each short tells a story without dialogue.

| [Anime · Lakeside wind](skills/motion-craft/examples/anime-breeze.mjs) | [Caricature · A pinch of pepper](skills/motion-craft/examples/pepper-pop.mjs) |
| --- | --- |
| ![A traveler blinks as petals cross the lake and the wind catches a red scarf](assets/anime-breeze.gif) | ![A chef leans back and sneezes so hard that his hat flies off](assets/pepper-pop.gif) |
| **Animating on twos.** Watch the hair and scarf change every other frame while the camera moves on every frame of the 24 fps video. | **Anticipation and follow-through.** The chef winds up before the sneeze. His hat keeps moving after his head stops. |
| [**Macro lighting · Newton’s cradle**](skills/motion-craft/examples/steel-cradle.mjs) | [**Film noir · Platform 7**](skills/motion-craft/examples/noir-crossing.mjs) |
| ![A row of reflective steel balls passes motion between the two ends](assets/steel-cradle.gif) | ![A foreground pillar sweeps past a rain-soaked platform, leaving only a red suitcase](assets/noir-crossing.gif) |
| **Material study.** Dark bands, a bright rectangular reflection and a warm rim suggest polished metal. Floor reflections move with the pendulums. | **Hidden cut.** A pillar crosses the lens. Look at what changes behind it and what stays in the same place. |

### Online course formats

These silent videos use English narration scripts and estimated timing. The controls and answers follow the script. Pause the video to make a prediction before the reveal.

| [Digital chalkboard · A square in four pieces](skills/motion-craft/examples/square-proof.mjs) | [Virtual lab · Amplitude](skills/motion-craft/examples/wave-lab.mjs) |
| --- | --- |
| ![A square splits into two smaller squares and two rectangles to explain the middle term of a binomial square](assets/square-proof.gif) | ![A moving waveform doubles in height while two marked crests remain the same distance apart](assets/wave-lab.gif) |
| **Visual proof.** Point to each yellow rectangle as the two copies of *ab* combine into *2ab*. | **Change one variable.** Compare the crest markers as the animated amplitude control moves from 1 to 2 metres. |
| [**Mini quiz · How much pizza remains?**](skills/motion-craft/examples/fraction-quest.mjs) | [**3D manipulatives · Building a prism**](skills/motion-craft/examples/volume-stack.mjs) |
| ![Six pizza slices form three pairs and the correct choice lights up](assets/fraction-quest.gif) | ![The camera orbits a blue layer of twelve cubes as twelve orange cubes settle on top](assets/volume-stack.gif) |
| **Predict, count, regroup.** Pick an answer. Pair the six remaining eighths to see why they make three quarters. | **Build a solid.** Count a row from above, multiply by the number of rows, then watch a second layer land. |

Run `sh assets/build.sh cinema` to regenerate these eight GIFs and the 1280×720 MP4s in `out/templates/`. See the [style recipes](skills/motion-craft/references/styles.md#17-film-and-animation-techniques) for timing and adaptation tips.

### Lessons and worked problems

Choose a question to teach. Each title opens a self-contained JavaScript scene with an English narration script. The previews are silent and use estimated speech timing.

| [Board lesson](skills/motion-craft/examples/algebra-board.mjs) | [Fraction strips](skills/motion-craft/examples/fraction-fold.mjs) |
| --- | --- |
| ![A teacher solves 2(x + 3) = 14 and checks x = 4 on a green board](assets/algebra-board.gif) | ![A half becomes two quarters, then three colored pieces slide into a common strip](assets/fraction-fold.gif) |
| Keep each equation beside the operation that produced it. Substitute the answer into the original problem. | Cut a half into quarters without changing its length. Move the pieces to show why the sum is three quarters. |
| **[Multiple choice](skills/motion-craft/examples/percent-quiz.mjs)** | **[Graph a system](skills/motion-craft/examples/line-meeting.mjs)** |
| ![Four choices for an $80 backpack at 25 percent off, followed by the discount and sale price](assets/percent-quiz.gif) | ![Two points follow y = 2x and y = 6 − x to their intersection at (2, 4)](assets/line-meeting.gif) |
| Give learners a moment to pick an answer. Show why 20 dollars is the saving and 60 dollars is the price. | Trace each line, set the two expressions equal and read both coordinates from the axes. |
| **[Grouped columns](skills/motion-craft/examples/club-chart.mjs)** | **[Mean and median](skills/motion-craft/examples/mean-median.mjs)** |
| ![Three classes compare September and October book counts on the same scale](assets/club-chart.gif) | ![Five ordered dots show the mean shifting from four to six while the median stays at four](assets/mean-median.gif) |
| Who read the most in October? Who improved the most? The same fictional reading log gives two different answers. | Replace 6 with 16. Compare the moving average marker with the fixed middle value on one number line. |
| **[A story problem](skills/motion-craft/examples/bus-count.mjs)** | **[Reading comprehension](skills/motion-craft/examples/seed-story.mjs)** |
| ![Passengers board and leave a yellow bus, then the five remaining passengers are counted](assets/bus-count.gif) | ![Pip plants a seed, rain falls, a flower blooms and the missing event is replayed](assets/seed-story.gif) |
| Translate each stop into an operation. Count the faces in the windows to check the result. | Hide one event in a four-part story. Let the viewer recall what happened before the sprout appeared, then replay that moment. |

To adapt a lesson, change the values and the spoken example together. [The teaching notes](skills/motion-craft/references/math.md#teaching-patterns) explain where the answer comes from and when to reveal it. To explore an example from the repository root, run

```sh
node skills/motion-craft/scripts/motion.mjs skills/motion-craft/examples/percent-quiz.mjs --preview
```

Run `sh assets/build.sh lessons` to rebuild the eight GIFs and their MP4s in `out/templates/`.

### Science and geometry

Each pair starts with a 3D explanation on the left and a worked problem on the right. Open a title for the full JavaScript scene. Five scenes use the built-in WebGL renderer, including the prism problem. All eight include English narration scripts. The silent previews use estimated timing.

| Concept | Step-by-step solution |
| --- | --- |
| **[Physics · Pendulum](skills/motion-craft/examples/pendulum-energy.mjs)** | **[Free fall](skills/motion-craft/examples/fall-speed.mjs)** |
| ![A swinging pendulum exchanges potential and kinetic energy as the total bar stays full](assets/pendulum-energy.gif) | ![A ball drops five metres beside a derivation of its impact speed](assets/fall-speed.gif) |
| Follow the bob. As its height decreases, the potential energy bar shrinks and the kinetic energy bar grows. | Drop a 2 kg ball from rest. With g = 10 m/s² and no drag, convert 100 J of potential energy into kinetic energy to find 10 m/s. |
| **[Chemistry · Methane](skills/motion-craft/examples/methane-shape.mjs)** | **[Moles from mass](skills/motion-craft/examples/methane-moles.mjs)** |
| ![Four hydrogens form a tetrahedron around carbon, then an arc traces the angle between two bonds](assets/methane-shape.gif) | ![One carbon and four hydrogens beside the steps for finding the number of moles in 32 g](assets/methane-moles.gif) |
| Rotate CH₄ and follow the gold guides to see the tetrahedron. The final arc spans two bonds. | Use the rounded molar masses in the question. Find 12 + 4 × 1 = 16 g/mol, then divide 32 g by 16 g/mol. |
| **[Biology · Base pairs](skills/motion-craft/examples/dna-pairs.mjs)** | **[Base percentages](skills/motion-craft/examples/dna-share.mjs)** |
| ![A double helix rotates as matching colors link A to T and G to C](assets/dna-pairs.gif) | ![One percentage strip splits into 30 percent A, 30 percent T, 20 percent G and 20 percent C](assets/dna-share.gif) |
| Match the colors on each rung to the letter pairs in the key. Count across both strands. | If A accounts for 30% of all bases in double-stranded DNA, find T first. Split the remaining 40% equally between G and C. |
| **[Geometry · Cube net](skills/motion-craft/examples/cube-net.mjs)** | **[Space diagonal](skills/motion-craft/examples/prism-diagonal.mjs)** |
| ![Four sides and a hinged lid fold around a square base](assets/cube-net.gif) | ![A prism turns to show a green base diagonal and a red space diagonal](assets/prism-diagonal.gif) |
| Track the six squares as they fold into a cube. Each has area a², so the surface area is 6a². | Look straight down at the 3 × 4 cm base to find its 5 cm diagonal. Use that length with the 12 cm height to get 13 cm. |

The pendulum and free fall use slow motion for teaching. Use the supplied quantities for calculations. See the [model assumptions and teaching notes](skills/motion-craft/references/math.md#science-and-solid-geometry) to adapt a lesson. Run `sh assets/build.sh science` from the repository root to regenerate the GIFs in `assets/` and the MP4s in `out/templates/`.

### History, geography and astronomy

Each row pairs a short story with a concept and a worked question. Open a title to edit the scene or its English narration. All shapes, diagrams and 3D models are drawn in code.

| Story | Explanation | Worked problem |
| --- | --- | --- |
| **[History · Ece’s date cards](skills/motion-craft/examples/two-dates.mjs)** | **[Reading sources](skills/motion-craft/examples/history-sources.mjs)** | **[Which century?](skills/motion-craft/examples/century-check.mjs)** |
| ![A pupil reorders two calendar cards for 1920 and 1923](assets/two-dates.gif) | ![3D models of a folder and book illustrate two kinds of evidence](assets/history-sources.gif) | ![A timeline locates 1453 between 1401 and 1500](assets/century-check.gif) |
| Put the opening of the Assembly and the proclamation of the Republic in order. | Compare the session record with a later historian’s account. Ask who wrote each and why. | Mark 1453, identify the century and find which side of the midpoint it falls on. |
| **[Geography · A drop’s journey](skills/motion-craft/examples/water-journey.mjs)** | **[Contour lines](skills/motion-craft/examples/contour-hill.mjs)** | **[Find the elevation](skills/motion-craft/examples/contour-steps.mjs)** |
| ![A gold marker moves from the sea to a cloud, down a mountainside and back](assets/water-journey.gif) | ![Six colored layers of a 3D hill separate and rotate into an overhead view](assets/contour-hill.gif) | ![Four intervals between five contour lines locate point A at 200 m](assets/contour-steps.gif) |
| Follow one possible path through evaporation, condensation, rain and runoff. | Compare the two slopes from above. Look for the side with closer contours. | Count the gaps, find the height per interval and climb two intervals to A. |
| **[Astronomy · Voyager 1](skills/motion-craft/examples/voyager-diary.mjs)** | **[Moon phases](skills/motion-craft/examples/moon-cycle.mjs)** | **[Light travel time](skills/motion-craft/examples/sunlight-time.mjs)** |
| ![An animated 3D probe accompanies a timeline from launch to the Pale Blue Dot](assets/voyager-diary.gif) | ![An orbit diagram and a north-up lunar disk change together](assets/moon-cycle.gif) | ![A light pulse moves from the Sun to Earth as a fraction becomes 500 seconds](assets/sunlight-time.gif) |
| Follow a spacecraft from launch through two planetary flybys to a look back at Earth. | Compare the Moon’s position with the illuminated portion seen from Earth. | Divide the rounded distance by the speed of light, then convert seconds to minutes. |

The [teaching notes and sources](skills/motion-craft/references/atlas.md) explain the historical dates, diagrams and calculations. Run `sh assets/build.sh atlas` to regenerate all nine GIFs in `assets/` and silent MP4s in `out/templates/`.

### Cartoons, comics and idea cards

| [Anime short](skills/motion-craft/examples/anime-signal.mjs) | [Retro cartoon](skills/motion-craft/examples/retro-strut.mjs) |
| --- | --- |
| ![A pilot spots a streak of light above a city at dusk and waves back](assets/anime-signal.gif) | ![A cat in gloves steps across a checkerboard floor as the letters of Off Beat bounce in](assets/retro-strut.gif) |
| **The Last Signal** follows a spark across two moving skylines. The pilot looks up on the narrator’s cue. | **Off Beat** takes six steps, one per beat. Change `beat` to retime the feet, arms, notes and title together. |

Both characters use the same [mascot poses and speech timing](skills/motion-craft/references/scene-reference.md#cartoon-rigs-and-comic-panels). Override a single joint with `rig` and let the pose control the rest. Here the right shoulder rises as the pilot looks up.

```js
const spark = T("Then a spark"), reply = T("Someone heard");
const pilot = {
  type: "mascot", kind: "pilot", x: 957, y: 652, size: 553, flip: true,
  pose: [[0, "sad"], [spark, "curious"], [reply, "wave"]],
  rig: {
    head: [[0, 7], [spark, -9, 0.25], [reply, 3, 0.32]],
    armR: [[0, 12], [spark, 64, 0.35], [reply, 94, 0.25]],
  },
};
```

#### A manga page with a punchline

![A cat promises to read one more chapter. A clock jumps from 23:59 to 06:00 and the night skyline gives way to the cat’s startled face.](assets/manga-page.gif)

In [One More Chapter](skills/motion-craft/examples/manga-page.mjs), the reader stays on the left. On the right, speed lines announce the alarm. A close-up replaces the night sky when the narrator reacts. Use a standalone `panel` behind a title or attach it to a mascot to crop the shot.

```js
{ type: "mascot", kind: "cat", x: 822, y: 1054, size: 878,
  panel: { x: 550, y: 308, w: 694, h: 376, effect: "impact" },
  pose: "surprised", rig: { head: -7 }, show: [T("How is it"), 1e9] }
```

#### A short lesson in three cards

<img src="assets/idea-deck.gif" width="26%" align="left" alt="Three vertical cards with rotating rosettes move from a blank page to a practical writing exercise">

> *"Make a Deepstash-style short about getting past a blank page."*

[Start in the Middle](skills/motion-craft/examples/idea-deck.mjs) opens with a familiar problem, offers a different way to look at it and ends with one thing to try. Each card gets a rotating paper rosette and a progress line that fills as the sentence plays.

Edit the `cards` array. One entry supplies the spoken sentence, display text and artwork. Add a fourth entry and the cuts and page count follow.

```js
{ tag: "REFRAME", title: "Start in\nthe middle",
  body: "Which part would you tell a friend about first?",
  voice: "So I started with the part I wanted to tell a friend.",
  color: "#BEADFF", petals: 6 }
```

<br clear="left">

#### A riddle for two speakers

![Four moments in an English riddle. The pilot asks what gets wetter as it dries, the cat guesses a sponge, the pilot reveals a towel and the cat replies.](assets/riddle-duet.jpg)

[The towel riddle](skills/motion-craft/examples/riddle-duet.mjs) uses a single transcript. Each turn names the speaker and gives both characters a pose. Only the speaker’s mouth follows the words. The other character can think, blink or jump in surprise. Supply a recording of the whole exchange for voiced playback.

Preview any one from the repository root, or rebuild just these five examples and their README previews with `sh assets/build.sh templates`. The MP4s go to `out/templates/`.

```sh
node skills/motion-craft/scripts/motion.mjs skills/motion-craft/examples/anime-signal.mjs --preview
```

### Shadow theatre, pixel art and a puzzle

**[The first flight](skills/motion-craft/examples/shadow-wing.mjs)**

![A bird leaves a branch, beats its wings and glides across the setting sun above layers of pine trees](assets/shadow-wing.gif)

Two wings rotate around the same shoulder. The front row of trees moves faster than the distant hills. Change the sentence that cues takeoff to move the wingbeats and the camera together.

**[Little wins](skills/motion-craft/examples/pixel-garden.mjs)**

![A pixel robot jumps for three lights, leaving a pink flower at each landing](assets/pixel-garden.gif)

Each row of the robot is a string of color codes. Edit the sprite like graph paper or move the checkpoints to change where the robot jumps, the flowers open and the score advances.

**[One match](skills/motion-craft/examples/match-puzzle.mjs)**

![A countdown gives the viewer time to move one match and fix an equation before the solution plays](assets/match-puzzle.gif)

Give the viewer a few seconds to solve the puzzle. The moving match has a wooden shaft, a highlight and a painted tip. All three follow the same pivot from the question to the answer.

Run `sh assets/build.sh shorts` to rebuild these three previews and their MP4s.

### Character stories and moving cameras

Watch what the camera reveals. In the birthday scene, the first shot hides two guests. On the island, the entire set stays still while the camera climbs above the lighthouse. Open any title to edit its `build(T, kit)` scene.

| [A birthday wish · surprise reveal](skills/motion-craft/examples/birthday-cut.mjs) | [Kite rescue · tracking shot](skills/motion-craft/examples/kite-rescue.mjs) |
| --- | --- |
| ![A child looks at a birthday candle. The camera pulls back to reveal two friends and falling confetti](assets/birthday-cut.gif) | ![A gust takes a kite up the hill. A cat leaps from a wall, catches the string and flies the kite](assets/kite-rescue.gif) |
| Cut from a worried face to the candle. Pull back on “Surprise!” so the guests arrive together. | Follow the loose string from the child to the cat. The captions stay in place as the camera moves. |
| **[Match point · visual comedy](skills/motion-craft/examples/net-point.mjs)** | **[Hello, floe! · 3D duet](skills/motion-craft/examples/snow-hello.mjs)** |
| ![Two players trade shots until the ball stops on the net. The camera zooms in, then shows both reactions](assets/net-point.gif) | ![Two penguins in knitted caps take turns bowing, lean in together and wave](assets/snow-hello.gif) |
| Tie the hands, paddles and bounce to one beat. Hold the close-up just long enough to see where the ball stopped. | Two rigs share one ice floe. Delay the second bow and move closer when they lean in. |
| **[Tempo · articulated 3D character](skills/motion-craft/examples/drum-bear.mjs)** | **[North Point · camera orbit](skills/motion-craft/examples/beacon-orbit.mjs)** |
| ![A toy panda alternates drum strokes and nods in time while the camera glides past](assets/drum-bear.gif) | ![A camera moves around a fixed coastal diorama and rises from sea level to a bird’s-eye view](assets/beacon-orbit.gif) |
| Each mallet follows its elbow, and each elbow follows a shoulder. Change the beat to conduct the drummer. | Keep every part fixed. Animate the camera’s angle, height and distance to reveal the other side. |

Use `camera` on the scene to pan or zoom across a 2D stage. Use [`orbit` on a 3D model](skills/motion-craft/references/scene-reference.md#3d-joints-and-camera-orbits) for a change of viewpoint. This shot starts low and finishes almost overhead.

```js
const orbit = {
  azimuth: [[0, -45], [0, 120, 6, "inOutSine"]],
  elevation: [[0, 4], [1, 80, 5, "inOutSine"]],
  distance: [[0, 8], [2, 10, 4]],
};
const island = { type: "model", parts, orbit, size: 126, fade: 0 };
```

Run `sh assets/build.sh director` to rebuild these GIFs and the six silent MP4s. The narrated scenes use estimated speech timing until you add a voice track.

### Walk cycles, dialogue and shared props

These six scenes use the same `build(T, kit)` entry point. Each title opens the code behind the animation.

| [Leaf by leaf · storybook walk](skills/motion-craft/examples/park-walk.mjs) | [Night run · sports cartoon](skills/motion-craft/examples/night-run.mjs) |
| --- | --- |
| ![A walker in a mustard coat and red scarf crosses an autumn park](assets/park-walk.gif) | ![A runner accelerates past a moonlit skyline, lifting both feet between strides](assets/night-run.gif) |
| The paths, trees and leaves move at different speeds. The planted foot moves with the path. | A shorter ground contact leaves time for both shoes to lift. Speed up the same track that moves the road. |
| **[Moon radio · English dialogue](skills/motion-craft/examples/radio-pair.mjs)** | **[Pass it on · handoff](skills/motion-craft/examples/relay-star.mjs)** |
| ![Two radio hosts take turns speaking and look up at the moon as English subtitles appear](assets/radio-pair.gif) | ![Two characters meet at the centre, pass a gold star and raise their free hands](assets/relay-star.gif) |
| One transcript drives the subtitles, each speaker’s turn and a listener’s glance. The mouth rounds or widens with the written vowels. | Both palms follow the star at the exchange. Move the contact point to change where their hands meet. |
| **[Snow line · 3D diorama](skills/motion-craft/examples/alpine-tram.mjs)** | **[Four hops · 3D toy](skills/motion-craft/examples/pocket-bot.mjs)** |
| ![A red cable car crosses a lake between snowy mountains as the model turns](assets/alpine-tram.gif) | ![A toy robot with a spinning propeller hops across five coloured keys](assets/pocket-bot.gif) |
| One pair of offset tracks keeps the cabin, hanger and windows together on a sloping cable. | The feet land first. The body compresses and springs back while the propeller keeps turning. |

For a side view, set `gait` on the [human rig](skills/motion-craft/references/scene-reference.md#walking-running-and-reaching). One `stride` cycle is two steps. This character walks across a fixed floor in three seconds.

```js
const size = 400, cycles = 3;
const walker = {
  type: "mascot", kind: "human", gait: "walk", size, y: 620,
  x: [[0, 220], [0, 220 + cycles * size * 0.64, 3, "linear"]],
  rig: { stride: [[0, 0], [0, cycles, 3, "linear"]] },
};
```

For a run, change `"walk"` to `"run"` and use `1.12` in place of `0.64`. For a front view, omit `gait` and try `reachR: [640, 268]` to aim a palm at a prop within arm’s reach.

Run `sh assets/build.sh cast` to regenerate these six GIFs and their silent MP4s. Moon radio uses estimated word times until you supply a recording and timing data.

### Human rigs, whiteboard and stop motion

All six scenes use the same `build(T, kit)` function. The characters, props and sets are drawn in code. Click a title to open its editable scene.

| [Call and response · studio cartoon](skills/motion-craft/examples/studio-duet.mjs) | [Kick push · sports cartoon](skills/motion-craft/examples/street-ollie.mjs) |
| --- | --- |
| ![Two hosts alternate gestures across a spinning record and finish with their hands up](assets/studio-duet.gif) | ![A skater in a blue hoodie crouches, jumps a rail and lands on the board](assets/street-ollie.gif) |
| Give each speaker a `talk` range and cue the hand gestures from the transcript. | The body and board share one jump arc. The knees bend on takeoff and landing while both shoes stay on the deck. |
| **[Eight arms · underwater cartoon](skills/motion-craft/examples/reef-eight.mjs)** | **[Cross the gap · whiteboard](skills/motion-craft/examples/whiteboard-bridge.mjs)** |
| ![An octopus waves eight curling arms among bubbles and coral](assets/reef-eight.gif) | ![A marker draws two cliffs and a bridge, then a ball crosses one plank at a time](assets/whiteboard-bridge.gif) |
| Shift the timing of each curved path a little to send a wave through all eight arms. | Each spoken sentence gets a drawing pass. Change the sentence timing and the marker follows. |
| **[Hello, spring! · clay stop motion](skills/motion-craft/examples/clay-bloom.mjs)** | **[Inside the lens · 3D assembly](skills/motion-craft/examples/lens-assembly.mjs)** |
| ![A clay flower grows from a pot and gains a smile one piece at a time](assets/clay-bloom.gif) | ![A pocket camera turns as the lens separates into rings and slides back together](assets/lens-assembly.gif) |
| `holdFps: 8` holds each model pose for three frames in a 24 fps video. The title keeps its own timing. | Keyframe each part’s `offset` along the lens axis. The rings stay aligned as the camera turns. |

Use the same [human rig](skills/motion-craft/references/scene-reference.md#cartoon-rigs-and-comic-panels) for a presenter and a skater. Change `outfit` from `"studio"` to `"street"` and animate the joints you need.

```js
const skater = {
  type: "mascot", kind: "human", outfit: "street", x: 660, y: 562, size: 382,
  rig: {
    crouch: [[0, 0], [0.55, 1, 0.45], [1, 0, 0.18]],
    lean: [[0, 8], [0.55, 22, 0.45], [1, -7, 0.28]],
    wristL: 28,
  },
};
```

Run `sh assets/build.sh studio` from the repository root to rebuild the six GIFs in `assets/` and the silent MP4s in `out/templates/`. The two narrated scenes use estimated word times until you add a voice track.

### 3D explainers

**[Three ideas on a shelf](skills/motion-craft/examples/flight-shelf.mjs)**

![A silver disc flips, a bullet shape flies in, a propeller spins and all three come to rest on a shelf](assets/flight-shelf.jpg)

Each `model` gets a turn in the foreground. Once it finishes its action it joins the shelf, so viewers can see the whole list at the end. The shapes, lighting and movement are all defined in the scene file.

**[Gravity on a stretched sheet](skills/motion-craft/examples/spacetime-solar.mjs)**

![Two masses bend a grid, a dust cloud spins into a disc, planets form and the camera follows Earth and the Moon](assets/spacetime-solar.jpg)

One `spacetime` element carries the story from a cloud of particles to a close-up of the Moon. Change the camera tilt and the body it follows to move between scales without a cut. The grid and distances are illustrative.

### Product stories

Each vertical short starts with a familiar problem and lets one moving object tell the story. Fieldnote is a fictional app. Treat the numbers and product claims as example copy and verify them before publishing your own version.

**[An interruption](skills/motion-craft/examples/story-focus-cost.mjs)** · A notification knocks down a gauge. A counter shows the cost in minutes before the offline mode appears.

![A focus gauge drops, a time counter replaces it and a green card shows airplane mode](assets/story-focus-cost.jpg)

**[The forgotten chapter](skills/motion-craft/examples/story-forgetting-curve.mjs)** · A falling number becomes a curve. A second line shows how review sessions change the picture.

![A percentage falls and a chart compares a declining curve with a line that jumps at each review](assets/story-forgetting-curve.jpg)

**[Five more minutes](skills/motion-craft/examples/story-scroll-swap.mjs)** · Cards drain out of a feed. A phone takes their place and shows a single short lesson.

![A pile of clips empties into a second tray, then the app and its closing invitation appear](assets/story-scroll-swap.jpg)

Run `sh assets/build.sh stories` to rebuild these five contact sheets.

### 1. Narrated explainers on real photos

> *"Explain Venus in 25 seconds over NASA photos, with music, and cut on the beat."*

![Four frames of a narrated explainer: a title revealed over a photo with a pointer locked to a detail and a lower third; a round object with two fact labels, one circled by hand; a photo under a spotlight; a bar chart with a highlighted word](assets/showcase.jpg)

```js
const t2 = kit.beat.snap(T("Venus hides"), 0.3);           // the cut lands on the nearest beat of the music
{ id: "g", type: "photo", src: "img/sun.jpg", from: [0.5, 0.5, 1.05], to: [0.62, 0.45, 1.35], credit: "NASA/SDO", show: [0, t2] },
{ type: "pin", on: "g", u: 0.745, v: 0.275, lx: 980, ly: 200, text: "active region", show: [1.6, t2] },   // locked to the photo
transitions: [{ at: t2, type: "whip" }]
```

Real things are photographs with a slow push and the credit on screen; drawing is kept for what a photo cannot be. The pointer is locked to a point *in the photo*, so it follows the camera move. Source: [`showcase.mjs`](skills/motion-craft/examples/showcase.mjs).

### 2. Vertical shorts with captions that follow the voice

<p>
  <img src="assets/short.gif" alt="A vertical video: a headline arrives word by word as it is spoken, and a caption at the bottom highlights the current word" width="26%" align="left">
</p>

> *"Make a 9:16 short from this voice-over, with word-by-word captions."*

```js
export const size = [1080, 1920];
{ type: "kinetic", text: "A day on Venus is longer than its year",
  sync: true, maxWidth: 900, maxHeight: 300, keys: ["day", "year"] },
{ type: "caption", look: "box", y: 1560, size: 58 }
```

Each headline word appears when it is spoken (`sync`), the headline shrinks to fit its box (`maxHeight`), and the caption highlights the current word. Everything stays inside the safe area, away from the platform's buttons. Word times come from your text-to-speech or an `.srt`; `--subtitles` writes one for upload. Source: [`short-video.mjs`](skills/motion-craft/examples/short-video.mjs).

<br clear="left">

### 3. Quote cards and kinetic typography

> *"An 8-second quote card, newspaper style, no voice."*

![Four frames of a vertical quote card in the newspaper theme: the words MEASURE TWICE, CUT ONCE arrive one by one in a heavy condensed face, the last word gets a red highlight, a marker underlines the block, and a source line slides in](assets/quote-card.jpg)

```js
export const theme = "newspaper";
{ type: "kinetic", text: "Measure twice,\ncut once.", size: 280, maxWidth: safe.w, maxHeight: 780, keys: ["once"], marker: true, fx: "reveal", upper: true },
{ type: "mark", kind: "underline", pen: "marker", at: 2.6 },
{ type: "lower", title: "Carpenters' proverb", sub: "on checking before you commit", in: "slideRight" }
```

The sentence is wrapped and shrunk until it fits, so any quote can be dropped in. `--duration 8` gives exactly eight seconds; `--theme poster` or `--theme archive` restyles the same card. Source: [`quote-card.mjs`](skills/motion-craft/examples/quote-card.mjs).

### 4. Data stories

> *"Show these four numbers and circle the one that matters."*

The data story above: bars that arrive as each place is named, a counter, a pen that circles a value and a handwritten note. Also available: `plane` with curves and points, `numberline`, `grid`, `arc`, `table`. Source: [`data-story.mjs`](skills/motion-craft/examples/data-story.mjs).

> *"Show the stock's day: up on the results, down on the rumor, back by the close."*

<p align="center">
  <img src="assets/price.gif" alt="A price display: $124.10 rolls up like an odometer to $131.45 in green with an up arrow and +5.9%, slides down to $119.20 in red, and recovers to $126.90, while a small line draws the day's path beside it and a ticker tape of other symbols scrolls underneath" width="80%">
</p>

```js
{ type: "price", prefix: "$", decimals: 2, label: "ACME", spark: { w: 460, h: 170 },
  values: [[0, 124.1], [T("Strong results") + 0.8, 131.45, 2.2], [T("Then a rumor") + 0.9, 119.2, 2.0], [T("By the close") + 0.6, 126.9, 1.8]] },
{ type: "ticker", y: 640, items: [{ label: "GLOBEX", value: 88.12, change: -1.04 }, …] }
```

Digits roll like an odometer, the color and arrow follow the direction, the change shows in points and percent, and a small line draws the price so far. The company and the numbers are made up. Source: [`price-ticker.mjs`](skills/motion-craft/examples/price-ticker.mjs).

### 5. Math explainers

> *"Solve 2x + 3 = 11 step by step and check the answer."*

<p align="center">
  <img src="assets/math.gif" alt="An equation solved step by step: 2x + 3 = 11 becomes 2x + 3 - 3 = 11 - 3, then 2x = 8, then a fraction on both sides, then x = 4. The equals signs stay lined up, shared symbols stay in place and the rest fades in and out" width="70%">
</p>

```js
{ type: "formula", align: "=", size: 96, steps: [
    [0,                    "2x + 3 = 11"],
    [T("take three") + 0.6, "2x + 3 - 3 = 11 - 3"],
    [T("That leaves"),      "2x = 8"],
    [T("Now divide") + 1.1, "\\frac{2x}{2} = \\frac{8}{2}"],
    [T("and x is"),         "x = 4"] ] }
```

Formulas are LaTeX typeset into outlines, identical on every machine. Between steps the symbols both lines share stay or travel to their new places and the rest fade; the equals signs stay lined up. Sources: [`math-equation.mjs`](skills/motion-craft/examples/math-equation.mjs) · reference: [math.md](skills/motion-craft/references/math.md).

> *"Show what a derivative and an integral mean on y = x²."*

![Four frames of a calculus explainer: a parabola with a point riding it, a tangent line and a live slope readout; the point at x = 1 with slope 2.0; the area under the curve sweeping open; the integral formula gaining its value, one third](assets/math-tangent.jpg)

```js
const ride = [[t2, -1.6], [t2 + 0.3, 1.7, t3 - t2 - 0.6, "inOutSine"], [t3, 1, 0.9]];   // the point's x over time
{ type: "plane", xmin: -2, xmax: 2, ymin: -1, ymax: 4, curves: [{ fn: "x * x" }],
  tracers:  [{ fn: "x * x", x: ride, label: "slope" }],
  tangents: [{ fn: "x * x", at: ride }],
  areas:    [{ fn: "x * x", from: 0, to: [[t4, 0], [t4 + 0.3, 1, 1.6]] }] }
```

Source: [`math-tangent.mjs`](skills/motion-craft/examples/math-tangent.mjs).

> *"Prove the 3-4-5 triangle with a figure."*

![Four frames of a geometry explainer: a right triangle with labeled points, sides, a right-angle mark and an angle; the theorem a squared plus b squared equals c squared; the numbers 9 + 16; the answer c = 5 with a table of sides and squares](assets/math-geometry.jpg)

`point`, `segment` with its label beside the side, `angle` with a right-angle square, a `formula` that turns from letters into numbers, and a `table` that fills in. Source: [`math-geometry.mjs`](skills/motion-craft/examples/math-geometry.mjs).

### 6. Tours of a screenshot

> *"Give a tour of our landing page from this full-page screenshot."*

<p align="center">
  <img src="assets/screen.gif" alt="A web page in a browser window arrives at an angle and straightens. The camera zooms into the headline and outlines it, moves to a preview card, scrolls down to feature cards and statistics, and ends on the middle pricing plan, where a finger taps the button" width="80%">
</p>

```js
{ id: "page", type: "screen", src: "img/site.png", chrome: "browser", url: "fieldnote.example",
  angle: { y: [[0, -22], [0.2, 0, 1.4]] },                         // comes in tilted, straightens
  shots: [[0, "full"],
          [T("The headline"),  { u: 0.035, v: 0.065, w: 0.48, h: 0.18, highlight: true }],
          [T("Scroll down"),   { u: 0.03, v: 0.345, w: 0.94, h: 0.15 }],
          [T("Then come"),     { scroll: 0.585 }],
          [T("And the plan"),  { u: 0.33, v: 0.72, w: 0.34, h: 0.21, highlight: true }]] },
{ type: "pointer", on: "page", u: 0.425, v: 0.889, tap: [T("And the plan") + 2.1] }   // taps "Choose", follows the camera
```

One screenshot, a camera over it. Each shot is where the camera is for a sentence: the whole page, a region to zoom into, a scroll position. `highlight` outlines the region and dims the rest. The page here is a made-up product; use your own screenshot the same way. Source: [`screen-tour.mjs`](skills/motion-craft/examples/screen-tour.mjs).

The same camera tours any large picture. [`last-supper.mjs`](skills/motion-craft/examples/last-supper.mjs) visits the thirteen figures of Leonardo's Last Supper one by one: a zoom to each face as the narration describes it, a spotlight that dims the rest of the table, a name card, and a row of thirteen dots for where we are.

> *"Here is a screen recording of the site. Put it in a browser frame and label each part as I talk about it."*

![Six frames of a screen recording playing inside a browser frame: the home page, the headline with a label, the features section, the pricing plans, the page scrolling back, and the top of the page again, each with a label for the part being described](assets/screen-recording.jpg)

```js
{ type: "video", src: "img/site-recording.mp4", chrome: "browser", url: "fieldnote.example",
  start: T("The page opens") - 0.1, show: [0.3, 1e9] },        // playback starts on its sentence; the first frame waits
{ type: "glass", text: "Features", show: [T("It scrolls"), T("Then on")] }
```

A real recording plays inside the frame; `start`, `from` and `rate` line its events up with the sentences, and labels go on top. `audio: true` keeps the clip's own sound. Source: [`screen-recording.mjs`](skills/motion-craft/examples/screen-recording.mjs).

### 7. App walkthroughs

<p>
  <img src="assets/app.gif" alt="An app walkthrough in a phone frame: a finger taps a day card, the card grows into the header of the next screen, a sheet rises over the page, and the view switches to another tab" width="26%" align="left">
</p>

> *"Walk through the app: open a day, add a task, switch tabs."*

```js
{ type: "pointer", x: …, y: …, tap: [t2 + 1.1] },
{ type: "rect", …, morph: "card" },   // the card in the week view
{ type: "rect", …, morph: "card" },   // the next screen's header
transitions: [
  { at: tm, type: "morph" },
  { at: t3, type: "sheet", settle: false, area: PH },
  { at: t4, type: "tab" }]
```

A finger taps; the card it tapped grows into the next screen (`morph` pairs two elements with the same key); a sheet rises inside the phone's screen; tabs change. `slideOver` and `slideBack` cover the push to a detail page and back. With real screenshots each screen is a `frame`, and `focus` lifts the part the voice is about. Sources: [`app-walkthrough.mjs`](skills/motion-craft/examples/app-walkthrough.mjs), [`focus-card.mjs`](skills/motion-craft/examples/focus-card.mjs).

<br clear="left">

### 8. Things that move, change and get drawn

> *"Turn the circle into a star, draw the route and fly a rocket along it."*

![Four frames: a photo card halfway through its morph into the detail page; a page sliding over; a sheet rising with rounded corners; a pen drawing a circle around a star next to a rocket riding a dotted route](assets/morph.jpg)

```js
{ type: "path", tween: true, d: [[t6, circle], [t6 + 0.9, star, 0.9, "outBack"]] },
{ id: "trip", type: "route", points, draw: [[t, 0], [t, 1, 2.4]] },
{ type: "icon", name: "rocket-launch", along: "trip", progress: [[t, 0], [t, 1, 2.4]], orient: 45 },
{ type: "mark", kind: "circle", pen: true }
```

Shapes turn into other shapes, anything can ride a path, a pen draws lines as they appear, and photos get a slight parallax (`depth`). Source: [`morph.mjs`](skills/motion-craft/examples/morph.mjs).

### 9. Characters, comparisons, timelines and promos

> *"Make a reel where a little character explains how trees drink water."*

![Four frames of a vertical explainer: an orange bean-shaped character with a leaf on its head waves under a bubble that says "Hi, I'm Sprout!", scratches its head while the bubble types a question, throws its arms out in surprise next to a "hundreds of litres a day" badge, and jumps with happy closed eyes as the bubble finishes the last sentence](assets/mascot.jpg)

```js
{ type: "mascot", kind: "sprout", x: 540, y: 1480, size: 720, color: "#FF9F5A", talk: true,
  pose: [[0, "wave"], [T("Ever wondered"), "curious"], [T("The leaves"), "explain"], [T("A big tree"), "surprised"], [T("So when"), "celebrate"]],
  say:  [[0.2, "Hi, I'm Sprout!"], [T("Ever wondered"), "Ever wondered how water climbs all the way up a tall tree?"], …],
  bubble: { sync: true } }
```

A character drawn in code: it changes pose on each sentence with a squash and stretch, blinks, breathes, opens its mouth syllable by syllable from the narration's word times, and its speech bubble types each word as it is spoken. `kind` picks the character from a registry, so more can be added. Source: [`mascot.mjs`](skills/motion-craft/examples/mascot.mjs).

> *"Before and after the checkout redesign."* · *"Six steps of the web's history."* · *"Top three spoken languages."*

![Four frames of a before/after card: "4 min to check out" on a light panel, a white divider sweeping across to reveal "52 s" on a green panel, and the divider peeking back halfway](assets/compare.jpg)

![Four frames of a timeline: dots on a vertical line, each step's year, title and text sliding in as it is named while the line draws down to it and the camera follows](assets/timeline.jpg)

![Four frames of a top-3 countdown: the third-place card slides in with its bar, then the second, then the first in orange with a burst](assets/top-three.jpg)

`compare` reveals the second panel with a sliding divider and can peek back once; `timeline` draws its line to each step as the narration reaches it, and with a `camera` and `keep` a long list scrolls. A top-3 countdown is cards and one-bar `bars` rows. Sources: [`compare.mjs`](skills/motion-craft/examples/compare.mjs), [`timeline.mjs`](skills/motion-craft/examples/timeline.mjs), [`top-three.mjs`](skills/motion-craft/examples/top-three.mjs).

> *"A 13-second app promo that ends on the download button."*

![Four frames of a vertical promo: the hook "Your notes are everywhere.", the app screen in a tilted phone with feature chips flying in, the camera zoomed to the task list, and the closing card with the app icon, the name Fieldnote, a pulsing "Get it free" button and "iPhone and Android"](assets/promo.jpg)

```js
{ type: "chip", text: "Works offline", icon: true, fly: "left", at: T("Your focus time") + 1.2, x: 1010, anchor: "end", y: 1380 },
{ type: "cta", src: "img/app-icon.png", brand: "Fieldnote", button: "Get it free", sub: "iPhone and Android", at: T("Fieldnote.") }
```

The app's own screenshot in a phone (`screen` with `chrome: "phone"`, `angle` and zoom shots), feature chips that fly in, and `cta`: the icon springs in with a burst, the button pops and pulses. The app is made up. Source: [`promo.mjs`](skills/motion-craft/examples/promo.mjs).

### 10. Diagrams, code, terminals and more charts

> *"Explain how a browser finds example.com."*

![Four frames of a DNS diagram: a browser and a resolver joined by an arrow with a question packet, the resolver asking the root server, then the .com server, then the domain's name server, and the answer travelling back with the resolver's cache filled](assets/how-dns-works.jpg)

```js
{ type: "flow", nodes: [{ id: "browser", label: "Browser", icon: "browser", x: 150, y: 380 }, { id: "resolver", label: "Resolver", sub: [[0, "cache: empty"], [t6 + 1.2, "cache: 93.184.215.14"]], x: 540, y: 380 }, …],
  edges: [{ from: "browser", to: "resolver", curve: -0.12, packets: [{ at: t1 + 1.6, label: "example.com?" }] }, …],
  active: [[t1 + 0.3, "browser"], [t2, "resolver"], …] }
```

`flow` draws boxes (with an icon and a second line that can change), arrows that draw themselves the first time they are used, labelled packets that travel along them, and a highlight on the node being talked about. Source: [`how-dns-works.mjs`](skills/motion-craft/examples/how-dns-works.mjs).

> *"Refactor this loop, step by step."* · *"Show the install and the tests passing."*

![Four frames of a code window: a function typed in line by line, the loop lines highlighted, the function morphing into a one-line reduce, and the arrow-function version](assets/code-morph.jpg)

![Four frames of a terminal: a project created, a spinner while packages install that turns into "added 214 packages", tests passing in green, and the dev server's local address](assets/terminal.jpg)

`code` types code in with syntax colors and morphs each new version from the one before (tokens that stay slide to their place, the window eases to its new height), with `highlight` on the lines being explained. `terminal` types commands at a prompt, runs a spinner, prints colored output and scrolls. Sources: [`code-morph.mjs`](skills/motion-craft/examples/code-morph.mjs), [`terminal.mjs`](skills/motion-craft/examples/terminal.mjs).

> *"Where does the world's electricity come from, and how has it changed?"* · *"Race the ten most populous countries since 1960."*

![Four frames of three charts: a donut of the 2023 electricity mix with coal and then hydro pulled out, a slope chart from 2015 to 2023 with coal, wind and solar highlighted, and a gauge at 39 percent low-carbon](assets/electricity-mix.jpg)

![Four frames of a bar chart race: the most populous countries in 1960, 1972, 1993 and 2020, the bars re-sorting as Pakistan and Nigeria climb and Russia and Japan fall](assets/population-race.jpg)

`donut`, `gauge`, `funnel` and `slope` arrive with their sentences and highlight what the voice names; `race` moves values through the years while the bars glide past each other. Real data, source on screen (Ember; World Bank). Sources: [`electricity-mix.mjs`](skills/motion-craft/examples/electricity-mix.mjs), [`population-race.mjs`](skills/motion-craft/examples/population-race.mjs), [`signup-funnel.mjs`](skills/motion-craft/examples/signup-funnel.mjs).

> *"Pull the app screen apart and name each part."*

![Four frames of an exploded view: the flat app screen, the screen tilting, its search bar, focus card, task list, linked notes and tab bar lifted into labelled layers with the focus card highlighted, and the tasks layer highlighted](assets/exploded-screen.jpg)

`explode` tilts a screenshot and lifts regions of it off as layers, labels joined to each, the one being named raised a little higher; it stacks back flat at the end. Source: [`exploded-screen.mjs`](skills/motion-craft/examples/exploded-screen.mjs).

![Four frames of word swaps: "Software that is fast" morphing into "simple" with the shared s sliding, years rolling like a slot machine reel, and a fading word](assets/word-swap.jpg)

![Four frames of the first three mascot kinds side by side: sprout waving, a floating ghost explaining, and a blue cube with an antenna celebrating](assets/mascot-kinds.jpg)

`swap` changes a word in place (`morph`, `slot` or `fade`) while the line around it eases to the new width, and the mascot has two more kinds, `ghost` and `cube`. Sources: [`word-swap.mjs`](skills/motion-craft/examples/word-swap.mjs), [`mascot-kinds.mjs`](skills/motion-craft/examples/mascot-kinds.mjs).

> *"Explain inbox zero with a metaphor, as a short."*

![Four frames of a vertical short: 48 envelopes piled in a red inbox, the inbox drawn as a doormat with the word WELCOME under the pile, the envelopes flying to the archive while the counts change, and a clear green mat with 6 to answer and 42 archived](assets/inbox-doormat.jpg)

`stream` moves things between places and every number is what lies there at that moment; the captions build up word by word and put a selection box on the key words (`look: "select"`). The plan behind it (one metaphor, the proof first, objects that come back) is in the [storytelling guide](skills/motion-craft/references/storytelling.md). Source: [`inbox-doormat.mjs`](skills/motion-craft/examples/inbox-doormat.mjs).

> *"Show which numbers from 2 to 100 are prime by testing them all, and end by asking for a comment."*

![Four frames of a vertical short: ninety-nine numbered tiles waiting above four gates, the even numbers turning red and dropping to the sides, 25 primes in a green tray between two piles, and a comment field in which 97 has been typed and sent](assets/prime-gates.jpg)

`gates` drops a crowd through a row of tests; the ones that fail pile up at the sides and every count is exact. `cta` can end with a word typed into a comment field and sent. Source: [`prime-gates.mjs`](skills/motion-craft/examples/prime-gates.mjs).

> *"Show what is under the clouds of Venus."*

![Four frames: Venus covered in clouds, a glowing line scanning down to reveal the radar map of the ground, two regions labelled on the map, and a round lens looking through the clouds](assets/venus-xray.jpg)

`xray` lines up two pictures of the same thing and shows the second through the first, with a scanning line, a travelling lens or a fade. Source: [`venus-xray.mjs`](skills/motion-craft/examples/venus-xray.mjs).

![Four frames: a server log in a terminal, "connection refused" marked red, "switched to db-copy" marked green, and a settings file with two marked lines](assets/log-marks.jpg)

`marks` puts a colored band behind a single phrase in a `terminal` or a `code` window. Source: [`log-marks.mjs`](skills/motion-craft/examples/log-marks.mjs).

> *"Let our owl explain what a magnet pulls."*

![Four frames of a vertical short: a paper-cut owl looks at a red horseshoe magnet, throws up its wings as paper clips fly to the two poles, points at the magnet while the text says they are steel, and a gold ring lies still in front](assets/owl-magnet.jpg)

`mascot` with `poses` is your own character, one cut-out picture per pose. `cutout` is an object that acts: it drops in, is shaken, and pulls copies of a second picture to itself. Source: [`owl-magnet.mjs`](skills/motion-craft/examples/owl-magnet.mjs).

> *"One picture per sentence, like a storybook."*

![Four frames of a vertical short: the Sun, the clouds of Venus, a closer look at the clouds, and the radar map of the ground, each full screen with one sentence on a soft shade](assets/venus-storybook.jpg)

`storybook` crossfades full-screen pictures under a slow camera, each with its own credit. Source: [`venus-storybook.mjs`](skills/motion-craft/examples/venus-storybook.mjs).

### 11. One scene, any style

> *"Same video, but neon."*

![The same bar chart scene in six themes: night, newspaper, neon, poster, technical and pastel](assets/themes.jpg)

`--theme neon` restyles the whole video: palette, background, fonts, film look and default transition, because scenes take their colors and fonts from the theme (`kit.C`, `kit.font`). `--size 1080x1920` re-frames it; `--lang` sets number format and case rules.

---

## The toolbox

Everything the agent can reach for. `node scripts/motion.mjs --list` prints the names; the [scene reference](skills/motion-craft/references/scene-reference.md) has every field.

| | What is in it |
| --- | --- |
| **Photos and images** | `photo` (full screen, slow push or pan), `frame` (photo card), `disc` (round object), `image`, `stars`; 2.5D `depth`; on-screen `credit` |
| **Video clips** | `video`: a screen recording or any clip playing in a box, a browser or a phone frame, started on its sentence, with or without its own sound |
| **Screenshots** | `screen`: a camera that zooms into regions, moves between them and scrolls over an app or web page (or any large picture: a painting, a map), in a browser or phone frame or none, with region highlight and an angled view |
| **Call-outs** | `pin` (pointer locked to a point in a photo), `focus` (lift a region as a card), `spotlight`, `glass` label, `lower` third, `chip` (also a feature chip that flies in) |
| **Story** | `storybook` (a picture per sentence), `cutout` (an object that drops, shakes, bounces and pulls things to itself), `mascot` (a code-drawn `sprout`, `ghost`, `cube`, `pilot`, `cat` or `human`, or your own pictures, with poses, blinking, a mouth that follows the voice and a typing speech bubble), `compare` (before and after with a sliding divider), `timeline` (steps that arrive with the narration), `cta` (app icon, name and a pulsing button, or a comment typed and sent) |
| **3D explainers** | `model` for objects built from simple shapes with movable parts, joint hierarchies, perspective camera orbits and optional stop motion, and `spacetime` for a curved grid, orbits and trails |
| **Cartoons** | `mascot.rig` (head, shoulders, elbows and stride on all three rigs, plus wrists, gaze, lean and crouch on the human), `gait` (side-view walk and run), `reachL` and `reachR` (palm targets), `panel` (plain, halftone, speed lines or impact lines) |
| **Explainers** | `flow` (boxes, arrows that draw themselves, travelling packets), `code` (syntax colors, typing, versions that morph token by token), `terminal` (commands, spinners, output), both with `marks` (a colored band behind one phrase), `explode` (a screenshot lifted into labelled layers), `stream` (files, emails or coins that move between places, with counts that match), `gates` (a crowd tested gate by gate), `xray` (the inside behind the outside) |
| **Text** | `text`, `kinetic` (word, letter or line; fits a box; follows the voice), `swap` (a word that morphs, rolls or fades into the next), `caption` (six word-level looks), `write` (handwriting with a pen), `counter` |
| **Mathematics** | `formula` (LaTeX, step-by-step derivations), `plane` with tangents, areas and riding points, `numberline` with jumps, `point`, `segment`, `angle`, `vector`, `table` |
| **Charts and diagrams** | `bars`, `race` (bar chart race), `donut`, `gauge`, `funnel`, `slope`, `plane` (curves, points), `numberline`, `grid`, `arc`, `route` |
| **Prices** | `price` (rolling digits, green or red with the change, a small line of the day), `ticker` (a scrolling tape) |
| **Drawing** | `rect`, `circle`, `poly`, `path` (with shape `tween`), `curve`, `arrow`, `icon` (1,500 Phosphor icons), `cross` |
| **Emphasis** | `mark` (underline, circle, box, strike, highlight, hand-drawn), `burst`, `particles` (dust, snow, rain, embers, confetti, bokeh) |
| **Pointers and tools** | `pointer` (finger or cursor that taps), `pen` on any drawn line (pen, marker, or your own picture of a hand) |
| **Element motion** | 14 entrances and exits, 8 emphasis moves (including squash and stretch), 6 loops, keyframes on any number with 30+ easing curves, springs and an anticipation wind-up, motion `along` a path, a moving `camera` |
| **Transitions (21)** | scene cuts, app-style page changes and `morph`, below |
| **Looks (11)** | film treatments over the whole frame, below |
| **Themes (10)** | `night`, `documentary`, `archive`, `newspaper`, `poster`, `neon`, `technical`, `calm`, `atlas`, `pastel` |
| **Audio** | narration (yours, or spoken by a system or service voice with `--voice`), word times found in the recording, music lowered under the voice, 13 synthesized sound effects, beat detection with `kit.beat.snap`, `.srt` in and out |
| **Timing** | `T("words of a sentence")`, `T.w("spoken words")`, `T.end`; word times from TTS, an `.srt`, the recording's silences, or an estimate |

**All 21 transitions**, each caught mid-way between page A and page B:

![A grid of 21 transition snapshots: fade, wipe, push, whip, cover, zoom, blur, iris, clock, blinds, dissolve, flash, dip, punch, glitch, leak, morph, slideOver, slideBack, sheet, tab](assets/transitions.jpg)

**All 11 looks** on the same photo:

![A grid of eleven film looks on one photo: clean, cinema, documentary, old-film, black-white, faded, vivid, cold, neon, vhs, light-leak](assets/looks.jpg)

What the toolbox does **not** have yet is written down too, per style, in [styles.md](skills/motion-craft/references/styles.md): no negative bars or line charts, no geographic projection, no text on a path. The agent is told to say so rather than fake it.

---

## How the agent checks its work

![The preview page: the scene plays in the browser above a timeline that shows each sentence of the narration, the transitions with their names, the beats of the music and the sound effects](assets/preview.jpg)

| Check | Command | Catches |
| --- | --- | --- |
| **Storyboard** | `--storyboard` | The plan, before any polishing: a panel per shot and sentence with its time, words, transition and camera move |
| **Preview** | `--preview` | Timing against the voice, pacing, transitions in motion. Plays in the browser with narration and music; the timeline shows sentences, transitions, beats and effects; arrow keys step by frame or by sentence; `G` shows the safe area |
| **Lint** | `--lint` | Text off the canvas, overlapping text, text hidden under a focus card, empty stretches over three seconds. Exit code 1 on issues |
| **Contact sheet** | `--frames 3,8,13` | Composition, crops, legibility: what lint cannot see. One frame per scene and one in the middle of each transition; looked at again after every fix |
| **Regression** | `npm test` | For the engine itself: the SVG of 252 moments across the thirty-five example scenes is compared with a record, so a change cannot silently alter existing videos |

Lint output looks like this:

```text
$ node scripts/motion.mjs scene.mjs --lint
   4.25 s  overflow: "Surface temperature, °C"
   7.50 s  overlap: "465 °C" × "at the surface"
LINT: 2 issue(s)
```

The rules it holds itself to: no hand-typed times; real objects are photographs, not icons; every photo is credited and licensed; one emphasis at a time; nothing important under the platform UI on vertical video; lint clean is necessary, not sufficient.

---

## What it will not do

- **Generate images or footage.** It composes what you give it: photos, screenshots, a recording. It can speak the narration with a text-to-speech voice, but it does not make up pictures.
- **Edit existing video.** It can play a clip inside a scene, but it is not an editor: no cutting, grading or captioning of footage.
- **Invent sources.** No made-up maps, documents or inscriptions, and no images without a license it can state.
- **Automatically rig an uploaded drawing.** The human, pilot and cat have built-in joints. For your own character, supply a cut-out image for each pose.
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
codex plugin add motion-craft@motion-craft
```

Codex CLI v0.122+ (tested with 0.171). The first command registers the marketplace, the second installs the plugin. The repository root is the plugin; it reads the same `skills/` folder Claude Code does. Details in [docs/codex-setup.md](docs/codex-setup.md).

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
node scripts/motion.mjs examples/showcase.mjs --storyboard       # a panel per shot and sentence
node scripts/motion.mjs examples/showcase.mjs --lint             # overflow, overlap, covered text, empty scene
node scripts/motion.mjs examples/showcase.mjs --frames 3,8,13    # contact sheet
node scripts/motion.mjs examples/showcase.mjs --workers 4        # render the MP4 (10 to 15 s for 24 s of video)
node scripts/motion.mjs scene.mjs --audio vo.mp3 --words vo.json --subtitles
node scripts/motion.mjs scene.mjs --size 1080x1920 --theme poster --music track.mp3
node scripts/motion.mjs scene.mjs --voice say:Samantha           # no recording: a voice speaks the text
node scripts/motion.mjs scene.mjs --duration 12                  # no narration
node scripts/motion.mjs --list                                   # every theme, look, motion, transition and sound
node scripts/motion.mjs --help                                   # every option
```

| Option | Meaning |
| --- | --- |
| `--text`, `--audio`, `--words` | narration text, recording, and word times (`[[word, start, end]]` JSON, or `.srt`/`.vtt`) |
| `--dub` | Perform the scene’s dialogue with cast voices and recorded takes. Omit for a draft with estimated speech timing. |
| `--voice`, `--rate` | speak the text: `say:Samantha` (macOS, free), `openai:alloy`, `elevenlabs:<voice id>`; cached, word times included |
| `--duration` | exact length in seconds for a video without narration |
| `--still video.mp4` | Measure how much of the finished video stands still. Exits with code 1 above the 18% threshold. |
| `--listen voice.mp3 --text file` | Check that a recording or video says the text. Needs a local speech recognizer (setup in `engine/listen.py`). Exits with 1 when words differ, 2 when it could not be checked. |
| `--storyboard`, `--preview`, `--lint`, `--frames` | the plan and the three checks; without them the video is rendered |
| `--workers N` | capture on N browser pages in parallel |
| `--subtitles` | also write `<name>.srt` |
| `--size WxH`, `--fps`, `--max-mb` | canvas, frame rate, size cap (re-encodes once when exceeded) |
| `--theme`, `--look`, `--style` | theme, film look, drawing style (1 = original flat, 2 = refined) |
| `--music` | music file; lowered under the voice, beat-detected for `kit.beat.snap` |
| `--lang` | narration language for case folding and number format (default `en`) |
| `--out` | output directory (default `./out`) |

The engine is also a library: `import { run, timingOf } from "./scripts/engine/index.mjs"`. It also exports the checks for finished videos: `stillness`, `readingIssues` and `checkSpeech`.

**Tests.** `cd skills/motion-craft/scripts && npm test` runs the unit tests and a visual regression test that compares a hash of the SVG at 628 moments across the examples with `test/golden.json`. The record depends on the machine's fonts; after an intentional drawing change run `MK_GOLDEN=write npm test`.

---

## Repository layout

```text
skills/motion-craft/
  SKILL.md                 workflow, commands, hard rules
  references/              scene reference, storytelling, motion and style, audio, mathematics, styles, delivery
  scripts/
    motion.mjs             the CLI
    sync.mjs               copy the engine into another project and check the copy
    engine/                runtime.js, human.js, toons.js, elements.js, explain.js, space.js, model.js, stage.js and fx.js (drawing, in the browser), core.mjs (capture and encode),
                           timing.mjs, audio.mjs, themes.mjs, preview.js, still.mjs, reading.mjs and listen.mjs (checks)
    test/                  unit tests and visual regression
  examples/                editable scenes with their images and a music loop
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
