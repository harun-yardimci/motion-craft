// A tiny mystery. The reaction poses, subtitle changes and falling acorn follow the same turn times.
export const size = [1280,720], compat = 1.3;
export const dialogue = {
  cast:{fern:{kind:"bear",voice:"say:Karen",pitch:-1}, leo:{kind:"lion",voice:"say:Daniel",pitch:1}},
  pronunciations:{hear:"HH IH R", that:"DH AE T", sound:"S AW N D", acorn:"EY K AO R N", another:"AH N AH DH ER",
    dragon:"D R AE G AH N", just:"JH AH S T", run:"R AH N", wait:"W EY T", little:"L IH T AH L"},
  gap:.36,
  turns:[
    {speaker:"fern",text:"Did you hear that sound?",emotion:"curious"},
    {speaker:"leo",text:"A dragon! Run!",emotion:"surprised",pause:.62},
    {speaker:"fern",text:"Wait. Just a little acorn.",emotion:"calm"},
    {speaker:"leo",text:"A very small dragon, then.",emotion:"happy"},
  ],
};
export function build(T,{font}) {
  const scene=[], cream="#FFF5D5", gold="#FFCE62", ink="#1F213C";
  const add=(type,p)=>scene.push({type,stroke:"none",fade:0,...p});
  const path=(d,fill,p)=>add("path",{d,fill,...p});
  const text=(text,x,y,size,color,p)=>add("text",{text,x,y,size,color,font:font.sans,weight:800,...p});
  const [,jump,land,laugh]=T.turns, fall=jump.end-.08, hit=land.start;
  add("circle",{x:640,y:240,r:177,fill:"#FFE1A3"});
  add("circle",{x:640,y:240,r:214,fill:"#FFE1A3",opacity:.2});
  for(let i=0;i<3;i++) {
    const y=290+i*72;
    path("M-80 150Q170 -127 502 54T1050 32T1450 105V470H-80Z",["#EE907C","#A66A83","#5B5072"][i],{ty:y});
  }
  for(let i=0;i<31;i++) {
    const x=i*43, h=1+Math.cos(i*21)*.36;
    path(`M0 ${-180*h}L-30 ${-114*h}H-13L-45 ${-56*h}H-23L-60 0H60L23 ${-56*h}H45L13 ${-114*h}H30Z`,"#363759",{tx:x,ty:546});
  }
  path("M0 0H130L87 191Q155 148 217 46Q207 185 91 253L150 615H0ZM1280 0H1188L1164 211L1041 87L1163 258L1115 647H1280Z",ink);
  path("M0 502Q413 568 708 514T1280 509V720H0Z","#284955");
  for(let i=0;i<38;i++) {
    const x=(i*97)%1276, y=(i*211)%440+100;
    add("circle",{x,y,r:2+i%4,fill:gold,dyn:"return {tx:10*Math.cos(t+"+i+"),ty:13*Math.sin(t+"+i+"),opacity:.55+.4*Math.sin(2*t+"+i+")}"});
  }
  text("THE FOREST MYSTERY",640,72,43,ink,{anchor:"middle",font:font.display});
  for(const x of [312,951]) path("M-131 0a131 17 0 1 0 262 0a131 17 0 1 0 -262 0","#142742",{tx:x,ty:563,opacity:.46});
  add("mascot",{speaker:"fern",x:308,y:562,size:399,look:[.65,.15],seed:5,color:"#CE8055"});
  add("mascot",{speaker:"leo",x:[[0,934],[jump.start,1020,.34],[land.start,940,.77]],y:562,size:393,
    flip:true,look:[.74,.11],seed:3,pose:[[0,"idle"],[jump.start,"surprised"],[hit,"think"],[laugh.start,"wave"]]});
  const nut={tx:[[0,697],[fall,637,hit-fall],[hit,604,.46]],ty:[[0,-80],[fall,520,hit-fall,"inQuad"],[hit,461,.21,"outQuad"],[hit+.21,520,.25,"inQuad"]],
    rot:[[0,-70],[fall,36,hit-fall],[hit,-30,.55]],show:[fall,1e9]};
  path("M-32 -12Q-34 25 0 40Q34 25 32 -12Z","#FFAE4E",{...nut,stroke:ink,width:6});
  path("M-41 -7Q-37 -48 0 -36Q40 -40 41 -7Z","#8C493E",{...nut,stroke:ink,width:6});
  path("M0 -36L8 -52","none",{...nut,stroke:ink,width:8});
  add("rect",{x:0,y:598,w:1280,h:122,fill:ink});
  text(T.turns.map(v=>[v.start,v.speaker.toUpperCase()]),82,658,30,gold,{font:font.mono});
  text(T.turns.map(v=>[v.start,v.text]),242,658,46,cream);
  return {scene,bg:"#FFB875",look:"clean",ambience:"forest",
    sounds:[{at:.12,name:"thud",gain:.35},{at:fall,name:"swish",gain:.2},{at:hit,name:"pop",gain:.55}]};
}
