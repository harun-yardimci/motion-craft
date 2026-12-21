// A six-second children's bumper. Each arm follows the last by a fraction of a beat.
export const narration = { duration: 6 };
export function build(T, { W, H, font }) {
  const sea = "#074776", ink = "#211947", pink = "#FF6662", foam = "#FFFADE", gold = "#FFD452";
  const flat = { stroke: "none", fade: 0 };
  const path = (d, fill, opt = {}) => ({ type: "path", d, fill, ...flat, ...opt });
  const oval = (x, y, a, b, fill, opt) => path(`M${x-a} ${y}a${a} ${b} 0 1 0 ${2*a} 0a${a} ${b} 0 1 0 ${-2*a} 0`, fill, opt);
  const scene = [
    { type: "rect", x: 0, y: 0, w: W, h: H, grad: { x2: 0, y2: 1, stops: [[0,"#17C8CB"],[1,sea]] }, ...flat },
    path("M530 0H630L350 687H127ZM790 0H1030L740 720H395ZM1140 0H1180L973 720H874Z", foam, { opacity: 0.08 }),
    path("M0 380Q168 411 262 591Q488 498 685 618Q918 551 1041 598Q1111 427 1280 413V720H0Z", sea, { opacity: 0.55 }),
  ];
  for (let i = 0; i < 17; i++) {
    const x = 35 + (i * 493) % 1220, r = 6 + i%4*4;
    scene.push({ type: "circle", x, y: 0, r, fill: "none", stroke: "#B0FCF3", width: 4, opacity: 0.54, fade: 0,
      dyn: `return { ty: 757 - (${i*199} + t*792/6) % 792, tx: 16*Math.sin(t*Math.PI + ${i}) }` });
  }
  // Opposite sides of the frame form a curtain of branching coral.
  for (const [x,s] of [[48,1],[1232,-1]]) {
    for (const i of [0,1,2]) {
      scene.push(path(`M0 0q${s*42} -77 0 -183m${s*17} 105q${s*71} -16 ${s*61} -80M0 -50q${-s*45} -17 ${-s*37} -70`, "none",
        { tx: x+s*i*111, ty: 700+i*29, stroke: ["#F99571","#FFCE54","#53DEC0"][i], width: 42, rot: s*(i*11-14) }));
    }
  }
  scene.push(path("M0 598Q160 650 402 636T894 666Q1087 675 1280 594V720H0Z", "#102F60"));
  for (let i = 0; i < 28; i++) scene.push(oval(i*47, 683 + 24*Math.sin(i*4), 10+i%3*3, 6, sea));
  scene.push(
    { type: "text", text: "Eight", font: font.display, size: 166, color: foam, x: 98, y: 188, ...flat },
    { type: "text", text: "arms!", font: font.display, size: 168, color: gold, x: 98, y: 398, ...flat },
  );
  const wave = (a,b) => [[0,a], ...Array.from({ length: 6 }, (_,i) => [i,i%2 ? a : b,1,"inOutSine"])];
  const swim = { tx: wave(883,921), ty: wave(266,341), rot: wave(-7,7) };
  for (let i = 0; i < 8; i++) {
    const u = (i - 3.5)/3.5, x = u * 248;
    function arm(k) {
      const w = 34 * Math.sin(k*Math.PI/2 + i*0.88), y = 221 - 105*u*u;
      return `M${u*116} 44 C${u*150+w} 142 ${x-w} ${y+48} ${x+0.32*w} ${y + 16*Math.cos(k*Math.PI/2+i)}`;
    }
    const keys = [[0,arm(0)], ...Array.from({ length: 16 }, (_,k) => [k*0.375,arm(k+1),0.375,"inOutSine"])];
    scene.push(path(keys, "none", { ...swim, tween: true, stroke: i%2 ? pink : "#DB426A", width: 70 }));
  }
  scene.push(oval(0,-9,175,167,pink,swim), oval(-60,-119,36,15,"#FFA280",swim), oval(-9,-131,10,8,"#FFA280",swim));
  for (const s of [-1,1]) {
    const x = s*68;
    const eye = { ...swim, opacity: [[0,1],[1.86,0,0],[2,1,0],[4.8,0,0],[4.94,1,0]] };
    scene.push(oval(s*105,46,28,14,"#E43E65",swim),
      path(`M${x-29} 0q29 -28 58 0`, "none", { ...swim, stroke: ink, width: 14 }),
      oval(x,-6,49,58,foam,eye), oval(x-9,-4,32,42,ink,eye), oval(x-19,-20,10,13,"white",eye));
  }
  scene.push(path("M-23 53Q0 65 23 53Q22 89 0 89Q-22 89 -23 53Z", ink, swim), oval(0,80,12,6,"#FF9894",swim));
  return { bg: sea, scene };
}
