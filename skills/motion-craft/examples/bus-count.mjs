// Every change in the word problem has a matching seat change on the bus.
const lines = ["Four people were on the bus.", "Three got on at the park.", "Two got off in the square.", "How many are left?", "Count the windows.", "Five are still on board!"];
export const narration = { lang: "en",text: lines.join(" ") };
export function build(T, { font }) {
  const [park,square,ask,count,answer] = ["Three got on","Two got off","How many","Count the","Five are"].map(s => T(s));
  const initial = 4, on = 3, off = 2, seats = initial+on, left = seats-off;
  const ink = "#22254A", gold = "#FFBE29", red = "#EB5935", paper = "#FFF5DA", sky = "#ACDFEB";
  const flat = { stroke: "none",fade: 0 }, scene = [];
  const box = (x,y,w,h,rx,fill,extra) => ({ type: "rect", x,y,w,h,rx,fill,...flat,...extra });
  const dot = (x,y,r,fill,extra) => ({ type: "circle", x,y,r,fill,...flat,...extra });
  const path = (d,fill,extra) => ({ type: "path",d,fill,...flat,...extra });
  const road = distance => [[0,0],[0,-distance,park,"outQuad"],[park+(square-park)*0.63,-2*distance,(square-park)*0.37],
    [answer,-3*distance,T.end-answer,"inQuad"]];
  scene.push(dot(1096,148,71,paper));
  for (let i=0; i<10; i++) {
    const x = 305*i;
    scene.push(dot(x,474,268-(i%3)*33,i%2 ? "#48AF95" : "#67C39A",{ tx: road(149) }),
      path("M0 0h129a26 26 0 0 0 -38 -32a35 35 0 0 0 -63 8Q8 -32 0 0",paper,{tx: x,ty: 179-i%3*31}));
  }
  scene.push(box(0,474,1280,246,0,"#3F4669"));
  for (let i=0; i<15; i++) scene.push(box(i*195,533,104,8,4,"#727693",{tx: road(393)}));
  scene.push(box(114,204,996,277,48,gold),box(1034,337,146,144,40,gold),
    box(129,245,967,135,19,ink),box(1103,376,53,39,16,paper),box(114,444,1065,18,0,red));
  // Seven passenger windows and a separate windshield.
  for (let i=0; i<seats; i++) {
    const x = 198+i*120, at = i<initial ? 0 : park+(i-initial)*(square-park)*0.19;
    const until = i<left ? 1e9 : square+(seats-1-i)*(ask-square)*0.27+0.4;
    scene.push(box(x-54,255,108,111,11,"#527AA0"),
      { type: "mascot",kind: "human",size: 235,x,panel: {x: x-54,y: 255,w: 108,h: 110,border: 0,effect: "plain",fill: "none"},seed: i*3+2,show: [at,until],fade: i<initial ? 0 : 0.16,
        y: [[0,i<initial ? 499 : 595],[at,499,0.32],[until-0.36,609,0.36]],flip: i%2===1,
        hair: [ink,"#953A26","#6C3324"][i%3],skin: ["#AC6339","#F0B16D","#FFD6A8"][i%3],
        color: [paper,red,"#78EBBC"][i%3],outfit: i%2 ? "street" : "studio" });
    if (i < left) scene.push(dot(x,226,20,ink,{show: [count+i*(answer-count)/left,1e9],fade: 0.1}),
      { type: "text",x,y: 226,size: 25,color: paper,text: String(i+1),anchor: "middle",font: font.sans,
        show: [count+i*(answer-count)/left,1e9],fade: 0.1 });
  }
  scene.push(box(980,255,106,111,12,sky),box(116,365,974,79,0,gold),box(123,365,970,15,0,ink),
    box(133,461,957,20,0,gold),box(113,479,987,9,0,ink));
  for (const x of [302,966]) scene.push(dot(x,468,60,ink),dot(x,468,39,paper),dot(x,468,23,"#666583"),
    path("M-5 -21H5V21H-5Z",ink,{tx: x,ty: 468,rot: road(-393*180/(60*Math.PI))}));
  const problem = `${initial}+${on}-${off}`;
  scene.push({ type: "text",text: [0,park,square,ask,count,answer].map((at,i)=>[at,lines[i]]),
    font: font.sans,size: 60,weight: 800,anchor: "middle",x: 620,y: 85,color: ink,fade: 0 },
    { type: "formula",x: 640,y: 625,size: 77,color: paper,fade: 0,
      steps: [[0,String(initial)],[park,`${initial}+${on}`,0.52],[square,problem,0.52],[ask,problem+"=?",0.43],[answer,problem+"="+left,0.51]] });
  return { bg: sky,scene,camera: { z: [[0,1],[park,1.1,count-park,"linear"],[count,1,T.end-count,"linear"]] } };
}
