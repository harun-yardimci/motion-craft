// Coplanar phase diagram ignoring eclipses. Sunlight comes from the right.
// The same orbital angle drives the overhead view and the north-up disk seen from Earth.
const phases = [
  ["New moon","At new moon, the side facing us is dark."],
  ["First quarter","At first quarter, the right half looks bright."],
  ["Full moon","At full moon, we see the whole sunlit side."],
  ["Last quarter","At last quarter, the left half looks bright."],
  ["New moon","The Moon returns to its starting position."],
];
export const size = [1280,720], compat = 1.3;
export const narration = {lang:"en",text:phases.map(p=>p[1]).join(" ")};
export function build(T,{font}) {
  const cues = phases.map((p,i)=>i?T(p[1]):0), angle = [[0,0]], names = [[0,phases[0][0]]];
  for(let i=1; i<cues.length; i++) {
    const next = cues[i], span = (next-cues[i-1])*0.62;
    angle.push([next-span,i*Math.PI/2,span,"inOutSine"]);
    names.push([next-span,i<=2 ? "Waxing" : "Waning"],[next,phases[i][0]]);
  }
  const theta = `val(${JSON.stringify(angle)},t)`;
  const bg = "#10152F", white = "#FFF4CE", gold = "#FFCC58", blue = "#85D6F3", dark = "#3A446B";
  const text = (text,x,y,size,color,extra) => ({type:"text",text,x,y,size,color,anchor:"middle",font:font.sans,weight:800,fade:0,...extra});
  const disc = (x,y,r,fill,extra) => ({type:"circle",x,y,r,fill,stroke:"none",fade:0,...extra});
  const scene = [
    text("Moon phases",85,73,60,white,{font:font.display,anchor:"start"}),
    text("NORTH UP   /   NOT TO SCALE",1192,76,22,blue,{font:font.mono,anchor:"end"}),
    disc(318,368,188,"none",{stroke:"#67729A",width:3}),disc(318,368,50,"#387CCD"),text("Earth",318,368,23,white),
    text("Sunlight",640,224,24,gold),
    disc(318,368,28,dark,{dyn:`return {x:318+188*Math.cos(${theta}),y:368-188*Math.sin(${theta})}`}),
    {type:"path",d:"M0 -28a28 28 0 0 1 0 56Z",stroke:"none",fill:white,fade:0,
      dyn:`return {tx:318+188*Math.cos(${theta}),ty:368-188*Math.sin(${theta})}`},
    text("View from above",318,631,30,blue),
    text("View from Earth",967,631,30,blue),disc(967,345,161,dark),
  ];
  for (const y of [285,366,447]) scene.push({type:"path",d:`M709 ${y}h-137l17 -14m-17 14l17 14`,
    stroke:gold,width:5,fill:"none",fade:0,dyn:"return {tx: 12*Math.cos(t*4)}"});
  // The terminator projects to a half ellipse of horizontal radius R |cos θ|.
  const shape = `const a=${theta}, c=Math.cos(a), side=Math.sin(a)>=0?1:-1;
    const points=[];
    for(let i=0;i<=80;i++) {
      const v=i*Math.PI/80;
      points.push([side*161*Math.sin(v),-161*Math.cos(v)]);
    }
    return {d:"M"+points.concat(points.slice().reverse().map(([x,y])=>[x*c,y])).map(([x,y])=>x.toFixed(2)+" "+y.toFixed(2)).join("L")+"Z"}`;
  scene.push({type:"path",d:"M0 0",dyn:shape,tx:967,ty:345,fill:white,stroke:"none",fade:0},text(names,967,552,46,white));
  return {bg,scene,camera:{z:[[0,1],[0,1.08,cues[2],"linear"],[cues[2],1,T.end-cues[2],"linear"]]}};
}
