// Before and after: two panels, the second revealed by a divider that sweeps across, then peeks back once so the eye can
// compare. Tie the sweep to the sentence that names the change. The app and the numbers are made up.
//   node scripts/motion.mjs examples/compare.mjs --preview
export const size = [1080, 1920], theme = "calm";
export const narration = { text: "Before the redesign, checkout took four minutes and a lot of patience. After it, the same order takes under a minute. Look at the difference once more." };
export function build(T, kit) {
  const { C, font } = kit, t2 = T("After it"), t3 = T("Look at"), end = 1e9;
  return { scene: [
    { type: "compare", show: [0, end], at: t2, dur: 0.9, peek: { at: t3 + 0.2, amount: 0.45, dur: 1.4 }, title: "Checkout, redesigned", font: font.display, size: 300,
      before: { label: "Before", value: "4 min", lines: ["to check out", "seven screens, two forms", "one in three gave up"], fill: "#ECE7DD", color: "#2B2B33" },
      after: { label: "After", value: "52 s", lines: ["to check out", "one screen, saved card", "nine in ten finish"], fill: C.accent, color: "#FFFFFF" } },
  ] };
}
