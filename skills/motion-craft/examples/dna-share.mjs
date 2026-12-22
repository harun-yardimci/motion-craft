// Percentages refer to all bases across both strands. The strip and the solution share the same values.
const lines = ["In double-stranded DNA, if thirty percent of the bases are adenine, what share is guanine?", "Thymine makes up thirty percent too.", "Subtract sixty from a hundred to leave forty percent.", "Guanine and cytosine split that share equally.", "So guanine makes up twenty percent."];
export const narration = {lang: "en",text: lines.join(" ")};
export function build(T, {font}) {
  const [,pair,rest,split,answer] = lines.map((s,i) => i ? T(s) : 0);
  const A = 30, remaining = 100-2*A, G = remaining/2;
  const ink = "#142744", bg = "#F3F4FF", accent = "#8A2456", unit = 10.4;
  const label = (text,x,y,size,color,extra) => ({type:"text",text,x,y,size,color,font: font.sans,weight: 800,fade: 0,...extra});
  const scene = [
    label("How much guanine?",93,85,66,ink,{font: font.display}),
    label("BIOLOGY   /   DNA",1181,84,23,ink,{font: font.mono,anchor: "end"}),
    label("All bases on both strands",122,189,31,ink),label("100%",1157,189,31,ink,{anchor: "end"}),
    {type: "rect",x: 120,y: 230,w: unit*100,h: 124,fill: "#D9DDF1",stroke: "none",fade: 0},
  ];
  const pieces = [
    [0,1e9,0,A,`A  ${A}%`,"#FCA355"],[pair,1e9,A,A,`T  ${A}%`,"#65E9EB"],
    [rest,split,2*A,remaining,`G + C  ${remaining}%`,"#CCBAF9"],
    [split,1e9,2*A,G,[[0,"G"],[answer,`G  ${G}%`]],"#EE7798"],
    [split,1e9,2*A+G,G,[[0,"C"],[answer,`C  ${G}%`]],"#B1EB77"],
  ];
  for (const [at,end,start,share,text,fill] of pieces) {
    const x = 120+start*unit, w = unit*share, show = [at,end];
    scene.push({type: "rect",x,y: 230,w: [[0,0],[at,w,0.76]],h: 124,fill,stroke: "none",show,fade: 0},
      label(text,x+w/2,292,39,ink,{anchor: "middle",show: [at+0.52,end],fade: 0.25}));
  }
  const steps = [[0,`A = ${A}%`],[pair,`A + T = ${2*A}%`],[rest,`G + C = 100% − ${2*A}% = ${remaining}%`],
    [split,`G = ${remaining}% ÷ 2`],[answer,`G = ${G}%`]];
  scene.push(label(steps,640,475,61,ink,{anchor: "middle",font: font.geo}),
    label([[0,"What pairs with adenine?"],[pair,"Adenine and thymine have equal shares."],[rest,"Two bases remain."],
      [split,"Guanine and cytosine have equal shares."],[answer,`Check    ${A} + ${A} + ${G} + ${G} = 100`]],
      640,599,38,accent,{anchor: "middle"}));
  return {bg,scene,camera: {z: [[0,1],[0,1.09,rest,"linear"],[rest,1,T.end-rest,"linear"]]}};
}
