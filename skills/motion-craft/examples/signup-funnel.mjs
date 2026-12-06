// A conversion funnel: each stage opens out from the centre as the narration reaches it, with the share kept from the stage
// before on the right. The numbers are an example (said on screen); use your product's real figures.
//   node scripts/motion.mjs examples/signup-funnel.mjs --preview
export const theme = "calm";
export const narration = { text: "Twelve thousand people visited the page. Fewer than half opened the sign-up form. Two thousand finished it, and nine hundred came back the next week." };
export function build(T, kit) {
  const { W, C } = kit, end = 1e9, [t1, t2, t3] = ["Twelve thousand", "Fewer than", "Two thousand"].map((s) => T(s));
  return {
    scene: [
      { type: "text", text: "From visit to habit", x: W / 2, y: 64, size: 34, weight: 800, anchor: "middle", show: [0, end], in: "rise" },
      { type: "funnel", show: [0, end], x: 330, y: 120, w: 620, h: 520, size: 26,
        data: [{ label: "Visited", value: 12000 }, { label: "Opened form", value: 5400 }, { label: "Signed up", value: 2000 }, { label: "Came back", value: 900 }],
        times: [t1 + 0.3, t2 + 0.3, t3 + 0.2, T.w("nine")] },
      { type: "text", text: "Example numbers", x: W - 40, y: 700, size: 16, weight: 600, anchor: "end", color: C.soft, show: [0, end] },
    ],
  };
}
