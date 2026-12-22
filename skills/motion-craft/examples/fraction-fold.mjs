// Use two equal wholes. Repartition first, then move the pieces to a third strip.
const lines = ["Let’s add a half and a quarter.", "Split the half into two equal pieces.", "Now combine two quarters with one more quarter.", "That makes three quarters."];
export const narration = { lang: "en", text: lines.join(" ") };
export function build(T, { font }) {
  const [,cut,join,sum] = lines.map((s,i) => i ? T(s) : 0);
  const ink = "#222653", blue = "#4355D5", red = "#E74B21", paper = "#FFF9EC", start = 217, u = 135;
  const scene = [
    { type: "text", text: "Half plus a quarter", x: 91, y: 98, size: 68, font: font.display, color: ink, fade: 0 },
    { type: "text", text: "FRACTIONS", x: 1189, y: 96, anchor: "end", font: font.mono, size: 26, color: ink, fade: 0 },
  ];
  const frac = (n,d) => `\\frac{${n}}{${d}}`;
  for (const [i,n] of [2,1,3].entries()) {
    const y = 224+i*154, color = [blue,red,ink][i], at = [0,cut*0.45,join][i];
    scene.push({ type: "rect", x: start, y: y-48, w: 4*u, h: 96, fill: "#EAE5D9", stroke: ink, width: 4, show: [at,1e9] },
      { type: "formula", x: 136, y, color, size: 51, show: [i === 2 ? sum : at,1e9],
        steps: i ? [[at,frac(n,4)]] : [[0,frac(1,2)],[cut,frac(2,4),0.85]] });
    if (i < 2) scene.push({ type: "rect", x: start+2, y: y-46, w: [[0,0],[at,u*n-4,cut*0.46]], h: 92, fill: color, stroke: "none", fade: 0 });
    for (let k=1; k<4; k++) {
      const split = i === 0 && k !== 2, t = split ? cut : at;
      scene.push({ type: "path", d: `M${start+k*u} ${y-46}v92`, stroke: ink, width: 4, fill: "none", show: [t,1e9],
        draw: [[0,0],[t,1,split ? (join-cut)*0.8 : 0.55]], pen: split && k === 1 ? "marker" : false });
    }
  }
  for (let k=0; k<3; k++) {
    const source = k === 2 ? 1 : 0, unit = (sum-join)/4, at = join+k*unit;
    scene.push({ type: "rect", x: [[0,start+3+(source ? 0 : k*u)],[at,start+3+k*u,2*unit]],
      y: [[0,179+154*source],[at,487,2*unit]], w: u-6, h: 90, fill: source ? red : blue, stroke: "none", fade: 0, show: [at,1e9] });
  }
  scene.push({ type: "formula", x: 1014, y: 286, size: 65, color: ink, fade: 0, steps: [
    [0,frac(1,2)+"+"+frac(1,4)], [cut,frac(2,4)+"+"+frac(1,4),0.87] ] },
    { type: "formula", x: 1014, y: 506, size: 72, color: blue, tex: "="+frac(3,4), show: [sum,1e9], in: "rise" },
    { type: "path", d: "M221 619Q411 611 616 618", fill: "none", stroke: ink, width: 6, show: [sum,1e9], draw: [[0,0],[sum,1,T.end-sum]], pen: "marker" });
  return { bg: paper, scene, camera: { z: [[0,1],[0,1.09,T.end,"linear"]] } };
}
