// A silent pause-and-solve short. The vertical match in + becomes the upper right of the 6.
// The digits use seven segments in clockwise order from the top, with the middle bar last.
export const narration = { duration: 7 };
export function build(T, { W, font }) {
  const pause = T.end * 0.62, solve = pause + 0.85, center = W / 2;
  const ink = "#142D28", paper = "#FFECC5", mint = "#93EBC0", red = "#FC6648";
  const scene = [], flat = { stroke: "none", fade: 0 };
  const label = (text, y, size, face, color, show) => ({ type: "text", text, x: center, anchor: "middle", y, size, font: face, color, show });
  scene.push(label("ONE MATCH   /   01", 74, 26, font.mono, mint, [0, 1e9]),
    label("Make it true.", 158, 76, font.display, paper, [0, solve]),
    label("Six becomes eight.", 158, 72, font.display, mint, [solve, 1e9]),
    label("Move just one stick", 578, 38, font.sans, paper, [0, pause]),
    label("8 − 4 = 4", 578, 47, font.mono, mint, [solve, 1e9]));
  // Light up a section of the tabletop as the thinking time runs out.
  scene.unshift({ type: "rect", x: 0, y: 0, w: [[0, 0], [0, W, pause, "linear"]], h: 720, fill: "#214337", ...flat });
  const bar = (w, fill) => ({ type: "rect", x: 220, y: 639, w, h: 10, rx: 5, fill, ...flat });
  scene.push(bar(840, "#395149"), bar([[0, 840], [0, 0, pause, "linear"], [solve, 840, T.end - solve, "linear"]], mint));

  function stick(x, y, angle, moving = false) {
    // All three layers share a pivot, including the moving match head.
    const move = { ...flat, tx: x, ty: y, rot: angle };
    if (moving) {
      move.tx = [[0, x], [pause, 284, solve - pause, "inOutSine"]];
      move.ty = [[0, y], [pause, 240, 0.43], [pause + 0.43, 306, 0.42]];
      move.rot = [[0, angle], [pause, angle + 180, solve - pause]];
    }
    scene.push(
      { ...move, type: "rect", x: -51, y: -7, w: 100, h: 18, rx: 5, fill: "#B77540" },
      { ...move, type: "rect", x: -51, y: -9, w: 100, h: 13, rx: 5, fill: paper },
      { ...move, type: "path", d: "M37 -10Q61 -18 54 8Q46 17 35 8Q26 0 37 -10Z", fill: red, ...(moving ? { dyn: `return { fill: t >= ${pause} ? "${mint}" : "${red}" }` } : {}) });
  }
  const segments = [[0,-128,0], [64,-64,90], [64,64,90], [0,128,180], [-64,64,270], [-64,-64,270], [0,0,0]];
  function digit(x, list) {
    for (const i of list) {
      const [dx, dy, angle] = segments[i];
      stick(x + dx, 370 + dy, angle);
    }
  }
  digit(220, [0,2,3,4,5,6]);
  digit(640, [1,2,5,6]);
  digit(1060, [1,2,5,6]);
  stick(430, 370, 0);
  stick(850, 338, 0);
  stick(850, 402, 0);
  stick(430, 370, 90, true);
  return { bg: ink, scene };
}
