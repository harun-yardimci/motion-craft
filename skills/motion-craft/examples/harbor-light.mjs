// The beam and boat move on the spoken cues, even if you change the voices.
export const size=[1280,720], compat=1.3;
export const dialogue={
  cast:{bea:{kind:"human",voice:"say:Karen",gain:.78}, kit:{kind:"human",voice:"say:Daniel",gain:1.26,pitch:1}},
  pronunciations:{light:"L AY T",boat:"B OW T",rocks:"R AA K S",lamp:"L AE M P",spare:"S P EH R",
    dark:"D AA R K",switch:"S W IH CH",harbor:"HH AA R B ER",safe:"S EY F"},
  turns:[
    {speaker:"bea",emotion:"surprised",text:"The light went out!",reactions:{kit:"sad"}},
    {speaker:"kit",emotion:"sad",text:"That boat is heading for the rocks.",reactions:{bea:"curious"}},
    {speaker:"bea",emotion:"curious",text:"What about the spare lamp?",reactions:{kit:"surprised"}},
    {speaker:"kit",emotion:"excited",text:"I found the switch!",pause:.68,reactions:{bea:"curious"}},
    {speaker:"bea",emotion:"happy",text:"Look! They're turning.",reactions:{kit:"happy"}},
    {speaker:"kit",emotion:"calm",text:"Safe in the harbor.",reactions:{bea:"happy"}},
  ],
};
export function build(T,{font}) {
  const scene=[];
  const add=(type,p)=>scene.push({type,fade:0,stroke:"none",...p});
  const box=(x,y,w,h,fill,p)=>add("rect",{x,y,w,h,fill,...p});
  const dot=(x,y,r,fill,p)=>add("circle",{x,y,r,fill,...p});
  const path=(d,fill,p)=>add("path",{d,fill,...p});
  const label=(text,x,y,size,color,p)=>add("text",{text,x,y,size,color,font:font.sans,weight:800,anchor:"middle",...p});
  const ink="#101732", gold="#FFDB79", foam="#AAF1ED";
  const [,danger,idea,switchOn,turn,home]=T.turns, on=switchOn.end+.11;
  box(0,0,1280,460,"#233577",{grad:{type:"linear",angle:90,stops:[[0,"#171C49"],[1,"#BD698D"]]}});
  for(let i=0;i<58;i++) dot(i*379%1280,13+i*127%309,1+i%3,foam,{dyn:"return {opacity:.65+.3*Math.sin(t*2+"+i+")}"});
  dot(816,155,71,"#FFE2AD");
  path("M0 371L128 275L230 313L387 237L531 362L681 334L745 369L911 261L976 278L1145 186L1280 275V430H0Z","#454472");
  box(0,375,1280,220,"#164569");
  for(let i=0;i<52;i++){
    const x=i*389%1300, y=382+i*73%184;
    box(x,y,24+i%7*6,4,Math.abs(x-799)<54?gold:foam,{rx:2,opacity:.35,dyn:"return {tx:15*Math.cos(2*t+"+i+")}"});
  }
  // The dark tower sits on the near reef. Its replacement lamp stays lit after the click.
  path("M414 442L456 372L487 385L525 341L562 370L613 361L672 437Z",ink);
  path("M487 379L510 187H561L584 379Z","#FFE7C3",{stroke:ink,width:7});
  path("M503 246L565 212L570 255L498 290ZM492 335L574 299L579 344L523 379H487Z","#E45849");
  box(494,116,83,83,ink,{rx:6});
  box(505,128,61,57,"#4C5875",{rx:3});
  path("M478 116L535 79L593 116ZM470 187H601V204H470Z",ink);

  path("M536 153L1260 29V461Z",gold,{opacity:[[0,0],[on,.32,.13]]});
  for(const r of [96,60,38]) dot(535,155,r,gold,{opacity:[[0,0],[on,16/r,.16]]});
  box(505,128,61,57,"#FFFACA",{opacity:[[0,0],[on,1,.12]]});
  const hull={tx:[[0,835],[danger.start,685,idea.end-danger.start],[turn.start,926,home.start-turn.start]],
    dyn:"return {ty:422+5*Math.cos(3*t),rot:4*Math.sin(3*t)}"};
  path("M-80 -20H82L54 16H-50Z","#FF754C",{...hull,stroke:ink,width:6});
  box(-47,-66,91,44,"#FFEDCE",{...hull,rx:6,stroke:ink,width:5});
  box(-56,-74,111,12,ink,hull);
  for(const x of [-32,-7,18]) box(x,-56,18,21,gold,{...hull,rx:3,stroke:ink,width:4});
  path("M0 519Q386 473 659 534T1280 481V720H0Z",ink);
  for(const [i,speaker] of ["bea","kit"].entries()){
    add("mascot",{speaker,x:i?1076:187,y:983,size:824,flip:!!i,seed:7+i,outfit:i?"studio":"street",
      color:i?"#288C9A":"#EA5261",skin:i?"#A8553B":"#EF9D68",hair:i?"#241931":"#71283D",accent:gold,
      rig:{lookX:.75,lookY:[[0,-.32],[danger.start,.45,.24],[idea.start,0,.26],[on,-.45,.23],[turn.start,.39,.35]],
        head:[[0,0],[danger.start,8,.4],[idea.start,-6,.32],[on,-9,.25],[turn.start,7,.4]]}});
  }
  box(0,590,1280,130,ink);
  label(T.turns.map(v=>[v.start,v.speaker.toUpperCase()]),640,620,25,gold,{font:font.mono});
  label(T.turns.map(v=>[v.start,v.text]),640,671,46,"#FFF1D6");
  return {scene,bg:ink,look:"clean",ambience:{name:"ocean",gain:.09},
    sounds:[{name:"tick",at:on,gain:.42},{name:"shimmer",at:on+.35,gain:.21},{name:"air",at:turn.start,gain:.22}]};
}
