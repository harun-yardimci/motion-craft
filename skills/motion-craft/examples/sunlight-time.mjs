// Use rounded values. The animated pulse is a diagram, not a real-time clock.
const distance = 150000000, speed = 300000, seconds = distance/speed;
const lines = ["How long does sunlight take to reach Earth?", "Use an average distance of a hundred and fifty million kilometres.", "Light travels about three hundred thousand kilometres per second.", "Divide distance by speed to get five hundred seconds.", "That’s eight minutes and twenty seconds."];
export const size = [1280,720], compat = 1.3;
export const narration = {lang:"en",text:lines.join(" ")};
export function build(T,{font}) {
  const [,dist,rate,divide,answer] = lines.map((s,i)=>i?T(s):0);
  const bg = "#24183D", white = "#FFF1D4", sun = "#FFC34F", sky = "#91DEF7";
  const text = (text,x,y,size,color,extra) => ({type:"text",text,x,y,size,color,anchor:"middle",font:font.sans,weight:800,fade:0,...extra});
  const dot = (x,y,r,fill,more) => ({type:"circle",x,y,r,fill,stroke:"none",fade:0,...more});
  const start = 286, finish = 1076;
  const scene = [
    text("How long does light take?",77,82,60,white,{anchor:"start",font:font.display}),
    text("ASTRONOMY   /   NOT TO SCALE",1204,85,23,sky,{font:font.mono,anchor:"end"}),
    dot(190,280,114,sun,{opacity:0.11,dyn:"return {r:120+9*Math.cos(t*3)}"}),dot(190,280,96,sun),dot(1133,280,57,"#248DD0"),
    text("Sun",190,429,34,sun),text("Earth",1133,396,34,sky),
    {type:"path",d:`M${start} 280H${finish}`,stroke:"#837290",width:5,fill:"none",fade:0},
    {type:"path",d:`M${start} 280H${finish}`,stroke:sun,width:6,fill:"none",fade:0,show:[dist,1e9],
      draw:[[0,0],[dist,1,answer-dist,"linear"]]},
    dot([[0,start],[dist,finish,answer-dist,"linear"]],280,17,white,{show:[dist,1e9]}),
    text(`≈ ${distance/1e6} million km`,682,211,39,white,{show:[dist,1e9],fade:0.36}),
    text(`≈ ${speed.toLocaleString("en-US")} km/s`,682,349,36,sky,{show:[rate,1e9],fade:0.35}),
    {type:"formula",x:645,y:500,size:55,color:white,show:[dist,1e9],
      steps:[[dist,"t=\\frac{d}{v}"],[divide,`t=\\frac{${distance}}{${speed}}=${seconds}\\,\\mathrm{s}`,0.78]]},
    text(`${seconds} = ${Math.floor(seconds/60)} × 60 + ${seconds%60}`,352,633,40,white,{show:[answer,1e9],in:"rise"}),
    text(`≈ ${Math.floor(seconds/60)} min ${seconds%60} s`,918,635,50,sun,{show:[answer,1e9],in:"rise"}),
  ];
  return {bg,scene,camera:{z:[[0,1.08],[0,1,divide,"linear"],[divide,1.06,T.end-divide,"linear"]]}};
}
