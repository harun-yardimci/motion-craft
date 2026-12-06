// Three charts in a row: a donut of where the world's electricity came from in 2023, a slope chart of how each source's share
// moved since 2015, and a gauge for the share that was low-carbon. Each chart arrives with its sentence and the narration
// highlights the slices and lines it talks about.
// Data: Ember, Global Electricity Review 2024 (shares of world electricity generation, rounded).
//   node scripts/motion.mjs examples/electricity-mix.mjs --preview
export const theme = "calm";
export const narration = { text: "In 2023, a third of the world's electricity still came from coal. Gas made another fifth, and hydro power about a seventh. Since 2015, coal's share has fallen, while wind more than doubled and solar grew five times over. Put together, low-carbon sources made thirty-nine percent of all electricity." };
export function build(T, kit) {
  const { W, C } = kit, [t1, t2, t3, t4] = ["In 2023", "Gas made", "Since 2015", "Put together"].map((s) => T(s)), end = 1e9;
  const col = { Coal: "#5B6170", Gas: "#E39B3D", Hydro: "#3B8ED8", Nuclear: "#8C6BC8", Wind: "#2BB3A3", Solar: "#F2C230", Other: "#A3A9B5" };
  const mix = [["Coal", 35], ["Gas", 23], ["Hydro", 14], ["Nuclear", 9], ["Wind", 8], ["Solar", 6], ["Other", 5]].map(([label, value]) => ({ label, value, color: col[label] }));
  const slope = [["Coal", 39, 35], ["Gas", 23, 22], ["Hydro", 16, 14], ["Nuclear", 11, 9], ["Wind", 3.5, 7.8], ["Solar", 1.1, 5.5]].map(([label, from, to]) => ({ label, from, to, color: col[label] }));
  const title = (text, show) => ({ type: "text", text, x: W / 2, y: 64, size: 32, weight: 800, anchor: "middle", show, in: "rise", out: "fade" });
  return {
    scene: [
      title("Where the world's electricity came from, 2023", [0, t3 - 0.1]),
      { type: "donut", data: mix, x: 470, y: 390, r: 220, show: [0.2, t3 - 0.1], out: "fade", at: t1 + 0.3, step: 0.18,
        center: { value: 29500, label: "TWh in total", decimals: 0 }, active: [[0, -1], [t1 + 1.6, 0], [t2, 1], [t2 + 1.4, 2], [t2 + 3, -1]] },
      title("Share of world electricity, 2015 → 2023", [t3, t4 - 0.1]),
      { type: "slope", data: slope, left: "2015", right: "2023", min: 0, max: 40, suffix: "%", decimals: 0, x: 420, y: 150, w: 440, h: 500, size: 22,
        show: [t3, t4 - 0.1], out: "fade", at: t3 + 0.3, step: 0.12, highlight: [[0, []], [T.w("fallen"), ["Coal"]], [T.w("wind"), ["Coal", "Wind"]], [T.w("solar"), ["Coal", "Wind", "Solar"]]] },
      title("Low-carbon share of world electricity, 2023", [t4, end]),
      { type: "gauge", value: 39, suffix: "%", label: "nuclear, hydro, wind, solar and bioenergy", x: W / 2, y: 400, r: 230, show: [t4, end], at: t4 + 0.4,
        bands: [{ to: 39, color: C.teal }, { to: 100, color: C.teal }] },
      { type: "text", text: "Source: Ember, Global Electricity Review 2024", x: W - 40, y: 700, size: 16, weight: 600, anchor: "end", color: C.soft, show: [0, end] },
    ],
  };
}
