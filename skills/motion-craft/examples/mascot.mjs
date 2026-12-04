// A code-drawn mascot explains something in a vertical short: it changes pose with each sentence, its mouth moves with the
// narration's words, and a speech bubble types out what it says. The sky, hills and clouds are plain shapes.
//   node scripts/motion.mjs examples/mascot.mjs --preview
export const size = [1080, 1920], theme = "pastel";
export const narration = { text: "Hi, I'm Sprout! Ever wondered how water climbs all the way up a tall tree? The leaves lose water into the air, and that pull lifts more water up from the roots. A big tree can move hundreds of litres on one summer day! So when you water a plant, you feed a tiny pump." };
export function build(T, kit) {
  const { W, C } = kit, [t2, t3, t4, t5] = ["Ever wondered", "The leaves", "A big tree", "So when"].map((s) => T(s)), end = 1e9;
  // Clouds drift slowly; each is three overlapping ellipses.
  const cloud = (x, y, s, speed) => ({ type: "path", d: `M${x - 110 * s},${y} a${110 * s},${48 * s} 0 1 1 ${220 * s},0 a${70 * s},${46 * s} 0 0 1 ${-70 * s},${30 * s} h${-90 * s} a${60 * s},${30 * s} 0 0 1 ${-60 * s},${-30 * s} Z`, fill: "#FFFFFF", stroke: "none", show: [0, end], opacity: 0.9, tx: [[0, 0], [30, speed * 30, 30, "linear"]] });
  return {
    bg: "#BFE6F6",
    scene: [
      { type: "rect", x: 0, y: 0, w: W, h: 1920, stroke: "none", grad: { type: "linear", x1: 0, y1: 0, x2: 0, y2: 1, stops: [[0, "#9FD8F2"], [0.6, "#E4F5FB"], [1, "#FFF4EC"]] }, show: [0, end] },
      { type: "circle", x: 860, y: 300, r: 90, fill: "#FFD36E", stroke: "none", show: [0, end], glow: true },
      cloud(220, 420, 1, 6), cloud(760, 640, 0.8, -5), cloud(300, 860, 0.65, 4),
      { type: "path", d: "M0,1330 Q270,1180 540,1290 T1080,1250 V1920 H0 Z", fill: "#9AD89A", stroke: "none", show: [0, end] },
      { type: "path", d: "M-60,1480 Q300,1380 600,1460 T1140,1430 V1920 H-60 Z", fill: "#6EBF73", stroke: "none", show: [0, end] },
      { type: "particles", kind: "confetti", at: t5 + 0.2, x: 0, y: 760, w: 1080, h: 900, show: [t5, end] },   // behind the mascot, below the bubble
      // The mascot: one pose per sentence, mouth driven by the narration's word times, the sentence typed out in a bubble.
      { type: "mascot", kind: "sprout", x: 540, y: 1480, size: 720, color: "#FF9F5A", show: [0, end], in: "rise",
        pose: [[0, "wave"], [t2, "curious"], [t3, "explain"], [t4, "surprised"], [t5, "celebrate"]],
        talk: true,
        say: [[0.2, "Hi, I'm Sprout!"], [t2, "Ever wondered how water climbs all the way up a tall tree?"], [t3, "The leaves lose water into the air, and that pull lifts more water up from the roots."], [t4, "A big tree can move hundreds of litres on one summer day!"], [t5, "So when you water a plant, you feed a tiny pump."]],
        bubble: { sync: true, size: 50, w: 900, y: 560 } },
      // One number gets its own badge, next to the character.
      { type: "chip", text: "hundreds of litres a day", icon: "drop", fill: C.accent, x: 540, y: 1620, size: 44, anchor: "middle", fly: "up", at: T.w("hundreds"), show: [t4, t5 - 0.1], out: "fade" },
      { type: "burst", x: 540, y: 1130, r: 470, n: 18, at: t5 + 0.2, color: C.yellow, show: [t5, end] },
    ],
  };
}
