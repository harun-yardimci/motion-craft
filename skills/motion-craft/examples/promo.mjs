// A vertical promo: a hook line, the real app screen in a phone at an angle with the camera zooming to what is being said,
// feature chips that fly in beside it, and a closing call to action with the app icon. The app is made up
// (assets/src/app.html and app-icon.html); a real promo uses the app's own screenshots and icon, never a drawn interface.
//   node scripts/motion.mjs examples/promo.mjs --preview
export const size = [1080, 1920], theme = "calm";
export const narration = { text: "Your notes are everywhere. Your tasks too. Fieldnote puts today on one screen. Your focus time comes straight from the calendar. Tasks find the notes they need. Fieldnote. Free on iPhone and Android." };
export function build(T, kit) {
  const { C, font } = kit, [t2, t3, t4, t5] = ["Fieldnote puts", "Your focus time", "Tasks find", "Fieldnote."].map((s) => T(s)), end = 1e9;
  const accent = "#1F8A70";
  const chip = (text, y, fly, at, extra = {}) => ({ type: "chip", text, icon: true, x: fly === "right" ? 70 : 1010, anchor: fly === "right" ? "start" : "end", y, size: 40, fly, at, accent, show: [at, t5], out: "fade", ...extra });
  return {
    scene: [
      { type: "particles", kind: "bokeh", n: 10, colors: [accent, "#7FE0C3", "#FFC94A"], show: [0, end], opacity: 0.5 },
      // 1. The hook.
      { type: "kinetic", text: "Your notes are everywhere.", x: 540, y: 700, size: 112, maxWidth: 900, anchor: "middle", fx: "rise", keys: ["everywhere"], accent, font: font.display, show: [0, t2], out: "rise" },
      { type: "kinetic", text: "Your tasks too.", x: 540, y: 1000, size: 80, anchor: "middle", fx: "fade", font: font.display, color: C.soft, at: T("Your tasks"), show: [T("Your tasks"), t2], out: "rise" },
      // 2. The app in a phone: it arrives at an angle, straightens a little, and the camera goes to what each sentence names.
      { type: "text", text: "Today, on one screen", x: 540, y: 290, size: 52, weight: 800, anchor: "middle", show: [t2 + 0.3, t3], in: "rise", out: "fade" },
      { type: "text", text: "Focus time from your calendar", x: 540, y: 290, size: 52, weight: 800, anchor: "middle", show: [t3, t4], in: "rise", out: "fade" },
      { type: "text", text: "Tasks that find their notes", x: 540, y: 290, size: 52, weight: 800, anchor: "middle", show: [t4, t5], in: "rise", out: "fade" },
      { id: "app", type: "screen", src: "img/app.png", chrome: "phone", x: 280, y: 400, w: 520, h: 1125, show: [t2, t5], in: { fx: "rise", dist: 900, dur: 0.9, ease: "outCubic" }, out: "fade",
        angle: { y: [[t2, -24], [t2 + 0.1, -8, 1.6, "outCubic"], [t5 - 1.5, 6, 1.5]], x: [[t2, 10], [t2 + 0.1, 3, 1.6, "outCubic"]] },
        shots: [[t2, "full"],
          // A phone screen is as wide as its regions, so zoom by a centre and a magnification (measured on img/app.png).
          [t3 + 0.2, { u: 0.45, v: 0.34, zoom: 1.35 }, 1.0],
          [t4 + 0.2, { u: 0.45, v: 0.58, zoom: 1.3 }, 1.0]] },
      // Feature chips fly in from the sides and overlap the phone's edges.
      chip("Calendar synced", 1200, "right", t3 + 0.6, { show: [t3 + 0.6, t4 + 0.4] }),
      chip("Works offline", 1380, "left", t3 + 1.2, { fill: accent, color: "#FFFFFF", show: [t3 + 1.2, t4 + 0.4] }),
      chip("Notes link themselves", 760, "right", t4 + 0.6),
      // 3. The call to action.
      { type: "cta", src: "img/app-icon.png", brand: "Fieldnote", button: "Get it free", sub: "iPhone and Android", x: 540, y: 900, accent, font: font.display, show: [t5, end], at: t5 + 0.1 },
    ],
    transitions: [{ at: t5, type: "zoom" }],
  };
}
