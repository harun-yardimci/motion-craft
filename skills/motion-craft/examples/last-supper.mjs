// A camera tour of one large painting: the camera visits the thirteen figures of Leonardo's Last Supper one by one, zooming in
// on each while the narration says what that figure does, and pulls back out at the start and the end. The painting is a
// `screen` with no chrome that fills the canvas (its shots move the camera over the image); a spotlight locked to the
// painting dims everything but the face being talked about, and a row of thirteen dots shows where we are at the table.
// Image: Leonardo da Vinci, The Last Supper (1495–98), public domain, via Wikimedia Commons.
//   node scripts/motion.mjs examples/last-supper.mjs --preview
export const theme = "documentary";
export const narration = { text: "This is The Last Supper, painted by Leonardo da Vinci on a convent wall in Milan around 1495. Jesus has just said that one of the twelve will betray him, and every face reacts. At the far left, Bartholomew jumps to his feet. Beside him, James the Less reaches over to Peter. Andrew raises both hands, as if to say: not me. Judas pulls back into the shadow, clutching a small bag of silver. Peter, angry, leans in with a knife in his hand. John, the youngest, sinks away from the table. In the centre, Jesus sits calm, framed by the bright window behind him. Thomas lifts one finger towards heaven. James the Greater throws his arms wide in shock. Philip presses his hands to his chest: is it I? Matthew turns to the others with both arms out. Jude Thaddeus looks to Simon for an answer. And Simon, at the end, opens his hands, as lost as the rest. Thirteen people, one moment, and every gesture tells its own story." };
export function build(T, kit) {
  const { W, C } = kit, end = 1e9, gold = "#E8B04B";
  // Each figure: where the sentence starts, the name, a short note, and the face on the painting (u, v: 0–1 of the image).
  const people = [
    ["At the far left", "Bartholomew", "jumps to his feet", 0.14, 0.465],
    ["Beside him", "James the Less", "reaches over to Peter", 0.183, 0.468],
    ["Andrew raises", "Andrew", "“not me”", 0.217, 0.472],
    ["Judas pulls", "Judas", "a bag of silver", 0.302, 0.536],
    ["Peter, angry", "Peter", "a knife in his hand", 0.327, 0.496],
    ["John, the youngest", "John", "the youngest", 0.354, 0.5],
    ["In the centre", "Jesus", "calm at the centre", 0.503, 0.482, 3.6],
    ["Thomas lifts", "Thomas", "one finger raised", 0.585, 0.48],
    ["James the Greater", "James the Greater", "arms thrown wide", 0.606, 0.488],
    ["Philip presses", "Philip", "“is it I?”", 0.644, 0.464],
    ["Matthew turns", "Matthew", "turns to the others", 0.798, 0.484],
    ["Jude Thaddeus", "Jude Thaddeus", "looks to Simon", 0.856, 0.476],
    ["And Simon", "Simon", "as lost as the rest", 0.906, 0.484],
  ].map(([s, name, note, u, v, zoom = 4.6]) => ({ at: T(s), name, note, u, v, zoom }));
  const tEnd = T("Thirteen people"), tJ = T("Jesus has just"), first = people[0].at;
  const next = (i) => (i + 1 < people.length ? people[i + 1].at : tEnd);
  return {
    bg: "#0E0B08",
    scene: [
      // The painting: the whole wall first, a slow push to the table, then one shot per face (framed a little below the
      // head, so the hands are in view), and back out to the whole wall at the end.
      { id: "art", type: "screen", src: "img/last-supper.jpg", x: 0, y: 0, w: W, h: 720, rx: 0, shadow: false, pageColor: "#0E0B08", show: [0, end],
        shots: [[0, { u: 0.5, v: 0.5, zoom: 1.08 }],
          [tJ, { u: 0.5, v: 0.52, zoom: 1.7 }, 3, "inOutSine"],
          ...people.map((p) => [p.at - 0.2, { u: p.u, v: p.v + 0.04, zoom: p.zoom }, 1.1, "inOutCubic"]),
          [tEnd, { u: 0.5, v: 0.5, zoom: 1.08 }, 2.4, "inOutCubic"]] },
      // A spotlight locked to the painting: the face being described stays lit, the rest of the table dims.
      ...people.map((p, i) => ({ type: "spotlight", on: "art", u: p.u, v: p.v + 0.01, r: 210, dim: 0.5, feather: 120, show: [p.at + 0.9, next(i) - 0.1], in: "fade", out: "fade" })),
      // Title over the whole wall.
      { type: "rect", x: 0, y: 470, w: W, h: 250, stroke: "none", grad: { type: "linear", x1: 0, y1: 0, x2: 0, y2: 1, stops: [[0, "rgba(14,11,8,0)"], [1, "rgba(14,11,8,0.85)"]] }, show: [0.2, tJ + 2], in: "fade", out: "fade" },
      { type: "kinetic", text: "The Last Supper", x: W / 2, y: 600, size: 72, anchor: "middle", fx: "rise", color: "#F4ECDD", keys: ["Supper"], accent: gold, show: [0.3, tJ + 1.6], out: "fade" },
      { type: "text", text: "Leonardo da Vinci · 1495–1498 · Milan", x: W / 2, y: 662, size: 24, weight: 600, anchor: "middle", color: "#CDBFA6", show: [1, tJ + 1.6], in: "fade", out: "fade" },
      // Who is who: a lower third for each figure.
      ...people.map((p, i) => ({ type: "lower", title: p.name, sub: p.note, x: 56, y: 590, size: 34, accent: gold, show: [p.at + 0.7, next(i) - 0.15], in: "rise", out: "fade" })),
      // Where we are at the table: thirteen dots, the current one lit.
      ...people.flatMap((p, i) => {
        const dot = (fill, show, r = i === 6 ? 8 : 6) => ({ type: "circle", x: W / 2 + (i - 6) * 30, y: 38, r, fill, stroke: "none", show, in: "fade", out: "fade" });
        return [dot("#5E5546", [first - 0.4, tEnd]), dot("#B8AA90", [next(i), tEnd]), dot(gold, [p.at, next(i)], i === 6 ? 10 : 8)];
      }),
      // The closing line over the whole wall, on the same dark scrim as the title.
      { type: "rect", x: 0, y: 470, w: W, h: 250, stroke: "none", grad: { type: "linear", x1: 0, y1: 0, x2: 0, y2: 1, stops: [[0, "rgba(14,11,8,0)"], [1, "rgba(14,11,8,0.85)"]] }, show: [tEnd + 1, end], in: "fade" },
      { type: "text", text: "Thirteen people. One moment.", x: W / 2, y: 662, size: 40, weight: 800, anchor: "middle", color: "#F4ECDD", show: [tEnd + 1.2, end], in: "rise" },
    ],
  };
}
