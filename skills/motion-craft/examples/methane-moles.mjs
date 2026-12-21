// Use the rounded molar masses given in the exercise. Keep the unit cancellation on screen.
const lines = ["Otuz iki gram metan kaç moldür?", "Bir karbon ve dört hidrojenin katkılarını toplayalım.", "Metanın molar kütlesi mol başına on altı gram.", "Kütleyi molar kütleye bölelim.", "Gramlar sadeleşir ve iki mol buluruz."];
export const narration = {lang: "tr",text: lines.join(" ")};
export function build(T, { font }) {
  const [,add,total,divide,answer] = lines.map((s,i) => i ? T(s) : 0);
  const m = 32, carbon = 12, hydrogen = 1, count = 4, M = carbon+count*hydrogen;
  const bg = "#FFF3D9", ink = "#282449", teal = "#046C69", purple = "#5C48B5", coral = "#BA372C";
  const label = (text,x,y,size,color,extra) => ({type: "text",text,x,y,size,color,font: font.sans,weight: 800,fade: 0,...extra});
  const scene = [
    label(`${m} g metan kaç mol?`,83,88,62,ink,{font: font.display}),
    label("KİMYA   /   MOL HESABI",1199,84,24,ink,{anchor: "end",font: font.mono}),
    {type: "formula",tex: "\\mathrm{CH}_4",x: 323,y: 221,size: 83,color: ink,fade: 0},
    {type: "path",d: "M573 164V638",fill: "none",stroke: "#DACCB8",width: 3,fade: 0},
    label("Verilen değerler (g/mol)",323,580,30,ink,{anchor: "middle"}),
  ];
  for (let i=0; i<=count; i++) {
    const x = i ? 158+(i-1)*110 : 323, y = i ? 461 : 344, color = i ? teal : purple;
    const at = i*add/(count+1);
    scene.push({ type: "circle",x,y,r: 49,fill: color,stroke: "none",show: [at,1e9],fade: 0.32 },
      label(i ? "H" : "C",x,y,43,bg,{anchor: "middle",show: [at,1e9],fade: 0.32}));
  }
  scene.push(label(`C = ${carbon}  ·  H = ${hydrogen}`,323,637,36,purple,{anchor: "middle"}));
  const steps = [[add,`M= ${carbon}+${count}\\times ${hydrogen}`],[total,`M=${M}\\,\\mathrm{g/mol}`],
    [divide,`n=\\frac{m}{M}=\\frac{${m}\\,\\mathrm{g}}{${M}\\,\\mathrm{g/mol}}`],[answer,`n=${m/M}\\,\\mathrm{mol}`]];
  steps.forEach(([at,tex],i) => scene.push({ type: "formula",x: 900,y: [210,316,464,613][i],size: [58,58,56,70][i],
    tex,at,reveal: 0.1,color: [ink,teal,ink,coral][i],show: [at,1e9] }));
  return {bg,scene,camera: { z: [[0,1.08],[0,1,T.end,"linear"]] }};
}
