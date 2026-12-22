// Three friends build a rhythm in the pauses. Each pool of light belongs to one player.
export const size=[1280,720], compat=1.3;
export const dialogue={
  cast:{leo:{kind:"lion",voice:"say:Daniel",gain:1.26,pitch:-1},uma:{kind:"bear",voice:"say:Samantha",gain:.78},
    pip:{kind:"alien",voice:"say:Karen",gain:.78,pitch:2}},
  pronunciations:{beat:"B IY T",drum:"D R AH M",bell:"B EH L",tap:"T AE P",join:"JH OY N",music:"M Y UW Z IH K"},
  turns:[
    {speaker:"uma",emotion:"sad",text:"I can't play in front of everyone.",reactions:{leo:"curious",pip:"sad"}},
    {speaker:"leo",emotion:"calm",text:"Listen to my taps.",pause:.96,reactions:{uma:"curious"}},
    {speaker:"pip",emotion:"happy",text:"I'll add a bell.",pause:1.04,reactions:{uma:"surprised",leo:"happy"}},
    {speaker:"uma",emotion:"curious",text:"Can my drum join in?",reactions:{pip:"excited",leo:"happy"}},
    {speaker:"leo",emotion:"excited",text:"Take it away!",pause:2.25,reactions:{uma:"happy",pip:"happy"}},
    {speaker:"uma",emotion:"excited",text:"We're making music!",reactions:{pip:"excited",leo:"excited"}},
  ],
};
export function build(T,{font}){
  const scene=[];
  const add=(type,p)=>scene.push({type,fade:0,stroke:"none",...p});
  const box=(x,y,w,h,fill,p)=>add("rect",{x,y,w,h,fill,...p});
  const dot=(x,y,r,fill,p)=>add("circle",{x,y,r,fill,...p});
  const path=(d,fill,p)=>add("path",{d,fill,...p});
  const label=(text,x,y,size,color,p)=>add("text",{text,x,y,size,color,font:font.sans,weight:800,anchor:"middle",...p});
  const ink="#231432", gold="#FFD068", white="#FFF6DD", [,tap,bell,,go]=T.turns;
  const players=["leo","uma","pip"], colors=["#FF9666","#FFE26B","#6AFFDA"];
  const notes=[[tap.end+.13,0],[tap.end+.58,0],[bell.end+.15,0],[bell.end+.6,2]];
  [1,0,1,2,1,0,1,2].forEach((player,i)=>notes.push([go.end+.1+i*.26,player]));
  box(0,0,1280,589,ink,{grad:{type:"linear",angle:90,stops:[[0,ink],[1,"#71376C"]]}});
  for(let i=0;i<7;i++) path("M0 0H222Q110 159 0 0","#A72D52",{tx:i*196-57,stroke:"#741C41",width:7});
  for(let i=0;i<30;i++) dot(17+i*43,76+18*Math.cos(i*1.4),6,gold);
  box(0,486,1280,123,"#7F363E");
  for(let i=0;i<20;i++) box(i*68,490,63,113,"#AE5443");
  for(const [i,speaker] of players.entries()){
    const x=241+i*399, color=colors[i];
    path("M-30 0L-214 501H214L30 0Z",color,{tx:x,opacity:[[0,.055],[T.turns[[1,4,2][i]].start,.24,.4]]});
    path("M-200 0a200 31 0 1 0 400 0a200 31 0 1 0 -400 0",color,{tx:x,ty:511,opacity:.18});
    // Wind up, strike, then recoil on the same clock as the sound.
    const armL=[[0,22]], bendL=[[0,12]];
    for (const [at,key] of notes) if(key===i){
      armL.push([at-.16,50,.10],[at-.06,0,.06],[at,22,.13]);
      bendL.push([at-.16,25,.10],[at-.06,-42,.06],[at,12,.13]);
    }
    add("mascot",{speaker,x,y:528,size:i===1?336:315,seed:3+i,flip:i===2,look:[i===1?0:.56,.04],
      color:["#FFB74A","#D8875D","#66DCC5"][i],rig:{armL,bendL,head:T.turns.map(v=>[v.start,v.speaker===speaker?-5:5,.24])}});
    for(const [at,key] of notes) if(key===i){
      const rise={tx:x+74,ty:[[0,204],[at,100,.65]],show:[at,at+.65],rot:[[0,18],[at,-20,.65]],fade:.1};
      path("M0 0V-54L39 -63V-19", "none",{...rise,stroke:color,width:7});
      for(const k of [0,1]) dot(k*39-8,-16*k,12,color,rise);
      dot(x,504,70,"none",{stroke:color,width:7,show:[at,at+.25],sc:[[0,.68],[at,1.24,.25]],ox:x,oy:504,fade:.07});
    }
  }
  // Wood block, snare and handbell.
  box(159,490,164,56,gold,{rx:12,stroke:ink,width:6});
  box(172,510,99,9,ink,{rx:4});
  box(546,452,188,99,"#DC375C",{rx:16,stroke:ink,width:7});
  path("M552 461L596 542L640 461L684 542L728 461","none",{stroke:gold,width:7});
  box(536,441,208,25,white,{rx:11,stroke:ink,width:6});
  dot(1039,475,16,ink);
  path("M973 537Q997 521 993 501Q1039 444 1085 501Q1081 521 1105 537Z",gold,{stroke:ink,width:7});
  for(let i=0;i<14;i++) dot(14+i*97,603,44+i%3*8,ink);
  box(0,598,1280,122,ink);
  label(T.turns.map(v=>[v.start,v.speaker.toUpperCase()]),640,617,24,gold,{font:font.mono});
  label(T.turns.map(v=>[v.start,v.text]),640,669,45,white);
  return {bg:ink,scene,look:"clean",sounds:notes.map(([at,i])=>({at,name:["pop","thud","ding"][i],gain:[.44,.65,.24][i]}))};
}
