// Voyager 1 mission milestones. A stylized spacecraft, with no archival photo or simulated camera footage.
const events = [
  [1977,"Yolculuk başladı","Voyager 1 Dünya’dan ayrıldı."],
  [1979,"Jüpiter","Jüpiter’in yakınından geçti."],
  [1980,"Satürn","Ardından Satürn’e ulaştı."],
  [1990,"Dünya’ya bakış","Kamerasını geriye çevirdi."],
];
const last = "Dünya artık soluk mavi bir noktaydı.";
export const size = [1280,720], compat = 1.3;
export const narration = {lang:"tr",text:[...events.map(e=>e[2]),last].join(" ")};
export function build(T,{font}) {
  const cues = events.map((e,i)=>i?T(e[2]):0), dot = T(last);
  const bg = "#111734", white = "#FBF2DE", gold = "#FFBA4A", blue = "#8DE8FF", navy = "#49536F";
  const scene = [], parts = [];
  const text = (text,x,y,size,color,extra) => ({type:"text",text,x,y,size,color,font:font.sans,weight:800,fade:0,...extra});
  for (let i=0; i<119; i++) scene.push({type:"circle",x:16+(i*709)%1574,y:31+(i*i*37)%573,r:1+i%3,
    fill:white,stroke:"none",opacity:0.24+(i%4)*0.12,fade:0,tx:[[0,0],[0,-235,T.end,"linear"]]});
  const box = (at,w,h,d,color) => parts.push({shape:"box",at,w,h,d,color});
  // Dish, feed, bus, instrument boom and three generators.
  parts.push({shape:"lathe",at:[0.14,0,0],profile:[[0,0],[0.043,0.57],[0.19,1.06],[0.28,1.26],[0.33,1.26],[0.24,1.06],[0.09,0.57],[0.05,0]],color:white},
    {shape:"cylinder",at:[0.57,0,0],rot:[0,0,90],h:0.84,r:0.042,color:navy},
    {shape:"sphere",at:[0.98,0,0],r:0.137,color:gold});
  for(const s of [-1,1]) parts.push({shape:"cylinder",at:[0.635,s*0.49,0],rot:[0,0,s*37],h:1.24,r:0.021,color:navy});
  box([-0.24,0,0],0.77,1.03,1.03,navy);
  box([-0.61,0,0],0.16,1.11,1.11,gold);
  box([-0.35,0,0],0.16,4.21,0.15,white);
  box([-0.35,2.05,0],0.43,0.43,0.66,navy);
  box([-0.07,2.05,0],0.16,0.31,0.31,gold);
  for(let i=0; i<3; i++) parts.push({shape:"cylinder",at:[-0.35,-1.42-i*0.39,0],r:0.21,h:0.32,color:gold});
  scene.push(text("Voyager 1",73,82,68,white,{font:font.display}),
    text("GÖREV GÜNLÜĞÜ   /   3B MODEL",1203,85,23,blue,{anchor:"end",font:font.mono}),
    {type:"model",x:343,y:357,parts,size:[[0,103],[0,92,cues[3]],[cues[3],67,T.end-cues[3]]],fade:0,
      orbit:{azimuth:[[0,29],[0,131,cues[3],"linear"],[cues[3],14,T.end-cues[3]]],
        elevation:15,roll:[[0,57],[0,127,T.end,"linear"]]}});
  events.forEach(([year,title],i) => {
    const x=715,y=202+i*108,at=cues[i];
    if(i) scene.push({type:"path",d:`M${x} ${y-108}v108`,stroke:gold,width:5,fill:"none",
      draw:[[0,0],[cues[i-1],1,at-cues[i-1],"linear"]],show:[cues[i-1],1e9],fade:0});
    scene.push({type:"circle",x,y,r:12,fill:gold,stroke:"none",show:[at,1e9]},
      text(String(year),751,y,35,gold,{font:font.mono,show:[at,1e9],fade:0.3}),
      text(title,874,y,33,white,{show:[at,1e9],fade:0.3}));
  });
  scene.push({type:"circle",x:582,y:269,r:9,fill:blue,stroke:"none",show:[dot,1e9]},
    {type:"mark",kind:"circle",x:555,y:244,w:54,h:50,color:blue,width:3,at:dot,dur:T.end-dot,show:[dot,1e9]},
    text([...events.map((e,i)=>[cues[i],e[2]]),[dot,last]],640,649,46,white,{anchor:"middle"}));
  return {bg,scene};
}
