// A rally with a visual punchline. The ball lands on top of the net.
export const narration = { duration: 7 };
export function build(T, { font }) {
  const ink = "#191D42", paper = "#FFF3CA", mint = "#6ADEC7", red = "#F04C4B", gold = "#FFCD43";
  const flat = { fade: 0, stroke: "none" };
  const path = (d,fill,more) => ({ type: "path", d,fill,...flat,...more });
  const beat = 1.08, start = 0.47, miss = start + 4*beat, stop = miss+0.69;
  const scene = [
    path("M0 0H1280V490H0Z","#7297E9"),
    path("M100 490V251a255 255 0 0 1 510 0V490ZM670 490V251a255 255 0 0 1 510 0V490Z","#8EB5FF"),
    path("M0 462H1280V484H0Z",ink),
    path("M0 484H1280V720H0Z","#F3A870"),
    path("M0 621H1280V630H0Z",paper),
  ];
  const bx = [[0,389]], by = [[0,368],[0,253,0.29,"outQuad"],[0.29,292,0.18,"inQuad"]], pan = [[0,594]];
  for (let i=0; i<4; i++) {
    const t = start+i*beat, s = i%2 ? -1 : 1;
    bx.push([t,640+s*251,beat,"linear"]);
    by.push([t,211,0.31,"outQuad"],[t+0.31,392,0.43,"inQuad"],[t+0.74,292,0.34,"outQuad"]);
    pan.push([t,640+s*46,beat,"inOutSine"]);
  }
  bx.push([miss,640,0.69,"linear"]);
  by.push([miss,229,0.31,"outQuad"],[miss+0.31,316,0.38,"inQuad"]);
  pan.push([miss,640,0.69]);
  for (const s of [-1,1]) {
    const x = [[0,640+s*348]], y = [[0,350]];
    for (let i = s < 0 ? 0 : 1; i <= 4; i+=2) {
      const at = start+i*beat;
      x.push([at-0.28,640+s*299,0.28,"inQuad"],[at,640+s*348,0.39]);
      y.push([at-0.28,341,0.28],[at,384,0.5]);
    }
    scene.push({ type: "mascot", kind: "human", outfit: s < 0 ? "studio" : "street", x: 640+s*427, y: 628, size: 453,
      color: s<0 ? red : ink, accent: gold, skin: s<0 ? "#A25A38" : "#F1A875", hair: ink, flip: s>0, reachR: [x,y],
      rig: { lookX: 1, lookY: [[0,0],[stop,0.7,0.25]], armL: [[0,39],[stop,102,0.23]], head: [[0,0],[stop,18,0.3]] },
      pose: [[0,"idle"],[stop,"curious"]],fade: 0 },
      path(`M0 8L${-s*13} -38`,"none",{stroke:ink,width:23,tx:x,ty:y}),
      { type: "circle", tx:x,ty:y, x:-s*13,y:-49,r:31, fill:s<0?ink:red, stroke:paper, width:8,fade:0 });
  }
  scene.push(path("M391 436H421V660H391ZM859 436H889V660H859Z",ink),
    path("M292 408H988V452H292Z",ink), path("M292 408H988V427H292Z",mint),
    path("M634 332H646V408H634Z",ink),
    { type: "circle", x: bx,y: by,r:16,fill:gold,stroke:ink,width:6,fade:0 },
    { type: "burst", x:640,y:316,at:stop,r:103,n:10,color:paper,show:[stop,stop+0.58] },
    { type: "text", x:640,y:75,anchor:"middle",font:font.poster,size:68,color:ink,hud:true,fade:0,
      text:[[0,"MATCH POINT"],[stop,"DRAW?"]] });
  return { bg:"#7297E9", scene, camera: { x: pan, y: [[0,351],[stop,320,0.37],[stop+0.61,360,0.66]],
    z: [[0,1.08],[miss,1.67,0.7],[stop,2.55,0.39],[stop+0.61,1,0.66]] } };
}
