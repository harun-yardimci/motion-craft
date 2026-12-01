// Gallery cell: one transition, caught mid-way between two pages. MK_TR chooses the transition.
const type = process.env.MK_TR ?? "fade";
export const size = [640, 360];
export const narration = { duration: 3 };
export function build(T, kit) {
  const { W, H, font } = kit, at = 1.5;
  const page = (fill, ink, label, show) => [
    { type: "rect", x: 0, y: 0, w: W, h: H, fill, stroke: "none", show },
    { type: "rect", x: 60, y: 70, w: 220, h: 130, rx: 18, fill: ink, fillOpacity: 0.16, stroke: "none", show, ...(type === "morph" ? { morph: "card", ...(label === "B" ? { x: 300, y: 60, w: 280, h: 230 } : {}) } : {}) },
    { type: "text", text: label, x: label === "A" ? 520 : 120, y: 250, size: 120, weight: 800, color: ink, font: font.display, anchor: "middle", show },
  ];
  return { transitions: [{ at, type, dur: 1 }], scene: [...page("#F2B33D", "#1E2A4A", "A", [0, at]), ...page("#1E2A4A", "#FFFFFF", "B", [at, 9]),
    { type: "glass", text: type, x: W / 2, y: 326, size: 24, show: [0, 9] }] };
}
