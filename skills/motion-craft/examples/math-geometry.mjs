// A right triangle and the Pythagorean theorem: labeled points and sides, a right-angle mark, an angle mark, and a formula
// that turns into numbers step by step.
//   node scripts/motion.mjs examples/math-geometry.mjs --preview
export const theme = "calm";
export const narration = { text: "Take a right triangle with legs three and four. The square on the long side equals the two smaller squares together. Nine plus sixteen is twenty-five. So the long side is five." };
export function build(T, kit) {
  const { C, font } = kit, [t2, t3, t4] = ["The square on", "Nine plus", "So the long"].map((s) => T(s)), end = 1e9;
  const A = [140, 560], B = [540, 560], Cc = [140, 260];           // right angle at A; AB = 4 units, AC = 3 units (100 px each)
  const side = (p, q, label, at, extra = {}) => ({ type: "segment", x1: p[0], y1: p[1], x2: q[0], y2: q[1], label, color: C.ink, width: 5, draw: [[at, 0], [at, 1, 0.6]], show: [at, end], ...extra });
  return { scene: [
    { type: "kinetic", text: "The long side of a right triangle", x: 80, y: 100, size: 50, font: font.display, color: C.ink, keys: ["long"], marker: true, show: [0, end] },
    { type: "poly", points: [A, B, Cc], closed: true, fill: C.teal, stroke: "none", opacity: [[1.6, 0], [1.6, 0.16, 0.6]], show: [1.6, end] },
    side(A, B, "b = 4", 0.5), side(A, Cc, "a = 3", 1.0, { labelSide: -1 }), side(B, Cc, [[0, "c = ?"], [t4, "c = 5"]], 1.5, { color: C.red, labelColor: C.red }),
    { type: "angle", x: A[0], y: A[1], p1: B, p2: Cc, right: true, r: 44, color: C.ink, show: [1.3, end] },
    { type: "angle", x: B[0], y: B[1], p1: Cc, p2: A, r: 70, label: "θ", color: C.purple, draw: [[2.0, 0], [2.0, 1, 0.5]], show: [2.0, end] },
    { type: "point", x: A[0], y: A[1], label: "A", labelAt: "bl", show: [0.5, end] }, { type: "point", x: B[0], y: B[1], label: "B", labelAt: "br", show: [0.5, end] }, { type: "point", x: Cc[0], y: Cc[1], label: "C", labelAt: "tl", show: [1.0, end] },
    // The theorem, then the numbers, then the answer. \textcolor colors one term.
    { type: "formula", x: 940, y: 330, size: 66, align: "=", color: C.ink, show: [t2, end], in: "rise",
      steps: [[t2, "a^2 + b^2 = \\textcolor{#D9534F}{c}^2"], [t3 - 1.2, "3^2 + 4^2 = \\textcolor{#D9534F}{c}^2", 0.8], [t3, "9 + 16 = \\textcolor{#D9534F}{c}^2", 0.8], [t3 + 1.4, "25 = \\textcolor{#D9534F}{c}^2", 0.8], [t4, "\\textcolor{#D9534F}{c} = 5", 0.8]] },
    { type: "table", x: 760, y: 470, cellW: [130, 130, 130], cellH: 58, rows: [["side", "length", "square"], ["a", 3, 9], ["b", 4, 16], ["c", 5, 25]], at: t3, step: 0.12, highlight: [[3, 1], [3, 2]], highlightAt: t4 + 0.4, show: [t3 - 0.2, end] },
  ] };
}
