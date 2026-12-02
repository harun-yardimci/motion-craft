// A screen recording played inside a browser frame, with call-outs timed to the narration over it. The recording is of the
// made-up product page (assets/src/record.mjs makes it); use your own recording the same way.
//   node scripts/motion.mjs examples/screen-recording.mjs --preview
export const theme = "calm";
export const narration = { text: "This is a real screen recording, playing inside the video. The page opens on its headline. It scrolls to the three features. Then on to the plans. And back to the top." };
export function build(T, kit) {
  const { C, W, font } = kit, [t2, t3, t4, t5] = ["The page opens", "It scrolls", "Then on", "And back"].map((s) => T(s)), end = 1e9;
  const label = (text, show) => ({ type: "glass", text, x: W / 2, y: 672, size: 28, show: [show[0] + 0.2, show[1] - 0.1], in: "rise", out: "fade" });
  return { scene: [
    { type: "kinetic", text: "Screen recordings, framed", x: 80, y: 60, size: 40, font: font.display, color: C.ink, keys: ["recordings"], marker: true, show: [0, end] },
    // The frame is on screen from the start; playback begins just before "The page opens", so each scroll in the recording
    // lands on its sentence. The clip plays at its own speed and holds its last frame.
    { type: "video", src: "img/site-recording.mp4", chrome: "browser", url: "fieldnote.example", x: 200, y: 100, w: 880, h: 544, start: t2 - 0.1, show: [0.3, end], in: "rise" },
    label("Headline", [t2, t3]), label("Features", [t3, t4]), label("Plans", [t4, t5]), label("Back to the top", [t5, end]),
  ] };
}
