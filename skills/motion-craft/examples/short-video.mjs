// Vertical short: a headline that follows the narration (sync), text fitted to a box (maxHeight) and word-level captions.
// The word times here are made up so the example runs without a recording; a real scene uses the word times of its
// voice-over (or --words subs.srt).
export const size = [1080, 1920], theme = "night";
const WORDS = "A day on Venus is longer than its year. The planet spins slowly, and it spins backwards.".split(" ");
let t = 0.3;
export const narration = { text: WORDS.join(" "), words: WORDS.map((w) => { const d = 0.16 + w.length * 0.045, r = [w, +t.toFixed(2), +(t + d).toFixed(2)]; t += d + (/[.,]$/.test(w) ? 0.45 : 0.06); return r; }) };
export function build(T, kit) {
  const { font } = kit, t2 = T("The planet");
  return { scene: [
    { type: "stars", n: 160, show: [0, 1e9], opacity: 0.6 },
    { type: "disc", src: "img/venus-clouds.jpg", x: 540, y: 960, r: 310, sr: 0.46, halo: "#E8C27A", spin: [[0, 0], [T.end, -14, T.end]], show: [0, 1e9], credit: "NASA, Mariner 10 (processed color)", creditY: 1300 },
    // Each word arrives when it is spoken; a long headline shrinks until it fits 300 px of height.
    { type: "kinetic", text: "A day on Venus is longer than its year", x: 540, y: 440, size: 120, anchor: "middle", valign: "middle", maxWidth: 900, maxHeight: 300, sync: true, fx: "rise", keys: ["day", "year"], color: "#fff", font: font.display, show: [0, t2], out: "fade" },
    { type: "kinetic", text: "Spins slowly, and backwards", x: 540, y: 440, size: 120, anchor: "middle", valign: "middle", maxWidth: 900, maxHeight: 300, sync: true, fx: "pop", keys: ["backwards"], marker: true, color: "#fff", font: font.display, show: [t2, 1e9] },
    { type: "caption", look: "box", y: 1430, size: 58, show: [0, 1e9] },   // just above the bottom 22% (platform UI)
  ], transitions: [{ at: t2, type: "fade" }] };
}
