// Multiple choice. Compute the answer and highlight the matching option after the working.
const price = 80, percent = 25, saving = price*percent/100, due = price-saving;
const choices = [saving, price-percent, due, price];
const lines = ["An eighty-dollar backpack is twenty-five percent off.", "What will you pay? Pick an answer.", "Find the discount first. A quarter of eighty is twenty dollars.", "Subtract twenty from eighty to get sixty dollars."];
export const narration = { lang: "en", text: lines.join(" ") };
export function build(T, { font }) {
  const think = T("What will"), work = T("Find the discount"), solve = T("Subtract twenty");
  const bg = "#22204C", panel = "#3B376A", ink = "#FFF5DE", gold = "#FFD459", green = "#79EDBB", coral = "#FB6350";
  const rect = (x,y,w,h,rx,fill,extra) => ({ type: "rect", x,y,w,h,rx,fill, stroke: "none", fade: 0,...extra });
  const text = (text,x,y,size,color,extra) => ({ type: "text", text,x,y,size,color,font: font.sans,weight: 800,fade: 0,...extra });
  const scene = [
    text("What will you pay?",76,93,62,ink), text("PERCENTAGES",1195,92,26,gold,{ anchor: "end",font: font.mono }),
    { type: "circle", x: 268,y: 356,r: 175,fill: "#544390", stroke: "none",fade: 0 },
    { type: "path", d: "M220 266v-29a43 43 0 0 1 86 0v29", fill: "none",stroke: gold,width: 19,fade: 0 },
    rect(138,239,250,263,68,coral), rect(163,365,200,114,29,"#B83050"), rect(184,391,158,7,3,ink),
    rect(306,386,15,30,4,gold),rect(207,283,113,50,12,ink),
    text(`$${price}`,263,309,30,bg,{anchor: "middle"}),
    { type: "chip", text: `−${percent}%`, x: 345,y: 243,size: 44,color: bg,fill: gold,show: [T.w("percent"),1e9],in: "pop" },
  ];
  choices.forEach((v,i) => {
    const x = 536+336*(i%2), y = 202+155*Math.floor(i/2), at = think*i/5;
    const option = (fill,color,show) => [
      rect(x,y,307,129,27,fill,{show}), text("ABCD"[i],x+30,y+64,32,fill === green ? bg : gold,{show}),
      text(`$${v}`,x+100,y+64,46,color,{show}) ];
    const correct = v === due;
    scene.push(...option(panel,ink,[at,correct ? solve : 1e9]));
    if (correct) scene.push(...option(green,bg,[solve,1e9]));
  });
  scene.push(text("Pick one",536,565,32,ink,{ show: [think,work] }),
    rect(536,610,643,21,10,panel,{show: [think,work]}),
    rect(536,610,[[0,643],[think,0,work-think,"linear"]],21,10,gold,{show: [think,work]}),
    text([[work,"Discount"],[solve,"Sale price"]],107,608,40,green,{ show: [work,1e9] }),
    { type: "formula", x: 847,y: 605,size: 57,color: ink,show: [work,1e9],reveal: true,at: work,
      steps: [[work,`${price}\\times\\frac{${percent}}{100}=${saving}`],[solve,`${price}-${saving}=${due}`,0.78]] });
  return { bg,scene,camera: { z: [[0,1],[0,1.07,work,"linear"],[work,1,T.end-work,"linear"]] } };
}
