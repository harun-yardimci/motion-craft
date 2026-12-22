// A close-up radio play. The transcript drives mouth shapes, reaction shots and subtitles.
export const theme = "night";
const turns = [
  { host: 0, text: "Why does the Moon follow us?" },
  { host: 1, text: "Maybe it likes our show." },
  { host: 0, text: "Then our next song..." },
  { host: 1, text: "Goes out to the Moon!" },
];
export const narration = { lang: "en", text: turns.map(t => t.text).join(" ") };
export function build(T, { W, font }) {
  const ink = "#16152E", gold = "#FFBE49", paper = "#FFF0D8", pink = "#F9597B", sky = "#363161";
  const flat = { stroke: "none", fade: 0 };
  const start = turns.map(({ text },i) => i ? T(text) : 0);
  const until = (i) => start[i+1] ?? T.end;
  const scene = [
    ...Array.from({ length: 58 }, (_,i) => ({ type: "circle", x: i*283%W, y: i*i*53%565, r: 2+i%4, fill: paper, ...flat })),
    { type: "circle", x: 640, y: 272, r: 158, fill: gold, ...flat },
    { type: "path", d: "M552 223a139 139 0 1 0 278 0a139 139 0 1 0 -278 0", fill: sky, ...flat },
    { type: "path", d: "M-22 0L-3 -4L0 -24L4 -4L23 0L4 4L0 24L-3 4Z", fill: paper, tx: 679, ty: 219,
      rot: [[0,0],[0,180,T.end,"linear"]], ...flat },
  ];
  for (const who of [0,1]) {
    const x = who ? 1023 : 257, mic = who ? 841 : 439;
    scene.push({ type: "mascot", kind: "human", x, y: 1322, size: 1228, flip: !!who, fade: 0, outfit: who ? "street" : "studio",
      skin: who ? "#B96943" : "#F4AC78", hair: who ? ink : "#7B363A", color: who ? "#3273B8" : pink, accent: gold,
      seed: 19+who, speech: "vowels", talk: turns.flatMap(({ host },i) => host === who ? [[start[i],until(i)]] : []),
      rig: {
        head: turns.flatMap(({ host },i) => [[start[i],host === who ? -6 : 7,0.21],[start[i]+0.28,host === who ? 3 : -2,0.32]]),
        lookX: turns.map(({ host },i) => [start[i],host === who ? 0.55 : 1,0.16]),
        lookY: turns.map((_,i) => [start[i],i > 1 ? -0.88 : 0,0.15]),
      } });
    scene.push({ type: "path", d: "M0 210V106M-47 54v12a47 47 0 0 0 94 0V54", tx: mic, ty: 415, stroke: gold, width: 17, fill: "none", fade: 0 },
      { type: "rect", x: mic-31, y: 396, w: 62, h: 114, rx: 31, fill: ink, ...flat },
      { type: "path", d: "M-14 0h28M-14 17h28M-14 34h28", tx: mic, ty: 426, stroke: paper, width: 7, fill: "none", fade: 0 });
  }
  scene.push({ type: "path", d: "M0 567H1280V720H0Z", fill: ink, ...flat },
    { type: "rect", x: 523, y: 491, w: 234, h: 77, rx: 15, fill: pink, ...flat },
    { type: "text", text: "LIVE", x: 640, y: 532, anchor: "middle", tracking: 8, font: font.mono, size: 40, color: ink, ...flat });
  for (const [i,turn] of turns.entries()) scene.push({ type: "kinetic", text: turn.text, x: 640, y: 644, color: paper,
    anchor: "middle", size: 54, font: font.sans, by: "word", fx: "rise", sync: true, show: [start[i], start[i+1] ?? 1e9], fade: 0 });
  return { bg: sky, scene };
}
