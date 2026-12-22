// A fair draw, without replacement. The open tray shows the contents of the bag.
export const size=[1280,720], compat=1.3;
export const dialogue={
  cast:{liv:{voice:"say:Samantha",gain:.78,pitch:1},bo:{voice:"say:Daniel",gain:1.25}},
  pronunciations:{blue:"B L UW",red:"R EH D",five:"F AY V",draw:"D R AO",four:"F AO R",half:"HH AE F",chance:"CH AE N S",tokens:"T OW K AH N Z"},
  turns:[
    {speaker:"liv",text:"Five tokens. What's my chance of blue?",emotion:"curious",pause:1.23,reactions:{bo:"curious"}},
    {speaker:"bo",text:"Each token is equally likely.",emotion:"calm"},
    {speaker:"liv",text:"Two are blue. Two out of five!",emotion:"happy",reactions:{bo:"happy"}},
    {speaker:"bo",text:"I drew red. I'll keep it out.",emotion:"neutral",reactions:{liv:"surprised"}},
    {speaker:"liv",text:"Do my chances change?",emotion:"curious",pause:1.64,reactions:{bo:"curious"}},
    {speaker:"bo",text:"Two blue tokens, but only four left.",emotion:"happy"},
    {speaker:"liv",text:"Two out of four. That's half!",emotion:"excited",reactions:{bo:"happy"}},
  ],
};
export function build(T,{stage3D}){
  const [,fair,first,remove,think,second,result]=T.turns;
  const ink="#29213F", gold="#FFDD83", red="#F24E42", blue="#2476F7";
  const parts=[],bones=[];
  parts.push({shape:"box",at:[0,.575,.59],w:3.74,h:1.15,d:2.1,color:"#C37351"},
    {shape:"box",at:[0,1.16,.59],w:3.94,h:.12,d:2.31,color:"#FFF0CD"});
  // Blue tokens have one dot, red ones have two. All have the same radius.
  for(let i=0;i<5;i++){
    const bone="token"+i, isBlue=i===0||i===4, chosen=i===1;
    const x=[-1,0,1,-.5,.5][i], z=i<3?.13:1.04;
    const y=chosen?[[0,1.32],[remove.start,1.95,.45],[remove.start+.59,4.7,.58,"inQuad"]]:
      isBlue?[[0,1.32],[first.start,1.56,.33],[first.end-.36,1.32,.32],
        [second.start,1.53,.34],[result.start,1.32,.34]]:1.32;
    bones.push({id:bone,at:[x,y,z]});
    const opacity=chosen?[[0,1],[remove.start+.84,0,.22]]:1;
    parts.push({shape:"cylinder",bone,r:.406,h:.192,color:isBlue?blue:red,opacity});
    for(const dx of isBlue?[0]:[-.132,.132]) parts.push({shape:"cylinder",bone,r:.083,h:.018,
      at:[dx,.1,0],color:"#FFF9DF",opacity});
  }
  const wide=[0,1.44,.32], tray=[0,1.32,.59];
  return {...stage3D(T,{parts,bones,inserts:[[fair.start,remove.start],[think.end,result.start]],sky:"#FFC9BC",floor:"#E59072",bar:ink,highlight:gold,
    title:[[0,"Chance of drawing blue?"],[fair.start,"1   /   Count all 5 tokens"],[first.start,"2 blue out of 5   =   2/5"],
      [remove.start,"2   /   Remove a red token"],[think.start,"What is the chance of blue now?"],
      [second.start,"3   /   2 blue out of 4"],[result.start,"2/4 = 1/2   •   50%"]],
    actors:{liv:{kind:"human",at:[-2.5,0,0],yaw:22,color:"#7249CA",skin:"#CD794D",accent:gold},
      bo:{kind:"bear",at:[2.5,0,0],yaw:-25,skin:"#E3AA69",color:"#36668C",accent:gold}},
    shots:[[0,12,17,11,wide],[.08,-12,20,10.8,wide,fair.start-.08],
      [fair.start,0,90,5.2,tray],[fair.start+.04,0,65,5.12,tray,first.start-fair.start-.04],
      [first.start,0,49,5.4,[0,1.51,.59],.4],[remove.start,-9,25,10.8,wide],
      [think.start,23,6,5.4,[-2.3,2.14,0]],[think.start+.1,14,4,4.95,[-2.43,2.16,0],think.end-think.start-.1],[think.end,0,88,5.5,tray],
      [second.start,-7,56,5.25,tray,second.end-second.start],
      [result.start,-12,20,10.8,wide],[result.start+.05,11,14,10.7,wide,result.end-result.start+1.4]]}),
    sounds:[{at:first.start,name:"pop",gain:.21},{at:remove.start+.8,name:"swish",gain:.2},{at:result.start+.1,name:"ding",gain:.16}]};
}
