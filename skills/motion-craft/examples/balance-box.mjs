// Take the same three weights off both pans. Leave a pause before revealing the answer.
export const size=[1280,720], compat=1.3;
export const dialogue={
  cast:{max:{kind:"human",voice:"say:Daniel",gain:1.26},nia:{kind:"human",voice:"say:Samantha",gain:.78,pitch:1}},
  pronunciations:{box:"B AA K S",weigh:"W EY",weight:"W EY T",scale:"S K EY L",balance:"B AE L AH N S",
    three:"TH R IY",each:"IY CH",seven:"S EH V AH N",four:"F AO R",both:"B OW TH",sides:"S AY D Z"},
  turns:[
    {speaker:"max",emotion:"curious",text:"How much does the box weigh?",reactions:{nia:"curious"}},
    {speaker:"nia",emotion:"calm",pose:"explain",text:"The box plus three equals seven."},
    {speaker:"max",emotion:"neutral",text:"How can we get the box alone?",pause:1.8,reactions:{nia:"curious"}},
    {speaker:"nia",emotion:"happy",text:"Take three off each side!",reactions:{max:"happy"}},
    {speaker:"max",emotion:"calm",text:"Good. The scale stays balanced.",reactions:{nia:"happy"}},
    {speaker:"nia",emotion:"excited",text:"Seven minus three is four!",reactions:{max:"happy"}},
    {speaker:"max",emotion:"happy",text:"Check it. Four plus three is seven.",reactions:{nia:"happy"}},
  ],
};
export function build(T,{font}){
  const scene=[];
  const add=(type,p)=>scene.push({type,fade:0,stroke:"none",...p});
  const box=(x,y,w,h,fill,p)=>add("rect",{x,y,w,h,fill,...p});
  const dot=(x,y,r,fill,p)=>add("circle",{x,y,r,fill,...p});
  const path=(d,fill,p)=>add("path",{d,fill,...p});
  const label=(text,x,y,size,color,p)=>add("text",{text,x,y,size,color,font:font.sans,weight:800,anchor:"middle",...p});
  const ink="#112F38", paper="#FFF5D4", amber="#FFBF44", mint="#6BE8CA", peach="#FF8A74";
  const [,read,ask,take,level,answer,check]=T.turns;
  box(0,0,1280,575,"#18504F");
  for(let i=0;i<32;i++) box(i*42,0,1,574,mint,{opacity:.08});
  for(let i=0;i<14;i++) box(0,17+i*42,1280,1,mint,{opacity:.08});
  label([[0,"The mystery box"],[ask.start,"Your turn"],[take.start,"Subtract 3 from both sides"],
    [answer.start,"The box weighs 4 units"],[check.start,"Check the answer"]],640,63,41,paper);
  label([[0,"x = ?"],[read.start,"x + 3 = 7"],[take.start,"x + 3 − 3 = 7 − 3"],
    [level.start,"x = 7 − 3"],[answer.start,"x = 4"],[check.start,"4 + 3 = 7"]],640,154,58,mint,{font:font.mono});
  const sounds=[];
  // Each pair is lifted at the same instant. The beam remains horizontal.
  path("M557 516L640 398L723 516Z",amber,{stroke:ink,width:8});
  box(415,403,450,22,peach,{stroke:ink,width:6,rx:10});
  dot(640,414,22,paper,{stroke:ink,width:7});
  for(const x of [449,831]){
    box(x-12,363,24,53,paper,{stroke:ink,width:5});
    box(x-142,347,284,28,amber,{rx:10,stroke:ink,width:6});
  }
  box(348,247,105,99,peach,{rx:10,stroke:ink,width:6});
  label([[0,"x"],[answer.start,"4"]],400,297,60,ink);
  const cube=(x,y,p)=>{
    box(x-23,y-23,46,46,mint,{rx:8,stroke:ink,width:5,...p});
    label("1",x,y,25,ink,p);
  };
  for(let i=0;i<4;i++) cube(756+i*50,323);
  for(let i=0;i<3;i++){
    const at=take.start+(take.end-take.start)*(.18+.22*i);
    const lift={ty:[[0,0],[at,-29,.31]],opacity:[[0,1],[at+.03,0,.24]]};
    cube(508,225+i*49,lift);
    cube(781+i*50,274,lift);
    sounds.push({at,name:"pop",gain:.23});
  }
  label("1 block = 1 unit",640,550,25,paper,{font:font.mono});
  for(const [i,speaker] of ["max","nia"].entries()){
    add("mascot",{speaker,x:i?1134:146,y:729,size:518,flip:!!i,outfit:i?"street":"studio",seed:i+2,
      color:i?"#536CE2":"#D26035",hair:i?"#513340":"#291B25",skin:i?"#F0A571":"#A95B38",accent:amber,
      rig:{lookX:.8,lookY:[[0,.02],[read.start,-.42,.3],[ask.start,0,.3],[take.start,.31,.36],[check.start,-.45,.34]],
        head:T.turns.map(v=>[v.start,v.speaker===speaker?-4:5,.25])}});
  }
  box(0,574,1280,15,"#D69156");
  box(0,589,1280,131,ink);
  label(T.turns.map(v=>[v.start,v.speaker.toUpperCase()]),640,619,25,amber,{font:font.mono});
  label(T.turns.map(v=>[v.start,v.text]),640,671,44,paper);
  sounds.push({at:answer.start,name:"ding",gain:.16});
  return {scene,bg:ink,look:"clean",sounds};
}
