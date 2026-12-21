// Three actors share one set. Start too close to see the guests, cut to the candle, pull back.
const lines = ["Kimse gelmedi mi?", "Mumumu tek başıma mı üfleyeceğim?", "Sürpriz!", "İyi ki doğdun!"];
export const narration = { lang: "tr", text: lines.join(" ") };
export function build(T, { font }) {
  const [alone, candle, reveal, cheer] = lines.map((line,i) => i ? T(line) : 0);
  const ink = "#241A43", plum = "#643669", paper = "#FFF0D2", coral = "#FF6860", mint = "#64DED6", gold = "#FFBD37";
  const flat = { fade: 0,stroke: "none" };
  const path = (d,fill,extra) => ({ type: "path", d,fill,...flat,...extra });
  const scene = [
    path("M0 0H1280V720H0Z",plum),
    path("M346 658V301a294 294 0 0 1 588 0V658Z","#9A486A"),
    path("M0 510H1280V720H0Z","#D67D74"),
  ];
  for (let i = 0; i < 14; i++) {
    const u = i*92, y = 18 + 75*Math.sin(i*Math.PI/13);
    scene.push(path(`M${u} ${y}l46 67l46 -67Z`,[mint,coral,gold,paper][i%4]));
  }
  for (const s of [-1,1]) {
    scene.push({ type: "mascot", kind: s<0 ? "pilot" : "cat", size: 410, flip: s>0, x: 640+s*387,
      y: [[0,1040],[reveal-0.25,592,0.49,"outBack"]], color: s<0 ? "#336DB6" : coral, accent: gold,
      pose: [[0,"wave"],[cheer,"celebrate"]], fade: 0, talk: [[reveal,T.end]], look: [0.9,0] });
  }
  scene.push({ type: "mascot", kind: "human", outfit: "studio", x: 640, y: 607, size: 439, fade: 0, color: mint,
    hair: ink, skin: "#BE6745", accent: paper, pose: [[0,"sad"],[reveal,"surprised"],[cheer,"celebrate"]],
    talk: [[alone,reveal]], speech: "vowels", rig: { lookX: [[0,-0.98],[0.8,0.98,0.3],[candle,0,0.26]], lookY: [[0,0],[candle,1,0.24],[reveal,0,0.23]] } },
    path("M421 471H859L892 632H388Z",ink),
    path("M421 470H859L866 500H414Z",paper),
    { type: "rect", x: 530, y: 389, w: 220, h: 81, rx: 12, fill: coral, ...flat },
    path("M532 415V389Q641 366 748 389V414q-18 26 -39 0q-24 33 -47 0q-25 36 -49 0q-24 28 -43 0q-18 28 -38 1Z",paper),
    path("M631 383V340H649V383Z",ink),
    path("M0 0Q-29 -9 1 -48Q28 -10 0 0Z", gold,{ tx: 640, ty: 339, dyn: "return {rot:9*Math.sin(10*t)}", glow: true }));
  for (let i = 0; i < 48; i++) {
    const x = i*187%1280, time = reveal + (i%9)*0.11;
    scene.push(path("M-6 -14H6V14H-6Z",[coral,mint,paper,gold][i%4],
      { tx: [[0,x],[time,x+116*Math.sin(i),3.36]], ty: [[0,-30],[time,754,3.36,"linear"]], rot: [[0,i*71],[time,i*71+548,3.36]], show: [time,1e9] }));
  }
  scene.push({ type: "rect", x: 0,y: 625,w: 1280,h: 95, fill: ink, hud: true,...flat },
    { type: "text", x: 640,y: 675,anchor: "middle",font: font.sans,size: 44,color: paper,hud: true,...flat,
      text: lines.map((line,i) => [[alone,candle,reveal,cheer][i],line]) });
  return { bg: plum, scene, camera: {
    y: [[0,255],[candle,374,0],[reveal-0.24,360,0.61]],
    z: [[0,2.17],[0,2.64,candle],[candle,3.73,0],[candle,3.99,reveal-candle-0.3],[reveal-0.24,1,0.61],[cheer,1.05,1.2]],
  } };
}
