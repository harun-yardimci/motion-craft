// Gallery cell: one film look over the same photo. MK_LOOK chooses the look.
const look = process.env.MK_LOOK ?? "clean";
export const size = [640, 360];
export const narration = { duration: 3 };
export function build() {
  return { look, scene: [
    { type: "photo", src: "../../skills/motion-craft/examples/img/venus-radar.jpg", from: [0.5, 0.5, 1.15], to: [0.5, 0.5, 1.15], show: [0, 9] },
    { type: "glass", text: look, x: 320, y: 326, size: 24, show: [0, 9] },
  ] };
}
