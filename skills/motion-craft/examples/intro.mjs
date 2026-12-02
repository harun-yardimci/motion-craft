// What the skill does, in ten seconds: a script and a voice go in, a scene file is written, a video comes out.
// No narration: node scripts/motion.mjs examples/intro.mjs --preview   (the file sets its own length)
export const theme = "night";
export const narration = { duration: 11.5 };
export function build(T, kit) {
  const { C, W, H, font } = kit, t2 = 3.2, t3 = 7.6, end = 1e9;
  const cardX = [70, 470, 870], cw = 340, cy = 230, ch = 330;
  const head = (i, text) => ({ type: "text", text, x: cardX[i] + 4, y: cy - 34, size: 26, weight: 800, font: font.sans, color: C.accent, show: [t2, t3], in: { fx: "rise", delay: 0.15 + i * 0.9 } });
  const card = (i, fill, extra = {}) => ({ type: "rect", x: cardX[i], y: cy, w: cw, h: ch, rx: 22, fill, stroke: "none", shadow: true, show: [t2, t3], in: { fx: "rise", delay: 0.15 + i * 0.9 }, ...extra });
  const code = (n, text, color) => ({ type: "text", text, x: cardX[1] + 26, y: cy + 62 + n * 52, size: 18.5, weight: 500, font: font.mono, color, show: [t2 + 1.4 + n * 0.22, t3], in: "slideRight" });
  const chip = (i, text) => ({ type: "chip", text, x: [250, 640, 1030][i % 3], y: 300 + Math.floor(i / 3) * 104, anchor: "middle", size: 30, fill: i === 1 || i === 3 ? C.accent : C.chip, color: i === 1 || i === 3 ? "#111" : "#fff", show: [t3 + 0.5 + i * 0.16, end], in: "pop" });
  return {
    transitions: [{ at: t2, type: "push" }, { at: t3, type: "wipe" }],
    scene: [
      { type: "stars", n: 140, show: [0, end], opacity: 0.5 },
      // 1 · the claim
      { type: "kinetic", text: "Your script\nbecomes a video.", x: W / 2, y: 300, anchor: "middle", valign: "middle", size: 104, font: font.display, color: "#fff", keys: ["video"], marker: true, by: "word", step: 0.16, at: 0.3, show: [0, t2] },
      { type: "text", text: "motion-craft  ·  an agent skill for Claude Code, Codex and Gemini CLI", x: W / 2, y: 520, anchor: "middle", size: 26, weight: 600, color: C.soft, show: [1.5, t2], in: "rise" },
      // 2 · what goes in, what is written, what comes out
      head(0, "1  You give a script and a voice"), card(0, "#F4F1EA"),
      { type: "kinetic", text: "“Every cut lands\nwhere the voice\nsays it should.”", x: cardX[0] + 28, y: cy + 70, size: 31, leading: 1.45, weight: 700, color: "#1E2A4A", font: font.display, by: "char", fx: "type", step: 0.028, at: t2 + 0.5, show: [t2 + 0.4, t3] },
      { type: "path", d: `M${cardX[0] + 28},${cy + 270} ` + Array.from({ length: 36 }, (_, i) => `l8,${(i % 2 ? 1 : -1) * (8 + 26 * Math.abs(Math.sin(i * 1.7)))}`).join(" "), stroke: "#2A9D8F", width: 4, fill: "none", draw: [[t2 + 0.6, 0], [t2 + 0.6, 1, 1.6, "linear"]], show: [t2 + 0.6, t3] },
      { type: "arrow", x1: cardX[0] + cw + 14, y1: cy + ch / 2, x2: cardX[1] - 14, y2: cy + ch / 2, stroke: C.soft, width: 5, show: [t2 + 1.0, t3], in: "slideRight" },
      head(1, "2  The agent writes a scene"), card(1, "#0B1228", { stroke: "#2A3A66", width: 2 }),
      code(0, 'const t2 = T("Every cut")', "#FFC94A"), code(1, '{ type: "photo", … }', "#8FDB8A"), code(2, '{ type: "caption" }', "#8FDB8A"), code(3, 'transitions: [{ at: t2 }]', "#B79CFF"), code(4, "lint · frames · render", C.soft),
      { type: "arrow", x1: cardX[1] + cw + 14, y1: cy + ch / 2, x2: cardX[2] - 14, y2: cy + ch / 2, stroke: C.soft, width: 5, show: [t2 + 1.9, t3], in: "slideRight" },
      head(2, "3  You get an MP4"), card(2, "#152048"),
      { type: "bars", x: cardX[2] + 34, y: cy + 46, w: cw - 124, h: 170, size: 15, color: C.soft, at: t2 + 2.3, step: 0.1, show: [t2 + 2.2, t3], data: [{ label: "Q1", value: 3 }, { label: "Q2", value: 7, color: C.accent }, { label: "Q3", value: 5 }, { label: "Q4", value: 9, color: C.purple }] },
      { type: "chip", text: "where the voice", x: cardX[2] + cw / 2, y: cy + 276, anchor: "middle", size: 22, fill: C.accent, color: "#111", show: [t2 + 2.7, t3], in: "pop" },
      { type: "icon", name: "play", x: cardX[2] + cw - 46, y: cy + 46, size: 30, color: "#fff", badgeFill: "#2A3A66", show: [t2 + 2.4, t3], in: "pop" },
      // 3 · what it makes
      { type: "text", text: "What it makes", x: W / 2, y: 170, anchor: "middle", size: 60, weight: 800, font: font.display, color: "#fff", show: [t3, end] },
      ...["Photo explainers", "Shorts with captions", "Kinetic typography", "Quote cards", "Data stories", "App walkthroughs"].map((s, i) => chip(i, s)),
      { type: "kinetic", text: "No image or video model. Just code.", x: W / 2, y: 560, anchor: "middle", size: 40, color: C.soft, font: font.display, by: "word", at: t3 + 1.7, show: [t3 + 1.6, end] },
    ],
  };
}
