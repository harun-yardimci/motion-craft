// Morph and page transitions: a card that grows into a detail view (morph), app-style page changes (slideOver, sheet, tab),
// a shape that turns into another (tween), a marker that rides along a route (along), a finger that taps (pointer) and a
// hand that draws (pen).
//   node scripts/motion.mjs examples/morph.mjs --preview
export const theme = "night";
export const narration = { text: "Three worlds, three cards. Pick Venus, and its card grows into the page. A detail page slides over it. A sheet rises from the bottom with the numbers. Tabs change with a soft fade. A circle turns into a star, and a probe rides along its route." };
const IMG = (n) => `img/${n}.jpg`;
export function build(T, kit) {
  const { C, W, H, font } = kit, [t2, t3, t4, t5, t6] = ["Pick Venus", "A detail page", "A sheet rises", "Tabs change", "A circle turns"].map((s) => T(s)), end = T.end + 2;
  const page = (fill, show) => ({ type: "rect", x: 0, y: 0, w: W, h: H, fill, stroke: "none", show });
  const card = (i, name, img, show, extra = {}) => ({ type: "frame", src: IMG(img), x: 90 + i * 380, y: 220, w: 340, h: 340, rx: 28, from: [0.5, 0.5, 1], to: [0.5, 0.5, 1], show, ...extra });
  const label = (i, text, show, extra = {}) => ({ type: "text", text, x: 260 + i * 380, y: 610, size: 34, weight: 800, color: "#fff", anchor: "middle", font: font.display, show, ...extra });
  const star = (cx, cy, R, r) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r : R; return `${i ? "L" : "M"}${(cx + q * Math.cos(a)).toFixed(1)},${(cy + q * Math.sin(a)).toFixed(1)}`; }).join(" ") + " Z";
  const circle = (cx, cy, R) => `M${cx - R},${cy} A${R},${R} 0 1 1 ${cx + R},${cy} A${R},${R} 0 1 1 ${cx - R},${cy} Z`;
  return {
    transitions: [{ at: t2, type: "morph" }, { at: t3, type: "slideOver" }, { at: t4, type: "sheet" }, { at: t5, type: "tab" }, { at: t6, type: "fade" }],
    scene: [
      { type: "stars", n: 160, show: [0, t3], opacity: 0.6 },
      // 1 · three cards
      { type: "text", text: "Pick a world", x: 90, y: 130, size: 60, weight: 800, color: "#fff", font: font.display, show: [0, t2] },
      card(0, "Sun", "sun", [0, t2], { credit: "NASA/SDO · NASA, Mariner 10 · NASA/JPL, Magellan" }), label(0, "The Sun", [0, t2]),
      card(1, "Venus", "venus-clouds", [0, t2], { morph: "hero" }), label(1, "Venus", [0, t2], { morph: "name" }),
      card(2, "Radar", "venus-radar", [0, t2]), label(2, "Venus by radar", [0, t2]),
      // a finger comes in and taps the Venus card just before it opens
      { type: "pointer", x: [[0, 900], [t2 - 1.1, 470, 0.7]], y: [[0, 760], [t2 - 1.1, 400, 0.7]], tap: [t2 - 0.3], show: [0.3, t2] },
      // 2 · the Venus card has grown into the page: same morph keys on the new frame and title
      { type: "frame", src: IMG("venus-clouds"), x: 90, y: 110, w: 520, h: 520, rx: 36, from: [0.5, 0.5, 1], to: [0.5, 0.5, 1.06], show: [t2, t3], morph: "hero", credit: "NASA, Mariner 10 (processed color)" },
      { type: "text", text: "Venus", x: 680, y: 220, size: 110, weight: 800, color: "#fff", font: font.display, show: [t2, t3], morph: "name" },
      { type: "kinetic", text: "Second planet from the Sun.\nHotter than Mercury.", x: 680, y: 340, size: 36, color: C.soft, by: "line", at: t2 + 0.6, show: [t2, t3] },
      // 3 · a detail page slides over
      page("#101A33", [t3, t4]),
      { type: "frame", src: IMG("venus-radar"), x: 700, y: 110, w: 490, h: 500, rx: 28, from: [0.45, 0.5, 1.2], to: [0.55, 0.5, 1.3], show: [t3, t4], credit: "NASA/JPL, Magellan radar" },
      { type: "text", text: "Under the clouds", x: 90, y: 180, size: 64, weight: 800, color: "#fff", font: font.display, show: [t3, t4] },
      { type: "kinetic", text: "Radar maps the ground\nthat light cannot reach.", x: 90, y: 300, size: 38, color: C.soft, by: "line", at: t3 + 0.5, show: [t3, t4] },
      // 4 · a sheet rises with the numbers
      page("#F4F1EA", [t4, t5]),
      { type: "text", text: "Surface temperature, °C", x: 90, y: 120, size: 50, weight: 800, color: "#1E2A4A", font: font.display, show: [t4, t5] },
      { type: "bars", x: 200, y: 200, w: 880, h: 380, color: "#1E2A4A", size: 26, suffix: "°", at: t4 + 0.5, show: [t4, t5], data: [{ label: "Mercury", value: 167 }, { label: "Venus", value: 465, color: "#E0703A" }, { label: "Earth", value: 15 }, { label: "Mars", value: 20 }] },
      // 5 · another tab of the same sheet
      page("#F4F1EA", [t5, t6]),
      { type: "text", text: "Length of a day, in Earth days", x: 90, y: 120, size: 50, weight: 800, color: "#1E2A4A", font: font.display, show: [t5, t6] },
      { type: "bars", x: 200, y: 200, w: 880, h: 380, color: "#1E2A4A", size: 26, at: t5 + 0.3, show: [t5, t6], data: [{ label: "Mercury", value: 176 }, { label: "Venus", value: 117, color: "#E0703A" }, { label: "Earth", value: 1 }, { label: "Mars", value: 1 }] },
      // 6 · shape tween and motion along a path
      { type: "stars", n: 160, show: [t6, end], opacity: 0.6 },
      { type: "path", tween: true, d: [[t6, circle(260, 360, 120)], [t6 + 0.9, star(260, 360, 150, 62), 0.9, "outBack"]], fill: C.accent, stroke: "none", show: [t6, end] },
      { type: "mark", kind: "circle", x: 130, y: 240, w: 260, h: 240, color: "#fff", width: 5, at: t6 + 1.3, dur: 1.6, ease: "inOutSine", pen: "hand", show: [t6 + 1.3, end] },
      { id: "trip", type: "route", points: [[520, 520], [700, 260], [900, 470], [1120, 220]], draw: [[t6 + 1.2, 0], [t6 + 1.2, 1, 2.4, "inOutSine"]], dash: "2 16", show: [t6 + 1, end] },
      { type: "icon", name: "rocket-launch", x: 0, y: 0, size: 64, color: C.accent, badge: false, along: "trip", progress: [[t6 + 1.2, 0], [t6 + 1.2, 1, 2.4, "inOutSine"]], orient: 45, show: [t6 + 1.2, end] },
    ],
  };
}
