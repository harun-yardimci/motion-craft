// A bar chart race: the ten most populous countries from 1960 to 2020, one decade per sentence. The bars grow and re-sort
// themselves as the narration moves through the decades; the big year in the corner counts along.
// Data: World Bank, total population (SP.POP.TOTL), in millions, rounded.
//   node scripts/motion.mjs examples/population-race.mjs --preview
export const narration = { text: "In 1960, China and India were already far ahead of everyone else. Through the seventies, Indonesia and Brazil kept climbing. By 1990, Pakistan and Nigeria were catching up fast. In the new century, Russia and Japan slipped down the list. By 2020, Nigeria had passed Brazil, and India was close to overtaking China." };
export function build(T, kit) {
  const { W, C } = kit, end = 1e9;
  // When each decade is reached: 1960 at the start, then the decades the sentences talk about.
  const [s2, s3, s4, s5] = ["Through the seventies", "By 1990", "In the new century", "By 2020"].map((s) => T(s));
  const times = [0.8, s2, (s2 + s3) / 2 + 0.3, s3 + 0.5, s4 + 0.6, (s4 + s5) / 2 + 0.6, s5 + 1.2];
  const series = [
    ["China", [667, 818, 981, 1135, 1263, 1338, 1411]],
    ["India", [451, 555, 697, 870, 1057, 1234, 1396]],
    ["United States", [181, 205, 228, 250, 282, 309, 331]],
    ["Indonesia", [88, 115, 147, 181, 214, 242, 274]],
    ["Pakistan", [45, 59, 79, 115, 154, 194, 227]],
    ["Brazil", [72, 96, 122, 150, 176, 196, 213]],
    ["Nigeria", [45, 56, 73, 95, 123, 159, 208]],
    ["Bangladesh", [48, 65, 80, 104, 129, 148, 167]],
    ["Russia", [120, 130, 139, 148, 147, 143, 144]],
    ["Japan", [93, 104, 117, 124, 127, 128, 126]],
  ].map(([label, values]) => ({ label, values }));
  return {
    scene: [
      { type: "text", text: "The world's most populous countries", x: 64, y: 64, size: 34, weight: 800, show: [0, end], in: "rise" },
      { type: "text", text: "Population, millions · World Bank", x: 64, y: 100, size: 20, weight: 600, color: C.soft, show: [0.2, end], in: "fade" },
      { type: "race", show: [0, end], series, keys: ["1960", "1970", "1980", "1990", "2000", "2010", "2020"], times,
        top: 8, x: 250, y: 170, w: 860, h: 500, suffix: " M", swap: 0.5 },
    ],
  };
}
