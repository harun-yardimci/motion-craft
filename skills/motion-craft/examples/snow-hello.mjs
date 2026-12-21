// Two independent skeletons on a single ice floe. One bows, the other answers, both lean in.
export const narration = { duration: 7 };
export function build(T, { font }) {
  const parts = [], bones = [], ink = "#1C2955", snow = "#FFF5DB", gold = "#FFA01F";
  const ball = (bone,at,scale,color) => parts.push({ shape: "sphere", bone, at, r: 1, scale, color, shine: 0.15 });
  for (const s of [-1,1]) {
    const reply = s > 0 ? 2.28 : 0.52, color = s > 0 ? "#239F9A" : "#F44055";
    const body = "body"+s, head = "head"+s;
    const bow = (amount) => [[0,0],[reply,amount,0.5],[reply+0.69,0,0.61],[4.32,amount*0.78,0.55],[5.6,0,0.77]];
    const x = s*0.968;
    bones.push({ id: body, at: [x,-1.04,0], rot: [bow(13),0,bow(s*15)] },
      { id: head, parent: body, at: [0,1.43,0], rot: [bow(14),[[0,-s*29],[3.95,-s*52,0.9],[5.54,0,1.1]],-s*6] });
    ball(body,[0,0.69,0],[0.578,0.748,0.49],ink);
    ball(body,[0,0.621,0.163],[0.485,0.614,0.389],snow);
    ball(head,[0,0,0],[0.619,0.575,0.564],ink);
    for (const side of [-1,1]) {
      ball(undefined,[x+side*0.22,-1.1,0.177],[0.23,0.105,0.34],gold);
      ball(head,[side*0.176,-0.044,0.346],[0.297,0.36,0.208],snow);
      ball(head,[side*0.202,0.018,0.544],[0.058,0.093,0.045],ink);
      ball(head,[side*0.308,-0.126,0.516],[0.071,0.033,0.026],"#FF9890");
      const wing = body+"wing"+side;
      const wave = [[0,13],[reply,57,0.47],[reply+0.72,12,0.51],[5.58,126,0.45],[6.05,83,0.26],[6.31,133,0.28]];
      bones.push({ id: wing, parent: body, at: [0.469*side,0.977,0], rot: [0,0,side === s ? wave.map(([t,v,...rest]) => [t,v*side,...rest]) : side*12] });
      ball(wing,[0,-0.28,0],[0.154,0.401,0.22],ink);
    }
    ball(head,[0,-0.098,0.586],[0.161,0.082,0.119],gold);
    ball(body,[0,1.059,0],[0.586,0.133,0.552],color);
    ball(head,[0,0.415,0],[0.536,0.307,0.524],color);
    ball(head,[0,0.373,0],[0.573,0.125,0.569],color);
    ball(head,[0,0.78,0],0.139,snow);
  }
  parts.push({ shape: "cylinder", at: [0,-1.31,0], r: 2.18, h: 0.22, color: "#8DDCF1" },
    { shape: "cylinder", at: [0,-1.23,0], r: 2.19, h: 0.08, color: snow });
  return { bg: "#BDD5FC", scene: [
    { type: "model", parts, bones, x: 640, y: 340, size: 149, fade: 0,
      orbit: { azimuth: [[0,-26],[0,22,3.74],[3.74,0,1.31],[5.35,-12,1.65]], elevation: [[0,10],[3.72,2,1.32],[5.45,14,1.46]],
        distance: [[0,8.41],[3.68,7.22,1.33],[5.47,8.9,1.47]] } },
    { type: "text", text: "Hello, floe!", font: font.display, size: 59, color: ink, x: 51, y: 72, fade: 0 },
    { type: "text", text: "Illustrative models", font: font.mono, size: 24, color: ink, x: 1224, anchor: "end", y: 66, fade: 0 },
  ] };
}
