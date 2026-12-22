// One alien rig, three seeds, three voices. The seed picks the eyes and antennae.
// Repeated lines use turn indices, so the second "Ready!" has a distinct cue.
export const size = [1280,720], compat = 1.3;
export const dialogue = {
  cast:{
    pip:{kind:"alien", voice:"say:Karen", pitch:2.5},
    sol:{kind:"alien", voice:"say:Daniel", pitch:-2},
    zip:{kind:"alien", voice:"say:Samantha", pitch:1.5},
  },
  pronunciations:{ready:"R EH D IY", count:"K AW N T", our:"AW ER", eyes:"AY Z", three:"TH R IY",
    plus:"P L AH S", makes:"M EY K S", six:"S IH K S", blast:"B L AE S T", off:"AO F"},
  turns:[
    {speaker:"pip",text:"Ready!",emotion:"excited"},
    {speaker:"sol",text:"Ready!",emotion:"calm"},
    {speaker:"zip",text:"Count our eyes!",emotion:"curious",pause:.65},
    {speaker:"pip",text:"One plus two plus three...",emotion:"neutral",pause:.45},
    {speaker:"sol",text:"Makes six!",emotion:"happy"},
    {speaker:"zip",text:"Blast off!",emotion:"excited"},
  ],
};
export function build(T,{font}) {
  const scene=[], sky="#121334", frost="#D2EDFF", gold="#FFDD68";
  const add=(type,p)=>scene.push({type,fade:0,stroke:"none",...p});
  const text=(text,x,y,size,color,p)=>add("text",{text,x,y,size,color,font:font.sans,anchor:"middle",weight:800,...p});
  const [,second,question,sum,reveal,go]=T.turns;
  const step=(sum.end-sum.start)/3;
  add("rect",{x:20,y:20,w:1240,h:541,rx:87,fill:sky,stroke:"#53649E",width:12});
  add("circle",{x:985,y:211,r:100,fill:"#645BD6"});
  add("circle",{x:1007,y:234,r:96,fill:"#4643A4"});
  add("path",{d:"M844 237Q817 292 1013 223T1107 146",fill:"none",stroke:"#FFA688",width:12});
  for(let i=0;i<64;i++) {
    const x=80+(i*379)%1120,y=64+(i*229)%438, r=1+i%3;
    add("path",{d:"M0 0h-"+r,tx:x,ty:y,stroke:i%4?frost:gold,width:r,
      dyn:"return {d:'M0 0h-'+("+r+"+Math.min(68,Math.max(0,t-"+go.start+")*130)),opacity:.64+.33*Math.sin(t*3+"+i+")}"});
  }
  const cast=[["pip",4,257],["sol",3,640],["zip",1,1023]];
  cast.forEach(([speaker,seed,x],i)=>{
    const active=T.turns.filter(turn=>turn.speaker===speaker);
    add("rect",{x:x-140,y:315,w:280,h:264,rx:68,fill:"#2B3267",stroke:"#6879AC",width:9});
    add("mascot",{speaker,seed,x,y:554,size:339,look:[(1-i)*.44,0],rig:{head:[[0,0],[question.start,6-i*4,.4],[go.start,-8,.25]]}});
    add("rect",{x:x-126,y:522,w:252,h:61,rx:20,fill:"#252952",stroke:"#586EAA",width:6});
    text(speaker.toUpperCase(),x,554,29,frost,{font:font.mono});
    for(const turn of active) add("rect",{x:x-126,y:522,w:252,h:61,rx:20,fill:"none",stroke:gold,width:6,show:[turn.start,turn.end]});
  });
  text([[0,"CREW CHECK"],[question.start,"?  +  ?  +  ?"],[sum.start,"1  +  ?  +  ?"],[sum.start+step,"1  +  2  +  ?"],
    [sum.start+step*2,"1  +  2  +  3"],[reveal.start,"1  +  2  +  3  =  6"],[go.start,"LIFTOFF!"]],640,99,55,gold);
  text(T.turns.map(t=>[t.start,t.text]),640,650,47,frost);
  return {scene,bg:"#22284E",look:"clean",ambience:{name:"spacecraft",gain:.085},
    sounds:[{name:"tick",at:second.start,gain:.2},{name:"ding",at:reveal.start,gain:.17},{name:"whoosh",at:go.start,gain:.3}]};
}
