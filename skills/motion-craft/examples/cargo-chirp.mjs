// A mysterious passenger in the cargo bay. The egg opens during the gap before the third voice.
export const size=[1280,720], compat=1.3;
export const dialogue={
  cast:{dot:{voice:"say:Samantha",pitch:1.3,gain:.78},bo:{voice:"say:Daniel",gain:1.24},pip:{voice:"say:Karen",pitch:3,gain:.76}},
  pronunciations:{rock:"R AA K",noise:"N OY Z",egg:"EH G",shell:"SH EH L",crew:"K R UW",hello:"HH AH L OW"},
  turns:[
    {speaker:"bo",text:"Did that rock just sneeze?",emotion:"surprised",reactions:{dot:"curious"}},
    {speaker:"dot",text:"It feels warm to the touch.",emotion:"curious",reactions:{bo:"sad"}},
    {speaker:"bo",text:"That's no rock. It's an egg!",emotion:"excited",pause:.94,reactions:{dot:"surprised"}},
    {speaker:"pip",text:"Hello! Are we there yet?",emotion:"curious",reactions:{dot:"happy",bo:"surprised"}},
    {speaker:"dot",text:"You slept through the landing!",emotion:"happy",reactions:{pip:"surprised"}},
    {speaker:"bo",text:"Welcome to the crew!",emotion:"excited",reactions:{dot:"happy",pip:"excited"}},
  ],
};
export function build(T,{stage3D}){
  const [,warm,crack,hatch,joke,end]=T.turns;
  const ink="#14193B", mint="#5BF0DA", yellow="#FFCE62";
  const parts=[], start=crack.end+.09;
  // The big hatch ring is part of the set, so its sides move past the actors in reverse shots.
  for(const r of [4.2,3.94,3.81]) parts.push({shape:"disc",r,depth:.19,at:[0,1.5,-3.1+(4.2-r)*.56],
    color:r===4.2?"#395187":r===3.94?mint:ink});
  for(let i=0;i<46;i++) parts.push({shape:"sphere",at:[3.12*Math.sin(i*4.14),1.7+1.86*Math.cos(i*3),-2.66],r:.02+i%3*.009,color:"#C7DEFF"});
  for(const x of [-3.15,3.15]) for(let i=0;i<3;i++) parts.push(
    {shape:"box",at:[x,.41+i*.77,-.76],w:.87,h:.7,d:.81,color:"#5B73A9"},
    {shape:"box",at:[x,.55+i*.77,-.344],w:.49,h:.079,d:.037,color:mint});
  parts.push({shape:"cylinder",at:[0,.36,.35],r:1.03,h:.72,color:"#34446C"},
    {shape:"cylinder",at:[0,.74,.35],r:1.06,h:.089,color:mint});
  // Shell lifts away and a third character pops out of the hatch.
  const lift=[[0,0],[start,5,.56,"inQuad"]];
  parts.push({shape:"sphere",at:[0,1.6,.35],scale:[1.61,1.96,1.61],offset:[0,lift,0],color:"#FFF4DA"});
  for(let i=0;i<9;i++) parts.push({shape:"sphere",r:.123,at:[.765*Math.cos(i*.698),1.54+.09*(i%2),.35+.765*Math.sin(i*.698)],
    color:"#FF8658",offset:[0,lift,0]});
  const wide=[0,1.72,0];
  return {...stage3D(T,{parts,title:"A stowaway in bay seven",sky:"#252C58",floor:"#637ABD",bar:ink,highlight:mint,
    actors:{bo:{kind:"human",hat:true,at:[-2,0,0],yaw:27,skin:"#BE6C45",color:"#F45542",accent:yellow},
      dot:{kind:"robot",at:[2,0,0],yaw:-26,color:"#644BC6",accent:mint},
      pip:{kind:"bear",at:[0,[[0,-5],[start+.08,.17,.58,"outBack"]],.35],skin:yellow,color:"#E66933",accent:"#FFF4DA"}},
    shots:[[0,16,13,11.1,wide],[.05,4,9,10.2,wide,warm.start-.05],[warm.start,-47,8,7.3,[1.18,1.86,.17]],
      [crack.start,27,6,6.2,[-1.6,2,.15]],[start,0,6,7,[0,1.85,.2]],
      [hatch.start,0,8,5.3,[0,2.31,.4],.68],[joke.start,-24,10,8.7,[.9,1.84,.24]],[joke.start+.06,-14,7,8,[.87,1.85,.24],joke.end-joke.start],
      [end.start,-12,12,11.2,wide],[end.start+.1,9,9,10.9,wide,end.end-end.start+1.4]]}),
    ambience:{name:"spacecraft",gain:.06},sounds:[{name:"pop",at:.1,gain:.4},{name:"whoosh",at:start+.25,gain:.21},
      {name:"ding",at:hatch.start,gain:.14}]};
}
