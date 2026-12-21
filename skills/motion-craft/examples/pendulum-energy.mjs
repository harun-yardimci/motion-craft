// Frictionless pendulum. Slow the demonstration to the narrator's beats.
// A single angle drives the joint and both bars. Height is measured from the bottom.
const lines = ["Sürtünmesiz bir sarkaç düşün.", "En altta hız en büyük değerine ulaşır.", "Diğer uçta sarkaç bir an durur.", "Hareket boyunca toplam mekanik enerji korunur."];
export const narration = { lang: "tr", text: lines.join(" ") };
export function build(T, { font }) {
  const [,bottom,far,back] = lines.map((s,i) => i ? T(s) : 0);
  const ink = "#162C49", teal = "#087D79", orange = "#D34C1E", metal = "#4C6990";
  const angle = [], potential = [], kinetic = [], amplitude = 47;
  const marks = [0,bottom,far,back,T.end];
  // Sample each quarter swing. Re-time the phases for teaching, not for period measurement.
  for (let q=0; q<4; q++) {
    const dt = (marks[q+1]-marks[q])/32;
    for (let i=q ? 1 : 0; i<=32; i++) {
      const start = marks[q]+Math.max(0,i-1)*dt, dur = i ? dt : 0;
      const deg = -amplitude*Math.cos((q+i/32)*Math.PI/2);
      const p = (1-Math.cos(deg*Math.PI/180))/(1-Math.cos(amplitude*Math.PI/180));
      angle.push([start,deg,dur,"linear"]);
      potential.push([start,452*p,dur,"linear"]);
      kinetic.push([start,452*(1-p),dur,"linear"]);
    }
  }
  const parts = [
    { shape: "box",at: [0,-1.51,-0.36],w: 4.1,h: 0.22,d: 1.63,color: metal },
    { shape: "cylinder",at: [0,0.08,-0.84],h: 3.05,r: 0.088,color: ink },
    { shape: "disc",at: [0,1.6,-0.41],depth: 1.06,r: 0.112,color: ink },
    { shape: "disc",at: [0,1.6,0.11],depth: 0.11,r: 0.09,color: "#F6B94D" },
    { shape: "cylinder",bone: "pivot",at: [0,-1.26,0],h: 2.52,r: 0.031,color: ink },
    { shape: "sphere",bone: "pivot",at: [0,-2.52,0],r: 0.36,color: "#F56134",shine: 0.82 },
  ];
  const text = (text,x,y,size,color,extra) => ({ type: "text",text,x,y,size,color,font: font.sans,weight: 800,fade: 0,...extra });
  const scene = [
    text("Sarkaçta enerji",73,81,64,ink,{font: font.display}),
    text("FİZİK   /   3B MODEL",1205,81,24,ink,{anchor: "end",font: font.mono}),
    { type: "model",x: 341,y: 363,size: 122,parts,fade: 0,
      bones: [{id: "pivot",at: [0,1.6,0],rot: [0,0,angle]}],
      orbit: {azimuth: [[0,-21],[0,23,T.end,"linear"]],elevation: 12,distance: 8.9} },
    text([[0,"Alçalırken hızlanır"],[bottom,"En altta hız en yüksek"],[(bottom+far)/2,"Yükselirken yavaşlar"],
      [far,"Uçta hız bir an sıfır"],[(far+back)/2,"Alçalırken hızlanır"],[back,"Toplam mekanik enerji sabit"]],
      640,649,44,ink,{anchor: "middle"}),
  ];
  for (const [i,[name,color,w]] of [["Potansiyel",teal,potential],["Kinetik",orange,kinetic],["Toplam",ink,452]].entries()) {
    const y = 201+134*i;
    scene.push(text(name,704,y,34,color));
    for (const [width,fill] of [[452,"#CEDDE4"],[w,color]]) scene.push(
      { type: "rect",x: 704,y: y+33,w: width,h: 39,rx: 8,fill,stroke: "none",fade: 0 });
  }
  return { bg: "#ECF5F8",scene };
}
