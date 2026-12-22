// Push, release and coast. Constant deceleration gives the wheels the same easing as the axle.
export const size=[1280,720], compat=1.3;
export const dialogue={
  cast:{zoe:{voice:"say:Karen",gain:.78},max:{voice:"say:Daniel",pitch:1,gain:1.23}},
  pronunciations:{push:"P UH SH",wheels:"W IY L Z",friction:"F R IH K SH AH N",cart:"K AA R T"},
  turns:[
    {speaker:"max",text:"Can a cart move without a push?",emotion:"curious",reactions:{zoe:"happy"}},
    {speaker:"zoe",text:"Watch my hands. I'm pushing now.",emotion:"calm"},
    {speaker:"max",text:"You let go! It's still rolling!",emotion:"surprised",reactions:{zoe:"happy"}},
    {speaker:"zoe",text:"That's inertia. It keeps moving.",emotion:"happy"},
    {speaker:"max",text:"Why did it stop?",emotion:"curious",reactions:{zoe:"curious"}},
    {speaker:"zoe",text:"Friction slows the cart down.",emotion:"calm"},
    {speaker:"max",text:"My turn to push it back!",emotion:"excited",reactions:{zoe:"excited"}},
  ],
};
export function build(T,{stage3D}){
  const [,push,free,coast,why,brake,back]=T.turns;
  const start=push.start+.36, release=free.start, stop=coast.start+.68, reverse=back.start+.37, end=back.end+.76;
  const ink="#172D50",orange="#F45E39",cream="#FFEECA",blue="#3466CD",gold="#FFE270";
  const travel=f=>[[0,-2.2*f],[start,-.21*f,release-start,"linear"],[release,1.41*f,stop-release,"outQuad"],[reverse,.37*f,end-reverse,"linear"]];
  const parts=[], bones=[{id:"cart",at:[travel(1),0,0]}];
  const box=(at,w,h,d,color,bone)=>parts.push({shape:"box",at,w,h,d,color,bone});
  box([0,.49,0],1.32,.22,.93,orange,"cart");
  box([0,.79,0],.9,.4,.78,cream,"cart");
  box([0,.8,0],.18,.43,.8,blue,"cart");
  for(const s of [-1,1]){
    for(const j of [-1,1]){
      const id="wheel"+s+j;
      bones.push({id,parent:"cart",at:[s*.41,.245,j*.51],rot:[0,0,travel(-180/Math.PI/.245)]});
      parts.push({shape:"cylinder",r:.245,h:.135,rot:[90,0,0],color:ink,bone:id},
        {shape:"cylinder",r:.154,h:.14,rot:[90,0,0],color:gold,bone:id});
      box([0,0,j*.071],.045,.3,.018,ink,id);
      box([s*.62,.91,j*.375],.072,.87,.067,orange,"cart");
    }
    box([s*.62,1.33,0],.137,.126,1.1,ink,"cart");
    box([0,.001,s*.825],7.77,.012,.062,"#FFA737");
  }
  for(let i=-9;i<=9;i++) box([i*.39,.01,1.13],.034,.02,i%3?.14:.31,ink);
  for(let i=0;i<6;i++)box([-.12+i*.25,.015,0],.13,.015,1.56,"#D78F78");
  const grip=(s,start,end)=>[-1,1].map(side=>({side,start,end,prop:"cart",offset:[s*.62,1.33,s*side*.40]}));
  const wide=[0,1.45,0];
  return {...stage3D(T,{parts,bones,sky:"#ACE0FB",floor:"#FFE6BC",bar:ink,highlight:gold,
    title:[[0,"Does a cart need a constant push?"],[push.start,"1   /   Hands on the cart"],[free.start,"2   /   Let go"],
      [coast.start,"Inertia   •   Motion continues"],[brake.start,"Friction opposes motion"],[back.start,"A push in the other direction"]],
    actors:{
      zoe:{at:[-3.53,0,0],yaw:79,look:-21,color:blue,accent:gold,skin:"#9F4B2F",
        moves:[{start,end:release,to:[-1.54,0],face:40}],grips:grip(-1,start-.23,release)},
      max:{at:[2.74,0,0],yaw:-79,look:22,hat:true,color:orange,accent:ink,skin:"#FFD099",
        moves:[{start:reverse,end,to:[1.7,0]}],grips:grip(1,reverse-.2,end)}},
    shots:[[0,13,10,11.23,wide],[push.start,19,9,9.68,[-2.63,1.56,0]],
      [start,-10,5,9.55,[-.92,1.55,0],release-start],[free.start,-3,9,9.9,[.36,1.5,0]],
      [free.start+.21,19,13,9.9,[.64,1.48,0],stop-free.start],[stop,0,6,10.7,wide,1.42],
      [why.start,-23,8,6,[2.6,1.96,0]],[brake.start,11,8,3.63,[1.47,.5,.28]],
      [brake.start+.07,-15,13,4.12,[1.49,.47,.2],brake.end-brake.start],[back.start,-18,9,10.4,wide],
      [reverse,11,8,10.1,wide,end-reverse]]}),
    sounds:[{name:"tick",at:start,gain:.3},{name:"swish",at:release+.14,gain:.13},{name:"tick",at:reverse,gain:.3}]};
}
