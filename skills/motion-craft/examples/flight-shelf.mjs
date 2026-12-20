// A list short on one stage: three soft 3D objects, one per idea. Each comes in on an arc, does its one action while it is
// talked about (the disc flips, the bullet races in, the propeller spins up), then moves to its place on a shelf that stays on
// screen the whole time, dimmed into the background so the next object is the only hero. At the end all three light up.
// Every object is a `model` built from simple shapes; nothing is a picture. Every moment is tied to the narration.
//   node scripts/motion.mjs examples/flight-shelf.mjs --preview
export const size = [1080, 1920];
export const narration = { text: "Three odd ideas behind flight. One. In 1799, George Cayley engraved the idea of the aeroplane on a small silver disc. Two. The first plane to fly faster than sound was shaped like a bullet. Three. A propeller is just a wing that spins. Three ideas, one shelf." };
export function build(T, kit) {
  const { C, font, W } = kit, end = 1e9;
  const s = { one: T.w("One."), two: T.w("Two."), three: T.w("propeller") - 0.7, end: T("Three ideas, one shelf") };
  const flip = T.w("silver"), race = T.w("bullet"), spinUp = T.w("spins");
  const BG = ["#F4C9C1", "#BFD9F2", "#BFE6CF"], PAPER = "#F3EBDA", SHELF = 1262, HERO = [540, 800];
  const items = [[s.one, s.two], [s.two, s.three], [s.three, s.end]];
  // In on an arc from the right, out to the shelf slot: x and y keys with the motion rules (entrances out-expo, moves in-out).
  const path = (k, slotX, slotY) => {
    const [a, b] = items[k];
    return {
      x: [[0, 1420], [a, HERO[0], 0.5, "outExpo"], [b - 0.6, slotX, 0.55, "inOutSine"]],
      // at the end each one hops in turn, 60 ms apart
      y: [[0, 640], [a, HERO[1], 0.5, "outExpo"], [b - 0.6, slotY, 0.55, "inOutSine"], [s.end + 0.15 + k * 0.06, slotY - 26, 0.22, "outQuad"], [s.end + 0.37 + k * 0.06, slotY, 0.28, "inQuad"]],
      // floats while it is the hero, rests on the shelf
      bob: [[0, 6], [b - 0.6, 0, 0.55]],
      size: [[0, 250], [b - 0.6, 78, 0.55, "inOutSine"], [s.end + 0.5, 96, 3.2, "inOutSine"]],
      // Dimmed into the background once it sits on the shelf, lit again at the end.
      fade: [[0, 0], [b - 0.15, 0.42, 0.4], [s.end + 0.15 + k * 0.06, 0, 0.3]],
      show: [a, end], shadow: true,
    };
  };
  const silver = "#E6EAF4", raised = "#FAFAFF";
  return {
    bg: PAPER, look: "clean",
    scene: [
      ...BG.map((c, k) => ({ type: "rect", x: 0, y: 0, w: W, h: 1920, fill: c, opacity: [[0, 0], [items[k][0], 1, 0.5, "inOutSine"]], show: [0, end] })),
      { type: "rect", x: 0, y: 0, w: W, h: 1920, fill: PAPER, opacity: [[0, 0], [s.end, 1, 0.5, "inOutSine"]], show: [0, end] },
      { type: "kinetic", text: "Three odd ideas behind flight", x: 80, y: 560, size: 100, maxWidth: 920, font: font.display, color: C.ink, keys: ["odd"], accent: C.red, by: "word", show: [0, s.one] },
      // the shelf: one plank for the whole video
      { type: "model", shape: "box", w: 12.8, h: 0.42, d: 1.7, color: "#CC9157", shine: 0.15, x: 540, y: [[0, SHELF + 700], [0.3, SHELF, 0.7, "outExpo"]], size: 78, pitch: 18, show: [0, end] },
      // 1 · the silver disc (Cayley, 1799): flips over when it is named
      { type: "model", ...path(0, 180, SHELF - 100), pitch: 12, yaw: [[0, 20], [flip - 0.05, 200, 0.7, "inOutSine"], [items[0][1] - 0.6, 28, 0.55, "inOutSine"]], 
        parts: [
          { shape: "disc", r: 1, depth: 0.18, color: silver, shine: 0.9 },
          { shape: "box", w: 1, h: 0.07, d: 0.03, at: [0, 0, 0.1], color: raised, shine: 0.7 },
          { shape: "box", w: 0.2, h: 0.78, d: 0.03, at: [-0.15, 0, 0.1], color: raised, shine: 0.7 },
          { shape: "box", w: 0.06, h: 0.7, d: 0.03, at: [0, 0.05, -0.1], color: raised, shine: 0.7 },
        ] },
      // 2 · the bullet (the Bell X-1 was shaped like one): races in when it is named
      { type: "model", ...path(1, 540, SHELF - 50), x: [[0, 1420], [items[1][0], HERO[0], 0.5, "outExpo"], [race - 0.3, -420, 0.25, "inCubic"], [race - 0.05, 1500], [race - 0.04, HERO[0], 0.5, "outExpo"], [items[1][1] - 0.6, 540, 0.55, "inOutSine"]],
        shape: "bullet", length: 2, r: 0.3, color: "#DEA344", shine: 0.8, yaw: [[0, 10], [race - 0.3, 0, 0.3], [items[1][1] - 0.6, -18, 0.55], [s.end + 0.5, -108, 3.2, "inOutSine"]], pitch: [[0, 10], [race - 0.3, 0, 0.3], [items[1][1] - 0.6, 12, 0.55]] },
      // 3 · the propeller: a hub and two blades; spins up when it is named
      { type: "model", ...path(2, 900, SHELF - 90), pitch: 8, yaw: [[0, -20], [items[2][1] - 0.6, -10, 0.55], [s.end + 0.5, 80, 3.2, "inOutSine"]],
        parts: [
          { shape: "cylinder", r: 0.16, h: 0.3, rot: [90, 0, 0], color: "#5B6475", shine: 0.6 },
          { shape: "extrude", points: [[-0.08, 0.1], [0.1, 0.12], [0.06, 0.95], [-0.07, 0.92]], depth: 0.05, color: "#F0E6D2", spin: { axis: "z", speed: 900, at: spinUp } },
          { shape: "extrude", points: [[-0.08, 0.1], [0.1, 0.12], [0.06, 0.95], [-0.07, 0.92]], depth: 0.05, rot: [0, 0, 180], color: "#F0E6D2", spin: { axis: "z", speed: 900, at: spinUp } },
        ] },
      ...items.flatMap(([a, b], k) => [
        { type: "circle", x: 122, y: 330, r: 54, fill: C.ink, show: [a + 0.15, b - 0.1], in: "fade" },
        { type: "text", text: String(k + 1), x: 122, y: 352, size: 64, weight: 800, anchor: "middle", color: "#FFFFFF", font: font.display, show: [a + 0.15, b - 0.1], in: "fade" },
        { type: "text", text: ["A silver disc", "A bullet-shaped plane", "A spinning wing"][k], x: 200, y: 350, size: 58, weight: 800, color: C.ink, font: font.display, show: [a + 0.2, b - 0.1], in: "fade" },
      ]),
      { type: "text", text: "Objects are illustrative models", x: 540, y: 1336, size: 24, anchor: "middle", color: C.ink, opacity: 0.6, show: [s.one, end] },
      { type: "caption", look: "karaoke", y: 1420, size: 52, accent: C.red, plate: { fill: C.ink, edge: "round", opacity: 0.85, pad: 26, padY: 14 }, show: [0, end] },
    ],
  };
}
