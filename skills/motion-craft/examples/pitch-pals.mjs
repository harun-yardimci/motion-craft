// Hand strikes and the two synthesized fundamentals share the same hit times.
export const size=[1280,720], compat=1.3;
export const dialogue={
  cast:{bea:{voice:"say:Samantha",pitch:1,gain:.78},ray:{voice:"say:Daniel",gain:1.23}},
  pronunciations:{drum:"D R AH M",pitch:"P IH CH",low:"L OW",high:"HH AY",twice:"T W AY S"},
  turns:[
    {speaker:"bea",text:"Can you hear the difference?",emotion:"curious",reactions:{ray:"happy"}},
    {speaker:"ray",text:"Listen to my drum first.",emotion:"calm",pause:.82},
    {speaker:"bea",text:"Now listen to mine!",emotion:"excited",pause:.82},
    {speaker:"ray",text:"Yours sounds higher!",emotion:"surprised",reactions:{bea:"happy"}},
    {speaker:"bea",text:"It vibrates twice as fast.",emotion:"happy"},
    {speaker:"ray",text:"Faster vibrations, higher pitch.",emotion:"calm",reactions:{bea:"excited"}},
    {speaker:"bea",text:"Let's play them together!",emotion:"excited",pause:.95,reactions:{ray:"excited"}},
  ],
};
export function build(T,{stage3D}){
  const [,first,next,hear,twice,faster,play]=T.turns;
  const low=first.end+.08, high=next.end+.08, duet=play.end+.06;
  const ink="#2B184A",pink="#F1477D",mint="#42EBD1",gold="#FFCF40",white="#FFF4D1";
  const parts=[],bones=[],actors={},sounds=[];
  for(const s of [-1,1]){
    const left=s<0, name=left?"ray":"bea", prop=name+"Drum", color=left?mint:pink, x=s*.89, r=left?.62:.48;
    const hit=left?low:high, cue=left?first:next, taps=[hit,duet,duet+.46];
    const strike=taps.flatMap(t=>[[t-.2,1.22,.2,"inQuad"],[t,1.56,.21,"outQuad"]]);
    bones.push({id:prop,at:[x,0,.38]},{id:name+"Palm",at:[x+s*.37,[[0,1.56],...strike],.38]});
    for(const [y,radius,h,c] of [[.54,r,.88,color],[.13,r+.024,.19,ink],[.98,r+.035,.12,gold],[1.06,r,.068,white]])
      parts.push({shape:"cylinder",r:radius,h,at:[0,y,0],color:c,bone:prop});
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5;
      parts.push({shape:"cylinder",r:.033,h:.72,color:ink,at:[r*Math.cos(a),.56,r*Math.sin(a)],bone:prop});
    }
    for(const t of taps){
      sounds.push({at:t,name:left?"lowDrum":"highDrum",gain:.84});
      for(let i=0;i<7;i++){
        const a=(i-3)*.41, dx=Math.sin(a), dy=Math.cos(a);
        parts.push({shape:"sphere",r:.067,color:gold,bone:prop,at:[0,1.12,0],
          offset:[[[0,0],[t,dx*.98,.42,"outQuad"]],[[0,0],[t,.21+.84*dy,.42,"outQuad"]],0],
          opacity:[[0,0],[t,1,0],[t+.11,0,.31]]});
      }
    }
    actors[name]={at:[s*3.52,0,0],yaw:-s*46,look:s*13,kind:left?"bear":"human",skin:left?"#C97C47":"#A45634",
      color,accent:gold,moves:[{start:cue.start,end:hit-.52,to:[s*1.84,0],gait:left?"walk":"run",face:-s*76}],
      grips:[hit,duet].map(t=>({side:s,start:t-.21,end:t+(t===duet?.67:.21),prop:name+"Palm"}))};
  }
  const wide=[0,1.5,.18];
  return {...stage3D(T,{parts,bones,actors,sky:"#D9BEFF",floor:"#8163BD",bar:ink,highlight:gold,
    title:[[0,"Two drums, two pitches"],[low,"Low   •   165 Hz"],[high,"High   •   330 Hz"],[twice.start,"330 Hz = 2 × 165 Hz"],
      [faster.start,"Higher frequency → higher pitch"],[play.start,"An octave apart"]],
    shots:[[0,0,12,11,wide],[first.start,10,9,10.6,[-.43,1.55,0]],
      [first.start+.08,-13,14,10.5,[-.31,1.54,0],low-first.start],[next.start,-13,9,10,[.62,1.52,0]],
      [next.start+.08,16,10,8.7,[1.52,1.52,0],high-next.start],[hear.start,15,8,5.7,[-1.84,2.15,0]],
      [twice.start,-21,7,6.4,[1.84,2.05,0]],[faster.start,-21,12,10.3,wide],[faster.start+.08,14,7,10,wide,play.start-faster.start],
      [play.start,13,26,10.1,wide],[play.start+.05,-12,12,9.5,wide,duet-play.start+1]]}),sounds};
}
