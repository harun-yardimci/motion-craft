// A rectangular prism. Both Pythagorean triangles use the same base diagonal.
const lines = ["How long is the diagonal through this box?", "Look straight down at the base.", "Three squared plus four squared is twenty-five, whose square root is five.", "Use five and twelve as the legs of a right triangle.", "Take the square root to get a diagonal of thirteen centimetres."];
export const narration = {lang: "en",text: lines.join(" ")};
export function build(T, {font}) {
  const [,view,base,space,answer] = lines.map((s,i) => i ? T(s) : 0);
  const a = 3, b = 4, h = 12, d = Math.hypot(a,b), D = Math.hypot(d,h);
  const ink = "#142848", edge = "#7793AB", mint = "#097863", pink = "#D13142", parts = [];
  function line(p,q,r,color,opacity=1) {
    const [x,y,z] = q.map((v,i)=>v-p[i]), deg = 180/Math.PI;
    parts.push({shape: "cylinder",h: Math.hypot(x,y,z),at: p.map((v,i)=>(v+q[i])/2),color,r,opacity,
      rot:[deg*Math.atan2(z,y),0,-deg*Math.atan2(x,Math.hypot(y,z))]});
  }
  const frame = [[0,1],[view,0,(base-view)*0.16],[space+1.18,1,0.45]];
  for (const s of [-1,1]) for (const j of [-1,1]) {
    const x = s*b/2, z = j*a/2, y = s < 0 ? 0 : h;
    line([x,0,z],[x,h,z],0.053,edge,frame);
    line([-b/2,y,z],[b/2,y,z],0.053,edge,s<0 ? 1 : frame);
    line([j*b/2,y,-a/2],[j*b/2,y,a/2],0.053,edge,s<0 ? 1 : frame);
  }
  const from = [-b/2,0,-a/2], foot = [b/2,0,a/2], to = [b/2,h,a/2];
  const showBase = [[0,0],[base,1,0.53]], showSpace = [[0,0],[space+1.48,1,0.56]];
  line(from,foot,0.086,mint,showBase);
  line(foot,to,0.069,mint,showSpace);
  line(from,to,0.094,pink,showSpace);
  for (const at of [from,to]) parts.push({shape:"sphere",r:0.17,at,color:pink,opacity:showSpace});
  const label = (text,x,y,size,color,extra) => ({type:"text",text,x,y,size,color,font:font.sans,weight:800,fade:0,...extra});
  const camera = (initial,above,side,end,first=initial,zoom=above) => [
    [0,first],[0,initial,view,"linear"],[view,above,base-view],[base,zoom,space-base,"linear"],
    [space,side,1.4],[space+1.4,end,T.end-space-1.4,"linear"]
  ];
  const scene = [
    label("How long is the diagonal?",76,76,59,ink,{font: font.display}),
    label("GEOMETRY   /   3D MODEL",1202,77,23,ink,{font:font.mono,anchor:"end"}),
    {type:"model",x:333,y:397,parts,fade:0,size:camera(36,78,35,37,30,104),
      orbit: {azimuth:camera(-23,0,-18,-38,-68),roll:camera(28,0,26,34,6),elevation:camera(17,90,16,2),distance:22,focal:22,target:[0,camera(h/2,0,h/2,h/2),0]}},
    label(`Base   ${a} cm × ${b} cm`,641,191,34,ink),label(`Height   ${h} cm`,641,248,34,ink),
  ];
  const steps = [[base,`d=\\sqrt{${a}^2+${b}^2}=\\sqrt{${d*d}}=${d}`,mint],
    [space,`D=\\sqrt{${d}^2+${h}^2}`,pink],[answer,`D=\\sqrt{${D**2}}=${D}\\,\\mathrm{cm}`,pink]];
  steps.forEach(([at,tex,color],i) => scene.push({type:"formula",x:907,y:360+121*i,size:49,tex,color,at,show:[at,1e9],reveal:0.1}));
  return {bg:"#EAF3FF",scene};
}
