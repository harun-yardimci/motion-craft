// Nothing moves in the set. Only the camera travels, from the waterline to a gull's view.
export const narration = { duration: 8 };
export function build(T, { font }) {
  const parts = [], sea = "#1689B6", navy = "#143B5D", white = "#FFF8DD", red = "#E84D35", sand = "#F0C878";
  const tube = (at,r,h,color) => parts.push({ shape: "cylinder", at,r,h,color });
  const box = (at,w,h,d,color) => parts.push({ shape: "box", at,w,h,d,color });
  const cone = (at,r,h,color) => parts.push({ shape: "cone", at,r,h,color });
  tube([0,-1.38,0],2.28,0.26,navy);
  tube([0,-1.18,0],2.28,0.16,sea);
  tube([0,-1.04,-0.09],1.64,0.14,sand);
  tube([0,-0.92,-0.09],1.46,0.11,"#83BE79");
  const x = -0.33, z = -0.24;
  for (let i = 0; i < 6; i++) tube([x,-0.68+0.36*i,z],0.545-0.032*i,0.363,i%2 ? red : white);
  for (const s of [-1,1]) {
    box([x,0.04,z+s*0.482],0.162,0.196,0.042,navy);
    box([x+s*0.485,0.04,z],0.042,0.196,0.162,navy);
  }
  box([x,-0.61,z+0.532],0.26,0.47,0.042,navy);
  tube([x,1.32,z],0.573,0.117,navy);
  tube([x,1.56,z],0.342,0.434,"#FFCB38");
  for (let i = 0; i < 8; i++) tube([x+0.345*Math.sin(i*Math.PI/4),1.56,z+0.345*Math.cos(i*Math.PI/4)],0.025,0.435,navy);
  cone([x,1.94,z],0.539,0.372,red);
  tube([x,2.16,z],0.026,0.2,navy);
  for (const [a,b,h] of [[0.65,-0.57,1.2],[0.95,-0.12,0.83],[-1.08,0.34,0.82],[0.38,-1.02,0.72]]) {
    tube([a,-0.68,b],0.077,0.45,navy);
    cone([a,-0.66+h/2,b],0.276,h,"#127969");
  }
  box([0.51,-0.63,0.714],0.67,0.46,0.54,white);
  parts.push({ shape: "extrude", points: [[-0.42,0],[0,0.34],[0.42,0]], depth: 0.68, at: [0.51,-0.4,0.714], color: red });
  box([0.5,-0.72,0.99],0.165,0.285,0.03,navy);
  for (let i = 0; i < 19; i++) {
    const a = i*2*Math.PI/19;
    parts.push({ shape: "sphere", r: 0.16, scale: [1.25,0.73,1], at: [1.53*Math.cos(a),-1,1.53*Math.sin(a)-0.09], color: i%3 ? "#60849A" : navy });
  }
  for (let i = 0; i < 13; i++) {
    const a = i*2*Math.PI/13;
    parts.push({ shape: "box", at: [1.99*Math.sin(a),-1.09,1.99*Math.cos(a)], rot: [0,a*180/Math.PI,0],
      w: 0.27, h: 0.021, d: 0.04, color: white });
  }
  return { bg: "#C2EAED", scene: [
    { type: "model", parts, fade: 0, size: 126, y: 363,
      orbit: { azimuth: [[0,-49],[0,156,T.end,"inOutSine"]], elevation: [[0,4],[0,28,3],[3,80,2.5],[5.5,22,2.5]],
        distance: [[0,7.95],[0,9.2,3],[3,9.8,2.5],[5.5,8.5,2.5]], target: [0,[[0,0.10],[2,-0.5,3.5],[5.5,0.04,2.5]],0] } },
    { type: "text", text: "North Point", x: 56, y: 69, font: font.display, size: 60, color: navy, fade: 0 },
    { type: "text", text: "Illustrative model", x: 1223, y: 63, anchor: "end", font: font.mono, size: 24, color: navy, fade: 0 },
  ] };
}
