// A headline whose last word changes with the narration, three ways: morph (shared letters slide to their new place), slot (the
// letters roll like a slot machine reel) and fade. The line stays centred while the word's width eases to the next.
//   node scripts/motion.mjs examples/word-swap.mjs --preview
export const theme = "calm";
export const narration = { text: "Good software is fast. It is simple. And it is yours. Some words morph, some roll, and some just fade." };
export function build(T, kit) {
  const { W, C } = kit, end = 1e9, w = (s) => T.w(s);
  return {
    scene: [
      { type: "swap", fx: "morph", prefix: "Software that is", text: [[0, "fast"], [w("simple"), "simple"], [w("yours"), "yours"]], x: W / 2, y: 230, size: 64, anchor: "middle", show: [0, end], in: "rise" },
      { type: "swap", fx: "slot", prefix: "Rolls:", text: [[0, "1999"], [w("simple"), "2025"], [w("yours"), "2026"]], x: W / 2, y: 380, size: 56, anchor: "middle", show: [0, end], in: "rise", accent: C.red },
      { type: "swap", fx: "fade", text: [[0, "fast."], [w("simple"), "simple."], [w("yours"), "yours."]], x: W / 2, y: 520, size: 56, anchor: "middle", show: [0, end], in: "rise", accent: C.purple },
    ],
  };
}
