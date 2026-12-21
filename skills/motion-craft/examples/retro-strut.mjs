// Music bumper, no narration. The cat plants one foot per beat, then strikes a pose.
export const theme = "archive";
const beat = 0.42, steps = 6, stop = steps * beat;
export const narration = { duration: stop + 2 };
export function build(T, { font, W, H }) {
  const ink = "#19172D", gold = "#FFBB39", red = "#E94432", paper = "#FFF1CC";
  const size = 443, x = 181, finish = x + steps * size * 0.14;
  const rect = (x, y, w, h, fill) => ({ type: "rect", x, y, w, h, fill, stroke: "none", fade: 0 });
  const swing = (a, b) => Array.from({ length: steps + 1 }, (_, i) => [Math.max(0, i - 1) * beat, i % 2 ? b : a, beat, "inOutSine"]);
  return { bg: gold, look: "clean", scene: [
    rect(0, 0, W, 96, ink), rect(0, 607, W, H - 607, paper),
    ...Array.from({ length: 13 }, (_, i) => rect(102 * i, 638 + i % 2 * 41, 102, 41, ink)),
    { type: "text", x: 60, y: 53, text: "THE ALLEY CATS     /     SIDE B", tracking: 5, size: 31, font: font.mono, color: paper, fade: 0 },
    { type: "kinetic", font: font.poster, text: "OFF\nBEAT!", color: ink, keys: ["beat"], accent: red, x: 780, y: 247,
      size: 171, leading: 1.11, by: "char", fx: "pop", step: beat / 2, rot: -7, ox: 780, oy: 247 },
    ...[0, 1, 2].map((i) => ({ type: "path", d: "M0 0v-70l49 -12v64q0 22 -23 18q-25 -14 13 -28v-34l-29 7v56q0 22 -24 18q-22 -15 14 -26Z",
      fill: ink, stroke: "none", tx: 74 + i * 78, ty: swing(246 - i * 15, 211 - i * 15), rot: 12 * (i - 1), sc: 0.72, show: [(i + 2) * beat, 1e9] })),
    { type: "mascot", kind: "cat", color: red, accent: paper, fade: 0, size, y: 605, x: [[0, x], [0, finish, stop, "linear"]],
      pose: [[0, "idle"], [stop, "celebrate"]], rig: { stride: [[0, 0], [0, steps / 2, stop, "linear"]], head: swing(-7, 7),
        armL: [...swing(62, 12), [stop, 132, 0.22]], armR: [...swing(12, 62), [stop, 132, 0.22]] } },
  ] };
}
