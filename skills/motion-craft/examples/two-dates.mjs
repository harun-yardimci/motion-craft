// Ece is a fictional pupil. The dates on her classroom cards are historical milestones.
const lines = ["Ece mixed up two dates.", "Which event came first?", "The Grand National Assembly opened in Ankara.", "Then the Republic of Turkey was proclaimed.", "Ece put the cards in order!"];
export const size = [1280,720], compat = 1.3;
export const narration = {lang: "en",text: lines.join(" ")};
export function build(T, {font}) {
  const cues = lines.map((s,i) => i ? T(s) : 0), [,ask,first,second,order] = cues;
  const cream = "#FFF1CF", ink = "#29203D", coral = "#D64436", teal = "#00695E", bg = "#C3DEDA";
  const rect = (x,y,w,h,rx,fill,more) => ({type:"rect",x,y,w,h,rx,fill,stroke:"none",fade:0,...more});
  const title = (text,x,y,size,color,more) => ({type:"text",text,x,y,size,color,anchor:"middle",font:font.sans,weight:800,fade:0,...more});
  const scene = [rect(0,513,1280,207,0,"#F0AD61"),rect(0,513,1280,13,0,ink),
    {type:"path",d:"M0 0Q636 184 1280 0",fill:"none",stroke:ink,width:5,fade:0}];
  for (let i=0; i<16; i++) {
    const x = (i+0.5)*80, u = x/1280;
    scene.push({type:"path",d:"M-32 0H32L0 55Z",tx:x,ty:368*u*(1-u),rot:16-32*u,
      fill:[coral,cream,teal][i%3],stroke:"none",fade:0});
  }
  scene.push({type:"mascot",kind:"human",x:183,y:562,size:398,skin:"#E89A67",hair:ink,color:coral,
    outfit:"street",accent:"#FFCA3D",pose:[[0,"curious"],[order,"wave"]],fade:0,
    rig:{lookX:1,head:[[0,-9],[ask,16,0.32],[first,-6,0.46],[second,12,0.38],[order,-8,0.38]],
      armR:[[0,62],[first,121,0.4],[second,90,0.45],[order,135,0.35]]}});
  const entries = [
    ["23 APRIL","1920","Assembly opens",teal,first],
    ["29 OCTOBER","1923","Republic declared",coral,second],
  ];
  entries.forEach(([date,year,event,color,at],i) => {
    const side = i ? 1 : -1, dur = T.end-order;
    const tx = [[0,788-side*216],[order+dur*0.23,788+side*216,dur*0.54,"inOutSine"]];
    const ty = [[0,333],[at,308,0.32],[at+0.34,333,0.44],[order,313-side*133,dur*0.26],[order+dur*0.74,333,dur*0.26]];
    const move = {tx,ty,sc:[[0,1],[order,0.76,dur*0.25],[order+dur*0.75,1,dur*0.25]],rot:[[0,side*5],[at,0,0.45]]};
    scene.push(rect(-194,-128,388,285,23,"#819891",move),rect(-194,-142,388,285,23,cream,move),
      rect(-194,-142,388,78,22,color,move),rect(-194,-108,388,44,0,color,move),
      title(date,0,-102,37,cream,move),title(year,0,6,85,ink,{...move,font:font.display}),
      title([[0,"?"],[at,event]],0,95,32,color,move));
  });
  scene.push(rect(0,590,1280,130,0,ink),title(lines.map((s,i)=>[cues[i],s]),640,655,47,cream));
  return {bg,scene,camera:{z:[[0,1.055],[0,1,order,"linear"]]}};
}
