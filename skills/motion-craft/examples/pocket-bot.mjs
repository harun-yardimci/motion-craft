// Wind-up toy on a line of keys. Compress the springs, launch on a parabola, then settle.
export const narration = { duration: 6 };
export function build(T, { font }) {
  const red = "#FF6449", ink = "#292746", cream = "#FFF9D9", mint = "#4EE4D2", lemon = "#FFBF24", parts = [];
  const box = (at,w,h,d,color,offset) => parts.push({ shape: "box", at,w,h,d,color,offset });
  const ball = (at,r,color,offset) => parts.push({ shape: "sphere", at,r,color,offset });
  const x = [[0,-2.2]], jump = [[0,0]], bounce = [[0,0]];
  const beat = T.end / 4;
  for (let i = 0; i < 5; i++) {
    const step = (i-2)*1.1, at = i * beat;
    box([step,-1.31,0],1.04,0.45,1.34,ink);
    box([step,-1.07,0],1.04,0.18,1.34,[red,lemon,mint,lemon,red][i]);
    if (i === 4) break;
    x.push([at+0.3,step+1.1,0.84,"linear"]);
    const arc = [[at+0.3,0.84,0.42,"outQuad"],[at+0.72,0,0.42,"inQuad"]];
    jump.push(...arc);
    bounce.push([at,-0.12,0.24], ...arc, [at+1.14,-0.13,0.12], [at+1.26,0,0.22,"outBack"]);
  }
  const feet = [x,jump,0], body = [x,bounce,0];
  for (const s of [-1,1]) {
    box([0.22*s,-0.88,0.07],0.37,0.2,0.53,red,feet);
    parts.push({ shape: "cylinder", r: 0.09, h: 0.36, at: [0.22*s,-0.63,0], color: ink, offset: feet });
    box([s*0.43,-0.11,0],0.14,0.45,0.18,mint,body);
    ball([s*0.43,-0.34,0],0.13,lemon,body);
  }
  box([0,-0.21,0],0.73,0.63,0.51,cream,body);
  box([0,-0.19,0.261],0.47,0.26,0.04,ink,body);
  for (const i of [-1,0,1]) box([0.14*i,-0.19,0.29],0.07,0.14,0.03,i ? mint : red,body);
  box([0,0.14,0],0.32,0.16,0.28,ink,body);
  box([0,0.49,0],0.99,0.61,0.68,red,body);
  box([0,0.49,0.338],0.86,0.47,0.07,ink,body);
  for (const s of [-1,1]) {
    ball([s*0.197,0.51,0.38],0.092,mint,body);
    parts.push({ shape: "cylinder", at: [s*0.525,0.47,0], rot: [0,0,90], r: 0.17, h: 0.11, color: lemon, offset: body });
  }
  box([0,0.88,0],0.04,0.24,0.04,ink,body);
  parts.push({ shape: "box", at: [0,1.01,0], w: 0.86, h: 0.05, d: 0.13, spin: { axis: "y", speed: 441 }, color: mint, offset: body });
  ball([0,1.02,0],0.091,red,body);
  return { bg: "#E6DDFF", scene: [
    { type: "model", parts, x: 640, y: 388, size: 145, pitch: 12, yaw: [[0,22],[0,-21,T.end,"inOutSine"]], shadow: { y: 626, w: 511 }, fade: 0 },
    { type: "text", text: Array.from({ length: 4 }, (_,i) => [i*beat, `HOP  /  0${i+1}`]), x: 640, y: 68, anchor: "middle", color: ink, font: font.mono, size: 45, tracking: 5, fade: 0 },
    { type: "text", text: "Illustrative model", x: 640, y: 677, anchor: "middle", color: ink, font: font.sans, size: 25, fade: 0 },
  ] };
}
