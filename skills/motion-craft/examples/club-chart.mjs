// Fictional reading log. The grouped bars, difference and winning class share one dataset.
const classes = [["5A",12,16],["5B",6,14],["5C",8,10]];
const lines = ["En çok kitabı okuyan sınıf hangisi?", "Ekimdeki kitap sayılarını da ekleyelim.", "Ekimde on altı kitapla beş A önde.", "Peki en büyük artış hangi sınıfta?", "Beş B altıdan on dörde çıktı, tam sekiz kitaplık artış!"];
export const narration = { lang: "tr",text: lines.join(" ") };
export function build(T, { font }) {
  const [,next,top,ask,gain] = lines.map((s,i) => i ? T(s) : 0);
  const ink = "#162949", orange = "#FF8A51", blue = "#63DCCD", white = "#FFF9E8";
  const scene = [], baseline = 564, max = Math.ceil(Math.max(...classes.flatMap(r=>r.slice(1)))/4)*4;
  const scale = 304/max, x = i => 226+i*245;
  const text = (text,x,y,size,color,extra) => ({ type: "text",text,x,y,size,color,font: font.sans,weight: 800,fade: 0,...extra });
  const box = (x,y,w,h,fill,extra) => ({ type: "rect",x,y,w,h,fill,stroke: "none",fade: 0,...extra });
  const change = r => r[2]-r[1], best = fn => classes.reduce((a,b)=>fn(a)>fn(b)?a:b);
  const winner = best(r => r[2]), rising = best(change);
  scene.push(text([[0,"Ekimde lider kim?"],[ask,"En büyük artış kimde?"]],85,89,62,white),
    text("KİTAP SAYISI    /    ÖRNEK VERİ",1189,91,23,white,{ font: font.mono,anchor: "end" }));
  for (let j=0; j<2; j++) scene.push(box(133+193*j,166,29,29,[blue,orange][j]),
    text(["Eylül","Ekim"][j],179+193*j,181,30,white));
  for (let k=0; k<=4; k++) {
    const y = baseline-k*76;
    scene.push(box(124,y,706,2,"#516079"),text(String(k*max/4),105,y,23,white,{anchor: "end"}));
  }
  classes.forEach(([label,sep,oct],i) => {
    scene.push(text(label,x(i),605,34,white,{anchor: "middle"}));
    [sep,oct].forEach((v,j) => {
      const duration = j ? top-next : next, at = (j ? next : 0)+duration*i/5, dur = duration*0.59;
      const rise = (a,b) => [[0,a],[at,b,dur,"inOutSine"]], bx = x(i)+(j ? 37 : -37);
      scene.push(box(bx-32,rise(baseline,baseline-v*scale),64,rise(0,v*scale),j ? orange : blue),
        text(String(v),bx,baseline-v*scale-23,26,white,{anchor: "middle",show: [at+dur*0.94,1e9],fade: 0.28}));
    });
  });
  for (const [row,from,to,label,result] of [[winner,top,ask,"Ekim lideri",`${winner[2]} kitap`],
      [rising,gain,1e9,"En büyük artış",`${rising[2]} − ${rising[1]} = ${change(rising)}`]]) {
    const show = [from,to], color = row === winner ? orange : blue;
    scene.push({ type: "mark",kind: "circle",x: x(classes.indexOf(row))-52,y: 581,w: 104,h: 50,color,width: 5,at: from,dur: 0.8,show },
      text(label,1036,278,31,white,{show,anchor: "middle",fade: 0.3}),
      text(row[0],1036,398,136,color,{show,anchor: "middle",in: "rise",fade: 0.3}),
      text(result,1036,526,46,white,{show,anchor: "middle",fade: 0.25,in: "rise"}));
  }
  scene.push(text("?",1036,398,169,orange,{anchor: "middle",show: [0,top],fade: 0.3}),
    text("?",1036,398,169,blue,{anchor: "middle",show: [ask,gain],fade: 0.3}));
  return { bg: ink,scene,camera: { z: [[0,1],[0,1.07,top,"linear"],[top,1,T.end-top,"linear"]] } };
}
