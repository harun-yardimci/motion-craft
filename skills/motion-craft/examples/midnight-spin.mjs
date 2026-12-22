// Look down from above the North Pole. The marker turns with Earth under a fixed sunlight mask.
export const size=[1280,720], compat=1.3;
export const dialogue={
  cast:{rae:{kind:"alien",voice:"say:Karen",gain:.78,pitch:1.4},jay:{kind:"human",voice:"say:Daniel",gain:1.26}},
  pronunciations:{night:"N AY T",earth:"ER TH",sun:"S AH N",town:"T AW N",turn:"T ER N",noon:"N UW N",
    spins:"S P IH N Z",sunlight:"S AH N L AY T",midnight:"M IH D N AY T",sunrise:"S AH N R AY Z"},
  turns:[
    {speaker:"rae",emotion:"curious",text:"Does the Sun switch off at night?",reactions:{jay:"happy"}},
    {speaker:"jay",emotion:"calm",pose:"explain",text:"Watch the dot. That's our town.",reactions:{rae:"curious"}},
    {speaker:"rae",emotion:"happy",text:"It's noon. We're facing the Sun."},
    {speaker:"jay",emotion:"neutral",text:"Earth spins. Follow the dot.",reactions:{rae:"curious"}},
    {speaker:"rae",emotion:"surprised",text:"Midnight! The Sun is still shining!",reactions:{jay:"happy"}},
    {speaker:"jay",emotion:"calm",text:"Now we face away from it.",reactions:{rae:"curious"}},
    {speaker:"rae",emotion:"excited",text:"And here comes sunrise!",reactions:{jay:"happy"}},
    {speaker:"jay",emotion:"happy",text:"One full turn, and it's noon again.",reactions:{rae:"happy"}},
  ],
};
export function build(T,{font}){
  const scene=[];
  const add=(type,p)=>scene.push({type,fade:0,stroke:"none",...p});
  const box=(x,y,w,h,fill,p)=>add("rect",{x,y,w,h,fill,...p});
  const dot=(x,y,r,fill,p)=>add("circle",{x,y,r,fill,...p});
  const path=(d,fill,p)=>add("path",{d,fill,...p});
  const label=(text,x,y,size,color,p)=>add("text",{text,x,y,size,color,font:font.sans,weight:800,anchor:"middle",...p});
  const paper="#FFF6DE", gold="#FFD463", mint="#70F4D3", sky="#101436";
  const [,dotCue,noon,spin,night,,rise,again]=T.turns;
  const cx=705, cy=304, radius=186;
  const rotation=[[0,0],[spin.start,-180,night.start-spin.start,"linear"],
    [rise.start,-270,rise.end-rise.start,"linear"],[again.start,-360,again.end-again.start,"linear"]];
  const globe={rot:rotation,tx:cx,ty:cy};
  for(let i=0;i<94;i++) dot(13+i*311%1270,9+i*131%562,i%3+1,paper,{dyn:"return {opacity:.45+.34*Math.sin(2*t+"+i+")}"});
  label("Day and night",640,59,48,paper);
  for(let i=0;i<14;i++) path("M0 -81V-101","none",{tx:344,ty:cy,rot:i*360/14,stroke:gold,width:8});
  dot(344,cy,71,gold);
  dot(329,286,45,"#FFE797");
  for(const y of [218,304,390]) path("M0 0H62M48 -11L62 0L48 11","none",{tx:448,ty:y,stroke:gold,width:4});
  dot(cx,cy,radius+12,"#3C66D8",{opacity:.38});
  dot(cx,cy,radius,"#369CE2",{stroke:"#9DEDFF",width:5});
  for(const d of [
    "M-156 -17L-145 -67L-81 -128L-49 -117L-32 -62L-65 -47L-27 -13L-49 43L-117 54L-114 13Z",
    "M30 -139L107 -94L154 -37L135 27L86 46L48 13L72 -29L18 -55L-4 -97Z",
    "M-88 103L-20 48L14 65L63 50L81 96L29 152L-40 144Z"
  ]) path(d,"#63DFA6",globe);
  dot(cx,cy,33,"#DCF8FF");
  // Keep the light boundary stationary. The highlight is drawn above the mask.
  path("M0 -186A186 186 0 0 1 0 186Z","#101441",{tx:cx,ty:cy,opacity:.81});
  dot(cx,cy,104,"none",{stroke:paper,width:2,opacity:.45});
  for(const r of [22,11]) dot(-104,0,r,r===22?paper:"#FF4D5F",{...globe,show:[dotCue.start,1e9],stroke:sky,width:3});
  label([[0,"NORTH POLE VIEW"],[dotCue.start,"OUR TOWN"],[noon.start,"NOON"],[spin.start,"EARTH ROTATES"],
    [night.start,"MIDNIGHT"],[rise.start,"SUNRISE"],[again.start,"ONE FULL TURN"],[again.end,"NOON"]],cx,546,28,gold,{font:font.mono});
  add("mascot",{speaker:"rae",x:142,y:569,size:265,seed:3,color:mint,look:[.64,-.21]});
  add("mascot",{speaker:"jay",x:1110,y:784,size:606,flip:true,seed:8,color:"#8953D3",skin:"#C57449",accent:mint,
    rig:{lookX:.71,lookY:[[0,0],[spin.start,.51,.55],[night.start,.03,.45],[rise.start,-.55,.5],[again.start,0,.55]]}});
  box(0,591,1280,129,"#222855");
  label(T.turns.map(v=>[v.start,v.speaker.toUpperCase()]),640,620,24,mint,{font:font.mono});
  label(T.turns.map(v=>[v.start,v.text]),640,671,44,paper);
  return {scene,bg:sky,look:"clean",ambience:{name:"spacecraft",gain:.06},sounds:[
    {at:dotCue.start,name:"pop",gain:.25},{at:night.start,name:"air",gain:.19},{at:rise.end,name:"shimmer",gain:.21}]};
}
