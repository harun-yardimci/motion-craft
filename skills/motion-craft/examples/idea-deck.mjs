// Vertical microlearning deck. Edit the cards here. Each voice line is one unique sentence.
// The same list supplies the narration, cut points, position indicator and artwork.
export const size = [1080, 1920], theme = "night";
const cards = [
  { tag: "NOTICE", title: "The perfect\nfirst line", body: "An hour spent looking for it. The page is still blank.",
    voice: "I lost an hour trying to write the perfect first line.", color: "#FFAA80", petals: 13 },
  { tag: "REFRAME", title: "Start in\nthe middle", body: "Which part would you tell a friend about first?",
    voice: "So I started with the part I wanted to tell a friend.", color: "#BEADFF", petals: 6 },
  { tag: "TRY IT", title: "Write one\nrough line", body: "Leave the opening for later. Give yourself something to edit.",
    voice: "Write one rough line now and come back to the opening later.", color: "#CCEE7B", petals: 4 },
];
export const narration = { text: cards.map((c) => c.voice).join(" ") };

export function build(T, { W, safe, font }) {
  const at = cards.map((c, i) => i ? T(c.voice) : 0);
  const ink = "#171724", paper = "#FFF9EC", x = safe.x + 66, width = safe.w - 132, cx = W / 2, cy = safe.y + 337;
  return { bg: ink, look: "clean",
    transitions: at.slice(1).map((time) => ({ type: "slideOver", at: time, dur: 0.5 })),
    scene: cards.flatMap(({ tag, title, body, color, petals }, i) => {
      const start = at[i], next = at[i + 1] ?? T.end, show = [start, at[i + 1] ?? 1e9];
      const box = (x, y, w, h, fill, rx) => ({ type: "rect", x, y, w, h, rx, fill, stroke: "none" });
      const label = (text, x, y, anchor) => ({ type: "text", text, x, y, color, font: font.mono, size: 40, anchor });
      // A rosette built from one ellipse path, printed repeatedly around a common pivot.
      const petal = "M0 -194 A79 161 0 1 1 0 128 A79 161 0 1 1 0 -194Z";
      return [
        box(safe.x, safe.y, safe.w, safe.h, "#262634", 64),
        label(tag, x, safe.y + 85, "start"), label(`${i + 1} / ${cards.length}`, x + width, safe.y + 85, "end"),
        ...Array.from({ length: petals }, (_, j) => {
          const a = 360 * j / petals;
          return { type: "path", d: petal, tx: cx, ty: cy, stroke: ink, width: 7, fill: color,
            rot: [[0, a], [start, a + 75, next - start, "linear"]], sc: [[0, 0.3], [start, 1, 0.6, "outBack"]] };
        }),
        { type: "circle", x: cx, y: cy, r: 43, fill: ink, stroke: "none" },
        { type: "kinetic", text: title, x, y: safe.y + 650, size: 132, font: font.display, leading: 1.03,
          maxWidth: width, maxHeight: 286, color: paper, by: "line", fx: "rise", step: 0.08 },
        { type: "kinetic", text: body, x, y: safe.y + 934, size: 53, font: font.sans, weight: 500, leading: 1.25,
          maxWidth: width - 54, maxHeight: 215, color: paper, by: "line", fx: "fade", step: 0.05, at: start + 0.28 },
        box(x, safe.y + safe.h - 80, width, 10, "#454656", 5),
        box(x, safe.y + safe.h - 80, [[0, 0], [start, width, next - start, "linear"]], 10, color, 5),
      ].map((o) => ({ ...o, show, fade: 0 }));
    }),
  };
}
