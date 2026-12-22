// A forest tracking shot, then a cut from the empty lamp to the lights around it.
export const size=[1280,720], compat=1.3;
export const dialogue={
  cast:{moss:{voice:"say:Daniel",gain:1.26,pitch:-1}, rue:{voice:"say:Karen",gain:.78,pitch:1}},
  pronunciations:{light:"L AY T",trail:"T R EY L",out:"AW T",stars:"S T AA R Z",fireflies:"F AY ER F L AY Z",home:"HH OW M"},
  turns:[
    {speaker:"moss",emotion:"sad",text:"Our lantern went out.",reactions:{rue:"curious"}},
    {speaker:"rue",emotion:"curious",text:"Then what's that little light?",reactions:{moss:"curious"}},
    {speaker:"moss",emotion:"surprised",text:"A star? Down here?",reactions:{rue:"happy"}},
    {speaker:"rue",emotion:"excited",text:"Fireflies! A whole trail of them!",reactions:{moss:"surprised"}},
    {speaker:"moss",emotion:"happy",text:"They lead right to our tent!",reactions:{rue:"happy"}},
    {speaker:"rue",emotion:"calm",text:"Welcome home, little stars.",reactions:{moss:"happy"}},
  ],
};
export function build(T,{stage3D}){
  const [,see,star,swarm,tent,home]=T.turns;
  const parts=[], gold="#FFDB53", teal="#338677", night="#151D41";
  for(const [x,z,h] of [[-3,-1.4,3.4],[-2,-2.9,4.2],[-.9,-3.4,3.8],[1.6,-3,4.4],[3,-1.6,3.6]]){
    parts.push({shape:"cylinder",r:.16,h,at:[x,h/2,z],color:"#60344C"});
    for(let j=0;j<3;j++) parts.push({shape:"cone",r:1.07-j*.17,h:1.9,at:[x,h-1.3+j*.69,z],color:["#1A5257","#206961",teal][j]});
  }
  // Triangular flysheet with a dark opening.
  const tentShape=[[-.91,0],[.91,0],[0,1.48]];
  parts.push({shape:"extrude",points:tentShape,depth:1.5,at:[.14,0,-2.08],color:"#FF8557"},
    {shape:"extrude",points:[[-.52,0],[.52,0],[0,1.06]],depth:.03,at:[.14,0,-1.32],color:night});
  for(const y of [.12,.8]) parts.push({shape:"cylinder",at:[0,y,1.38],h:.17,r:.35,color:"#AE614A"});
  parts.push({shape:"cylinder",at:[0,.48,1.38],h:.6,r:.269,color:"#415575"});
  for(let i=0;i<17;i++){
    const at=i===0?see.start+.31:swarm.start+.066*i;
    const x=i===0?0:1.28*Math.sin(i*1.61), y=i===0?1.28:1.3+(i*47%110)/60;
    const offset=[[[0,x],[at,x+.27,1],[tent.start,.09+.65*Math.sin(i*3.1),1.5]],
      [[0,y],[at,y+.31,.85],[tent.start,1.04+.084*i,1.75]],[[0,1.32],[tent.start,-1.06,1.68]]];
    for(const r of [.063,.115]) parts.push({shape:"sphere",at:[0,0,0],r,color:gold,offset,
      opacity:[[0,0],[at,r<.1?1:.22,.19]],shine:.65});
  }
  for(const [x,z] of [[-3.1,.7],[-2.74,1.15],[2.86,.6],[3.2,.25]]){
    parts.push({shape:"cylinder",at:[x,.16,z],r:.09,h:.32,color:"#FFE0B0"},
      {shape:"sphere",at:[x,.33,z],scale:[.49,.24,.49],color:"#EF6752"});
    for(const dx of [-.12,.09]) parts.push({shape:"sphere",at:[x+dx,.405,z+.12],r:.043,color:"#FFE6A4"});
  }
  const backdrop=Array.from({length:55},(_,i)=>({type:"circle",x:i*307%1280,y:89+i*151%406,r:1+i%3,
    fill:"#FFED99",stroke:"none",fade:0,dyn:"return {opacity:.53+.32*Math.sin(t*2+"+i+")}"}));
  const wide=[0,1.63,0];
  return {...stage3D(T,{title:"The firefly trail",parts,backdrop,sky:"#34375E",floor:"#409077",highlight:gold,bar:night,
    actors:{moss:{kind:"bear",at:[-1.63,0,0],yaw:24,skin:"#CA855B",color:"#28768A",accent:gold},
      rue:{kind:"rabbit",at:[1.63,0,0],yaw:-24,skin:"#FFF2D3",color:"#D85E65"}},
    shots:[[0,-10,9,10.7,wide],[.2,5,8,10.4,wide,see.start-.2],
      [see.start,-23,6,6.4,[1.1,2.04,.35]],[star.start,18,5,5.1,[-1.66,2.13,.2]],
      [swarm.start,-5,13,10.9,wide],[tent.start,0,22,7.9,[0,1.25,-.64],1.6],[home.start,10,10,10.7,wide],[home.start+.05,-9,6,10.2,wide,home.end-home.start+1.4]]}),
    ambience:{name:"forest",gain:.08}, sounds:[{at:see.start+.42,name:"ding",gain:.11},{at:swarm.start+.6,name:"shimmer",gain:.2}]};
}
