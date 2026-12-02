// A price that moves with the story: digits roll like an odometer, the color and arrow follow the direction, the change
// is shown in points and percent, a small line draws the price so far, and a ticker tape runs underneath.
// The company and every number are made up.
//   node scripts/motion.mjs examples/price-ticker.mjs --preview
export const theme = "night";
export const narration = { text: "Acme opened the day at one hundred twenty-four dollars. Strong results pushed it up to one thirty-one before noon. Then a rumor sent it sliding, down to one nineteen. By the close it had won most of it back, at one twenty-seven." };
export function build(T, kit) {
  const { C, W, font } = kit, [t2, t3, t4] = ["Strong results", "Then a rumor", "By the close"].map((s) => T(s)), end = 1e9;
  // The price path, tied to the sentences: each value is reached over the given seconds.
  const values = [[0, 124.1], [t2 + 0.8, 131.45, 2.2, "inOutCubic"], [t3 + 0.9, 119.2, 2.0, "inOutCubic"], [t4 + 0.6, 126.9, 1.8, "inOutCubic"]];
  return { scene: [
    { type: "text", text: "ACME CORP · NASDAQ-LIKE · INTRADAY", x: 110, y: 120, size: 24, weight: 700, font: font.sans, color: C.soft, show: [0, end] },
    { type: "price", values, base: 124.1, prefix: "$", decimals: 2, label: "ACME", x: 110, y: 330, size: 132, spark: { w: 460, h: 170, x: 700, y: 210 }, show: [0, end], in: "rise" },
    { type: "glass", text: "Strong results", x: 930, y: 460, size: 26, show: [t2 + 0.4, t3 - 0.1], in: "pop", out: "fade" },
    { type: "glass", text: "Rumor", x: 930, y: 460, size: 26, show: [t3 + 0.4, t4 - 0.1], in: "pop", out: "fade" },
    { type: "glass", text: "Close", x: 930, y: 460, size: 26, show: [t4 + 0.4, end], in: "pop" },
    { type: "ticker", y: 640, h: 56, speed: 80, show: [0, end], items: [
      { label: "ACME", value: 126.90, change: 2.26 }, { label: "GLOBEX", value: 88.12, change: -1.04 }, { label: "INITECH", value: 42.70, change: 0.35 },
      { label: "UMBRELLA", value: 15.02, change: -3.80 }, { label: "HOOLI", value: 301.55, change: 1.12 }, { label: "STARK", value: 1204.00, change: 0.00 } ] },
  ] };
}
