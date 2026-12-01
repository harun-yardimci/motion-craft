// App walkthrough: a finger taps, a card grows into the next screen (morph), a sheet rises, tabs change. The screens here are
// drawn with shapes so the example needs no files; in a real walkthrough each screen is a screenshot in a `frame`, and
// `focus` lifts the part the narration talks about (see focus-card.mjs).
//   node scripts/motion.mjs examples/app-walkthrough.mjs --preview
export const size = [1080, 1920], theme = "calm";
export const narration = { text: "Open the app and your week is on one screen. Tap a day, and its card opens into the full plan. Pull up the sheet to add a task. Switch tabs to see what is done." };
export function build(T, kit) {
  const { C, W, font } = kit, [t2, t3, t4] = ["Tap a day", "Pull up", "Switch tabs"].map((s) => T(s)), tm = t2 + 1.5, end = 1e9;   // tm: the tap opens the card
  const PH = { x: 190, y: 330, w: 700, h: 1260 };            // the phone screen
  const screen = (fill, show) => ({ type: "rect", ...PH, rx: 56, fill, stroke: "none", show });
  const title = (text, show, extra = {}) => ({ type: "text", text, x: PH.x + 50, y: PH.y + 110, size: 52, weight: 800, color: C.ink, font: font.display, show, ...extra });
  const day = (i, name, n, show, extra = {}) => [
    { type: "rect", x: PH.x + 40, y: PH.y + 190 + i * 210, w: PH.w - 80, h: 180, rx: 30, fill: i === 1 ? C.teal : "#FFFFFF", stroke: "none", shadow: true, show, ...(extra.card ?? {}) },
    { type: "text", text: name, x: PH.x + 80, y: PH.y + 255 + i * 210, size: 40, weight: 800, color: i === 1 ? "#fff" : C.ink, show, ...(extra.name ?? {}) },
    { type: "text", text: `${n} tasks`, x: PH.x + 80, y: PH.y + 315 + i * 210, size: 28, weight: 600, color: i === 1 ? "#DDF3EF" : C.soft, show },
  ];
  const task = (i, text, done, show) => [
    { type: "circle", x: PH.x + 90, y: PH.y + 480 + i * 110, r: 20, fill: done ? C.teal : "none", stroke: done ? "none" : C.soft, width: 4, show },
    { type: "text", text, x: PH.x + 135, y: PH.y + 482 + i * 110, size: 34, weight: 600, color: done ? C.soft : C.ink, show },
  ];
  // Captions start and end a moment away from the cuts, so they are not carried along by the page transitions.
  const caption = (text, [a, b]) => ({ type: "kinetic", text, x: W / 2, y: 200, anchor: "middle", valign: "middle", size: 60, maxWidth: 900, font: font.display, color: C.ink, show: [a + 0.15, b - 0.15], out: "fade" });
  return {
    // The sheet is confined to the phone's screen (area) and stays partial (settle: false), over the page below.
    transitions: [{ at: tm, type: "morph" }, { at: t3, type: "sheet", settle: false, area: { ...PH, rx: 56 } }, { at: t4, type: "tab" }],
    scene: [
      // the phone body stays through every cut
      { type: "rect", x: PH.x - 22, y: PH.y - 22, w: PH.w + 44, h: PH.h + 44, rx: 76, fill: "#1F2937", stroke: "none", shadow: true, show: [0, end] },
      screen("#F3F4EF", [0, end]),
      // 1 · the week
      title("This week", [0, tm]),
      ...day(0, "Monday", 3, [0, tm]), ...day(1, "Tuesday", 5, [0, tm], { card: { morph: "card" }, name: { morph: "day" } }), ...day(2, "Wednesday", 2, [0, tm]), ...day(3, "Thursday", 4, [0, tm]),
      caption("Your week on one screen", [-0.15, t2]), caption("Tap a day", [t2, tm]),
      { type: "pointer", x: [[0, 900], [t2, 640, 0.8]], y: [[0, 1750], [t2, 840, 0.8]], tap: [t2 + 1.1], size: 150, show: [t2 - 0.2, tm - 0.15], out: "fade" },
      // 2 · the day's plan: the Tuesday card has grown into the header of the next screen
      { type: "rect", x: PH.x, y: PH.y, w: PH.w, h: 380, rx: 56, fill: C.teal, stroke: "none", show: [tm, t4], morph: "card" },
      { type: "text", text: "Tuesday", x: PH.x + 50, y: PH.y + 230, size: 84, weight: 800, color: "#fff", font: font.display, show: [tm, t4], morph: "day" },
      ...task(0, "Write the release notes", true, [t2 + 2.2, t4]), // the rows the sheet will cover leave once it is up
      ...task(1, "Review two pull requests", true, [t2 + 2.35, t3 + 0.45]), ...task(2, "Call the printer", false, [t2 + 2.5, t3 + 0.45]), ...task(3, "Plan Thursday's demo", false, [t2 + 2.65, t3 + 0.45]),
      caption("The card opens into the plan", [tm, t3]),
      // 3 · a sheet rises over the plan, which stays underneath and dims
      { type: "rect", ...PH, rx: 56, fill: "#000000", stroke: "none", opacity: 0.32, fade: 0.3, show: [t3 - 0.2, t4 - 0.15] },
      { type: "rect", x: PH.x, y: PH.y + 520, w: PH.w, h: PH.h - 520, rx: 56, fill: "#FFFFFF", stroke: "none", show: [t3, t4] },
      { type: "rect", x: PH.x + PH.w / 2 - 50, y: PH.y + 548, w: 100, h: 10, rx: 5, fill: "#D1D5DB", stroke: "none", show: [t3, t4] },
      { type: "text", text: "New task", x: PH.x + 50, y: PH.y + 650, size: 48, weight: 800, color: C.ink, font: font.display, show: [t3, t4] },
      { type: "rect", x: PH.x + 50, y: PH.y + 720, w: PH.w - 100, h: 110, rx: 22, fill: "#F3F4EF", stroke: "none", show: [t3, t4] },
      { type: "kinetic", text: "Book the meeting room", x: PH.x + 80, y: PH.y + 775, size: 36, weight: 600, color: C.ink, by: "char", fx: "type", step: 0.05, at: t3 + 0.9, show: [t3 + 0.8, t4] },
      { type: "rect", x: PH.x + 50, y: PH.y + 880, w: PH.w - 100, h: 110, rx: 55, fill: C.teal, stroke: "none", show: [t3, t4] },
      { type: "text", text: "Add", x: PH.x + PH.w / 2, y: PH.y + 936, anchor: "middle", size: 40, weight: 800, color: "#fff", show: [t3, t4] },
      caption("Pull up the sheet", [t3, t4]),
      // 4 · the "done" tab
      screen("#F3F4EF", [t4, end]), title("Done", [t4, end]),
      ...task(-1.6, "Write the release notes", true, [t4 + 0.3, end]), ...task(-0.6, "Review two pull requests", true, [t4 + 0.45, end]),
      { type: "rect", x: PH.x + 60, y: PH.y + PH.h - 150, w: PH.w - 120, h: 100, rx: 50, fill: "#FFFFFF", stroke: "none", shadow: true, show: [t4, end] },
      { type: "text", text: "Week", x: PH.x + 220, y: PH.y + PH.h - 98, anchor: "middle", size: 32, weight: 700, color: C.soft, show: [t4, end] },
      { type: "text", text: "Done", x: PH.x + 480, y: PH.y + PH.h - 98, anchor: "middle", size: 32, weight: 800, color: C.teal, show: [t4, end] },
      { type: "mark", kind: "underline", x: PH.x + 430, y: PH.y + PH.h - 100, w: 100, h: 26, color: C.teal, width: 6, at: t4 + 0.5, show: [t4 + 0.5, end] },
      caption("Switch tabs", [t4, end]),
    ],
  };
}
