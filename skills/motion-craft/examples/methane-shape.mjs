// The four corners are equally far from the carbon and from each other.
const lines = ["Metanın merkezinde bir karbon atomu var.", "Dört hidrojen bu karbona bağlanır.", "Hidrojenler düzgün bir dörtyüzlünün köşelerinde yer alır.", "İki bağ arasındaki açı yaklaşık yüz dokuz buçuk derecedir."];
export const narration = { lang: "tr",text: lines.join(" ") };
export function build(T, { font }) {
  const [,attach,outline,angle] = lines.map((s,i) => i ? T(s) : 0);
  const bg = "#262043", white = "#FFF7E3", yellow = "#FFCF67", aqua = "#6FE6CF", parts = [];
  const corners = [[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]];
  const origin = [0,0,0];
  function rod(a,b,r,color,opacity) {
    const [x,y,z] = b.map((v,i) => v-a[i]), deg = 180/Math.PI;
    parts.push({ shape: "cylinder",at: a.map((v,i) => (v+b[i])/2),r,h: Math.hypot(x,y,z),color,opacity,
      rot: [deg*Math.atan2(z,y),0,-deg*Math.atan2(x,Math.hypot(y,z))] });
  }
  parts.push({shape: "sphere",r: 0.64,at: origin,color: "#51478D",shine: 0.8});
  corners.forEach((p,i) => {
    const dt = (outline-attach)/5, opacity = [[0,0],[attach+i*dt,1,dt]];
    rod(origin,p,0.081,aqua,opacity);
    parts.push({shape: "sphere",at: p,r: 0.36,color: white,opacity});
    // The thin gold guides are geometry, not additional chemical bonds.
    for (const q of corners.slice(0,i)) rod(p,q,0.014,yellow,[[0,0],[outline,0.82,0.66],[angle,0,0.5]]);
  });
  // Trace a constant-radius arc in the plane of two actual C–H bonds.
  const arc = u => {
    const v = corners[0].map((c,i) => (1-u)*c + u*corners[3][i]);
    return v.map(c => c*1.04/Math.hypot(...v));
  };
  for (let i=0; i<24; i++) rod(arc(i/24),arc((i+1)/24),0.036,yellow,
    [[0,0],[angle+i*(T.end-angle)/40,1,0.1]]);
  const text = (text,x,y,size,color,extra) => ({type: "text",text,x,y,size,color,font: font.sans,weight: 800,fade: 0,...extra});
  const degrees = (Math.acos(-1/3)*180/Math.PI).toFixed(1).replace(".",",");
  return {bg,scene: [
    text("Metanın şekli",76,86,67,white,{font: font.display}),
    text("KİMYA   /   3B MODEL",1203,85,24,aqua,{anchor: "end",font: font.mono}),
    {type: "model",x: 380,y: 375,size: 112,parts,fade: 0,
      orbit: { azimuth: [[0,-36],[0,55,angle,"linear"],[angle,90,T.end-angle,"linear"]],elevation: [[0,16],[0,-18,angle],[angle,-45,T.end-angle]],
        distance: [[0,3.25],[0,8,attach,"linear"]] } },
    {type: "formula",steps: [[0,"\\mathrm{C}"],[attach,"\\mathrm{CH}_4",outline-attach]],x: 945,y: 251,size: 105,color: white,fade: 0},
    text("1 karbon",946,370,40,yellow,{anchor: "middle"}),
    text("4 hidrojen",946,435,40,aqua,{anchor: "middle",show: [attach,1e9],fade: 0.35}),
    text("Sarı çizgiler şekli gösterir",946,515,26,yellow,{anchor: "middle",show: [outline,angle],fade: 0.25}),
    text([[0,"Merkezde karbon"],[attach,"Dört eşit bağ"],[outline,"Düzgün dörtyüzlü"],[angle,`H–C–H açısı ≈ ${degrees}°`]],
      640,655,46,white,{anchor: "middle"}),
  ]};
}
