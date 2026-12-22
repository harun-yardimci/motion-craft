// Illustrative double helix. The same pair table colors the rungs and their legend.
const lines = ["Two strands of DNA twist around each other.", "Adenine pairs with thymine.", "Guanine pairs with cytosine.", "Across both strands, matching bases occur in equal numbers."];
export const narration = { lang: "en",text: lines.join(" ") };
export function build(T, {font}) {
  const [,at,gc,equal] = lines.map((s,i) => i ? T(s) : 0);
  const ink = "#0D2441", white = "#FFF9E9", colors = {A:"#FCA355",T:"#65E9EB",G:"#EE7798",C:"#B1EB77"};
  const pairs = [["A","T"],["G","C"]], parts = [];
  const count = 15, radius = 0.91;
  const position = (i,side) => {
    const angle = i*2*Math.PI/10.5;
    return [side*radius*Math.cos(angle),0.305*(i-(count-1)/2),-side*radius*Math.sin(angle)];
  };
  function link(a,b,r,color,opacity) {
    const [x,y,z] = b.map((v,k)=>v-a[k]), deg = 180/Math.PI;
    parts.push({shape: "cylinder",r,color,h: Math.hypot(x,y,z),opacity,
      at: a.map((v,k)=>(v+b[k])/2),rot: [deg*Math.atan2(z,y),0,-deg*Math.atan2(x,Math.hypot(y,z))]});
  }
  for (let i=0; i<count; i++) {
    const pair = pairs[i%2], cue = i%2 ? gc : at;
    for (const [j,side] of [-1,1].entries()) {
      const p = position(i,side);
      parts.push({shape: "sphere",r: 0.108,at: p,color: white});
      if (i) link(position(i-1,side),p,0.086,white);
      link(p,[0,p[1],0],0.076,colors[pair[(j+(i>>1))%2]],[[0,0.16],[cue,1,0.46]]);
    }
  }
  const label = (text,x,y,size,color,extra) => ({type: "text",text,x,y,size,color,font: font.sans,weight: 800,fade: 0,...extra});
  const scene = [
    label("DNA base pairs",69,80,62,white,{font: font.display}),
    label("BIOLOGY   /   3D MODEL",1208,78,24,white,{font: font.mono,anchor: "end"}),
    {type: "model",x: 336,y: 388,size: 112,roll: -28,spin: 32,pitch: 0,fade: 0,parts},
    label("Double helix",891,189,42,white,{anchor: "middle"}),
  ];
  pairs.forEach(([a,b],i) => {
    const y = 301+164*i, cue = i ? gc : at;
    scene.push({type:"path",d: `M762 ${y}H1020`,stroke: white,width: 5,fill: "none",draw: [[0,0],[cue,1,0.4]],show: [cue,1e9]});
    [a,b].forEach((base,j) => {
      const x = 762+258*j, show = [cue+0.22*j,1e9];
      scene.push({type: "circle",x,y,r: 47,fill: colors[base],stroke: "none",show},
        label(base,x,y,48,ink,{anchor: "middle",show,fade: 0.32}),
        label(({A:"Adenine",T:"Thymine",G:"Guanine",C:"Cytosine"})[base],x,y+76,27,white,{anchor: "middle",show,fade: 0.3}));
    });
  });
  scene.push(label("A = T    ·    G = C",891,636,48,white,{anchor: "middle",show: [equal,1e9],in: "rise"}));
  return {bg: ink,scene};
}
