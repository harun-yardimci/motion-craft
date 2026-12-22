// Two lines, one solution. The same crossing drives the traces, guides and algebra.
export const theme = "calm";
const lines = ["Where do these two lines meet?", "The blue line rises two units for every step to the right.", "The red line starts at six and drops one unit per step.", "At the intersection, the two heights are equal.", "Three times x is six, so x is two.", "Two steps right and four up."];
export const narration = { lang: "en", text: lines.join(" ") };
export function build(T, { font }) {
  const [,up,down,equal,solve,point] = lines.map((s,i) => i ? T(s) : 0);
  const ink = "#142B45", blue = "#2B50CA", red = "#CB4333", green = "#007558";
  const a = 2, b = 6, x = b/(a+1), y = a*x;
  const graph = { x: 131,y: 176,w: 456,h: 456,xmin: 0,xmax: b,ymin: 0,ymax: b };
  const X = v => graph.x + v*graph.w/b, Y = v => graph.y + (b-v)*graph.h/b;
  const f = `${a}*x`, g = `${b}-x`;
  const scene = [
    { type: "text", text: "Where do the lines meet?", x: 89,y: 90,size: 61,font: font.display,color: ink,fade: 0 },
    { type: "plane", ...graph,step: 1,tickSize: 24,xlabel: "x",ylabel: "y",fade: 0,
      curves: [{ fn: f,color: blue,width: 7,draw: [[0,0],[up,1,down-up,"linear"]] },
        { fn: g,color: red,width: 7,draw: [[0,0],[down,1,equal-down,"linear"]] }],
      tracers: [{ fn: f,x: [[0,0],[up,b/a,down-up,"linear"],[equal,x,solve-equal]],color: blue,guides: false,show: [up,point] },
        { fn: g,x: [[0,0],[down,b,equal-down,"linear"],[equal,x,solve-equal]],color: red,guides: false,show: [down,point] },
        { fn: f,x,color: green,r: 13,show: [point,1e9] }] },
    { type: "path", d: `M${X(0)} ${Y(y)}H${X(x)}V${Y(0)}`, stroke: green,width: 4,fill: "none",show: [point,1e9],
      draw: [[0,0],[point,1,T.end-point,"linear"]],pen: "marker" },
    { type: "path", d: "M691 162V633",stroke: "#B2C3CC",width: 3,fill: "none",fade: 0 },
  ];
  for (const [i,[tex,at,color]] of [[`y=${a}x`,0,blue],[`y=${b}-x`,up,red],[`${a}x=${b}-x`,equal,ink],[`${a+1}x=${b}`,solve,ink],[`(x,y)=(${x},${y})`,point,green]].entries()) {
    scene.push({ type: "formula",tex,x: 954,y: 180+i*109,size: 57,color,show: [at,1e9],at,reveal: 0.12 });
  }
  return { scene,camera: { z: [[0,1.08],[0,1,T.end,"linear"]] } };
}
