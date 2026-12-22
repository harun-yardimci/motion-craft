// A courier runs the last stretch. The robot takes the same parcel by its other handle.
export const size=[1280,720], compat=1.3;
export const dialogue={
  cast:{pip:{voice:"say:Karen",pitch:1,gain:.78},sol:{voice:"say:Daniel",gain:1.24}},
  pronunciations:{moon:"M UW N",mail:"M EY L",lights:"L AY T S",star:"S T AA R",night:"N AY T"},
  turns:[
    {speaker:"sol",text:"The moon port is dark!",emotion:"sad",reactions:{pip:"surprised"}},
    {speaker:"pip",text:"Hold on! Special delivery!",emotion:"excited",reactions:{sol:"curious"}},
    {speaker:"sol",text:"What's in that tiny box?",emotion:"curious"},
    {speaker:"pip",text:"Take it. Both hands steady.",emotion:"calm"},
    {speaker:"sol",text:"A star! It's waking up!",emotion:"surprised",reactions:{pip:"happy"}},
    {speaker:"pip",text:"Look! The runway lights!",emotion:"excited",reactions:{sol:"happy"}},
    {speaker:"sol",text:"Welcome home, night flight.",emotion:"happy",reactions:{pip:"excited"}},
  ],
};
export function build(T,{stage3D}){
  const [,run,ask,give,light,see,home]=T.turns;
  const start=run.start, arrive=ask.start-.24, pass=give.start+.38, lift=light.start;
  const gold="#FFD54D", red="#F65741", mint="#69FFDA", night="#171936";
  const x=[[0,-2.8],[start,0,arrive-start,"linear"],[lift,.45,.66]];
  const bones=[{id:"mail",at:[x,[[0,1.33],[lift,1.84,.66]],.58]}];
  const parts=[],box=(at,w,h,d,color,extra)=>parts.push({shape:"box",at,w,h,d,color,...extra});
  box([0,0,0],.64,.56,.54,red,{bone:"mail"});
  box([0,0,0],.12,.58,.56,gold,{bone:"mail"});
  box([0,.11,0],.67,.1,.56,gold,{bone:"mail"});
  for(const s of [-1,1]) box([s*.37,0,0],.13,.13,.23,mint,{bone:"mail"});
  for(let i=0;i<4;i++) box([0,0,.3],.072,.5,.055,"#FFFBCD",{bone:"mail",rot:[0,0,i*45],
    stretch:[1,[[0,.01],[lift+.46,1.6,.36,"outBack"],[see.start,1,.4]],1]});
  for(const s of [-1,1]){
    box([0,.008,s*1.21],7.7,.015,.074,"#DDD7F7");
    for(let i=0;i<11;i++){
      const at=[-3.5+i*.7,.038,s*1.37];
      parts.push({shape:"cylinder",at,r:.125,h:.08,color:night},
        {shape:"sphere",at,r:.146,color:mint,opacity:[[0,.07],[lift+.67+i*.125,1,.08]]});
    }
  }
  for(let i=0;i<66;i++) parts.push({shape:"sphere",r:.013+(i%4)*.009,color:"#FFF0C4",
    at:[Math.sin(7*i)*8,1+i*1.71%6,-4-i%3]});
  parts.push({shape:"sphere",at:[2.98,3.25,-3.95],r:1.13,color:"#AD8BFF"});
  for(let i=0;i<32;i++) parts.push({shape:"sphere",r:.065,color:gold,
    at:[2.98+1.71*Math.cos(i*.19635),3.25+.51*Math.cos(i*.19635),-3.95+1.71*Math.sin(i*.19635)]});
  // A small lander descends over the lit strip.
  bones.push({id:"ship",at:[[[0,-8],[see.start,-2.58,home.start-see.start]],[[0,4],[home.start,.52,1.34]],-.07]});
  for(const [y,scale,color] of [[0,[.89,.3,.71],mint],[.22,[.52,.46,.48],"#4476C4"],[-.24,[.5,.13,.5],gold]])
    parts.push({shape:"sphere",at:[0,y,0],scale,r:1,color,bone:"ship"});
  return {...stage3D(T,{parts,bones,sky:"#292956",floor:"#62559D",bar:night,highlight:mint,title:"Moon mail",
    actors:{
      pip:{kind:"rabbit",at:[-3.74,0,0],yaw:64,look:-22,color:red,skin:"#FFE1BB",accent:gold,
        moves:[{start,end:arrive,to:[-.94,0],gait:"run",face:67}],
        grips:[{side:-1,prop:"mail",offset:[-.38,0,0],start:0,end:pass+.35}]},
      sol:{kind:"robot",at:[.94,0,0],yaw:-61,look:12,color:"#7161F4",accent:mint,
        grips:[{side:1,prop:"mail",offset:[.38,0,0],start:pass,end:home.end+2}]}},
    shots:[[0,-8,10,11.8,[-1.32,1.68,0]],[.04,15,8,11.3,[-1.32,1.66,0],start-.04],[start,15,5,10.4,[-2.74,1.82,0]],
      [start+.04,-8,8,10.3,[-.38,1.76,0],arrive-start],[ask.start,-31,7,6.4,[.52,2,.26]],
      [give.start,-14,18,4.52,[0,1.53,.48]],[give.start+.04,17,9,4.17,[0,1.49,.48],lift-give.start-.04],[lift,0,6,7.9,[0,1.88,.2]],
      [lift+.55,-14,13,10.2,[0,1.64,0],1.35],[see.start,-18,18,11.5,[-.72,1.43,0]],
      [home.start,9,10,11,[-.79,1.56,0],home.end-home.start+1.35]]}),
    ambience:{name:"spacecraft",gain:.065},sounds:[{name:"tick",at:pass,gain:.4},
      {name:"shimmer",at:lift+.5,gain:.27},{name:"whoosh",at:home.start,gain:.19},{name:"thud",at:home.start+1.34,gain:.38}]};
}
