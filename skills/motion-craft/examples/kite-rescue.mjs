// The camera follows a lost kite up the hill, then comes home with it.
const lines = ["The wind took my kite!", "Catch it, Pip!", "One leap and he caught it.", "Now it’s his turn."];
export const narration = { lang: "en", text: lines.join(" ") };
export function build(T, { font }) {
  const [start,call,catchIt,home] = lines.map((line,i) => i ? T(line) : 0);
  const ink = "#24213C", sky = "#88D7E4", cream = "#FFF5D4", orange = "#FF6036", yellow = "#FFC536";
  const flat = { stroke: "none", fade: 0 };
  const path = (d,fill,more) => ({ type: "path", d,fill,...flat,...more });
  const scene = [
    { type: "circle", x: 174, y: 126, r: 88, fill: yellow, ...flat },
    path("M120 203q14 -38 90 -31q30 -85 132 -21q72 -17 105 52Z",cream),
    path("M708 116q11 -39 86 -40q20 -56 87 -15q79 -37 104 55Z",cream),
    path("M-200 488Q144 249 517 403Q800 443 1460 196V801H-200Z","#4B9B91"),
    path("M-200 633Q275 467 641 486Q1065 405 1480 421V780H-200Z","#88B957"),
    path("M755 375H1440V738H762Z","#D48955"),
  ];
  for (let i = 0; i < 6; i++) scene.push(path(`M756 ${411+i*54}h626m-${i%2 ? 96 : 51} -52v52m-150 -52v52m-150 -52v52m-150 -52v52`, "none", { stroke: "#B56548", width: 10 }));
  scene.push(path("M722 358H1410V394H725Z","#F2C27E"),
    path("M-60 610Q448 517 1390 586V830H-60Z","#528A50"));
  for (let i = 0; i < 22; i++) scene.push(path("M-7 0l-6 -26l17 18l13 -22l-4 31Z",i%2 ? "#8EB85E" : "#3F754B",{tx:i*63,ty:607+(i*51)%76}));
  const lift = catchIt-0.36;
  const kid = { type: "mascot", kind: "human", outfit: "street", size: 394, x: 298, y: 587, color: "#3056B8", accent: yellow, fade: 0,
    talk: [[0,catchIt]], speech: "vowels", look: [1,-0.8], pose: [[0,"explain"],[call,"wave"],[home,"celebrate"]] };
  const jump = [[0,358],[lift,241,0.36,"outQuad"],[catchIt,358,0.4,"inQuad"]];
  const cat = { type: "mascot", kind: "cat", color: orange, accent: cream, x: 952, y: jump, size: 212, flip: true, fade: 0,
    breathe: false, look: [0.8,-0.7], rig: { armR: [[0,20],[lift,91,0.3]], bendR: 4, head: [[0,-12],[home,8,0.4]] } };
  const kite = { tx: [[0,441],[0,721,call],[call,782,catchIt-call],[catchIt,775,home-catchIt],[home,693,1.6]],
    ty: [[0,250],[0,94,call],[call,105,catchIt-call],[catchIt,169,0.4,"inQuad"],[home,111,1.6]],
    rot: [[0,21],[0,-9,call],[call,-19,catchIt-call],[catchIt,-18,0.7],[home,-31,1.6]] };
  // The string trails freely, then follows the glove along the jump arc.
  const string = `const x=val(${JSON.stringify(kite.tx)},t), y=val(${JSON.stringify(kite.ty)},t);
    const q=ease((t-${lift})/0.36), endX=(1-q)*(x-60)+q*866, endY=(1-q)*(y+169)+q*(val(${JSON.stringify(jump)},t)-92);
    return { d:"M"+x+" "+y+"Q"+x+" "+(endY+16)+" "+endX+" "+endY }`;
  scene.push(kid, path("M0 0","none",{dyn:string,stroke:ink,width:5}), cat,
    path("M0 -71L62 -9L0 82L-62 -9Z",orange,{ ...kite,stroke:ink,width:8 }),
    path("M0 -67V-9H-57ZM0 -9H57L0 75Z",yellow,kite),
    { type: "burst", x: 866, y: 149, at: catchIt, r: 141, color: cream, show: [catchIt,catchIt+0.54] },
    { type: "rect", x: 0, y: 626, w: 1280, h: 94, fill: ink, hud: true, ...flat },
    { type: "text", x: 640, y: 675, anchor: "middle", text: lines.map((s,i) => [[start,call,catchIt,home][i],s]), hud: true, font: font.sans, size: 46, color: cream, ...flat });
  return { bg: sky, camera: {
    x: [[0,509],[0,807,call],[call,856,catchIt-call],[catchIt,837,home-catchIt],[home,640,1.52]],
    y: [[0,328],[0,264,call],[call,196,catchIt-call],[catchIt,259,0.55],[home,360,1.52]],
    z: [[0,1.26],[0,1.41,call],[call,1.86,catchIt-call],[catchIt,1.5,0.53],[home,1,1.52]],
  }, scene };
}
