// Virtual manipulatives. A top view establishes the base, then an orbit reveals the layers.
export const size=[1280,720], compat=1.3;
const nx=4,nz=3,ny=2,base=nx*nz;
const lines=["How many unit cubes make up this prism?","There are four cubes in each row.","Three rows give us twelve cubes.","Add a matching layer on top.","Two layers make twenty-four unit cubes."];
export const narration={text:lines.join(" "),lang:"en"};
export function build(T,{font}) {
  const [,row,area,stack,answer]=lines.map((s,i)=>i?T(s):0);
  const navy="#1C2453",blue="#305BED",red="#BC4221",scene=[],parts=[];
  const text=(text,x,y,size,color,extra)=>scene.push({type:"text",text,x,y,size,color,font:font.sans,weight:800,fade:0,...extra});
  text("How many unit cubes?",80,86,64,navy,{font:font.display});
  text("VOLUME   /   3D MODEL",1200,86,25,blue,{font:font.mono,anchor:"end"});
  const palette=["#366CF9","#FF7937"];
  for(let y=0;y<ny;y++)for(let z=0;z<nz;z++)for(let x=0;x<nx;x++) {
    const slot=z*nx+x;
    const at=y?stack+.28*(answer-stack)*slot/base:slot*(area*.8)/base;
    const span=y ? .63*(answer-stack) : .2*area;
    parts.push({shape:"box",w:.966,h:.966,d:.966,color:palette[y],shine:.16,
      at:[x-(nx-1)/2,y-(ny-1)/2,z-(nz-1)/2],
      offset:[0,[[0,y?1.1:.75],[at,0,span,"outQuad"]],0],
      opacity:at===0?1:[[0,0],[at,1,span*.48,"linear"]]});
  }
  scene.push({type:"model",x:351,y:415,size:136,parts,fade:0,
    orbit:{distance:12,azimuth:[[0,0],[row,31,stack-row],[stack,64,T.end-stack,"linear"]],
      elevation:[[0,90],[row,31,stack-row],[stack,18,answer-stack],[answer,34,T.end-answer]]}});
  text([[0,"Count the base first"],[row,nx+" cubes per row"],[area,base+" in the base"],[stack,"Two equal layers"],[answer,"Volume"]],939,211,39,navy,{anchor:"middle"});
  const equation=(text,y,color,t,size)=>scene.push({type:"text",text,x:936,y,size,color,font:font.geo,
    anchor:"middle",weight:700,show:[t,1e9],fade:.28,in:"rise"});
  equation(nx+" × "+nz+" = "+base,324,blue,area,61);
  equation(base+" × "+ny+" = "+base*ny,429,red,stack+(answer-stack)*.72,61);
  equation(base*ny+" unit cubes",563,navy,answer,66);
  return {scene,look:"clean",bg:"#F0EFFB"};
}
