// Story-to-benefit vertical ad (references/styles.md #11): late-night doomscrolling visualised as a `stream` of 42 cards
// draining away with zero kept, then swapped for one 3-minute discovery stop inside the real app screen.
//   node scripts/motion.mjs examples/story-scroll-swap.mjs --preview
//   node scripts/motion.mjs examples/story-scroll-swap.mjs --lint
export const size = [1080, 1920], theme = "night";
export const narration = {
  text: "Eleven forty at night. Just five minutes before sleep. An hour later, forty-two clips passed by and you cannot recall a single one. The problem is not your phone, it is your feed. Swap five empty minutes for one three-minute discovery stop. End the night with one idea that stays.",
};
export function build(T, kit) {
  const { W, C, font } = kit, end = 1e9;
  const tDrain = T("An hour later"), tProblem = T("The problem"), tSwap = T("Swap five"), tCta = T("End the night");
  const accent = "#C4F558";

  return {
    look: "clean",
    sfx: true,
    scene: [
      { type: "kinetic", text: "\"Just 5 minutes\"\nat 23:40", x: W / 2, y: 310, size: 60, maxWidth: 900, anchor: "middle", font: font.display, plate: { edge: "round", fill: "#F6F4EA" }, color: "#121410", show: [0, tSwap], out: "fade" },

      // 1. Stream of 42 clips draining out of memory into "forgotten" (0 kept).
      { type: "stream", item: "card", itemSize: 64, size: 40, show: [0.2, tSwap], out: "fade",
        places: [
          { id: "feed", x: W / 2, y: 740, w: 840, h: 320, layout: "pile", start: 42, label: [[0, "clips scrolled"], [tProblem, "0 remembered"]], color: [[0, C.red], [tDrain + 1.4, C.red]] },
          { id: "gone", x: W / 2, y: 1150, w: 840, h: 220, layout: "in", label: "forgotten immediately", labelAt: "bottom", color: C.soft },
        ],
        moves: [
          { at: tDrain, from: "feed", to: "gone", n: 42, dur: 2.0 },
        ] },

      // 2. Swap to the real app screen inside a phone frame + feature chip.
      { type: "text", text: "Same 5 minutes. Smarter feed.", x: W / 2, y: 310, size: 54, weight: 800, anchor: "middle", color: C.ink, show: [tSwap, tCta], in: "rise", out: "fade" },
      { id: "app", type: "screen", src: "img/app.png", chrome: "phone", x: 300, y: 390, w: 480, h: 940, show: [tSwap, tCta],
        in: { fx: "rise", dist: 650, dur: 0.8, ease: "outCubic" }, out: "fade",
        shots: [[tSwap, "full"], [tSwap + 1.2, { u: 0.5, v: 0.35, zoom: 1.3 }, 1.0]] },
      { type: "chip", text: "1 stop · 3 minutes", icon: true, fly: "left", at: tSwap + 0.8, x: 990, y: 1120, anchor: "end", size: 40, accent, fill: "#182414", color: "#FFFFFF", show: [tSwap + 0.8, tCta], out: "fade" },

      { type: "caption", look: "follow", y: 1410, size: 52, accent, show: [0, tCta] },

      // 3. Closing CTA.
      { type: "cta", src: "img/app-icon.png", brand: "Fieldnote", button: "Try 1 stop tonight", sub: "First 2 stops free · No ads", x: W / 2, y: 920, accent, buttonColor: "#121410", font: font.display, show: [tCta, end], at: tCta + 0.1 },
    ],
    transitions: [{ at: tSwap, type: "wipe" }, { at: tCta, type: "zoom" }],
  };
}
