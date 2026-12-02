// A curve, a point that rides it, the tangent at that point and the area under the curve: plane with tracers, tangents and
// areas, each driven by keyframes tied to the narration, plus typeset formulas.
//   node scripts/motion.mjs examples/math-tangent.mjs --preview
export const theme = "calm";
export const narration = { text: "This is the curve y equals x squared. Slide a point along it, and the tangent line tilts as it goes. At x equals one the slope is exactly two. Now fill the area under the curve from zero to one. It is one third." };
export function build(T, kit) {
  const { C, font } = kit, [t2, t3, t4, t5] = ["Slide a point", "At x equals", "Now fill", "It is one"].map((s) => T(s)), end = 1e9;
  const ride = [[t2, -1.6], [t2 + 0.3, 1.7, t3 - t2 - 0.6, "inOutSine"], [t3, 1, 0.9, "inOutSine"]];   // the point's x over time
  return { scene: [
    { type: "kinetic", text: "Slope and area", x: 80, y: 90, size: 54, font: font.display, color: C.ink, show: [0, end] },
    { type: "plane", x: 90, y: 150, w: 680, h: 500, xmin: -2, xmax: 2, ymin: -1, ymax: 4, step: 1, xlabel: "x", ylabel: "y", show: [0.3, end],
      curves: [{ fn: "x * x", color: C.teal, draw: [[0.6, 0], [0.6, 1, 1.4, "inOutSine"]] }],
      areas: [{ fn: "x * x", from: 0, to: [[t4, 0], [t4 + 0.3, 1, 1.6, "inOutSine"]], color: C.yellow, opacity: 0.55, show: [t4, end] }],
      tangents: [{ fn: "x * x", at: ride, length: 2.2, color: C.red, show: [t2 + 0.2, t4] }],
      tracers: [{ fn: "x * x", x: ride, label: "slope", color: C.red, show: [t2, t4] }] },
    { type: "formula", tex: "y = x^2", x: 1010, y: 220, size: 64, color: C.teal, reveal: true, show: [0.8, end] },
    { type: "formula", tex: "\\frac{dy}{dx} = 2x", x: 1010, y: 360, size: 56, color: C.red, show: [t2 + 0.6, end], in: "rise" },
    { type: "formula", steps: [[t4, "\\int_0^1 x^2\\,dx"], [t5, "\\int_0^1 x^2\\,dx = \\frac{1}{3}", 0.9]], x: 1010, y: 540, size: 52, color: C.ink, show: [t4 + 0.3, end], in: "rise" },
  ] };
}
