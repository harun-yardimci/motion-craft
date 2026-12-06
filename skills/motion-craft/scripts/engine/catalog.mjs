// Name catalog: for `motion.mjs --list` and for agents that write scenes. Motion names must match fx.js
// (examples/showcase.mjs uses many of them; a wrong name throws while loading).
import { LOOKS, THEMES } from "./themes.mjs";
import { SFX } from "./audio.mjs";
export const catalog = {
  "themes (theme / --theme)": Object.keys(THEMES),
  "looks (look / --look)": Object.keys(LOOKS),
  "transitions (transitions[].type)": ["fade", "wipe", "push", "whip", "cover", "zoom", "blur", "iris", "clock", "blinds", "dissolve", "flash", "dip", "punch", "glitch", "leak", "morph", "slideOver", "slideBack", "sheet", "tab"],
  "entrance / exit (in / out)": ["fade", "rise", "drop", "slideRight", "slideLeft", "pop", "zoom", "stamp", "blur", "spin", "flip", "swing", "wipe", "iris"],
  "emphasis (emph[].fx)": ["pulse", "shake", "wiggle", "bounce", "tada", "flash", "nod", "squash"],
  "loop (loop)": ["float", "breathe", "sway", "drift", "blink", "beat"],
  "sound effects (sfx / sounds[].name)": Object.keys(SFX),
  "depth (depth)": ["floor", "center", "sphere", "{ src }"],
  "tone (tone)": ["mono", "sepia", "faded", "vivid", "dim", "invert"],
  "text motion (kinetic.fx)": ["rise", "drop", "fade", "pop", "blur", "slide", "reveal", "type", "track"],
  "caption look (caption.look)": ["pop", "box", "karaoke", "build", "follow"],
  "color grade (look.grade)": ["cinema", "warm", "cold", "faded", "vivid", "night", "mono", "sepia"],
  "easing ([t, v, duration, name])": ["linear", "in/out/inOut + Quad, Cubic, Quart, Quint, Sine, Expo, Back", "outElastic", "outBounce", "inBounce", "spring", "springSoft", "anticipate", "steps4", "steps8"],
  "elements (type)": ["photo", "frame", "disc", "pin", "glass", "stars", "image", "focus", "text", "kinetic", "caption", "lower", "chip", "write", "counter", "bars", "plane", "numberline", "grid", "arc", "route", "rect", "circle", "poly", "path", "curve", "arrow", "icon", "cross", "spotlight", "mark", "burst", "particles", "pointer", "formula", "point", "segment", "angle", "vector", "table", "screen", "video", "price", "ticker", "mascot", "compare", "timeline", "cta", "flow", "race", "code", "terminal", "donut", "gauge", "funnel", "slope"],
  "screen shots (screen.shots[][1])": ["\"full\"", "{ scroll }", "{ u, v, w, h }", "{ u, v, zoom }", "+ highlight: true"],
  "drawing tool (pen on path / poly / curve / route / mark)": ["pen", "marker", "{ src, tip } (your own image)"],
  "pointer (pointer.kind)": ["finger", "cursor"],
  "mascot (mascot.kind)": ["sprout", "ghost", "cube"],
  "mascot pose (mascot.pose)": ["idle", "wave", "curious", "explain", "surprised", "celebrate", "think", "sad"],
  "compare divider (compare.dir)": ["right", "left", "down", "up"],
  "timeline direction (timeline.dir)": ["down", "right"],
  "feature chip (chip.fly)": ["right", "left", "up", "down"],
  "flow node shape (flow.nodes[].shape)": ["box", "pill", "circle", "db"],
  "code language (code.lang)": ["js", "ts", "py", "sh", "json", "css", "html", "plain"],
  "focus card entrance / exit": ["lift (default; focus only)", "or any entrance / exit name"],
  "focus card label (focus.labelAt)": ["bottom", "top", "tl", "tr", "bl", "br"],
  "particles (particles.kind)": ["dust", "snow", "rain", "embers", "confetti", "bokeh"],
  "hand-drawn marks (mark.kind)": ["underline", "circle", "box", "strike", "highlight"],
};
