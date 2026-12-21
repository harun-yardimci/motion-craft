// Five nested contours make four intervals. A is two climbs above the outermost line.
const low = 100, high = 300, levels = 5, index = 2;
const lines = ["A noktası kaç metre yüksekte?", "Yüz ile üç yüz metre arasında dört aralık var.", "İki yüzü dörde bölersek her aralık elli metre olur.", "A noktasına ulaşmak için iki aralık tırmanırız.", "Yüzün üzerine iki kez elli ekleriz, sonuç iki yüz metre."];
export const size = [1280,720], compat = 1.3;
export const narration = {lang:"tr",text:lines.join(" ")};
export function build(T,{font}) {
  const [,count,step,climb,end] = lines.map((s,i)=>i ? T(s) : 0);
  const ink = "#193B37", red = "#BE3220", bg = "#F6F2DC", delta = (high-low)/(levels-1);
  const label = (text,x,y,size,color,extra) => ({type:"text",text,x,y,size,color,font:font.sans,weight:800,anchor:"middle",fade:0,...extra});
  const scene = [label("A noktasının yükseltisi",76,86,58,ink,{font:font.display,anchor:"start"}),
    label("COĞRAFYA   /   ŞEMA",1194,85,24,ink,{font:font.mono,anchor:"end"})];
  const X = i => 112+i*60, y = 407;
  for (let i=0; i<levels; i++) {
    const a = 271-i*51, b = 223-i*43, x = X(i);
    scene.push({type:"path",d:`M${x} ${y}a${a} ${b} 0 1 0 ${2*a} 0a${a} ${b} 0 1 0 -${2*a} 0Z`,
      fill:["#CAE3BB","#B6D9A1","#90CA87","#77BA7C","#57A675"][i],stroke:ink,width:3,fade:0});
  }
  scene.push(label(`${low} m`,386,158,28,ink),label(`${high} m`,419,y,25,ink),
    {type:"circle",x:X(index),y,r:11,fill:red,stroke:"none",fade:0},label("A",X(index),y-39,39,red));
  for (let i=0; i<levels-1; i++) {
    const at = count+i*(step-count)/5;
    scene.push({type:"path",d:`M${X(i)+3} ${y}h54`,fill:"none",stroke:red,width:5,draw:[[0,0],[at,1,(step-count)/5]],
      show:[at,1e9],fade:0},label(String(i+1),X(i)+30,y+31,26,ink,{show:[at,climb],fade:0.25}));
  }
  for (let i=0; i<index; i++) {
    const at = climb+i*(end-climb)/index;
    scene.push({type:"path",d:`M${X(i)} ${y}q30 84 60 0`,fill:"none",stroke:red,width:6,
      draw:[[0,0],[at,1,(end-climb)/index]],show:[at,1e9],fade:0});
  }
  scene.push(label([[0,"Kaç aralık var?"],[count,"5 çizgi, 4 aralık"],[step,"Bir aralığın değeri"],[climb,"İki aralık yukarı"]],924,222,40,ink));
  const formulas = [[step,`\\frac{${high}-${low}}{${levels-1}}=${delta}`],[climb,`${low}+${index}\\times ${delta}`],[end,`A=${low+index*delta}\\,\\mathrm{m}`]];
  formulas.forEach(([at,tex],i) => scene.push({type:"formula",tex,x:931,y:[351,486,596][i],size:55,color:i===2?red:ink,at,reveal:0.12,show:[at,1e9]}));
  return {bg,scene,camera:{z:[[0,1],[0,1.07,step,"linear"],[step,1,T.end-step,"linear"]]}};
}
