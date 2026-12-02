// A tour of a web page: one screenshot, a camera that zooms into regions, moves between them and scrolls, each move tied
// to a sentence. The page is a made-up product (assets/src/site.html); use your own screenshot the same way.
//   node scripts/motion.mjs examples/screen-tour.mjs --preview
export const theme = "calm";
export const narration = { text: "Here is the whole home page. The headline says what the product does in four words. Beside it, a live preview shows notes linking themselves. Scroll down to the three features. Then come the numbers. And the plan most people choose sits in the middle." };
export function build(T, kit) {
  const { C, W, font } = kit, [t2, t3, t4, t5, t6] = ["The headline", "Beside it", "Scroll down", "Then come", "And the plan"].map((s) => T(s)), end = 1e9;
  const label = (text, show) => ({ type: "glass", text, x: W / 2, y: 668, size: 28, show: [show[0] + 0.5, show[1] - 0.2], in: "rise", out: "fade" });
  return { scene: [
    // The page arrives at an angle and straightens; then the camera goes from region to region.
    { id: "page", type: "screen", src: "img/site.png", chrome: "browser", url: "fieldnote.example", x: 110, y: 40, w: 1060, h: 590, show: [0, end],
      angle: { y: [[0, -22], [0.2, 0, 1.4, "outCubic"]], x: [[0, 8], [0.2, 0, 1.4, "outCubic"]] },
      shots: [[0, "full"],
        [t2, { u: 0.035, v: 0.065, w: 0.48, h: 0.18, highlight: true }, 1.1],
        [t3, { u: 0.515, v: 0.07, w: 0.445, h: 0.175, highlight: true }, 1.0],
        [t4, { u: 0.03, v: 0.345, w: 0.94, h: 0.15 }, 1.3],
        [t5, { scroll: 0.585 }, 1.1],
        [t6, { u: 0.33, v: 0.72, w: 0.34, h: 0.21, highlight: true }, 1.2]] },
    // A pin locked to a point of the page follows the camera; a finger taps the button the narration is about.
    { type: "pin", on: "page", u: 0.2, v: 0.115, lx: 300, ly: 120, text: "four words", show: [t2 + 1.3, t3 - 0.2] },
    { type: "pointer", on: "page", u: 0.425, v: 0.889, tap: [t6 + 2.1], size: 84, show: [t6 + 1.4, end], in: "rise" },
    label("The whole page", [0, t2]), label("Headline", [t2, t3]), label("Live preview", [t3, t4]), label("Three features", [t4, t5]), label("The numbers", [t5, t6]), label("The plan most people choose", [t6, end]),
  ] };
}
