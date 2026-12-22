// Two colour-coded bar magnets share a track. Positive X points right.
export const size=[1280,720], compat=1.3;
export const dialogue={
  cast:{ada:{voice:"say:Karen",gain:.78},ben:{voice:"say:Daniel",pitch:1,gain:1.23}},
  pronunciations:{red:"R EH D",blue:"B L UW",north:"N AO R TH",south:"S AW TH",poles:"P OW L Z",
    repel:"R IH P EH L",attract:"AH T R AE K T",magnet:"M AE G N AH T"},
  turns:[
    {speaker:"ben",emotion:"curious",text:"Do magnets always stick together?",reactions:{ada:"happy"}},
    {speaker:"ada",emotion:"calm",text:"Both red ends are north poles."},
    {speaker:"ben",emotion:"surprised",text:"They're pushing apart!",reactions:{ada:"happy"}},
    {speaker:"ada",emotion:"neutral",text:"Like poles repel. Turn one around.",reactions:{ben:"curious"}},
    {speaker:"ben",emotion:"curious",text:"Now north faces south.",pause:.47},
    {speaker:"ada",emotion:"happy",text:"Opposite poles attract!",reactions:{ben:"excited"}},
  ],
};
export function build(T,{stage3D}){
  const [,north,push,turn,south,pull]=T.turns;
  const red="#F34145", blue="#2774EF", ink="#153346", gold="#FFDC63";
  const parts=[], bones=[], spin=(turn.start+turn.end)/2, meet=pull.start+.55;
  parts.push({shape:"box",at:[0,.54,.77],w:4.06,h:1.08,d:1.96,color:"#22697D"},
    {shape:"box",at:[0,1.11,.77],w:4.25,h:.1,d:2.16,color:"#FFF5E4"});
  for(let i=-8;i<=8;i++) parts.push({shape:"box",at:[i*.23,1.167,1.64],w:.023,h:.02,d:i%4 ? .093 : .17,color:ink});
  for(const s of [-1,1]){
    const bone="magnet"+s;
    bones.push({id:bone,at:[[[0,s*.71],[push.start,s*1.25,.61,"outQuad"],[pull.start,s*.58,.55,"inQuad"]],1.354,.77],
      rot:[0,s===1?[[0,0],[spin,180,turn.end-spin]]:0,0]});
    for(const side of [-1,1]){
      const pole=s===side?blue:red;
      parts.push({shape:"box",bone,w:.58,h:.384,d:.56,at:[side*.29,0,0],color:pole});
      // One stripe on the north half, two on the south half.
      for(const x of pole===red?[0]:[-.07,.07]) parts.push({shape:"box",bone,at:[side*.29+x,0,0],
        w:.054,h:.397,d:.576,color:"#FFFBF2"});
    }
  }
  const wide=[0,1.56,.23], desk=[0,1.28,.77];
  return {...stage3D(T,{parts,bones,inserts:[[north.start,push.start],[spin,meet+.22]],sky:"#ABE1E0",floor:"#48A8B3",bar:ink,highlight:gold,
    title:[[0,"Do magnets always attract?"],[north.start,"Red = north     •     Blue = south"],
      [push.start,"North + north   /   Repulsion"],[spin,"Turn one magnet 180°"],[south.start,"North + south"],[meet,"Opposite poles attract"]],
    actors:{ada:{at:[-2.59,0,-.1],yaw:23,skin:"#A55A3B",color:"#F2823F",accent:gold},
      ben:{at:[2.59,0,-.1],yaw:-24,skin:"#FFBD8C",hat:true,color:"#4967C2",accent:"#72FFDD"}},
    shots:[[0,-12,10,10.5,wide],[.05,6,12,10.6,wide,north.start-.05],
      [north.start,0,50,3.9,desk],[north.start+.1,0,38,4.18,desk,north.end-north.start],
      [push.start,0,17,9.9,wide],[push.start+.04,-11,8,10.4,wide,push.end-push.start],
      [turn.start,28,6,5.8,[-2.18,1.94,.1]],[spin,0,87,4.37,desk],[south.start,-5,34,4.1,desk,.88],
      [meet+.22,11,13,10.9,wide],[meet+.25,-5,8,10.2,wide,pull.end-meet+1.1]]}),
    sounds:[{name:"swish",at:push.start+.23,gain:.22},{name:"air",at:spin+.4,gain:.22},{name:"thud",at:meet,gain:.48}]};
}
