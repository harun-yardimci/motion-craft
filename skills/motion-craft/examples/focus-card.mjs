// Focus card: a region of a photo is lifted forward while the rest dims; the card follows a panning photo.
//   node scripts/motion.mjs examples/focus-card.mjs --lint
//   node scripts/motion.mjs examples/focus-card.mjs --frames 1.5,2.75,2.9,3.3,4.5,5.3,6,6.35,6.6,8,9.4,10.2,10.5,10.62,11.5,12.5
export const size = [1080, 1920];
export const narration = { text: "The surface of the Sun is not the same everywhere. This bright region comes forward and the rest goes dark. On the radar image of Venus the camera pans, and the card stays on its spot. In the end the card settles back into place." };
const IMG = (n) => `img/${n}.jpg`;
export function build(T, kit) {
  const b = T("This bright"), c = T("On the radar"), d = T("In the end"), end = T.end + 1.5;
  const head = (text, show) => ({ type: "text", text, x: 540, y: 330, size: 78, weight: 800, font: "MKDisplay", color: "#fff", anchor: "middle", shadow: true, show });
  return { bg: "#060A16", scene: [
    { type: "stars", n: 260, show: [0, 1e9], opacity: 0.8 },
    // 1 · the card rises out of a photo card; the label and the accent border belong to the card
    { id: "g", type: "frame", src: IMG("sun"), x: 90, y: 460, w: 900, h: 860, from: [0.5, 0.5, 1], to: [0.5, 0.5, 1.06], show: [0, c], credit: "NASA/SDO", creditSize: 24, creditY: 1380 },
    head("Not the same everywhere", [0, b]), head("A bright region", [b, c]),
    { type: "focus", on: "g", u: 0.6, v: 0.14, w: 0.3, h: 0.28, scale: 1.7, dim: 0.55, stroke: "#FFC94A", label: "active region", show: [b, c - 0.5], emph: [{ fx: "pulse", at: b + 2.2, amp: 0.05 }] },
    // 2 · a full-screen photo pans; the card follows its region, stays inside the safe area, and the rest blurs
    { id: "r", type: "photo", src: IMG("venus-radar"), from: [0.42, 0.5, 1.1], to: [0.58, 0.5, 1.3], show: [c, end], credit: "NASA/JPL, Magellan radar", creditSize: 24, creditY: 1480 },
    { type: "focus", on: "r", u: 0.38, v: 0.42, w: 0.24, h: 0.16, scale: 1.5, tilt: 2, pad: 10, dim: 0.35, defocus: 6, safe: kit.safe, show: [c + 0.8, d + 1.2] },
    // on a full-screen photo the dim covers the whole frame: titles are written after the focus so they stay bright
    head("The card stays put", [c, d]), head("It settles back", [d, end]),
  ] };
}
