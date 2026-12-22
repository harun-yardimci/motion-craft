// Chase a runaway ball, chip it off the grass, then catch it with two paws.
export const size=[1280,720], compat=1.3;
export const dialogue={
  cast:{nia:{voice:"say:Samantha",gain:.78,pitch:1},gus:{voice:"say:Daniel",gain:1.24,pitch:-1}},
  pronunciations:{ball:"B AO L",kick:"K IH K",pass:"P AE S",paws:"P AO Z"},
  turns:[
    {speaker:"gus",text:"Oh no! My ball!",emotion:"surprised",reactions:{nia:"curious"}},
    {speaker:"nia",text:"I'll run after it!",emotion:"excited",reactions:{gus:"surprised"}},
    {speaker:"gus",text:"Pass it over here!",emotion:"excited",reactions:{nia:"happy"}},
    {speaker:"nia",text:"Ready? Here it comes!",emotion:"happy",pause:.78},
    {speaker:"gus",text:"Got it! Right in my paws!",emotion:"excited",reactions:{nia:"happy"}},
    {speaker:"nia",text:"Room for one more player?",emotion:"curious",reactions:{gus:"happy"}},
    {speaker:"gus",text:"Always. You're on my team!",emotion:"happy",reactions:{nia:"excited"}},
  ],
};
export function build(T,{stage3D}){
  const [,chase,pass,kick,catchIt,ask,yes]=T.turns;
  const start=chase.start, stop=pass.start-.16, hit=kick.end-.24, grab=catchIt.start-.07;
  const mint="#7CFFD4",pink="#E84463",yellow="#FFE263",blue="#1461BD",white="#FFF5DC";
  const parts=[],box=(at,w,h,d,color,extra)=>parts.push({shape:"box",at,w,h,d,color,...extra});
  const bones=[{id:"ball",at:[[[0,-2.48],[.15,.04,stop-.15,"outQuad"],[hit,1.98,grab-hit,"linear"]],
    [[0,.344],[hit,1.96,(grab-hit)*.59,"outQuad"],[hit+(grab-hit)*.59,1.34,(grab-hit)*.41,"inQuad"],[grab,1.16,.16],[grab+.16,1.38,.29]],
    .28],rot:[0,0,[[0,0],[.15,-420,stop-.15,"outQuad"],[hit,-636,grab-hit,"linear"]]]}];
  parts.push({shape:"sphere",bone:"ball",r:.345,color:yellow});
  for(let i=0;i<3;i++) parts.push({shape:"sphere",bone:"ball",r:1,scale:[.351,.039,.35],rot:[0,0,60*i],color:pink});
  for(let i=-3;i<=3;i++) box([i,.003,0],.98,.012,4.4,i%2?"#37BA81":"#41C88D");
  for(const s of [-1,1]){
    box([0,.017,s*1.79],7,.013,.055,white);
    for(let k=0;k<3;k++){
      const x=(k+1.5)*s,z=-2.53+.18*k;
      box([x,.58,z],.15,1.2,.15,"#80433B");
      parts.push({shape:"sphere",at:[x,1.35+k*.32,z],r:.71,color:k%2?"#0D8173":"#4B9B4C"});
    }
  }
  for(let i=0;i<17;i++) box([(i-8)*.45,.38,-1.92],.32,.78,.08,white);
  const wide=[0,1.49,.2];
  return {...stage3D(T,{parts,bones,title:"The runaway ball",sky:"#89DAFF",floor:"#28AE7F",bar:"#122E43",highlight:yellow,
    actors:{
      nia:{at:[-3.56,0,0],yaw:49,look:-12,skin:"#AC5B36",color:pink,hat:true,accent:yellow,
        moves:[{start,end:stop,to:[-1.46,0],gait:"run",face:72},
          {start:hit-.65,end:hit+.07,to:[-.51,0],gait:"run",face:39},
          {start:ask.start,end:ask.end,to:[.65,0]}]},
      gus:{kind:"bear",at:[2.65,0,.28],yaw:-88,look:24,skin:"#DA8841",color:blue,accent:mint,
        grips:[-1,1].map(side=>({side,prop:"ball",offset:[0,0,side*.358],start:grab,end:yes.end+2,blend:.48}))}},
    shots:[[0,-9,12,11.32,wide],[start,19,4,9.7,[-2,1.55,0]],[start+.04,8,4,9.7,[-.74,1.56,0],stop-start],
      [pass.start,-32,6,6.16,[2.6,2.1,.2]],[kick.start,-5,6,9.4,[.44,1.54,0]],
      [hit,0,7,9,[1.12,1.44,0],.44],[grab,-10,9,7.19,[2.37,1.73,0]],
      [ask.start,-24,13,9.68,[1,1.51,.12]],[ask.start+.08,12,6,8.8,[1.82,1.56,.1],yes.end-ask.start+1.31]]}),
    ambience:{name:"forest",gain:.065},sounds:[{at:hit,name:"thud",gain:.68},{at:hit+.23,name:"swish",gain:.25},{at:grab,name:"pop",gain:.32}]};
}
