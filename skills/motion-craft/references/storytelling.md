# Storytelling: one metaphor, carried by objects

How to turn an abstract subject (a product decision, a system, a habit, a policy) into a short that is easy to follow. The other references say which element draws what; this one says what to show and in which order. Use it for explainers and shorts of 15 to 90 seconds where the subject has no obvious picture. Skip it when real photos or data already carry the story. Worked example: `examples/inbox-doormat.mjs`.

## Before writing the scene
Fill in these lines first; if one stays empty, the script is not ready.

| Line | Question | In the example |
|---|---|---|
| Claim | What should the viewer repeat to a friend, in one sentence? | Keep your inbox clear; sort mail once |
| Metaphor | What everyday thing already works this way? | An inbox is a doormat |
| Proof | What can be shown happening in the first 3 to 5 seconds? | 48 emails leave the inbox |
| Objects | Which 2 to 4 things stay for the whole video? | The mat, 48 envelopes, the desk, the archive |
| Colors | Which color means a problem, which means solved? | Red, green |
| Last frame | What is the settled picture that states the claim without words? | A clear mat, 6 to answer, 42 archived |

## The six rules
1. **One metaphor.** Pick one and stay inside it: every later sentence uses its words (the mat is *clear*, not *optimized*). A second metaphor costs the viewer the first one. Test it on the awkward part of the subject: if it breaks there, choose another. Never let it claim something untrue about the subject.
2. **Open with the proof, explain after.** Show the result or the change itself in the first seconds, then "here is how". No title card, no greeting. Returning to the starting state ("here is the trick") is a good second beat.
3. **Every abstract verb becomes a physical one.** Find the verb of each sentence and give it a movement:

   | The voice says | Show |
   |---|---|
   | move, sort, send, lose, get back | `stream`: things travel between places and the counts follow |
   | switch, replace | `swap`, `code` with versions, a `morph` transition |
   | ask, answer, fail over | `flow` with packets and `active` |
   | compare, improve | `compare`, `slope` |
   | shrink at each step | `funnel` |
   | test, filter, sort out | `gates`: the ones that fail drop out, the rest land in the tray |
   | gravity, orbits, falling, how a star or a planet forms | `spacetime`: masses bend one sheet, things orbit, fall in or miss |
   | attract, stick, hold on | `cutout` with `pull`: small things fly to it and stay when it is shaken |
   | look inside | `xray` (two real pictures), `explode`, a `screen` shot that zooms in |
   | fail, recover (in a log or a file) | `terminal` or `code` with `marks`: red on the failure, green on the rescue |

4. **Objects come back.** Keep the same object, in the same place and color, each time it is mentioned; it should change state, not be redrawn in a new style. One long-lived element with keyframes is better than five scenes that each introduce something.
5. **Color is a word.** A quiet base, one color for "works" and one for "problem", used for nothing else. Change the color at the moment the state changes. Do not rely on color alone: the label, count or picture changes too.
6. **Concrete beats round.** A real file name, time, log line or count ("08:26", "87 files") is worth more than an adjective. Use only true details; label an invented example as one. Numbers must agree with the picture and with each other (6 + 42 = 48).

## Pacing
- One change per sentence, landing on the word that names it (`T.w`). In a 60-second short a new picture every 3 to 4 seconds is fast; a change inside the same picture counts.
- Plan a still moment after each important change: at least a second in which nothing new arrives.
- Captions carry the words, so the picture needs few of its own. Anything the viewer must read stays up for at least 2 seconds and keeps to the size limits (40 px in vertical). Small text that is only texture must not hold information.

## A beat sheet (about 20 seconds)
| Beat | Share | What happens |
|---|---|---|
| Proof | 15% | The change, shown, in one sentence |
| Turn | 8% | "Here is the trick": back to the starting state |
| Metaphor | 25% | The object is named and takes its look |
| Steps | 35% | One movement per sentence, the same objects |
| Last frame | 17% | Everything settled; the claim again, in the metaphor's words |

## Check on the contact sheet
- Cover the captions: can someone say what changed between two neighbouring frames?
- Does the first frame already show the subject, and does the last one state the claim?
- Is each object recognisably the same one in every frame it appears in?
- Is the "problem" color gone from the last frame?

## Story-to-benefit ads (product shorts)
When the goal is a product promo rather than a pure explainer, do not open with unrelated trivia and bolt "more in the app" onto the end. Build the story so the moral of the story **is** the product's core feature:
- **Relatable trap:** an exact moment the viewer lives through (highlighting every line and blanking out, checking one message for 15 seconds, scrolling 42 clips at 23:40).
- **Measurable cost:** one concrete number or visual drop (`-70%` in 48 hours, `23 min` lost focus, `0` remembered).
- **Product as the turn:** introduce the app only when its specific mechanism resolves that exact cost (spaced recall checkpoints on the curve, ad-free airplane mode, 3-minute discovery stop).
- Worked examples: `examples/story-forgetting-curve.mjs`, `examples/story-focus-cost.mjs`, `examples/story-scroll-swap.mjs`.
