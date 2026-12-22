// A three-quarter view hides the back row. Separate both floors, then inspect one from above.
export const size=[1280,720], compat=1.3;
export const dialogue={
  cast:{kit:{voice:"say:Karen",pitch:1,gain:.78},rex:{voice:"say:Daniel",gain:1.26}},
  pronunciations:{cubes:"K Y UW B Z",rows:"R OW Z",three:"TH R IY",six:"S IH K S",twelve:"T W EH L V",
    layer:"L EY ER",layers:"L EY ER Z",bottom:"B AA T AH M",top:"T AA P"},
  turns:[
    {speaker:"rex",emotion:"curious",text:"How many cubes are in this stack?",pause:1.45,reactions:{kit:"curious"}},
    {speaker:"kit",emotion:"surprised",text:"I can only see six in front!",reactions:{rex:"happy"}},
    {speaker:"rex",emotion:"calm",text:"Let's lift the top layer."},
    {speaker:"kit",emotion:"curious",text:"Two rows of three on the bottom."},
    {speaker:"rex",emotion:"neutral",text:"Six per layer. How many layers?",pause:1.12,reactions:{kit:"curious"}},
    {speaker:"kit",emotion:"excited",text:"Two! Six times two is twelve!",reactions:{rex:"happy"}},
    {speaker:"rex",emotion:"happy",text:"Twelve unit cubes. Check!",reactions:{kit:"happy"}},
  ],
};
export function build(T,{stage3D}){
  const [,front,lift,count,layers,answer,check]=T.turns;
  const parts=[],bones=[], bar="#27204C", gold="#FFD558", wide=[0,1.56,.22], stack=[0,1.34,.75];
  const step=.647;
  parts.push({shape:"box",at:[0,.335,.75],w:2.42,h:.67,d:1.79,color:"#795BC0"});
  for(let k=0;k<2;k++){
    const bone="layer"+k;
    const up=[[0,0],[lift.start+.18,.95,.62],[answer.start+.32,0,.62,"inQuad"]];
    // Hide only the lifted layer for the overhead cutaway.
    const opacity=k?[[0,1],[count.start,0,0],[layers.start,1,0]]:1;
    bones.push({id:bone,at:[0,k?up:0,0]});
    for(let row=0;row<2;row++) for(let col=0;col<3;col++){
      parts.push({shape:"box",bone,opacity,w:.63,h:.63,d:.63,color:k?"#F47C42":"#30C7BE",
        at:[step*(col-1),.985+step*k,.75+step*(row-.5)]});
    }
  }
  const above=[0,.99,.75];
  return {...stage3D(T,{parts,bones,inserts:[[front.start,lift.start],[count.start,layers.start]],sky:"#CEB4FF",floor:"#8266CC",bar,highlight:gold,
    title:[[0,"How many unit cubes?"],[lift.start,"1   /   Separate the layers"],[count.start,"2   /   2 rows × 3 cubes"],
      [layers.start,"3   /   6 cubes × ? layers"],[answer.start,"6 × 2 = 12"],[check.start,"Volume = 12 cubic units"]],
    actors:{kit:{kind:"human",hat:true,at:[-2.59,0,0],yaw:19,skin:"#FFAC73",color:"#E14162",accent:gold},
      rex:{kind:"robot",at:[2.59,0,0],yaw:-25,color:"#4D49B3",accent:"#5FFEE0"}},
    shots:[[0,18,16,10.5,wide],[.08,0,0,10,wide,front.start-.08],
      [front.start,0,0,4.65,stack],[front.start+.05,0,0,3.92,stack,front.end-front.start-.05],[lift.start,13,14,9.1,[0,1.86,.75]],
      [count.start,0,90,4.58,above],[count.start+.1,6,90,4.22,above,count.end-count.start],
      [layers.start,0,6,9.5,[0,1.6,.38]],[layers.start+.6,-13,9,10.5,wide,answer.start-layers.start-.6],
      [answer.start,16,16,10.6,wide],[answer.start+.32,5,10,10.2,wide,answer.end-answer.start-.32],[check.start,28,24,10.7,wide],[check.start+.05,-18,14,10.6,wide,check.end-check.start+1.4]]}),
    sounds:[{at:lift.start+.38,name:"swish",gain:.21},{at:layers.start+.4,name:"swish",gain:.16},
      {at:answer.start+.94,name:"thud",gain:.48},{at:check.start,name:"ding",gain:.15}]};
}
