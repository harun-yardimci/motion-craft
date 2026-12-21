// Free fall from rest. Track the centre of the ball over a 5 m drop in slow motion.
const lines = ["İki kilogramlık topu beş metreden serbest bırakalım.", "Başlangıçtaki potansiyel enerji yüz joule.", "Hava direnci yoksa bu enerji kinetik enerjiye dönüşür.", "Kütleyi yerine koyunca hızın karesi yüz çıkar.", "Yere değmeden hemen önce sürat saniyede on metre."];
export const narration = { lang: "tr", text: lines.join(" ") };
export function build(T, { font }) {
  const [,start,drop,square,result] = lines.map((s,i) => i ? T(s) : 0);
  const m = 2, h = 5, g = 10, E = m*g*h, v2 = 2*E/m;
  const ink = "#172948", gold = "#FFCF56", ice = "#E1F6FF", mint = "#76E8D3";
  const text = (text,x,y,size,color,extra) => ({ type: "text",text,x,y,size,color,font: font.sans,weight: 800,fade: 0,...extra });
  const scene = [
    text("Çarpma anında sürat?",83,80,59,ice),
    text("FİZİK   /   SERBEST DÜŞME",1191,79,23,mint,{anchor: "end",font: font.mono}),
    text(`${m} kg   /   İlk hız sıfır`,364,161,33,gold,{anchor: "middle"}),
    text(`g = ${g} m/s²`,710,161,33,ice),text("Hava direnci yok",1191,161,28,mint,{anchor: "end"}),
    { type: "path",d: "M151 242V582M116 623H534",stroke: ice,width: 5,fill: "none",fade: 0 },
    { type: "path",d: "M365 242V582",stroke: "#587195",width: 4,fill: "none",fade: 0 },
    { type: "circle",x: 365,y: [[0,242],[drop,582,square-drop,"inQuad"]],r: 41,fill: gold,stroke: "none",fade: 0 },
    text("Ağır çekim",359,664,24,ice,{anchor: "middle",font: font.mono}),
  ];
  for (let i=0; i<=h; i++) {
    const y = 582-340*i/h;
    scene.push(text(`${i} m`,119,y,23,ice,{anchor: "end"}),
      {type: "path",d: `M141 ${y}h32`,stroke: ice,width: 4,fill: "none",fade: 0});
  }
  // Equal time intervals leave increasingly wide gaps.
  for (let k=0; k<6; k++) scene.push({type: "circle",x: 365,y: 242+340*(k/6)**2,r: 8,
    fill: gold,stroke: "none",show: [drop+k*(square-drop)/6,1e9]});
  const steps = [
    [start,`mgh=${m}\\cdot ${g}\\cdot ${h}=${E}\\,\\mathrm{J}`],
    [drop,`\\frac{1}{2}mv^2=${E}\\,\\mathrm{J}`],
    [square,`v^2=${v2}\\,\\mathrm{m^2/s^2}`],
    [result,`v=${Math.sqrt(v2)}\\,\\mathrm{m/s}`],
  ];
  steps.forEach(([at,tex],i) => scene.push({type: "formula",tex,x: 898,y: 254+i*121,size: i===3 ? 65 : 50,
    color: [ice,gold,ice,mint][i],show: [at,1e9],at,reveal: 0.1}));
  return { bg: ink,scene,camera: { z: [[0,1],[0,1.075,drop,"linear"],[drop,1,T.end-drop,"linear"]] } };
}
