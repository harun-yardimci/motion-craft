// Run with --dub for two voices. The fish and visitor share a stage, never a mouth track.
export const size = [1280,720], compat = 1.3;
export const dialogue = {
  cast: {
    nova: {kind:"alien", voice:"say:Samantha", pitch:1},
    fin: {kind:"fish", voice:"say:Daniel", pitch:-1},
  },
  pronunciations: { bubbles:"B AH B AH L Z", float:"F L OW T", water:"W AO T ER", air:"EH R", lighter:"L AY T ER", push:"P UH SH", pushes:"P UH SH IH Z" },
  turns: [
    {speaker:"nova", emotion:"curious", text:"Why do bubbles float up?"},
    {speaker:"fin", emotion:"calm", text:"Air is lighter than water."},
    {speaker:"nova", emotion:"surprised", text:"So the water pushes them up?"},
    {speaker:"fin", emotion:"happy", text:"Exactly! That push is buoyancy."},
  ],
};
export function build(T,{font}) {
  const scene = [], gold = "#FEE583", mint = "#85FFE6", white = "#EBFEFF";
  const add = (type,p) => scene.push({type,stroke:"none",fade:0,...p});
  const path = (d,fill,p) => add("path",{d,fill,...p});
  const text = (text,x,y,size,color,extra) => add("text",{text,x,y,size,color,font:font.sans,weight:800,...extra});
  const [ask,explain,guess,answer] = T.turns;
  add("rect",{x:0,y:0,w:1280,h:720,fill:"#064366",grad:{type:"linear",angle:90,stops:[[0,"#1478A2"],[1,"#082449"]]}});
  for(let i=0;i<6;i++) path("M0 -8L-350 600H-90L76 -8Z",mint,{opacity:.06,tx:[[0,97+i*260],[0,225+i*260,T.end,"linear"]]});
  for(let i=0;i<43;i++) {
    const x = (i*347)%1280, y=(i*127)%600;
    add("circle",{x,y,r:2+i%4,fill:white,opacity:.32,ty:[[0,72],[0,-72,T.end,"linear"]]});
  }
  for(const side of [0,1]) {
    path("M-10 600Q146 490 334 552T800 596V720H-10Z",side?"#05365C":"#075075",{tx:side*684});
    for(let i=0;i<7;i++) {
      const x=side?1280-30*i:30*i;
      path("M0 0Q-85 -100 -30 -173T-18 -250Q80 -149 24 -80T0 0",["#169991","#076C84","#49B7A3"][i%3],
        {tx:x,ty:642,sx:side?-1:1,sy:.51+.33*(i%3),dyn:"return {rot:6*Math.sin(t*1.7+"+i+")}"});
    }
  }
  for(let i=0;i<13;i++){
    const x=615+61*Math.sin(i*4), r=9+i%5*4;
    const motion="return {ty:630-((t*120+"+i*91+")%740),tx:14*Math.sin(t*3+"+i+")}";
    add("circle",{x,y:0,r,fill:"#50CBF1",opacity:.6,stroke:white,width:3,dyn:motion});
    add("circle",{x:x-r*.35,y:-r*.38,r:r*.22,fill:white,dyn:motion});
  }
  add("mascot",{speaker:"nova",x:326,y:561,size:387,seed:3,color:"#78E3BA",look:[.6,0]});
  add("mascot",{speaker:"fin",x:[[0,1015],[explain.start,965,.7],[guess.start,1020,.6],[answer.start,955,.6]],
    y:577,size:428,seed:8,flip:true,color:"#FF913F",look:[.55,0]});
  path("M0 0V-146M-19 -125L0 -146L19 -125","none",{tx:698,ty:448,stroke:gold,width:7,show:[guess.start,1e9],in:"rise"});
  text("BUBBLE SCHOOL",70,68,30,white,{font:font.mono});
  text([[0,"01   /   OCEAN SCIENCE"],[answer.start,"BUOYANCY"]],1210,68,30,gold,{anchor:"end",font:font.mono});
  add("rect",{x:0,y:596,w:1280,h:124,fill:"#071D35"});
  text(T.turns.map(v=>[v.start,v.speaker.toUpperCase()]),72,658,27,mint,{font:font.mono});
  text(T.turns.map(v=>[v.start,v.text]),228,658,45,white);
  return {scene,look:"clean",ambience:{name:"ocean",gain:.075},
    sounds:[{name:"pop",at:ask.start+.18,gain:.19},{name:"ding",at:answer.start,gain:.16}]};
}
