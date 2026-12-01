// Quote card: a sentence of unknown length fitted to its box, the key word highlighted, a source line. No narration.
//   node scripts/motion.mjs examples/quote-card.mjs --preview        try --theme poster, --theme calm, --theme archive
export const size = [1080, 1920], theme = "newspaper";
export const narration = { duration: 8 };
export function build(T, kit) {
  const { C, W, font, safe } = kit;
  return { scene: [
    { type: "rect", x: safe.x, y: 470, w: 140, h: 16, fill: C.accent, stroke: "none", show: [0, 1e9], in: "wipe" },
    // The quote is wrapped at maxWidth and shrunk until it fits maxHeight, so any sentence can be dropped in.
    { type: "kinetic", text: "Measure twice,\ncut once.", x: safe.x, y: 650, size: 280, maxWidth: safe.w, maxHeight: 780, leading: 1.02, font: font.display, color: C.ink, keys: ["once"], marker: true, by: "word", fx: "reveal", step: 0.22, at: 0.5, upper: true, show: [0, 1e9] },
    { type: "mark", kind: "underline", x: safe.x, y: 1330, w: 460, h: 20, color: C.ink, width: 8, at: 2.6, dur: 0.7, pen: "marker", show: [2.6, 1e9] },
    { type: "lower", x: safe.x, y: 1430, title: "Carpenters' proverb", sub: "on checking before you commit", size: 54, show: [3.4, 1e9], in: "slideRight" },
  ] };
}
