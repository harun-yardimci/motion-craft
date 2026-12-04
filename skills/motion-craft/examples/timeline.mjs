// A timeline that grows with the story: each step arrives when the narration reaches it, the line draws itself to the new dot,
// and the camera moves down the list so a long one still fits. The title stays put (hud).
//   node scripts/motion.mjs examples/timeline.mjs --preview
export const theme = "calm";
export const narration = { text: "How the web got here, in six steps. In 1989 Tim Berners-Lee proposed a web of linked documents. In 1993 Mosaic put pictures on the page. In 1995 JavaScript arrived and pages started to move. In 2004 web apps began to feel like desktop software. In 2007 the iPhone put the web in a pocket. And today a page can run a whole design tool." };
export function build(T, kit) {
  const { C, font } = kit, end = 1e9;
  const steps = [
    { date: "1989", title: "A proposal", text: "Tim Berners-Lee describes a web of linked documents.", at: T.w("1989") },
    { date: "1993", title: "Pictures on the page", text: "Mosaic shows images inline with the text.", at: T.w("1993") },
    { date: "1995", title: "Pages start to move", text: "JavaScript ships in a browser.", at: T.w("1995") },
    { date: "2004", title: "Apps in a tab", text: "Web mail and maps feel like desktop software.", at: T.w("2004") },
    { date: "2007", title: "The web in a pocket", text: "A full browser on a phone.", at: T.w("2007") },
    { date: "Today", title: "Whole tools in a page", text: "Design, video and code editors run in the browser.", at: T.w("today"), color: C.red },
  ];
  // The steps are 210 px apart, starting at y 250. The camera keeps the newest step below the middle of the frame (it starts
  // moving at the second step) and `keep: 2` fades the text of older steps before it scrolls under the title.
  const x = 220, y0 = 250, gap = 210, camY = steps.map((s, i) => [s.at - 0.2, Math.max(360, y0 + i * gap - 110), 0.9]);
  return {
    camera: { x: [[0, 640]], y: [[0, 360], ...camY], z: [[0, 1]] },
    scene: [
      { type: "rect", x: 0, y: 0, w: 1280, h: 118, fill: C.bg, stroke: "none", hud: true, show: [0, end] },
      { type: "text", text: "How the web got here", x: 80, y: 66, size: 40, weight: 800, font: font.display, hud: true, show: [0, end] },
      { type: "timeline", x, y: y0, gap, steps, size: 34, dateSize: 44, textSize: 26, maxWidth: 820, keep: 2, show: [0, end] },
    ],
  };
}
