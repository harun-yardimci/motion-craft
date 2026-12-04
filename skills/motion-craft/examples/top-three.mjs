// A top-3 countdown built from existing elements: rows arrive third, second, first; each bar grows with its number,
// and the winner gets a burst. Numbers: Ethnologue 2023, total speakers (first and second language).
//   node scripts/motion.mjs examples/top-three.mjs --preview
export const size = [1080, 1920], theme = "calm";
export const narration = { text: "The most spoken languages on Earth. In third place, Hindi, with about six hundred ten million speakers. Second, Mandarin Chinese, with one point one billion. And first, English, with almost one and a half billion." };
export function build(T, kit) {
  const { C, font } = kit, end = 1e9, accent = "#E4572E";
  const rows = [
    { rank: 1, name: "English", value: 1.456, at: T("And first") },
    { rank: 2, name: "Mandarin Chinese", value: 1.138, at: T("Second") },
    { rank: 3, name: "Hindi", value: 0.61, at: T("In third place") },
  ];
  // Each row is a card with the rank, the name and a one-bar `bars` chart on a common scale (max), so the bars compare.
  const row = ({ rank, name, value, at }, i) => {
    const y = 640 + i * 270, first = rank === 1, ink = first ? "#FFFFFF" : C.ink, from = i % 2 ? "slideLeft" : "slideRight";
    return [
      { type: "rect", x: 60, y, w: 960, h: 230, rx: 40, fill: first ? accent : "#FFFFFF", stroke: "none", shadow: true, show: [at, end], in: { fx: from, dist: 160, dur: 0.6, ease: "outBack" } },
      { type: "text", text: String(rank), x: 150, y: y + 115, size: 160, weight: 800, font: font.display, color: ink, anchor: "middle", show: [at, end], in: "pop" },
      { type: "text", text: name, x: 260, y: y + 72, size: 54, weight: 800, color: ink, show: [at + 0.1, end], in: "fade" },
      { type: "bars", dir: "right", x: 260, y: y + 118, w: 520, h: 70, gap: 0.3, max: 1.6, data: [{ label: "", value, color: first ? "#FFFFFF" : accent }], decimals: 2, suffix: " bn", size: 40, color: ink, at: at + 0.35, dur: 1.1, show: [at + 0.1, end], in: "fade" },
    ];
  };
  const tFirst = rows[0].at;
  return {
    scene: [
      { type: "kinetic", text: "The most spoken languages", x: 540, y: 340, size: 96, maxWidth: 940, anchor: "middle", valign: "middle", fx: "rise", font: font.display, show: [0, end] },
      { type: "text", text: "total speakers, in billions", x: 540, y: 500, size: 38, weight: 600, color: C.soft, anchor: "middle", show: [0.6, end] },
      ...rows.flatMap(row),
      { type: "burst", x: 150, y: 755, r: 190, n: 14, at: tFirst + 0.25, color: C.yellow, show: [tFirst, end] },
      { type: "text", text: "Source: Ethnologue 2023 (first and second language)", x: 540, y: 1460, size: 26, weight: 500, color: C.soft, anchor: "middle", show: [1, end] },
    ],
  };
}
