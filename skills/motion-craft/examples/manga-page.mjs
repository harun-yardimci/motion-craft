// A three-panel gag. Keep the setup visible while the clock changes and a close-up replaces the night sky.
export const theme = "newspaper";
export const narration = { text: "Just one more chapter before bed. Then the alarm went off. How is it already morning?" };

export function build(T, { C, font }) {
  const ring = T("Then the alarm"), shock = T("How is it");
  const left = { x: 36, y: 36, w: 490, h: 648 }, clock = { x: 550, y: 36, w: 694, h: 248 }, right = { x: 550, y: 308, w: 694, h: 376 };
  const night = { show: [0, shock], fade: 0, stroke: "none" };
  const page = [0, 1e9], cat = { type: "mascot", kind: "cat", color: C.accent, accent: "#FFFFFF", fade: 0 };
  const label = (x, y, w, h, text, size, at, fill, color) => [
    { type: "rect", x, y, w, h, fill, stroke: C.ink, width: 9, show: [at, 1e9], fade: 0 },
    { type: "text", text, x: x + w / 2, y: y + h / 2 + 4, size, anchor: "middle", font: font.poster, color, show: [at, 1e9], fade: 0 },
  ];
  return { bg: C.bg, scene: [
    { type: "panel", ...clock, effect: "tone", show: [0, ring], fade: 0 },
    ...label(705, 76, 364, 164, "23:59", 138, 0, C.ink, C.paper).map((o) => ({ ...o, show: [0, ring] })),
    { type: "panel", ...right, effect: "plain", fill: C.ink, show: [0, shock], fade: 0 },
    { type: "path", d: "M983 362A104 104 0 1 0 1117 479A114 114 0 0 1 983 362", fill: C.paper, ...night },
    ...Array.from({ length: 18 }, (_, i) => ({ type: "path", d: "M0 -12L3 -3L9 0L3 3L0 12L-3 3L-9 0L-3 -3Z",
      tx: 590 + (i * 271) % 590, ty: 341 + (i * 83) % 205, fill: C.paper, ...night })),
    { type: "path", fill: C.grid, d: "M556 674V598H619V554H683V614H751V571H833V638H891V607H980V582H1033V630H1120V563H1176V612H1239V674Z", ...night },
    { ...cat, panel: { ...left, effect: "tone" }, pose: "think", x: 282, y: 889, size: 764, show: page,
      rig: { head: [[0, -8], [ring, 6, 0.15]] }, talk: [[0, ring]] },
    ...label(64, 65, 286, 72, "ONE MORE…", 49, 0, C.paper, C.ink),
    ...label(207, 573, 310, 84, "CHAPTER.", 62, T.w("chapter"), C.ink, C.paper),
    { type: "panel", ...clock, effect: "speed", ink: C.ink, fill: C.accent, show: [ring, 1e9], fade: 0 },
    ...label(705, 76, 364, 164, "06:00", 138, ring, C.paper, C.ink),
    { ...cat, panel: { ...right, effect: "impact" }, pose: "surprised", x: 822, y: 1054, size: 878,
      rig: { head: -7 }, show: [shock, 1e9] },
    ...label(1005, 332, 208, 86, "WHAT?!", 55, shock, C.accent, "#FFFFFF"),
  ] };
}
