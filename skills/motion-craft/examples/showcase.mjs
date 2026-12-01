// Showcase: transitions, entrance and exit motions, kinetic titles, charts, a route, sound effects, cuts snapped to the
// beat and depth on photos, all in one scene. Theme and look can be swapped from the command line:
//   node scripts/motion.mjs examples/showcase.mjs --preview
//   node scripts/motion.mjs examples/showcase.mjs --theme neon      (or documentary, archive, newspaper, poster, technical, atlas …)
export const theme = "night";
// Music: a test loop synthesized with ffmpeg for this repository. Cuts are moved to the nearest beat with kit.beat.snap.
export const music = { src: "audio/beat.m4a", gain: 0.2 };
export const narration = { text: "The Sun is the only star in our system, and every planet circles around it. Venus hides behind thick clouds, and its surface is hot enough to melt lead. Only radar can see that surface, because light cannot get through the clouds. Numbers come alive too, and the bars rise one after another. A route is drawn, and a journey of months begins. That is all." };
const IMG = (n) => `img/${n}.jpg`;
export function build(T, kit) {
  const { C, W, H, font, beat } = kit, [t2, t3, t4, t5, t6] = ["Venus hides", "Only radar", "Numbers", "A route", "That is all"].map((s) => beat.snap(T(s), 0.3)), end = T.end + 2;
  const title = (text, show, extra = {}) => ({ type: "kinetic", text, x: 80, y: 120, size: 64, font: font.display, color: "#fff", show, shadow: extra.color === undefined, ...extra });
  return {
    sfx: true,
    transitions: [{ at: t2, type: "whip" }, { at: t3, type: "iris", x: 860, y: 380 }, { at: t4, type: "dissolve" }, { at: t5, type: "zoom" }, { at: t6, type: "leak" }],
    scene: [
      { type: "stars", n: 200, show: [0, 1e9], opacity: 0.7 },
      // 1 · photo + kinetic title + lower third + particles
      { id: "g", type: "photo", src: IMG("sun"), from: [0.5, 0.5, 1.05], to: [0.62, 0.45, 1.35], scrim: "left", show: [0, t2], credit: "NASA/SDO", depth: { type: "sphere", cx: 0.5, cy: 0.51, r: 0.397, amp: 18 } },
      { type: "particles", kind: "embers", n: 40, show: [0, t2] },
      title("The only star here", [0, t2], { keys: ["star"], fx: "reveal" }),
      { type: "lower", x: 80, y: 560, title: "The Sun", sub: "G2V star · 4.6 billion years old", show: [1.2, t2] },
      { type: "pin", on: "g", u: 0.745, v: 0.275, lx: 980, ly: 200, text: "active region", show: [1.6, t2] },
      // 2 · entrance motions + loop + hand-drawn mark
      { type: "disc", src: IMG("venus-clouds"), sr: 0.447, sx: 0.452, x: 900, y: 380, r: 230, show: [t2, t3], halo: "#E9C46A", loop: { fx: "float", amp: 10 }, depth: "sphere", credit: "NASA, Mariner 10 (processed color)" },
      title("Behind the clouds", [t2, t3], { by: "char", fx: "blur" }),
      { type: "glass", text: "96% carbon dioxide", x: 300, y: 330, size: 34, show: [t2 + 0.9, t3], in: "pop", sfx: "pop" },
      { type: "glass", text: "465 °C at the surface", x: 300, y: 430, size: 34, show: [t2 + 1.3, t3], in: "slideRight", emph: [{ fx: "tada", at: t2 + 2.3 }] },
      { type: "mark", kind: "circle", x: 148, y: 400, w: 304, h: 60, color: C.accent, at: t2 + 2.1, show: [t2 + 2.1, t3] },
      // 3 · spotlight + tone
      { id: "r", type: "photo", src: IMG("venus-radar"), from: [0.5, 0.5, 1.1], to: [0.45, 0.55, 1.3], dim: 0.15, depth: { type: "sphere", amp: 20, period: 5 }, show: [t3, t4], credit: "NASA/JPL, Magellan radar" },
      { type: "spotlight", on: "r", u: 0.42, v: 0.55, r: [[t3, 900], [t3 + 0.8, 190, 1.0, "outExpo"]], dim: 0.72, show: [t3, t4] },
      title("Radar sees through", [t3, t4], { fx: "pop" }),
      { type: "burst", x: 250, y: 120, r: 190, n: 14, at: t3 + 0.5, show: [t3, t4], sfx: { name: "ding", at: t3 + 0.5, gain: 0.6 } },
      // 4 · bar chart + highlighter
      title("Surface temperature, °C", [t4, t5], { keys: ["temperature"], marker: true, color: C.ink }),
      { type: "bars", x: 240, y: 230, w: 800, h: 340, color: C.ink, size: 26, suffix: "°", show: [t4, t5], at: t4 + 0.4,
        data: [{ label: "Mercury", value: 167 }, { label: "Venus", value: 465, color: C.accent }, { label: "Earth", value: 15 }, { label: "Mars", value: 20, color: C.purple }] },
      // 5 · route
      title("From Earth to Venus", [t5, t6], { fx: "type", font: font.mono, size: 46 }),
      { type: "disc", src: IMG("venus-radar"), sr: 0.45, x: 1040, y: 250, r: 90, show: [t5, t6], in: { fx: "pop", delay: 0.3 } },
      { type: "circle", x: 230, y: 560, r: 54, fill: C.teal, stroke: "none", show: [t5, t6], in: "pop", loop: "beat" },
      { type: "route", points: [[230, 560], [470, 640], [760, 520], [900, 330], [1040, 250]], draw: [[t5 + 0.5, 0], [t5 + 0.5, 1, 2.6, "inOutSine"]], dash: "2 16", label: "≈ 4 months", show: [t5 + 0.4, t6] },
      // 6 · closing
      { type: "kinetic", text: "That\nis all.", x: W / 2, y: H / 2 - 40, valign: "middle", anchor: "middle", size: 110, font: font.display, color: "#fff", by: "line", fx: "reveal", show: [t6, end], out: "blur" },
      { type: "particles", kind: "confetti", at: t6 + 0.3, show: [t6, end], sfx: { name: "impact", at: t6 + 0.3 } },
    ],
  };
}
