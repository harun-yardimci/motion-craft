// A pin locked to a panning photo, and an opacity that drops to zero and comes back (dyn).
export const narration = { text: "The Sun drifts and the pin goes with it. The second sentence stays right here." };
export function build(T) {
  return { bg: "#060A16", scene: [
    { id: "g", type: "photo", src: "img/sun.jpg", from: [0.3, 0.3, 1.2], to: [0.7, 0.6, 1.8], show: [0, 1e9], credit: "NASA/SDO" },
    { type: "pin", on: "g", u: 0.745, v: 0.275, lx: 980, ly: 110, text: "bright region", show: [0, 1e9] },
    { type: "circle", x: 120, y: 600, r: 40, fill: "#3FD0BF", show: [0, 1e9], dyn: "return { opacity: t % 2 < 1 ? 0 : 1 };" },
  ] };
}
