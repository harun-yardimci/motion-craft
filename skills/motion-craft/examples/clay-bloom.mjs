// Clay stop motion at eight poses per second. Each ball of clay arrives on a separate exposure.
// Captions and the rest of the scene can still play at the full export frame rate.
export const narration = { duration: 7 };
export function build(T, { font }) {
  const parts = [], green = "#399662", pink = "#FA6F85", yellow = "#FFBA30", ink = "#38273E";
  const ball = (at, scale, color, extra = {}) => parts.push({ shape: "sphere", r: 1, shine: 0.06, at, scale, color, ...extra });
  const pop = (at) => [[0,0], [at,1,0]];
  // A hand-shaped planter, turned around its vertical axis.
  parts.push({ shape: "lathe", rot: [0,0,90], color: "#E87048", shine: 0.08, profile: [
    [-1.6,0],[-1.6,0.45],[-1.56,0.54],[-0.86,0.68],[-0.84,0.73],[-0.79,0.75],[-0.67,0.75],[-0.63,0.7],[-0.63,0],
  ] });
  ball([0,-0.65,0], [0.65,0.08,0.65], "#683D3D");
  for (let i = 0; i < 11; i++) {
    const a = i * 2 * Math.PI / 11;
    ball([0.619*Math.cos(a),-1.04,0.619*Math.sin(a)], [0.084,0.084,0.084], "#FFD398");
  }
  for (let i = 0; i < 8; i++) {
    const z = i / 7;
    ball([0.039*Math.sin(i), -0.51 + z * 1.15, 0], [0.108,0.17,0.106], green, { opacity: pop(0.25 + i / 8) });
  }
  for (const s of [-1, 1]) {
    ball([s * 0.37, -0.14 + s * 0.14, 0], [0.48,0.18,0.21], s > 0 ? "#72C34F" : green, {
      rot: [0,0,s*31], opacity: pop(1.6 + s*0.25), offset: [[[0,s*0.49],[1.6+s*0.25,0,0.38,"outBack"]],0,0],
    });
  }
  const faceY = 0.83;
  for (let i = 0; i < 10; i++) {
    const a = 2 * Math.PI * i / 10, x = Math.cos(a), y = Math.sin(a), at = 2 + i * 0.25;
    const seat = (v) => [[0, v * 0.47], [at, 0, 0.37, "outBack"]];
    ball([x*0.67,faceY+y*0.67,0], [0.398,0.235,0.25], i % 2 ? "#FF907C" : pink,
      { rot: [0,0,i*36], opacity: pop(at), offset: [seat(x),seat(y),0] });
  }
  ball([0,faceY,0.16], [0.56,0.56,0.34], yellow, { opacity: pop(1.88) });
  for (const s of [-1, 1]) {
    ball([s*0.18,faceY+0.07,0.48], [0.043,0.072,0.045], ink, { opacity: pop(4.6) });
    ball([s*0.32,faceY-0.082,0.438], [0.09,0.053,0.042], pink, { opacity: pop(4.85) });
  }
  for (let i = -4; i <= 4; i++) ball([i * 0.032,faceY-0.18+0.005*i*i,0.48], [0.026,0.026,0.026], ink, { opacity: pop(5.1) });
  return { bg: "#FFF0CC", scene: [
    { type: "model", parts, x: 784, y: 377, holdFps: 8, size: 151, pitch: 9, fade: 0,
      yaw: [[0,-22],[0,28,2.5],[2.5,-10,2.2],[4.7,22,1.15],[5.85,-6,1.15]], shadow: { y: 623, w: 213 } },
    { type: "text", text: "CLAY CLUB", x: 102, y: 188, size: 28, font: font.mono, color: ink, tracking: 5, fade: 0 },
    { type: "kinetic", text: "Hello,\nspring!", x: 96, y: 306, size: 109, font: font.display, color: ink, by: "line", fx: "pop", step: 0.42, leading: 1 },
    { type: "text", text: "Illustrative model   /   8 fps", x: 101, y: 628, font: font.mono, color: ink, size: 23, fade: 0 },
  ] };
}
