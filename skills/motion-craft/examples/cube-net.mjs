// A hinged net in the XZ plane. The lid inherits the far wall's rotation.
const lines = ["Let’s fold six equal squares into a cube.", "Keep the base still and lift the four sides.", "Fold the last square over the top.", "Each face has area a squared, so the total is six a squared."];
export const narration = {lang: "en",text: lines.join(" ")};
export function build(T, { font }) {
  const [,walls,close,area] = lines.map((s,i) => i ? T(s) : 0);
  const ink = "#202540", green = "#047B65", bg = "#FFF3DD", parts = [], bones = [];
  const fold = sign => [[0,0],[walls,90*sign,close-walls,"inOutSine"]];
  function face(bone,at,color) {
    parts.push({shape: "box",bone,at,w: 0.988,h: 0.012,d: 0.988,color});
  }
  face(undefined,[0,0,0],"#6555D9");
  for (const s of [-1,1]) {
    bones.push({id: "side"+s,at: [s/2,0,0],rot: [0,0,fold(s)]},
      {id: "end"+s,at: [0,0,s/2],rot: [fold(-s),0,0]});
    face("side"+s,[s/2,0,0],s<0 ? "#EB553A" : "#18A99B");
    face("end"+s,[0,0,s/2],s<0 ? "#DE417E" : "#3978ED");
  }
  bones.push({id: "lid",parent: "end-1",at: [0,0,-1],rot: [[[0,0],[close,90,area-close,"inOutSine"]],0,0]});
  face("lid",[0,0,-0.5],"#FFB11E");
  const label = (text,x,y,size,color,extra) => ({type: "text",text,x,y,size,color,font: font.sans,weight: 800,fade: 0,...extra});
  const target = [0,[[0,0],[walls,0.5,close-walls]],[[0,-0.5],[walls,0,close-walls]]];
  return {bg,scene: [
    label("A cube net",79,80,65,ink,{font: font.display}),
    label("GEOMETRY   /   3D MODEL",1197,83,24,ink,{font: font.mono,anchor: "end"}),
    {type: "model",x: 352,y: 401,parts,bones,fade: 0,size: [[0,111],[walls,152,close-walls],[close,241,area-close]],
      orbit: {target,azimuth: [[0,0],[0,28,close],[close,122,T.end-close,"linear"]],
        elevation: [[0,90],[0,73,walls],[walls,19,close-walls],[close,37,T.end-close]],distance: 8}},
    label([[0,"6 equal squares"],[walls,"4 sides"],[close,"1 top face"],[area,"Surface area"]],920,235,52,ink,{anchor:"middle"}),
    label("Each edge has length a",920,320,33,ink,{anchor:"middle"}),
    {type:"formula",x:920,y:431,tex:"A_{1}=a^2",size:66,color:green,show:[0,1e9],at:0,reveal:0.2},
    {type:"formula",x:920,y:556,tex:"A=6a^2",size:78,color:ink,show:[area,1e9],at:area,reveal:0.18},
  ]};
}
