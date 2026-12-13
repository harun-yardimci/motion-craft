// A character made of your own pictures (`mascot` with `poses`: one cut-out picture per pose) explains an object that acts
// (`cutout`: it drops in, pulls paper clips to itself, is shaken). One idea per sentence, at a pace that can be read.
//   node scripts/motion.mjs examples/owl-magnet.mjs --preview
export const size = [1080, 1920], theme = "pastel";
export const narration = { text: "What does a magnet pull? Paper clips jump to it. They are steel, and steel is mostly iron. Shake the magnet, and they hold on. But a gold ring would not move at all.", lang: "en" };
export function build(T, kit) {
  const { W } = kit, end = 1e9, IMG = (n) => `img/${n}.svg`;
  const clips = T.w("Paper"), steel = T("They are steel"), shake = T.w("Shake"), gold = T("But a gold");
  const line = (text, show, keys = []) => ({ type: "kinetic", text, x: W / 2, y: 330, anchor: "middle", size: 84, maxWidth: 900, weight: 800, sync: true, at: show[0], show, keys, accent: "#C0392B" });
  return {
    bg: "#F3E6C8", look: "clean",
    scene: [
      { type: "rect", x: 0, y: 1420, w: W, h: 500, fill: "#E2CDA0", show: [0, end] },
      line("What does a magnet pull?", [0, clips]), line("Paper clips jump to it.", [clips, steel]), line("They are steel, and steel is mostly iron.", [steel, shake], ["iron"]),
      line("Shake the magnet, and they hold on.", [shake, gold]), line("But a gold ring would not move at all.", [gold, end], ["gold"]),
      { type: "cutout", src: IMG("magnet"), x: 330, y: 1400, size: 400, spot: { color: "#E58B6B", opacity: 0.35 }, show: [0, end], move: [[0.2, "drop"], [steel, "still"], [shake + 0.2, "shake"], [gold, "still"]], pull: { src: IMG("paper-clip"), at: clips + 0.1, size: 150, to: [[-0.43, 0.03], [0.43, 0.04], [-0.3, -0.06], [0.28, -0.07], [-0.46, 0.2], [0.47, 0.2]] } },
      { type: "cutout", src: IMG("gold-ring"), x: 300, y: 1560, size: 120, show: [gold, end], move: [[gold + 0.1, "drop"]] },
      { type: "mascot", poses: { curious: IMG("owl-curious"), surprised: IMG("owl-surprised"), explain: IMG("owl-explain"), happy: IMG("owl-happy") }, x: 812, y: 1450, size: 560, flip: true, talk: true, show: [0, end], pose: [[0, "curious"], [clips, "surprised"], [steel, "explain"], [shake, "happy"], [gold, "explain"]] },
    ],
  };
}
