// An inked relay poster. Match the conveyor speed to the runner, including the acceleration.
export const narration = { duration: 5 };
export function build(T, { W, H, font }) {
  const ink = "#141133", magenta = "#FF3764", mint = "#72FFE0", moon = "#FFF4CF", size = 493;
  const stride = [[0,0],[0,2,2,"linear"],[2,7.5,3,"linear"]];
  const ground = stride.map(([at,n,...ease]) => [at,-n*1.12*size,...ease]);
  const flat = { stroke: "none", fade: 0 };
  const scene = [
    { type: "rect", x: 0, y: 0, w: W, h: H, grad: { x2: 0, y2: 1, stops: [[0,ink],[0.72,"#73378F"],[1,magenta]] }, ...flat },
    { type: "circle", x: 844, y: 328, r: 282, fill: moon, ...flat },
  ];
  for (let i = 0; i < 34; i++) {
    const x = 71*i, y = 331 + (i*17%11)*15;
    scene.push({ type: "path", d: `M${x} 574V${y}h32v-19h28v19h14V574Z`, fill: "#33205C", tx: [[0,0],[0,-852,5,"linear"]], ...flat },
      { type: "path", d: `M${x+7} ${y+20}h9v5h-9Zm19 0h9v5h-9Zm0 16h9v5h-9Z`, fill: magenta, tx: [[0,0],[0,-852,5,"linear"]], ...flat });
  }
  for (let i = 0; i < 38; i++) {
    scene.push({ type: "path", d: `M0 0h${44+(i*41)%281}l-44 4Z`, fill: i%4 ? "#DFA0EE" : mint, opacity: 0.48, ty: (i*79)%551,
      dyn: `return {tx:1280 - (t*${710+i*31}+${i*91})%1650}`, ...flat });
  }
  scene.push(
    { type: "text", text: "NIGHT", font: font.poster, x: 77, y: 172, size: 146, color: moon, ...flat },
    { type: "text", text: "RUN", font: font.poster, x: 77, y: 411, size: 146, color: mint, ...flat },
    { type: "path", d: "M0 560H1280V720H0Z", fill: ink, ...flat },
    { type: "path", d: "M0 560H1280V574H0ZM0 671H1280V678H0Z", fill: magenta, ...flat });
  for (let i = 0; i < 26; i++) scene.push({ type: "path", d: `M${i*230} 717l130 -129h44l-107 129Z`, tx: ground, fill: "#543883", ...flat });
  scene.push({ type: "mascot", kind: "human", outfit: "street", gait: "run", size, x: 824, y: 637, fade: 0,
    color: magenta, hair: "#392055", skin: "#F7A06C", pants: "#312562", accent: mint,
    rig: { stride, lean: [[0,10],[1.7,23,0.4],[2.9,16,0.8]], head: -8 } });
  return { bg: ink, scene };
}
