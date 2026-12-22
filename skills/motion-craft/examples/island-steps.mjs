// Five pressure pads form a number line. Turn around before subtracting.
export const size=[1280,720], compat=1.3;
export const dialogue={
  cast:{ivy:{voice:"say:Karen",pitch:1,gain:.77},bot:{voice:"say:Daniel",gain:1.25}},
  pronunciations:{zero:"Z IH R OW",two:"T UW",four:"F AO R",back:"B AE K",steps:"S T EH P S"},
  turns:[
    {speaker:"bot",text:"Start at zero. Where will you land?",emotion:"curious",reactions:{ivy:"happy"}},
    {speaker:"ivy",text:"Four spaces right, then two left.",emotion:"curious",pause:1.6},
    {speaker:"bot",text:"Walk right. Count each space.",emotion:"calm",pause:.92},
    {speaker:"ivy",text:"I made it to four!",emotion:"happy",reactions:{bot:"happy"}},
    {speaker:"bot",text:"Now go back two spaces.",emotion:"neutral",pause:.91},
    {speaker:"ivy",text:"Four minus two is two!",emotion:"excited",reactions:{bot:"excited"}},
    {speaker:"bot",text:"Exactly. Two steps from zero!",emotion:"happy",reactions:{ivy:"happy"}},
  ],
};
export function build(T,{stage3D}){
  const [,think,walk,four,back,two,check]=T.turns;
  const a=walk.start+.08, b=four.start-.25, c=back.start+.22, d=two.start-.29;
  const gold="#FFCB39",mint="#49FBD2",ink="#102F50",coral="#FA5B56",blue="#1878B1";
  const parts=[], sky="#91EFFF";
  const title=[[0,"Where will Ivy land?"],[think.start,"0 + 4 − 2 = ?"],[a,"Start at 0"]];
  for(let i=0;i<=4;i++){
    const x=(i-2)*1.16, land=a+(b-a)*i/4, returnAt=c+(d-c)*(4-i)/2;
    const active=[[0,+(i===0)]];
    if(i>0){
      active.push([land-.14,1,.14]);
      title.push([land-.06,"0 + "+i+" = "+i]);
    }
    if(i<4) active.push([land+(b-a)/8,0,.16]);
    if(i===4) active.push([c+.11,0,.18]);
    if(i===2||i===3) active.push([returnAt-.13,1,.13]);
    if(i===3) active.push([returnAt+.25,0,.16]);
    const pad=(y,r,h,color,opacity=1)=>parts.push({shape:"cylinder",at:[x,y,.48],r,h,color,opacity});
    pad(-.164,.57,.25,ink); pad(-.026,.55,.04,"#FFF1BB"); pad(-.008,.548,.017,gold,active);
    // Raised pips on the near edge are readable in the overhead view, including the empty zero.
    for(let j=0;j<i;j++) parts.push({shape:"sphere",r:.066,at:[x+.158*(j-(i-1)/2),.023,.86],color:ink});
    parts.push({shape:"cylinder",at:[x,.005,-.17],r:.087,h:.046,color:mint,opacity:active});
  }
  title.push([four.start,"0 + 4 = 4"],[c,"4 − 2 = ?"],[(c+d)/2,"4 − 1 = 3"],[d,"4 − 2 = 2"],[check.start,"0 + 4 − 2 = 2"]);
  parts.push({shape:"box",at:[0,-.111,.48],w:4.68,h:.198,d:.96,color:blue});
  for(let i=0;i<28;i++) parts.push({shape:"sphere",r:1,scale:[.11+.06*(i%4),.017,.052],color:"#BAFFFF",
    at:[3.2*Math.cos(i*2.4),-.28,Math.sin(i*2.4)*2.48],
    offset:[Array.from({length:10},(_,k)=>[k*2,Math.cos(i+k*2)*.28,2,"inOutSine"]),0,0]});
  parts.push({shape:"cylinder",at:[0,-.47,0],r:4.2,h:.36,color:"#2FAFC8"},
    {shape:"cylinder",at:[-1.31,-.15,-1.02],r:.98,h:.3,color:blue});
  const wide=[0,1.38,0], meet=check.start+.32;
  const stage=stage3D(T,{parts,floor:false,bones:[{id:"highFive",at:[-.66,1.84,-.55]}],sky,bar:ink,highlight:gold,title,
    actors:{
      ivy:{at:[-2.32,0,.48],yaw:35,hat:true,color:coral,skin:"#A65338",accent:gold,
        moves:[{start:a,end:b,to:[2.32,.48],face:-31},{start:c,end:d,to:[0,.48],face:-81}],
        grips:[{start:meet,end:meet+.32,side:-1,prop:"highFive",offset:[.09,0,.12],blend:.38}]},
      bot:{at:[-1.31,0,-1.02],kind:"robot",yaw:9,color:blue,accent:mint,
        grips:[{start:meet,end:meet+.32,side:1,prop:"highFive",offset:[-.09,0,-.12],blend:.38}]}},
    shots:[[0,21,14,11.4,wide],[.15,12,14,11.2,wide,think.start-.15],
      [think.start,13,34,11,wide],[think.start+.08,0,31,10.1,wide,a-think.start-.09],
      [a,11,9,9.6,[-1.22,1.46,.32]],[a+.03,-11,9,9.6,[1.22,1.46,.32],b-a],
      [four.start,2,14,10.2,wide],[c,-12,39,12.4,[.5,1.4,.1]],[c+.06,-20,29,11.7,wide,d-c],
      [two.start,-28,9,10,[-.48,1.58,-.4]],[check.start,-42,9,10.1,[-.64,1.63,-.48]],
      [meet+.4,-19,24,10.4,wide,check.end-meet+.87]]});
  // The water sits below the stepping stones, in place of the standard plinth.
  return {...stage,sounds:[...[1,2,3,4].map(i=>({name:"pop",gain:.18,at:a+(b-a)*i/4})),
    {name:"tick",gain:.33,at:(c+d)/2},{name:"ding",gain:.18,at:d},{name:"pop",gain:.4,at:meet}]};
}
