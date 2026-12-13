// Two pictures of the same thing in the same place: the clouds of Venus, and the ground that radar sees below them. A scanning
// line reveals the second picture, then a lens looks through the clouds at one place. `crop` lines the two discs up.
//   node scripts/motion.mjs examples/venus-xray.mjs --preview
export const theme = "night";
export const narration = { text: "This is Venus, wrapped in cloud from pole to pole. The clouds hide the ground from an ordinary camera. But radar passes straight through. Below the clouds lie highlands and giant volcanoes. Move a window across the clouds, and the hidden world is always there." };
export function build(T, kit) {
  const { C } = kit, end = 1e9, radar = T("But radar"), win = T("Move a window");
  const box = { src: "img/venus-clouds.jpg", inside: "img/venus-radar.jpg", crop: [0, 0, 1, 1], insideCrop: [0.045, 0.045, 0.91, 0.91], x: 350, y: 70, w: 580, h: 580, rx: 290, accent: C.teal, credit: "Clouds: NASA, Mariner 10 (processed color) · Ground: NASA/JPL, Magellan radar · not the same side of the planet" };
  return {
    look: "clean",
    scene: [
      { type: "xray", ...box, fx: "scan", at: radar + 0.5, dur: 2, show: [0, win], marks: [{ u: 0.12, v: 0.58, text: "Thetis Regio: highlands", at: T.w("highlands") }, { u: 0.67, v: 0.46, text: "Atla Regio: volcanoes", at: T.w("volcanoes") }] },
      { type: "xray", ...box, fx: "lens", at: win + 0.4, r: 120, lens: [[win, [0.3, 0.35]], [win + 1.2, [0.68, 0.5], 2], [win + 3.4, [0.42, 0.68], 1.4]], show: [win, end] },
    ],
    transitions: [{ at: win, type: "fade", dur: 0.5 }],
  };
}
