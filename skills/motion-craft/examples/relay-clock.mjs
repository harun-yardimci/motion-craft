// The baton crosses two marked sections. Run the clock only between start and finish.
export const size=[1280,720], compat=1.3;
export const dialogue={
  cast:{kai:{voice:"say:Daniel",pitch:1,gain:1.22},mia:{voice:"say:Samantha",pitch:1,gain:.77}},
  pronunciations:{relay:"R IY L EY",seconds:"S EH K AH N D Z",three:"TH R IY",two:"T UW",one:"W AH N"},
  turns:[
    {speaker:"mia",text:"How long will our relay take?",emotion:"curious",reactions:{kai:"excited"}},
    {speaker:"kai",text:"I'll run first. Ready?",emotion:"happy",reactions:{mia:"happy"}},
    {speaker:"mia",text:"Go!",emotion:"excited",pause:3.22},
    {speaker:"kai",text:"My part took two seconds.",emotion:"happy"},
    {speaker:"mia",text:"Mine took one. What's the total?",emotion:"curious",pause:1.7,reactions:{kai:"curious"}},
    {speaker:"kai",text:"Two plus one is three seconds!",emotion:"excited",reactions:{mia:"happy"}},
    {speaker:"mia",text:"Three seconds! We did it!",emotion:"excited",reactions:{kai:"excited"}},
  ],
};
export function build(T,{stage3D}){
  const [,ready,go,first,think,total,cheer]=T.turns;
  const start=go.start+.24, pass=start+2, finish=pass+1;
  const gold="#FFE571",teal="#16D3B5",ink="#221745",pink="#F14062",paper="#FFF5D9";
  const parts=[],bones=[{id:"baton",at:[[[0,-3.02],[start,0,2,"linear"],[pass,1.19,.26,"outQuad"],[pass+.26,3.06,.74,"linear"],[total.start,1.56,cheer.start-total.start-.26,"linear"]],
    [[0,1.37],[finish,1.48,.45],[total.start,1.31,.27],[cheer.start,1.73,.39]],[[0,.45],[finish,.28,.22],[total.start-.21,-.35,.21],[cheer.start-.26,.19,.24]]]}];
  const box=(at,w,h,d,color,extra)=>parts.push({shape:"box",at,w,h,d,color,...extra});
  parts.push({shape:"cylinder",r:.092,h:.91,bone:"baton",color:gold});
  for(const s of [-1,1]) parts.push({shape:"cylinder",r:.098,h:.083,bone:"baton",at:[0,s*.35,0],color:ink});
  for(let j=-1;j<=1;j++) box([0,.005,j*1.32],7.96,.012,.042,paper);
  for(let j=-3;j<=3;j++) box([j,.018,.83],.1,.018,.37,paper);
  for(let j=0;j<12;j++)for(let k=0;k<2;k++) box([3.51+.16*k,.018,(j-5.5)*.21],.16,.017,.21,(j+k)%2?ink:paper);
  box([0,.01,0],.18,.012,2.62,gold);
  // A separate bar fills for each runner. One segment represents one second.
  for(let i=0;i<3;i++){
    const x=1.39*(i-1);
    box([x,.087,-1.79],1.34,.174,.65,ink);
    box([x,.188,-1.79],1.28,.05,.58,i<2?teal:gold,{opacity:[[0,0],[start+i+.92,1,.08]]});
  }
  const title=[[0,"Relay challenge   /   Total time?"],[ready.start,"Runner 1 → Runner 2"],[start,"Start!"]];
  for(let j=1;j<=30;j++) title.push([start+j/10,j<20?"Kai   •   "+(j/10).toFixed(1)+" s":"Mia   •   "+((j-20)/10).toFixed(1)+" s"]);
  title.push([first.start,"Kai   /   2 seconds"],[think.start,"2 s + 1 s = ?"],[total.start,"2 s + 1 s = 3 s"],[cheer.start,"Team time   /   3 seconds"]);
  const wide=[0,1.5,0];
  return {...stage3D(T,{parts,bones,title,sky:"#FFBF99",bar:ink,floor:"#C15360",highlight:gold,
    actors:{
      kai:{at:[-3.72,0,0],yaw:88,look:[[0,-25],[pass,6,.33]],hat:true,skin:"#7F402C",color:teal,accent:ink,
        moves:[{start,end:pass,to:[-.78,0],gait:"run",face:33},{start:total.start,end:cheer.start-.26,to:[.36,0]}],
        grips:[{prop:"baton",side:-1,offset:[0,-.155,0],start:0,end:pass,blend:.14}]},
      mia:{at:[.78,0,0],yaw:59,look:[[0,-29],[start,4,1.8],[finish,14,.5]],skin:"#FFBC87",color:pink,accent:gold,
        moves:[{start:pass,end:finish,to:[3.59,0],gait:"run",face:-60},
          {start:total.start,end:cheer.start-.26,to:[2.22,0],face:-28}],
        grips:[{prop:"baton",side:-1,offset:[0,.155,0],start:pass,end:cheer.end+2,blend:.21}]}},
    shots:[[0,-5,12,11.7,wide],[.07,10,10,11.4,wide,ready.start-.07],
      [ready.start,29,6,6.1,[-3.6,1.94,0]],[go.start,19,7,9.75,[-1.63,1.5,0]],
      [start,-5,6,8.9,[-.19,1.44,0],1.78],[pass-.22,0,8,5.66,[.03,1.56,.3]],
      [pass+.16,-15,10,10.4,[1.69,1.44,.1]],[pass+.17,10,9,10.9,[2.03,1.5,0],1.15],
      [first.start,12,5,6.24,[-.78,2.09,0]],[think.start,-23,9,6.92,[3.44,2.06,.12]],
      [think.start+.04,-5,8,7.47,[3.29,1.97,.13],total.start-think.start-.04],
      [total.start,13,16,11,[1.31,1.5,0]],[total.start+.06,-10,9,9.4,[1.29,1.5,0],cheer.start-total.start],
      [cheer.start,-10,9,9.4,[1.29,1.5,0]],[cheer.start+.1,6,18,10,[1,1.46,0],cheer.end-cheer.start+1.36]]}),
    sounds:[{at:start,name:"pop",gain:.44},{at:start+1,name:"tick",gain:.62},{at:pass,name:"tick",gain:.62},
      {at:finish,name:"ding",gain:.22},{at:cheer.start,name:"shimmer",gain:.17}]};
}
