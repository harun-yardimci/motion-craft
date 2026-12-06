// An exploded view of an app screen: the screenshot lifts apart into its layers (search, focus card, tasks, linked notes, tab
// bar), each part is named as the narration reaches it, and the layers stack back into the screen at the end.
// Image: img/app.png (the example app screen also used in promo.mjs).
//   node scripts/motion.mjs examples/exploded-screen.mjs --preview
export const theme = "calm";
export const narration = { text: "This is the Today screen. Pull it apart, and you can see how it is built. A search bar sits at the top. The focus card shows the time you have free. Below it, the task list. Notes are linked automatically. And the tab bar takes you everywhere else. Put it back together, and it is one calm screen." };
export function build(T, kit) {
  const { W } = kit, end = 1e9, [t1, t2, t3, t4, t5, t6, t7, t8] = ["This is", "Pull it", "A search", "The focus", "Below it", "Notes are", "And the tab", "Put it back"].map((s) => T(s));
  return {
    scene: [
      { type: "text", text: "Anatomy of a screen", x: 64, y: 70, size: 34, weight: 800, show: [0, end], in: "rise" },
      { type: "explode", src: "img/app.png", x: 470, y: 385, w: 270, h: 585, show: [0.2, end], in: "rise", at: t2 + 0.3, close: t8 + 0.3, gap: 78, size: 22,
        layers: [
          { label: "Screen" },
          { region: [0.056, 0.184, 0.887, 0.056], label: "Search" },
          { region: [0.056, 0.257, 0.887, 0.169], label: "Focus card" },
          { region: [0.056, 0.441, 0.887, 0.276], label: "Tasks" },
          { region: [0.056, 0.731, 0.887, 0.159], label: "Linked notes" },
          { region: [0, 0.9, 1, 0.1], r: 0, label: "Tab bar" },
        ],
        active: [[0, -1], [t3, 1], [t4, 2], [t5, 3], [t6, 4], [t7, 5], [t8, -1]] },
    ],
  };
}
