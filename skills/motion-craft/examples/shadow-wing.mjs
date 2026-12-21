// A paper theatre in silhouette. The near trees slide faster than the distant ridge.
// Two leaves hinged at the shoulders beat against a backlit sky, then open into a glide.
export const narration = { text: "The smallest bird waited for the wind. One gust lifted her. The hills slipped away beneath her wings." };
export function build(T, { W, H, font }) {
  const lift = T("One gust"), glide = T("The hills"), end = T.end;
  const night = "#1D1831", plum = "#443050", gold = "#FFCA78", paper = "#FFF3CA";
  const drift = (n) => [[0, 0], [0, -n * 0.12, lift, "linear"], [lift, -n, end - lift, "inOutSine"]];
  const cut = (d, fill, extra) => ({ type: "path", d, fill, stroke: "none", fade: 0, ...extra });
  const trees = (n, step, y, scale, color, speed) => Array.from({ length: n }, (_, i) => {
    const x = step * i, h = scale * (1 + 0.28 * Math.cos(19.4 * i)), w = 55 * scale;
    let d = `M${x} ${y - 220 * h}`;
    for (const side of [1, -1]) {
      for (let j = 1; j <= 4; j++) {
        d += `L${x + side * w * j / 4} ${y - 220 * h + j * 55 * h} l${-side * w * 0.26} ${-17 * h}`;
      }
      d += `L${x} ${y + 100}V${y - 220 * h}`;
    }
    return cut(d, color, { tx: drift(speed) });
  });
  const scene = [
    { type: "rect", x: 0, y: 0, w: W, h: H, stroke: "none", fade: 0,
      grad: { type: "linear", x2: 0, y2: 1, stops: [[0, "#9E405A"], [0.42, "#F78C58"], [0.76, gold], [1, paper]] } },
    { type: "circle", x: 890, y: 286, r: 183, fill: paper, stroke: "none", tx: drift(65), fade: 0 },
    ...Array.from({ length: 36 }, (_, i) => cut("M0 -6L2 -2L6 0L2 2L0 6L-2 2L-6 0L-2 -2Z", paper,
      { tx: [[0, i * 233 % 1340], [0, i * 233 % 1340 - 58, end, "linear"]], ty: 30 + i * i * 23 % 289, sc: i % 3 ? 0.8 : 1.6 })),
    cut("M0 351Q250 267 552 399T1088 383T1560 360V720H0Z", "#DC6957", { tx: drift(137) }),
    cut("M0 403Q330 546 781 403Q1123 296 1810 504V720H0Z", "#984257", { tx: drift(230) }),
    ...trees(53, 33, 602, 0.54, plum, 360),
    cut("M0 566H1820V720H0Z", plum, { tx: drift(360) }),
    ...trees(30, 70, 700, 0.85, night, 690),
    cut("M0 584Q420 520 883 580T2070 558V720H0Z", night, { tx: drift(690) }),
    cut("M0 267Q106 453 434 400Q336 432 163 427L191 720H0Z M0 10Q32 149 211 174Q78 178 0 115Z", night, { tx: drift(610) }),
  ];
  const flight = {
    tx: [[0, 339], [0, 266, lift, "linear"], [lift, 594, glide - lift], [glide, 965, end - glide, "inOutSine"]],
    ty: [[0, 387], [lift, 395, 0.14], [lift + 0.14, 196, glide - lift - 0.14], [glide, 273, end - glide]],
  };
  const wing = "M0 0Q-70 -64 -137 -116Q-92 -114 -68 -95L-75 -111Q-12 -88 8 -29L10 1Z";
  const beats = [[0, -35], [0, -24, lift]];
  for (let i = 0; i < 6; i++) beats.push([lift + (glide - lift) * i / 6, i % 2 ? -85 : 24, (glide - lift) / 6, "inOutSine"]);
  beats.push([glide, 3, 0.38], [glide + 0.38, -19, end - glide]);
  scene.push(
    cut(wing, plum, { ...flight, rot: beats.map(([t, a, ...rest]) => [t, a + 27, ...rest]), sc: 0.86 }),
    cut("M-92 9L-38 -4Q-4 -24 22 -17Q37 -50 59 -26L83 -18L59 -14Q35 39 -27 10L-86 31L-66 16Z", night, flight),
    cut("M46 -25a4 4 0 1 0 0 8a4 4 0 1 0 0 -8", paper, flight),
    cut(wing, night, { ...flight, rot: beats }),
    ...["She waited for the wind.", "One gust lifted her.", "The hills slipped away."].map((text, i) => ({
      type: "kinetic", x: W / 2, y: 634, text, font: font.display, size: 55, color: paper, anchor: "middle", fx: "rise",
      show: [[0, lift], [lift, glide], [glide, 1e9]][i], fade: 0.2,
    })),
  );
  return { scene };
}
