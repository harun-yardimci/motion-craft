// Story-to-benefit vertical ad (references/styles.md #11): open on a relatable study trap, prove it with the Ebbinghaus
// forgetting curve, turn with spaced recall checkpoints, and close with the app's call to action.
//   node scripts/motion.mjs examples/story-forgetting-curve.mjs --preview
//   node scripts/motion.mjs examples/story-forgetting-curve.mjs --lint
export const size = [1080, 1920], theme = "night";
export const narration = {
  text: "You highlighted every chapter and read it three times. Two days later, seventy percent is already gone. Your eyes recognized the page, but your brain never had to retrieve it. Recall each idea right before it fades, on day one, day three, and day seven. That is how short daily stops turn into memory that lasts. Try the first two stops free.",
};
export function build(T, kit) {
  const { W, C, font } = kit, end = 1e9;
  const tDrop = T("Two days later"), tWhy = T("Your eyes"), tRecall = T("Recall each"), tCta = T("Try the first");
  const d1 = T.w("day one", 0, tRecall), d3 = T.w("day three", 0, tRecall), d7 = T.w("day seven", 0, tRecall);
  const accent = "#C4F558";

  return {
    look: "clean",
    sfx: true,
    scene: [
      // Pinned paper-note hook at the top safe band (y >= 260) across the problem arc.
      { type: "kinetic", text: "Highlighted the whole book\nand still forgot it?", x: W / 2, y: 310, size: 54, maxWidth: 900, anchor: "middle", font: font.display, plate: { edge: "round", fill: "#F6F4EA" }, color: "#121410", show: [0, tRecall], out: "fade" },

      // 1. Hook & passive drop counter (100% -> 30% left in 48 hours).
      { type: "counter", from: 100, to: 30, count: [tDrop, tDrop + 1.5], suffix: "%", x: W / 2, y: 760, size: 210, color: C.red, show: [0.3, tWhy], out: "fade" },
      { type: "text", text: "left after 48 hours of passive reading", x: W / 2, y: 940, size: 42, weight: 700, anchor: "middle", color: C.soft, show: [tDrop + 0.4, tWhy], in: "rise", out: "fade" },

      // 2. Ebbinghaus forgetting curve vs spaced-recall rebound on a clean coordinate plane.
      { type: "text", text: "Memory retention over 7 days", x: W / 2, y: 470, size: 46, weight: 800, anchor: "middle", color: C.ink, show: [tWhy, tCta], in: "fade", out: "fade" },
      { type: "plane", x: 110, y: 540, w: 860, h: 620, xmin: 0, xmax: 7.5, ymin: 0, ymax: 105, step: 1, ticks: false, xlabel: "days", ylabel: "%", show: [tWhy, tCta], out: "fade",
        curves: [
          { fn: "96 * Math.exp(-0.34 * x) + 4", color: C.red, width: 7, draw: [[tWhy + 0.2, 0], [tWhy + 0.2, 1, 1.5, "outCubic"]] },
          { fn: "x < 1 ? 96 * Math.exp(-0.28 * x) + 4 : x < 3 ? 95 * Math.exp(-0.14 * (x - 1)) + 3 : 96 * Math.exp(-0.045 * (x - 3)) + 2", color: accent, width: 8, draw: [[tRecall + 0.2, 0], [tRecall + 0.2, 1, 2.2, "inOutCubic"]], show: [tRecall, tCta] },
        ],
        dots: [
          { x: 1, y: 95, label: "Day 1", color: accent, show: [d1, tCta] },
          { x: 3, y: 95, label: "Day 3", color: accent, show: [d3, tCta] },
          { x: 7, y: 82, label: "Day 7", color: accent, show: [d7, tCta] },
        ] },

      // Recall chips fly in beneath the graph.
      { type: "chip", text: "Active recall · 1–3–7 days", icon: true, fly: "up", at: d3, x: W / 2, y: 1245, anchor: "middle", size: 40, accent, fill: "#1C2416", color: "#FFFFFF", show: [d3, tCta], out: "fade" },

      // Word-synced captions cleanly above the bottom 22% safe band.
      { type: "caption", look: "follow", y: 1410, size: 52, accent, show: [0, tCta] },

      // 3. Brand CTA close.
      { type: "cta", src: "img/app-icon.png", brand: "Fieldnote", button: "Try first 2 stops free", sub: "No ads · Works offline", x: W / 2, y: 920, accent, buttonColor: "#121410", font: font.display, show: [tCta, end], at: tCta + 0.1 },
    ],
    transitions: [{ at: tWhy, type: "fade" }, { at: tCta, type: "zoom" }],
  };
}
