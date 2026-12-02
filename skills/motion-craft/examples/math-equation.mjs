// Solving an equation step by step: the glyphs two lines share stay or travel, the rest fade (formula with steps), the
// equals signs stay lined up (align), and a number line checks the answer with jumps.
//   node scripts/motion.mjs examples/math-equation.mjs --preview
export const theme = "calm";
export const narration = { text: "To solve two x plus three equals eleven, take three away from both sides. That leaves two x equals eight. Now divide both sides by two, and x is four. Check it on the number line: two jumps of four, then three more, land on eleven." };
export function build(T, kit) {
  const { C, font } = kit, [t2, t3, t4] = ["That leaves", "Now divide", "Check it"].map((s) => T(s)), end = 1e9;
  const note = (text, at, y) => ({ type: "chip", text, x: 930, y, size: 26, fill: C.teal, color: "#fff", show: [at, t4], in: "pop" });
  return { scene: [
    { type: "kinetic", text: "Solve for x", x: 80, y: 100, size: 58, font: font.display, color: C.ink, keys: ["x"], marker: true, show: [0, end] },
    // One formula element carries the whole derivation. Each step is tied to a sentence of the narration.
    { type: "formula", x: 640, y: 300, size: 96, align: "=", color: C.ink, reveal: true, at: 0.5, show: [0.4, end],
      steps: [[0, "2x + 3 = 11"], [T("take three") + 0.6, "2x + 3 - 3 = 11 - 3", 0.9], [t2, "2x = 8", 0.9], [t3 + 1.1, "\\frac{2x}{2} = \\frac{8}{2}", 0.9], [T("and x is"), "x = 4", 0.9]] },
    note("− 3 on both sides", T("take three") + 0.6, 180), note("÷ 2 on both sides", t3 + 1.1, 180 + 66),
    // The check: 4 + 4 + 3 = 11.
    { type: "numberline", x: 140, y: 590, w: 1000, min: 0, max: 12, step: 1, show: [t4, end],
      jumps: [{ from: 0, to: 4, label: "x", draw: [[t4 + 1.6, 0], [t4 + 1.6, 1, 0.6]], show: [t4 + 1.6, end] }, { from: 4, to: 8, label: "x", draw: [[t4 + 2.2, 0], [t4 + 2.2, 1, 0.6]], show: [t4 + 2.2, end] },
        { from: 8, to: 11, label: "+ 3", color: C.teal, draw: [[t4 + 3.2, 0], [t4 + 3.2, 1, 0.6]], show: [t4 + 3.2, end] }] },
  ] };
}
