// One tile per square metre. Count corners only once by subtracting the inner rectangle.
export const size=[1280,720], compat=1.3;
export const dialogue={
  cast:{fin:{kind:"lion",voice:"say:Daniel",gain:1.26,pitch:1},may:{kind:"bear",voice:"say:Karen",gain:.78,pitch:-.5}},
  pronunciations:{path:"P AE TH",tile:"T AY L",tiles:"T AY L Z",around:"AH R AW N D",eight:"EY T",
    five:"F AY V",forty:"F AO R T IY",six:"S IH K S",three:"TH R IY",eighteen:"EY T IY N",twenty:"T W EH N T IY"},
  turns:[
    {speaker:"may",emotion:"curious",text:"How many tiles go around the garden?",pause:1.6,reactions:{fin:"curious"}},
    {speaker:"fin",emotion:"excited",text:"Eight times five. Forty tiles!",reactions:{may:"curious"}},
    {speaker:"may",emotion:"calm",pose:"explain",text:"That includes the flower bed.",reactions:{fin:"surprised"}},
    {speaker:"fin",emotion:"surprised",text:"Oh! The path is one tile wide.",reactions:{may:"happy"}},
    {speaker:"may",emotion:"neutral",text:"Take one off each end.",reactions:{fin:"curious"}},
    {speaker:"fin",emotion:"curious",text:"Six by three. That's eighteen.",reactions:{may:"happy"}},
    {speaker:"may",emotion:"curious",text:"What's forty minus eighteen?",pause:1.7,reactions:{fin:"curious"}},
    {speaker:"fin",emotion:"excited",text:"Twenty-two tiles for the path!",reactions:{may:"excited"}},
  ],
};
export function build(T,{font}){
  const scene=[];
  const add=(type,p)=>scene.push({type,fade:0,stroke:"none",...p});
  const box=(x,y,w,h,fill,p)=>add("rect",{x,y,w,h,fill,...p});
  const dot=(x,y,r,fill,p)=>add("circle",{x,y,r,fill,...p});
  const path=(d,fill,p)=>add("path",{d,fill,...p});
  const label=(text,x,y,size,color,p)=>add("text",{text,x,y,size,color,font:font.sans,weight:800,anchor:"middle",...p});
  const ink="#173B37", paper="#FFF9DF", gold="#FFCC65", clay="#DD6747", leaf="#38835B";
  const [,whole,bed,width,trim,inside,subtract,answer]=T.turns;
  const cols=8, rows=5, side=62, left=640-cols*side/2, top=141;
  for(let i=0;i<28;i++){
    const x=51*i, y=449+i*167%170;
    dot(x,y,83+i%5*9,i%2?"#87C56B":"#AFD67D");
    path("M-19 5Q-16 -19 0 -3Q22 -22 24 -3Q10 10 0 4Z",leaf,{tx:x,ty:y,opacity:.53});
  }
  label([[0,"A path around the flowers"],[whole.start,"The whole rectangle"],[bed.start,"Which part is the path?"],
    [width.start,"A border one tile wide"],[trim.start,"Find the inside dimensions"],[subtract.start,"Subtract the flower bed"],
    [answer.start,"22 tiles"]],640,48,39,ink);
  box(left-7,top-7,cols*side+14,rows*side+14,ink,{rx:12});
  for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){
    const x=left+i*side+side/2, y=top+j*side+side/2;
    const edge=i===0 || j===0 || i===cols-1 || j===rows-1;
    if(edge){
      box(x-29,y-29,58,58,clay,{rx:5});
      path("M-22 15V-21H19","none",{tx:x,ty:y,stroke:"#FFA075",width:5});
      box(x-27,y-27,54,54,gold,{rx:5,show:[answer.start+.035*(i+j),1e9],in:"pop"});
    } else {
      box(x-31,y-31,62,62,leaf);
      const flower={tx:x,ty:y,rot:i*23+j*27,sc:[[0,.87],[bed.start+.04*i,1.16,.27],[width.start,.87,.35]]};
      for(const [dx,dy] of [[0,-12],[0,12],[12,0],[-12,0]]) dot(dx,dy,10,(i+j)%2?paper:"#FFACAC",flower);
      dot(0,0,8,gold,flower);
    }
    box(x-29,y-29,58,58,gold,{rx:5,show:[whole.start,bed.start],opacity:.85,fade:.22});
  }
  const cut=trim.start;
  for(const [full,inner,sideways] of [[cols,cols-2,false],[rows,rows-2,true]]){
    const half=full*side/2;
    const bracket={tx:sideways?343:640,ty:sideways?296:106,rot:sideways?-90:0};
    for(const [length,show] of [[half,[0,cut]],[half-side,[cut,1e9]]]){
      path(`M${-length} 9v-17m0 8H-36M36 0H${length}m0 -8v17`,"none",{...bracket,show,stroke:ink,width:4});
    }
    label([[0,String(full)],[cut,String(inner)]],bracket.tx,bracket.ty,32,ink);
  }
  box(307,479,666,81,ink,{rx:28});
  label([[0,"How many tiles?"],[whole.start,"8 × 5 = 40"],[bed.start,"40 includes the flowers"],
    [trim.start,"8 − 2 = 6   •   5 − 2 = 3"],[inside.start,"6 × 3 = 18"],[subtract.start,"40 − 18 = ?"],
    [answer.start,"40 − 18 = 22"]],640,519,38,paper);
  add("mascot",{speaker:"fin",seed:8,x:158,y:518,size:282,color:"#F3A545",look:[.68,0],rig:{head:[[0,4],[bed.start,-8,.24],[trim.start,6,.26]]}});
  add("mascot",{speaker:"may",seed:2,x:1105,y:521,size:324,flip:true,color:"#AA6745",accent:gold,look:[.66,0]});
  box(0,592,1280,128,ink);
  label(T.turns.map(v=>[v.start,v.speaker.toUpperCase()]),640,620,24,gold,{font:font.mono});
  label(T.turns.map(v=>[v.start,v.text]),640,671,44,paper);
  return {bg:"#F8EDC7",scene,look:"clean",ambience:{name:"forest",gain:.053},sounds:[
    {at:whole.start,name:"pop",gain:.25},{at:trim.start,name:"tick",gain:.32},{at:answer.start+.26,name:"ding",gain:.18}]};
}
