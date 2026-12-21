// One model and one depth buffer. The barrel, rings and glass slide along the camera's own Z axis.
export const narration = { duration: 7 };
export function build(T, { font }) {
  const black = "#202131", grey = "#515168", pearl = "#FFF0D3", red = "#FF493B", aqua = "#58DECF";
  const parts = [];
  function shell(w, h, depth, bevel, at, color) {
    const x = w / 2, y = h / 2, b = bevel;
    parts.push({ shape: "extrude", points: [[-x+b,y],[x-b,y],[x,y-b],[x,-y+b],[x-b,-y],[-x+b,-y],[-x,-y+b],[-x,y-b]], depth, at, color });
  }
  shell(2.8, 1.78, 0.83, 0.18, [0,0,0], pearl);
  shell(2.83, 1.16, 0.86, 0.09, [0,-0.19,0], black);
  shell(0.92, 0.44, 0.69, 0.1, [0,0.93,0], pearl);
  shell(0.66, 0.33, 0.14, 0.04, [0,0.91,0.42], black);
  shell(0.49, 0.19, 0.03, 0.03, [0,0.91,0.5], "#547894");
  for (const x of [-0.94, 0.94]) {
    parts.push({ shape: "cylinder", at: [x,0.95,0], r: 0.26, h: 0.16, color: grey });
    parts.push({ shape: "cylinder", at: [x,1.08,0], r: 0.19, h: 0.12, color: x < 0 ? red : black });
  }
  for (const [i, color] of [red, "#FFBA42", aqua].entries()) {
    parts.push({ shape: "box", w: 0.62, h: 0.09, d: 0.02, color, at: [1.065, 0.1 - i * 0.09, 0.435] });
  }
  parts.push({ shape: "disc", at: [-1.09,0.57,0.43], r: 0.14, depth: 0.08, color: red });
  function lens(r, z, depth, color, gap, shine = 0.6) {
    const axis = [[0,0], [1.1, gap, 1.34, "inOutSine"], [3.56, 0, 1.36, "inOutSine"]];
    parts.push({ shape: "disc", at: [0,-0.12,z], offset: [0,0,axis], depth, r, color, shine });
  }
  lens(0.72, 0.49, 0.16, grey, 0);
  lens(0.65, 0.74, 0.38, black, 0.48);
  lens(0.64, 0.97, 0.1, red, 0.95);
  lens(0.59, 1.08, 0.17, grey, 1.44);
  lens(0.51, 1.18, 0.07, black, 1.48);
  lens(0.40, 1.225, 0.07, "#246A88", 1.97, 0.95);
  lens(0.32, 1.276, 0.06, "#173452", 2.02);
  lens(0.20, 1.31, 0.04, "#1B192E", 2.05);
  return { bg: "#BDEBE5", scene: [
    { type: "text", x: 72, y: 66, text: "DESIGN STUDIES   /   01", color: black, font: font.mono, size: 24, tracking: 4, fade: 0 },
    { type: "text", x: 1200, anchor: "end", y: 66, text: "Illustrative model", color: black, font: font.sans, size: 23, fade: 0 },
    { type: "model", parts, y: 341, x: [[0,640],[1,476,1.45],[3.56,640,1.36]], size: [[0,163],[1,146,1.45],[3.56,163,1.36]],
      pitch: [[0,10],[1,16,1.5],[3.5,8,1.6]], yaw: [[0,-31],[0,55,2.5,"inOutSine"],[2.5,68,1.05],[3.55,-28,2.5,"inOutSine"],[6.05,-8,0.95]],
      fade: 0, shadow: { y: 561, w: 328, opacity: 0.28 } },
    { type: "text", x: 640, y: 635, anchor: "middle", text: [[0,"Pocket camera"],[1.68,"Inside the lens"],[4.73,"Back in focus"]], size: 65, font: font.display, color: black, fade: 0 },
  ] };
}
