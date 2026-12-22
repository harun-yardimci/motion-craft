// A story, a recall question, then a replay of the missing event.
const lines = ["Pip planted a seed.", "That night it rained.", "Days later a shoot appeared.", "Then the first flower opened!", "What happened before the shoot appeared?", "It rained."];
export const narration = { lang: "en",text: lines.join(" ") };
export function build(T, { font }) {
  const cues = lines.map((s,i) => i ? T(s) : 0);
  const [,rain,sprout,bloom,ask,replay] = cues;
  const ink = "#252244", cream = "#FFF1CC", pink = "#F95260", sun = "#FFD750", leaf = "#176740";
  const flat = { stroke: "none",fade: 0 };
  const dot = (x,y,r,fill,extra) => ({ type: "circle", x,y,r,fill,...flat,...extra });
  const path = (d,fill,extra) => ({ type: "path",d,fill,...flat,...extra });
  const drift = [[0,36],[0,-76,T.end,"linear"]];
  const scene = [dot(1042,148,89,sun)];
  for (const x of [80,608]) scene.push(path("M0 0q14 -49 52 -29a52 52 0 0 1 100 8q42 -14 55 21",cream,{tx: x,ty: 141}));
  scene.push(path("M-200 428Q-20 69 338 299T910 257T1550 302V603H-200Z","#7CC296",{tx: drift}),
    path("M-40 480Q419 204 737 378T1360 309V630H-40Z","#42A277"));
  const nights = [[rain,sprout],[replay,1e9]];
  for (const show of nights) {
    scene.push({ type: "rect",x: 0,y: 0,w: 1280,h: 602,fill: "#14184F",opacity: 0.84,show,fade: 0.28,stroke: "none" },
      path("M1044 82a70 70 0 1 0 65 105a91 91 0 0 1 -65 -105",cream,{show,fade: 0.22}));
    const start = show[0], end = Math.min(show[1],T.end+1.5);
    for (let i=0; i<95; i++) {
      const x = (i*433)%1520, y = 440-(i*i*71+i*101)%1930;
      scene.push(path("M0 0l-10 31","none",{stroke: "#A9DBFF",width: 6,show,fade: 0.23,
        tx: [[0,x],[start,x-263,end-start,"linear"]],ty: [[0,y],[start,y+1500,end-start,"linear"]]}));
    }
  }
  scene.push(path("M0 513Q527 415 1280 488V630H0Z","#95CA54"),
    path("M477 541Q634 411 869 521Q783 567 477 541Z","#85412E"),
    { type: "mascot",kind: "cat",x: 329,y: 542,size: 358,color: "#FC8F40",accent: cream,fade: 0,
      pose: [[0,"idle"],[rain,"curious"],[bloom,"wave"],[ask,"curious"],[replay,"idle"]],
      rig: { armR: [[0,87],[0,123,rain*0.29],[rain*0.3,20,rain*0.65]],head: [[0,12],[rain,-15,0.4],[sprout,13,0.5],[bloom,-6,0.45]] } });
  const seed = { show: [0,sprout],tx: [[0,478],[0,665,rain*0.8,"linear"]],
    ty: [[0,362],[0,274,rain*0.31,"outQuad"],[rain*0.31,505,rain*0.49,"inQuad"]],rot: [[0,0],[0,230,rain*0.8]] };
  scene.push(path("M0 -26C-61 31 50 48 0 -26",ink,seed),
    path("M-8 11Q-14 5 -8 -3","none",{ ...seed,stroke: cream,width: 5 }));
  scene.push(path("M0 -26C-61 31 50 48 0 -26",ink,{tx: 665,ty: 505,rot: 230,show: [replay,1e9]}));
  // Abbreviate days of growth, then hide the entire plant when returning to the rainy night.
  const grow = {show: [sprout,replay],tx: 668,ty: 510,sc: [[0,0],[sprout,1,bloom-sprout,"outQuad"]] };
  scene.push(path("M0 0Q-46 -115 23 -258","none",{...grow,stroke: leaf,width: 18}),
    path("M-10 -83Q-116 -68 -140 -169Q-38 -184 -10 -83Z",leaf,grow),
    path("M-8 -145Q57 -241 133 -218Q119 -139 -8 -145Z",leaf,grow));
  const petals = {show: [bloom,replay],tx: 691,ty: 252,sc: [[0,0],[bloom,1,ask-bloom,"outBack"]] };
  for (let k=0; k<9; k++) scene.push(path("M0 0C-129 -169 129 -169 0 0",pink,{ ...petals,rot: k*40 }));
  scene.push(dot(0,0,49,sun,petals),
    { type: "rect",x: 0,y: 591,w: 1280,h: 129,fill: ink,hud: true,...flat },
    { type: "text",text: lines.map((line,i)=>[cues[i],line]),x: 640,y: 657,font: font.sans,weight: 800,
      size: 51,anchor: "middle",color: cream,hud: true,fade: 0 });
  const labels = ["Seed","Rain","Shoot","Flower"];
  labels.forEach((label,i) => {
    const show = [cues[i],1e9];
    scene.push({ type: "chip",x: 88+i*242,y: 65,text: i===1 ? [[0,label],[ask,"?"],[replay,label]] : label,
      fill: i===1 ? sun : cream,color: ink,size: 33,anchor: "start",hud: true,show,in: "rise" });
  });
  return { bg: "#A4DCE9",scene,camera: { x: [[0,640],[0,565,sprout],[sprout,634,ask-sprout],[ask,640,T.end-ask]],
    z: [[0,1],[0,1.18,sprout],[sprout,1.05,ask-sprout],[ask,1,T.end-ask]] } };
}
