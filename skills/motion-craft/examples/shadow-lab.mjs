// Cross section of a point source, a blocker and a screen. The rays use similar triangles.
export const size=[1280,720], compat=1.3;
export const dialogue={
  cast:{ivy:{kind:"human",voice:"say:Samantha",gain:.78,pitch:1},gus:{kind:"bear",voice:"say:Daniel",gain:1.26,speed:.98}},
  pronunciations:{light:"L AY T",lamp:"L AE M P",shadow:"SH AE D OW",screen:"S K R IY N",rays:"R EY Z",
    block:"B L AA K",closer:"K L OW S ER",bigger:"B IH G ER",wider:"W AY D ER"},
  turns:[
    {speaker:"ivy",emotion:"curious",text:"Can I grow a shadow?",reactions:{gus:"happy"}},
    {speaker:"gus",emotion:"calm",text:"Slide the block closer to the lamp.",pose:"explain",reactions:{ivy:"curious"}},
    {speaker:"ivy",emotion:"surprised",text:"The shadow got bigger!",reactions:{gus:"happy"}},
    {speaker:"gus",emotion:"neutral",text:"Follow the rays past the edges.",reactions:{ivy:"curious"}},
    {speaker:"ivy",emotion:"curious",text:"So it blocks a wider fan of light?",reactions:{gus:"happy"}},
    {speaker:"gus",emotion:"happy",text:"Yes! Now slide it back.",reactions:{ivy:"happy"}},
    {speaker:"ivy",emotion:"excited",text:"Small again. Same block!",reactions:{gus:"happy"}},
  ],
};
export function build(T,{font}){
  const scene=[];
  const add=(type,p)=>scene.push({type,fade:0,stroke:"none",...p});
  const box=(x,y,w,h,fill,p)=>add("rect",{x,y,w,h,fill,...p});
  const dot=(x,y,r,fill,p)=>add("circle",{x,y,r,fill,...p});
  const path=(d,fill,p)=>add("path",{d,fill,...p});
  const label=(text,x,y,size,color,p)=>add("text",{text,x,y,size,color,font:font.sans,weight:800,anchor:"middle",...p});
  const ink="#19193D", mint="#77F5DD", gold="#FFDB70", coral="#FF795E", paper="#FFF4D7";
  const [,near,big,rays,,far,small]=T.turns;
  const lamp=385, wall=902, y=305, half=43;
  const track=[[0,776],[near.start+.32,551,near.end-near.start-.32],[far.start+.42,776,far.end-far.start-.42]];
  const project="const x=val("+JSON.stringify(track)+",t), h="+half+"*"+(wall-lamp)+"/(x-"+lamp+");";
  box(0,0,1280,720,ink,{grad:{type:"linear",angle:90,stops:[[0,"#101333"],[1,"#414284"]]}});
  for(let i=0;i<22;i++) box(308+i*31,123,1,376,"#6A6EBB",{opacity:.22});
  for(let i=0;i<13;i++) box(308,125+i*31,652,1,"#6A6EBB",{opacity:.22});
  label("How big is the shadow?",640,63,46,paper);
  path("M385 305L902 125V485Z",gold,{opacity:.36});
  box(wall-5,125,19,360,paper,{rx:8});
  // The screen's dark stripe always spans the two projected endpoints.
  path("M0 0",ink,{ty:y,dyn:project+"return {d:'M'+x+' -43L902 '+(-h)+'V'+h+'L'+x+' 43Z'}"});
  box(wall-5,0,19,1,"#7166CF",{ty:y,dyn:project+"return {y:-h,h:2*h}"});
  for(const sign of [-1,1]){
    path("M0 0","none",{ty:y,stroke:gold,width:4,show:[rays.start,1e9],
      dyn:project+"return {d:'M385 0L902 '+h*"+sign+"}"});
    dot(wall+5,0,8,coral,{dyn:project+"return {ty:305+h*"+sign+"}"});
  }
  box(-11,y-half,22,half*2,coral,{tx:track,rx:5});
  box(-3,y+half,6,484-y-half,"#9597D3",{tx:track});
  box(-34,481,68,13,coral,{tx:track,rx:5});
  box(306,279,73,52,"#8064EE",{rx:14});
  box(355,261,28,88,mint,{rx:9});
  for(const r of [46,32,15]) dot(lamp,y,r,gold,{opacity:15/r});
  label("LAMP",356,535,24,mint,{font:font.mono});
  label("BLOCK",0,535,24,coral,{tx:track,font:font.mono});
  label("SCREEN",911,535,24,paper,{font:font.mono});
  add("mascot",{speaker:"ivy",seed:3,x:147,y:780,size:583,outfit:"street",color:"#D84C75",accent:gold,skin:"#F4A974",
    rig:{lookX:.8,lookY:0,head:[[0,4],[big.start,-8,.24],[rays.start,4,.26],[small.start,-5,.23]]}});
  add("mascot",{speaker:"gus",seed:9,x:1128,y:574,size:324,flip:true,look:[.72,-.17],color:"#BC714D",accent:mint});
  box(0,592,1280,128,"#0C112A");
  label(T.turns.map(v=>[v.start,v.speaker.toUpperCase()]),640,620,24,mint,{font:font.mono});
  label(T.turns.map(v=>[v.start,v.text]),640,672,44,paper);
  return {scene,look:"clean",sounds:[{at:near.start+.65,name:"swish",gain:.12},
    {at:rays.start,name:"tick",gain:.29},{at:far.start+.68,name:"swish",gain:.12},{at:small.start,name:"ding",gain:.13}]};
}
