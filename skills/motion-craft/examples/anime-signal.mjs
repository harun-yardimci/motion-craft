// A rooftop at dusk. Three depth planes glide past each other. The pilot follows a signal across the sky.
export const theme = "night";
export const narration = { text: "For years the sky was silent. Then a spark crossed the horizon. Someone heard us." };
export function build(T, { W, H, font }) {
  const spark = T("Then a spark"), reply = T("Someone heard"), end = 1e9;
  const navy = "#211B42", peach = "#FFD49B", white = "#FFF9E7", pink = "#FF7189";
  const glide = (distance) => [[0, 0], [0, -distance, T.end, "linear"]];
  const flat = { stroke: "none", fade: 0 };
  const cloud = (x, y, s) => ({ type: "path", ...flat, fill: "#FFB8B4", opacity: 0.66,
    d: "M0 0L84 -9Q112 -35 154 -25Q212 -77 301 -22Q361 -34 414 -6L563 0Z", sc: s, tx: [[0, x], [0, x - 92, T.end, "linear"]], ty: y });
  const city = (level, fill, speed) => Array.from({ length: 31 }, (_, i) => {
    const x = i * 52, y = level - 95 * Math.sin(51 * i + level) ** 2, tx = glide(speed);
    return [
      { type: "path", d: `M${x} 670V${y}h14v-12h6v-28h2v28h9v12h25V670Z`, fill, tx, ...flat },
      { type: "path", d: `M${x + 11} ${y + 15}h8v9h-8Z m0 35h8v9h-8Z m19 0h8v9h-8Z`, fill: i % 3 ? peach : pink, opacity: 0.65, tx, ...flat },
    ];
  }).flat();
  const captions = [["THE LAST", "SIGNAL"], ["A SPARK", "AT DUSK"], ["THEY", "HEARD US."]];
  const beats = [0, spark, reply, end];
  return { look: "clean", scene: [
    { type: "rect", x: 0, y: 0, w: W, h: H, grad: { type: "linear", x2: 0, y2: 1, stops: [[0, "#292157"], [0.39, "#9454A5"], [0.67, "#FF9287"], [0.86, peach]] }, ...flat },
    { type: "circle", x: 811, y: 414, r: 166, fill: white, ...flat },
    cloud(551, 365, 1.1), cloud(1030, 216, 0.87), cloud(-140, 421, 1.4),
    ...Array.from({ length: 46 }, (_, i) => ({ type: "circle", ...flat, x: (i * 419) % W, y: (i * i * 71) % 318, r: i % 4 ? 1.4 : 3, fill: white })),
    ...city(546, "#885082", 68), ...city(628, "#463667", 154),
    { type: "rect", x: 0, y: 644, w: W, h: 76, fill: navy, ...flat },
    { type: "rect", x: 0, y: 644, w: W, h: 6, fill: pink, ...flat },
    { type: "path", d: "M-22 0L-4 -4L0 -29L4 -4L280 -81L5 4L0 29L-4 4Z", fill: white, stroke: "none", glow: true,
      tx: [[0, 1320], [spark, 552, reply - spark, "linear"]], ty: [[0, -52], [spark, 215, reply - spark, "linear"]], show: [spark, reply] },
    { type: "mascot", kind: "pilot", color: "#4370B6", accent: "#FF465D", size: 553, x: 957, y: 652, flip: true, fade: 0,
      pose: [[0, "sad"], [spark, "curious"], [reply, "wave"]], look: [[0, [0, 0.6]], [spark, [0.7, -0.57]], [reply, [0.4, 0]]],
      rig: { head: [[0, 7], [spark, -9, 0.25], [reply, 3, 0.32]], armR: [[0, 12], [spark, 64, 0.35], [reply, 94, 0.25]] } },
    { type: "text", x: 79, y: 110, text: "ORBIT    /    EP. 01", tracking: 6, font: font.mono, size: 26, color: peach, fade: 0 },
    ...captions.map((lines, i) => ({ type: "kinetic", x: 75, y: 208, text: lines.join("\n"), size: 114, font: font.poster,
      leading: 1.07, color: white, by: "line", fx: "reveal", step: 0.1, show: [beats[i], beats[i + 1]], fade: 0.16 })),
  ] };
}
