// A close-up. Each word is assigned a pronunciation, and its audio timing
// determines how long the individual mouth shapes last.
export const size=[1280,720], compat=1.3;
export const dialogue = {
  cast:{mia:{kind:"human",voice:"say:Samantha"}, max:{kind:"human",voice:"say:Daniel",pitch:-.6}},
  gap:.34,
  pronunciations:{
    missed:"M IH S T", bus:"B AH S", look:"L UH K", across:"AH K R AO S", street:"S T R IY T",
    blue:"B L UW", van:"V AE N", dad:"D AE D", came:"K EY M", pick:"P IH K", us:"AH S", up:"AH P",
  },
  turns:[
    {speaker:"mia",emotion:"sad",text:"We missed the bus."},
    {speaker:"max",emotion:"curious",text:"Look across the street."},
    {speaker:"mia",emotion:"surprised",text:"The blue van?"},
    {speaker:"max",emotion:"happy",text:"Dad came to pick us up!"},
  ],
};
export function build(T,{font}) {
  const ink="#101835", amber="#FFCE65", paper="#FFF3DD";
  const scene=[], [,,spot,answer]=T.turns;
  const add=(type,p)=>scene.push({type,fade:0,stroke:"none",...p});
  const box=(x,y,w,h,fill,p)=>add("rect",{x,y,w,h,fill,...p});
  const label=(text,x,y,size,color,extra)=>add("text",{text,x,y,size,color,font:font.sans,weight:800,anchor:"middle",...extra});
  for(let i=0;i<12;i++){
    const x=i*112, y=80+i*113%181;
    box(x,y,106,520,"#253F6B");
    for(let j=0;j<12;j++) box(x+12+j%3*31,y+20+40*Math.floor(j/3),16,24,(i*23+j*7)%5? "#335786":amber,{opacity:.56});
  }
  box(0,461,1280,259,"#293967");
  for(let i=0;i<130;i++) {
    const x=i*197%1300;
    add("path",{d:"M0 0l-6 30",stroke:"#98E3FF",width:i%4===0?3:2,opacity:.46,tx:x,
      dyn:"return {ty:(t*"+(570+70*(i%5))+"+"+i*241+")%650-60}"});
  }
  const go={tx:[[0,-430],[spot.start-.63,638,1.2,"outQuad"]],ty:397};
  box(-172,-47,345,137,"#3884F4",{...go,rx:22,stroke:ink,width:9});
  box(-153,-24,183,61,"#98E3FF",{...go,rx:10});
  box(50,-24,95,61,"#B4EFFA",{...go,rx:10});
  for(const x of [-104,104]){
    add("circle",{x,y:91,r:37,fill:ink,...go});
    add("circle",{x,y:91,r:16,fill:"#848DC0",...go});
  }
  box(140,47,32,23,amber,{...go,rx:5});
  box(0,0,1280,44,ink);
  box(478,0,324,108,amber,{rx:12});
  label("BUS STOP   08",640,54,35,ink,{font:font.mono});
  for(const [i,speaker] of ["mia","max"].entries()){
    add("mascot",{speaker,x:i?1037:240,y:1295,size:1195,flip:!!i,seed:12+i,
      outfit:i?"studio":"street",color:i?"#13AA98":"#EC5270",hair:i?"#753229":"#251A37",skin:i?"#F4AD79":"#B46440",accent:amber,
      rig:{lookX:[[0,.4],[spot.start,1,.22]],lookY:[[0,.1],[spot.start,.65,.3],[answer.start,0,.29]],
        head:T.turns.map(v=>[v.start,v.speaker===speaker?-4:5,.28])}});
  }
  box(0,584,1280,136,ink);
  label(T.turns.map(v=>[v.start,v.speaker.toUpperCase()]),640,618,24,amber,{font:font.mono});
  label(T.turns.map(v=>[v.start,v.text]),640,674,48,paper);
  return {bg:"#466E9A",scene,look:"clean",ambience:{name:"rain",gain:.046},sounds:[{at:spot.start,name:"swish",gain:.17}]};
}
