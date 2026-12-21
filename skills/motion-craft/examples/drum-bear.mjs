// A wind-up drummer. The mallets live on the forearms, which follow the shoulders.
export const narration = { duration: 6 };
export function build(T, { font }) {
  const parts = [], bones = [], ink = "#23203B", cream = "#FFF0CE", red = "#F34832", sun = "#FFBB31", mint = "#40CEC2";
  const ball = (at,scale,color,bone) => parts.push({ shape: "sphere", r: 1, at,scale,color,bone });
  const tube = (at,r,h,color) => parts.push({ shape: "cylinder", at,r,h,color });
  const beat = T.end / 16;
  const pulse = (a,b) => [[0,a],...Array.from({ length: 16 }, (_,i) => [beat*i,i%2 ? a : b,beat,"inOutSine"])];
  bones.push({ id: "head", at: [0,0.89,0], rot: [pulse(2,10),0,pulse(-8,8)] });
  tube([0,-1.35,0.36],1.88,0.18,ink);
  tube([0,-1.24,0.36],1.87,0.05,mint);
  ball([0,-0.26,0],[0.76,0.85,0.62],cream);
  ball([0,0,0],[0.87,0.72,0.72],cream,"head");
  for (const s of [-1,1]) {
    ball([s*0.62,0.52,-0.07],[0.28,0.29,0.23],ink,"head");
    ball([s*0.34,0.039,0.645],[0.23,0.256,0.119],ink,"head");
    ball([s*0.32,0.08,0.759],[0.055,0.062,0.03],cream,"head");
    ball([s*0.52,-0.18,0.567],[0.12,0.062,0.035],"#FF9583","head");
    ball([s*0.54,-0.98,0.05],[0.369,0.235,0.41],ink);
    ball([s*0.16,0.27,0.62],[0.21,0.154,0.093],red);
    const arm = "arm"+s, elbow = "elbow"+s;
    const hits = [[0,-112]];
    for (let i = s < 0 ? 0 : 1; i < 16; i += 2) {
      const at = (i+0.62)*beat;
      hits.push([at-0.22,-54,0.22,"inQuad"],[at,-112,0.29,"outQuad"]);
    }
    bones.push({ id: arm, at: [s*0.684,0.52,0.03], rot: [hits.map(([t,v,...ease]) => [t,v === -54 ? -20 : -27,...ease]),0,0] },
      { id: elbow, parent: arm, at: [0,-0.55,0], rot: [hits,0,0] });
    ball([0,-0.252,0],[0.20,0.417,0.196],ink,arm);
    ball([0,-0.16,0],[0.184,0.31,0.19],ink,elbow);
    parts.push({ shape: "cylinder", bone: elbow, at: [0,-0.62,0], r: 0.045, h: 0.8, color: sun });
    ball([0,-1.04,0],0.129,red,elbow);
  }
  ball([0,-0.171,0.696],[0.23,0.155,0.093],"#FFDDAA","head");
  ball([0,-0.122,0.779],[0.108,0.067,0.048],ink,"head");
  ball([0,0.257,0.719],0.099,sun);
  tube([0,-0.84,1.24],0.928,0.71,red);
  for (const y of [-1.145,-0.5]) tube([0,y,1.24],0.967,0.102,sun);
  tube([0,-0.442,1.24],0.904,0.065,cream);
  for (let i = 0; i < 12; i++) {
    const a = i*Math.PI/6;
    ball([0.924*Math.sin(a),-0.82,1.24+0.924*Math.cos(a)],0.073,cream);
  }
  return { bg: "#FFE2AF", scene: [
    { type: "model", parts, bones, size: 138, x: 640, y: 350, fade: 0,
      orbit: { azimuth: [[0,-38],[0,35,T.end,"inOutSine"]], elevation: [[0,13],[0,28,3],[3,12,3]], target: [0,0.1,0.32], distance: 8.45 } },
    { type: "text", x: 58, y: 68, text: "Tempo", font: font.display, color: ink, size: 76, fade: 0 },
    { type: "text", x: 1222, y: 62, anchor: "end", text: "Illustrative model", font: font.mono, color: ink, size: 24, fade: 0 },
  ] };
}
