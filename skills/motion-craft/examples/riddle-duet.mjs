// A dialogue from one transcript. Speakers take turns sharing one voice track.
// Give each turn a unique sentence. The listener reacts without mouthing the other part.
export const theme = "calm";
const turns = [
  { speaker: "pilot", line: "Kuruturken ıslanan şey nedir?", pilot: "explain", cat: "think" },
  { speaker: "cat", line: "Bir sünger olabilir mi?", pilot: "idle", cat: "curious" },
  { speaker: "pilot", line: "Cevap havlu!", pilot: "celebrate", cat: "surprised" },
  { speaker: "cat", line: "Ben de tam onu diyecektim.", pilot: "wave", cat: "explain" },
];
export const narration = { lang: "tr", text: turns.map((r) => r.line).join(" ") };
export function build(T, { W, H, font }) {
  const beats = turns.map((r, i) => i ? T(r.line) : 0);
  const host = (kind, x, flip, fill) => ({
    type: "mascot", kind, x, y: H - 57, size: 401, flip, fade: 0,
    pose: turns.map((r, i) => [beats[i], r[kind]]),
    talk: turns.flatMap((r, i) => r.speaker === kind ? [[beats[i], beats[i + 1] ?? T.end]] : []),
    say: turns.map((r, i) => [beats[i], r.speaker === kind ? r.line : ""]),
    look: [0.6, 0], bubble: { x, y: 126, fill, w: 544, size: 38, sync: true, font: font.sans },
  });
  return { bg: "#C4ECE3", scene: [
    { type: "rect", x: W / 2, y: 0, w: W / 2, h: H, fill: "#FFCFB1", stroke: "none", fade: 0 },
    { type: "path", d: "M0 587Q300 531 640 587T1280 587V720H0Z", fill: "#FFFAE8", stroke: "none", fade: 0 },
    host("pilot", W / 4, false, "#FFFFFF"), host("cat", 3 * W / 4, true, "#FFF8D8"),
    { type: "burst", x: W / 4, y: 423, r: 258, at: beats[2], n: 15, color: "#02877A", show: [beats[2], beats[3]], fade: 0 },
  ] };
}
