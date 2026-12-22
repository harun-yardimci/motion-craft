// An outlier moves across a common number line. Recompute both statistics from sorted samples.
const before = [2,3,4,5,6], after = [...before.slice(0,-1),16];
const mean = a => a.reduce((sum,v)=>sum+v,0)/a.length;
const median = a => a[Math.floor(a.length/2)]; // five sorted values
const lines = ["The middle of these five numbers is four.", "Divide their sum by five and the mean is also four.", "Move the largest number from six to sixteen.", "The mean rises to six.", "The middle number stays put, so the median is still four."];
export const narration = { lang: "en",text: lines.join(" ") };
export function build(T, { font }) {
  const [,avg,move,compare,finish] = lines.map((s,i) => i ? T(s) : 0);
  const bg = "#FFEDCB", ink = "#272344", violet = "#6341AA", red = "#BD392C", mid = 2, scene = [];
  const X = v => 120+v*64, shift = (a,b) => [[0,a],[move,b,compare-move,"inOutSine"]];
  const note = (text,x,y,size,color,extra) => ({ type: "text",text,x,y,size,color,weight: 800,font: font.sans,fade: 0,...extra });
  scene.push(note("Change one number…",93,92,65,ink,{font: font.display}),
    note("MEAN   /   MEDIAN",1187,96,25,ink,{anchor: "end",font: font.mono}),
    { type: "path",d: "M93 382H1187",stroke: ink,width: 4,fill: "none",fade: 0 });
  for (let i=0; i<=16; i++) {
    scene.push({ type: "path",d: `M${X(i)} 376v15`,fill: "none",stroke: ink,width: 3,fade: 0 });
    if (i%2 === 0) scene.push(note(String(i),X(i),416,24,ink,{anchor: "middle"}));
  }
  before.forEach((value,i) => {
    const x = shift(X(value),X(after[i])), show = [avg*i/7,1e9], color = i === mid ? violet : i === 4 ? red : ink;
    scene.push({ type: "circle", x,y: 332,r: 29,fill: color,stroke: "none",show },
      note(i === 4 ? [[0,String(value)],[move,""],[compare,String(after[i])]] : String(value),x,332,27,bg,
        { anchor: "middle",show,fade: 0.28 }));
  });
  const pointer = (x,y,color,sign,at) => ({ type: "path",d: `M-19 0h38L0 ${22*sign}Z`,tx: x,ty: y,fill: color,stroke: "none",show: [at,1e9] });
  scene.push(pointer(X(median(before)),451,violet,-1,0),
    note(`Median = ${median(after)}`,X(median(before)),508,42,violet,{anchor: "middle"}),
    pointer(shift(X(mean(before)),X(mean(after))),266,red,1,avg),
    note("Mean",shift(X(mean(before)),X(mean(after))),218,39,red,{anchor: "middle",show: [avg,1e9],fade: 0.35}),
    { type: "path",d: `M${X(6)} 284Q${X(11)} 108 ${X(16)} 284`,stroke: red,width: 5,fill: "none",
      draw: [[0,0],[move,1,compare-move,"inOutSine"]],show: [move,1e9] },
    { type: "formula",x: 920,y: 553,size: 56,color: red,show: [avg,move],at: avg,reveal: 0.12,tex: `\\frac{${mean(before)*5}}5=${mean(before)}` },
    { type: "formula",x: 920,y: 553,size: 56,color: red,show: [compare,1e9],at: compare,reveal: 0.12,tex: `\\frac{${mean(after)*5}}5=${mean(after)}` },
    { type: "write",x: 203,y: 600,text: "Same middle number!",size: 41,color: violet,write: [finish,T.end-finish],show: [finish,1e9] });
  return { bg,scene,camera: { z: [[0,1],[0,1.09,move,"linear"],[move,1,T.end-move,"linear"]] } };
}
