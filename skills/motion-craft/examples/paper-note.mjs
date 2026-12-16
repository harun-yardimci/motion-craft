// Paper note: a hook typed letter by letter onto paper stickers, a second line in plain white, and a doodle arrow that
// curls down to the subject. A short with no narration, carried by one picture.
//   node scripts/motion.mjs examples/paper-note.mjs --frames 0.5,1.4,3.4,4.6,6.5      try plate edge "cloud" or "round"
export const size = [1080, 1920];
export const narration = { duration: 7.5 };
export function build(T, kit) {
  const { W, font, safe } = kit, right = W - safe.x;
  return { bg: "#060A16", scene: [
    { type: "stars", n: 220, show: [0, 1e9], opacity: 0.7 },
    // The subject sits low and drifts slowly, so the text above it has room.
    { type: "disc", src: "img/venus-clouds.jpg", sr: 0.447, sx: 0.452, x: 540, y: [[0, 1250], [7.5, 1210, 7.5, "linear"]], r: [[0, 400], [7.5, 430, 7.5, "linear"]], show: [0, 1e9], fade: 0.6, credit: "NASA, Mariner 10 (processed color)", creditSize: 24, creditY: 1880 },
    // Each line gets its own torn paper sticker; it pops in with the first letter and widens as the letters are typed.
    { type: "kinetic", text: "Here is the\nhottest planet", x: right, y: 300, size: 96, font: font.hand, weight: 700, by: "char", fx: "type", step: 0.05, at: 0.4, anchor: "end", cursor: false, plate: { edge: "torn" }, show: [0, 1e9] },
    { type: "kinetic", text: "Venus · 465 °C\non the ground", x: right, y: 620, size: 76, font: font.hand, weight: 700, color: "#FFFFFF", by: "char", fx: "type", step: 0.04, at: 2.4, anchor: "end", cursor: false, shadow: true, show: [0, 1e9] },
    // Drawn like a pen stroke: the line bows and loops once, then the two strokes of the head.
    { type: "mark", kind: "arrow", x1: 330, y1: 600, x2: 420, y2: 900, bend: -0.25, curl: true, color: "#FFFFFF", width: 7, at: 3.6, dur: 0.9, shadow: true, show: [3.6, 1e9], fade: 0 },
  ] };
}
