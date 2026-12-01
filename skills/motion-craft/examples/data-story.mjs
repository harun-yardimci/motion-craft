// Data story: one chart explained by the voice. Values appear when they are spoken, a hand circles the one that matters,
// and a note is written by hand. Draft timing (no recording): node scripts/motion.mjs examples/data-story.mjs --preview
export const theme = "calm";
export const narration = { text: "Water does not always boil at one hundred degrees. In Denver, a mile up, it boils at ninety-five. On the summit of Everest it boils at only seventy-one. That is why food takes longer to cook in the mountains." };
export function build(T, kit) {
  const { C, font } = kit, t2 = T("In Denver"), t3 = T("On the summit"), t4 = T("That is why"), end = 1e9;
  const data = [{ label: "Sea level", value: 100 }, { label: "Denver · 1,600 m", value: 95 }, { label: "La Paz · 3,600 m", value: 88 }, { label: "Everest · 8,849 m", value: 71, color: C.red }];
  return { scene: [
    { type: "kinetic", text: "Where does water boil?", x: 80, y: 100, size: 62, font: font.display, color: C.ink, keys: ["boil"], marker: true, show: [0, end] },
    { type: "text", text: "Boiling point of water, °C (approximate)", x: 80, y: 168, size: 24, color: C.soft, show: [0.8, end] },
    // One bar per place, timed so that each arrives as its place is named: the step between bars is half the gap between
    // the second and third sentences.
    { type: "bars", x: 330, y: 230, w: 620, h: 330, dir: "right", suffix: " °C", max: 110, size: 24, color: C.ink, at: t2 - (t3 - t2) / 2, step: (t3 - t2) / 2, dur: 0.8, show: [0, end], data },
    // The hand circles the lowest value when it is spoken.
    { type: "mark", kind: "circle", x: 712, y: 498, w: 116, h: 44, color: C.red, width: 5, at: t3 + 1.6, dur: 1.1, ease: "inOutSine", pen: "hand", show: [t3 + 1.6, end] },
    { type: "write", text: "longer cooking up high", x: 660, y: 640, size: 38, color: C.red, tilt: -4, write: [t4 + 0.3, 1.8], show: [t4 + 0.3, end] },
    { type: "counter", from: 100, to: 71, count: [t3, t3 + 1.4], suffix: " °C", x: 1100, y: 250, size: 64, color: C.ink, show: [t3, end], in: "pop" },
  ] };
}
