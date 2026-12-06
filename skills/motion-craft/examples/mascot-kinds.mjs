// The three mascot kinds side by side: sprout (a bean with a leaf), ghost (a floating sheet with a rippling hem) and cube (a box
// with an antenna). Every kind takes the same poses, blinking, talking and speech bubble.
//   node scripts/motion.mjs examples/mascot-kinds.mjs --preview
export const theme = "calm";
export const narration = { text: "Meet the three mascots. Sprout waves hello. Ghost floats and explains. And Cube is ready to celebrate." };
export function build(T, kit) {
  const end = 1e9, [t2, t3, t4] = ["Sprout waves", "Ghost floats", "And Cube"].map((s) => T(s));
  const m = (kind, x, pose, at, extra = {}) => ({ type: "mascot", kind, x, y: 650, size: 430, show: [0, end], in: "rise", pose: [[0, "idle"], [at, pose], [at + 2.6, "idle"]], talk: [[at, at + 2.2]], ...extra });
  return {
    scene: [
      { type: "text", text: "sprout · ghost · cube", x: 640, y: 80, size: 34, weight: 800, anchor: "middle", show: [0, end], in: "rise" },
      m("sprout", 260, "wave", t2, { color: "#2A9D8F" }), m("ghost", 640, "explain", t3), m("cube", 1020, "celebrate", t4),
    ],
  };
}
