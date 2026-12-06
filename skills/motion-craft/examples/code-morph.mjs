// A code walkthrough: a function is typed in, then refactored twice. Each new version morphs from the one before: the tokens
// that stay slide to their new places, the removed ones fade out, the new ones fade in, and the lines being talked about are
// highlighted while the rest dims.
//   node scripts/motion.mjs examples/code-morph.mjs --preview
export const theme = "calm";
export const narration = { text: "Here is a small function that adds up the prices in a cart. It loops over every item and keeps a running total. We can say the same thing with reduce, in a single line. And with a default of zero, an empty cart is handled too. Same result, less code to read." };
export function build(T, kit) {
  const { W } = kit, end = 1e9, [t1, t2, t3, t4, t5] = ["Here is", "It loops", "We can say", "And with", "Same result"].map((s) => T(s));
  const v1 = `function total(cart) {
  let sum = 0;
  for (const item of cart) {
    sum += item.price;
  }
  return sum;
}`;
  const v2 = `function total(cart) {
  return cart.reduce((sum, item) => sum + item.price);
}`;
  const v3 = `const total = (cart) =>
  cart.reduce((sum, item) => sum + item.price, 0);`;
  return {
    scene: [
      { type: "text", text: "Refactoring a loop", x: W / 2, y: 70, size: 34, weight: 800, anchor: "middle", show: [0, end], in: "rise" },
      { type: "code", show: [0.3, end], in: "rise", title: "cart.js", lang: "js", size: 26, y: 150, typing: 34,
        code: [[t1 + 0.4, v1], [t3 + 0.3, v2], [t4 + 0.4, v3]],
        highlight: [[0, []], [t2, [3, 5]], [t3, []], [t4 + 1.4, [2, 2]], [t5, []]] },
    ],
  };
}
