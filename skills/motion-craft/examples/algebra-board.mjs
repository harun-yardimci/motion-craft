// Keep the working on the board. Each line arrives with its reason.
const rows = [
  ["Parantezli denklemi nasıl çözeriz?", "2(x+3)=14", "Denklemi yaz"],
  ["Önce iki tarafı da ikiye bölelim.", "x+3=7", "İkiye böl"],
  ["İki taraftan da üç çıkaralım.", "x=4", "Üç çıkar"],
  ["Dördü yerine yazınca yine on dört çıktı.", "2(4+3)=14", "Kontrol et"],
];
export const narration = { lang: "tr", text: rows.map(r => r[0]).join(" ") };
export function build(T, { font }) {
  const board = "#103E3D", chalk = "#FFF8E0", lemon = "#FFDE70", mint = "#89E5C5";
  const flat = { fade: 0, stroke: "none" }, cues = rows.map(([line],i) => i ? T(line) : 0);
  const scene = [
    { type: "rect", x: 23, y: 23, w: 1234, h: 647, fill: board, ...flat },
    { type: "path", d: "M23 670H1257V685H23Z", fill: "#9A5837", ...flat },
    { type: "text", text: "Bilinmeyeni bul", font: font.display, x: 87, y: 106, size: 64, color: chalk, fade: 0 },
    { type: "text", text: "CEBİR    /    01", font: font.mono, x: 1180, y: 101, size: 26, anchor: "end", color: mint, fade: 0 },
    { type: "path", d: "M86 161Q543 153 1192 161", stroke: mint, width: 4, fill: "none", draw: [[0,0],[0,1,cues[1]*0.8]], fade: 0 },
    { type: "mascot", kind: "human", x: 210, y: 681, size: 442, outfit: "studio", hair: "#382135", skin: "#B96E47",
      color: "#EF744D", accent: lemon, talk: [[0,T.end]], speech: "vowels", fade: 0, rig: { lookX: 1,
        head: cues.map((at,i) => [at,-13+8*i,0.45]), armR: cues.map((at,i) => [at,132-24*i,0.7]) } },
  ];
  rows.forEach(([,tex,note],i) => {
    const at = cues[i], dur = (cues[i+1] ?? T.end)-at, y = 235+i*113, color = i === 2 ? lemon : chalk;
    scene.push({ type: "formula", tex, x: 633, y, align: "=", size: 66, color, reveal: dur*0.43/tex.length, at, show: [at,1e9] },
      { type: "write", text: note, x: 861, y, size: 43, color: i === 2 ? lemon : mint, write: [at+dur*0.38,dur*0.56], show: [at,1e9] });
  });
  scene.push({ type: "mark", kind: "circle", x: 550, y: 438, w: 194, h: 64, at: cues[2]+0.5, dur: 1.1,
    width: 5, color: lemon, show: [cues[2],1e9] },
    { type: "path", d: "M1100 578l22 24 56 -63", fill: "none", width: 10, show: [T.end-0.55,1e9], stroke: mint, draw: [[0,0],[T.end-0.55,1,0.95]], fade: 0 });
  return { bg: "#E9AE68", scene, camera: { z: [[0,1.065],[0,1,T.end,"linear"]] } };
}
