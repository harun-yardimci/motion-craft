// A cutaway planter. Root tips travel down before the shoot and leaves unfold.
export const size=[1280,720], compat=1.3;
export const dialogue={
  cast:{flo:{voice:"say:Samantha",gain:.78},sol:{voice:"say:Daniel",pitch:-1,gain:1.23}},
  pronunciations:{seed:"S IY D",first:"F ER S T",root:"R UW T",roots:"R UW T S",shoot:"SH UW T",
    leaves:"L IY V Z",soil:"S OY L",water:"W AO T ER",light:"L AY T",sugar:"SH UH G ER"},
  turns:[
    {speaker:"flo",text:"What comes out of a seed first?",emotion:"curious",pause:.65},
    {speaker:"sol",text:"Look below the soil. A root!",emotion:"happy",reactions:{flo:"surprised"}},
    {speaker:"flo",text:"It grows down to take up water.",emotion:"neutral",reactions:{sol:"happy"}},
    {speaker:"sol",text:"Now a shoot grows up.",emotion:"calm",reactions:{flo:"curious"}},
    {speaker:"flo",text:"Look at those tiny leaves!",emotion:"excited",reactions:{sol:"happy"}},
    {speaker:"sol",text:"They use light to make sugar.",emotion:"happy",reactions:{flo:"happy"}},
  ],
};
export function build(T,{stage3D}){
  const [,root,water,shoot,open,sugar]=T.turns;
  const parts=[], bones=[], cream="#FFE9A9", green="#58AB3A", soil="#A8563E";
  parts.push({shape:"box",at:[0,.76,.05],w:2.49,h:1.52,d:.9,color:soil});
  for(const s of [-1,1]) parts.push({shape:"box",at:[s*1.3,.76,.05],w:.13,h:1.58,d:1.01,color:"#FC9452"});
  for(let i=0;i<39;i++) parts.push({shape:"sphere",at:[i*7%23*.1-1.12,.1+i*3%17*.079,.5],
    scale:[.077+i%5*.02,.088,.043],color:i%2?"#7D3D38":"#DE8050"});
  parts.push({shape:"sphere",at:[0,1.27,.56],scale:[.55,.33,.24],color:cream,rot:[0,0,19]});
  // Segment centres travel half their length so the upper endpoint stays fixed.
  const extend=(x,y,dx,dy,at,duration,color,r)=>{
    const length=Math.hypot(dx,dy);
    const move=d=>[[0,0],[at,d*.5,duration]];
    parts.push({shape:"cylinder",at:[x,y,.57],offset:[move(dx),move(dy),0],
      r,h:length,color,rot:[0,0,Math.atan2(-dx,dy)*180/Math.PI],
      opacity:[[0,0],[at,1,.08]],stretch:[1,[[0,.01],[at,1,duration]],1]});
  };
  extend(0,1.24,0,-1.03,root.start+.2,1.4,cream,.05);
  for(const s of [-1,1]){
    for(let i=0;i<3;i++) extend(0,.96-i*.23,s*(.49-i*.087),-.21,root.start+.67+i*.37,.43,cream,.03);
    for(let i=0;i<3;i++){
      const at=water.start+.24+i*.32;
      parts.push({shape:"sphere",r:.061,color:"#67DFFF",at:[s*.78,.76-.2*i,.6],
        offset:[[[0,0],[at,-s*(.31+.07*i),.52]],0,0],opacity:[[0,0],[at,1,.11],[at+.46,0,.15]]});
    }
  }
  extend(0,1.32,0,1.28,shoot.start,shoot.end-shoot.start,green,.069);
  for(const s of [-1,1]){
    const id="leaf"+s, at=open.start+(s+1)*.16;
    bones.push({id,at:[0,2.53,.57],rot:[0,0,[[0,-s*8],[at,-s*61,.82,"outBack"]]]});
    parts.push({shape:"sphere",bone:id,at:[0,0,0],offset:[0,[[0,0],[at,.42,.72]],0],opacity:[[0,0],[at,1,.16]],
      scale:[.48,.89,.163],stretch:[1,[[0,.05],[at,1,.72]],1],color:s<0?"#4DC455":"#91D52E"});
  }
  const wide=[0,1.65,.21], below=[0,.84,.54];
  return {...stage3D(T,{parts,bones,inserts:[[root.start,sugar.start]],sky:"#FFDF95",floor:"#A7CD69",bar:"#123F39",highlight:"#FFDA77",
    title:[[0,"Inside a seed"],[root.start,"1   /   The root emerges"],[shoot.start,"2   /   The shoot rises"],
      [open.start,"3   /   Leaves unfold"],[sugar.start,"Photosynthesis"]],
    actors:{flo:{kind:"rabbit",at:[-2.24,0,0],yaw:22,skin:"#FFE6DE",color:"#AD5594",accent:"#FFE778"},
      sol:{kind:"human",at:[2.24,0,0],yaw:-24,skin:"#E7A56D",hair:"#6C3225",color:"#268992",accent:"#FF944D"}},
    shots:[[0,-9,7,10.8,wide],[.1,8,10,10.5,wide,root.start-.1],[root.start,0,1,3.79,below],
      [water.start,-6,2,3.8,below,water.end-water.start],[shoot.start,0,3,4.2,[0,1.92,.55],shoot.end-shoot.start],
      [open.start,5,12,3.42,[0,2.54,.56]],[open.start+.1,-8,21,3.14,[0,2.63,.56],open.end-open.start],
      [sugar.start,13,8,10.8,wide],[sugar.start+.1,-8,6,10.4,wide,sugar.end-sugar.start+1.3]]}),
    ambience:{name:"forest",gain:.057},sounds:[{name:"pop",at:root.start+.26,gain:.21},{name:"shimmer",at:open.start+.52,gain:.15}]};
}
