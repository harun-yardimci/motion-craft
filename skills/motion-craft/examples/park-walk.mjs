// A picture book in autumn. One stride covers 0.64 body heights relative to the path.
export const narration = { duration: 6 };
export function build(T, { W, font }) {
  const size = 416, cycles = 5, travel = size * 0.64 * cycles, drift = 382;
  const ink = "#243E3C", sun = "#FFD876", sky = "#FFF0D2", sage = "#9EB89B", red = "#D75632";
  const linear = (x, end) => [[0,x],[0,end,T.end,"linear"]];
  const pan = (speed) => linear(0,(drift-travel)*speed);
  const flat = { fade: 0, stroke: "none" };
  const path = (d,fill,more) => ({ ...flat, type: "path", d, fill, ...more });
  const scene = [
    { type: "circle", x: 1010, y: 176, r: 113, fill: sun, ...flat },
    path("M0 421Q214 193 441 359T831 312T1390 303V700H0Z", "#E9BF87", { tx: pan(0.11) }),
    path("M0 418Q173 338 375 435T830 374T1610 421V688H0Z", sage, { tx: pan(0.3) }),
  ];
  for (let i = 0; i < 12; i++) {
    const x = 46 + i*168, y = 270 + 52*Math.sin(i*7), tx = pan(0.57);
    scene.push(path(`M${x} ${y-89}c80 0 123 256 0 253c-133 -5 -77 -249 0 -253Z`, [red,"#E38A36","#478476"][i%3], { tx }),
      path(`M${x} 571l1 -302m0 71l43 -50m-44 92l-49 -51`, "none", { tx, stroke: ink, width: 12 }));
  }
  scene.push(path("M0 486Q405 517 686 500T1280 477V720H0Z", "#658C5B"),
    path("M0 567H1280V720H0Z", "#F5CC8C"));
  for (let i = 0; i < 29; i++) {
    const x = i*84, y = 596 + (i*47)%103;
    scene.push(path(`M${x} ${y}q14 -8 37 1q-24 5 -37 -1`, "#D79A58", { tx: pan(1) }));
  }
  scene.push({ type: "mascot", kind: "human", gait: "walk", size, x: linear(409,409+drift), y: 626, fade: 0,
    skin: "#BA6540", color: "#EDB62C", accent: "#BE392A", pants: ink, hair: "#442B34",
    rig: { stride: linear(0,cycles), head: [[0,0],[1,-16,0.62],[2.7,4,0.5],[4.2,-6,0.65]] } });
  for (let i = 0; i < 13; i++) {
    const x = 460+(i*181)%1370, y = 3-(i*123)%460;
    scene.push(path("M-27 0Q-14 -26 25 0Q-11 28 -27 0Z", i%2 ? red : "#F49B32",
      { tx: linear(x,x-621), ty: linear(y,y+845), rot: linear(i*44,i*44+536) }));
  }
  for (let i = 0; i < 18; i++) scene.push(path("M-145 0Q-125 -76 -40 -46Q36 -131 119 -22L155 0Z",
    i%2 ? ink : "#396851", { tx: linear(i*145,i*145+(drift-travel)*1.25), ty: 746+i%3*17 }));
  scene.push({ type: "text", text: "Leaf by leaf", x: 70, y: 107, font: font.display, size: 94, color: ink, ...flat });
  return { bg: sky, scene };
}
