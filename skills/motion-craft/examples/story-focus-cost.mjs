// Story-to-benefit vertical ad (references/styles.md #11): a focus gauge builds, one ad notification shatters it, the real
// recovery cost (23 minutes) lands, and the ad-free offline environment resolves the tension.
//   node scripts/motion.mjs examples/story-focus-cost.mjs --preview
//   node scripts/motion.mjs examples/story-focus-cost.mjs --lint
export const size = [1080, 1920], theme = "night";
export const narration = {
  text: "You sat down for two solid hours of study. Twelve minutes in, one ad popped up, and you checked a message for fifteen seconds. Research shows it takes twenty-three minutes to get deep focus back. Two hours at the desk became twenty-two minutes of real learning. Study in an ad-free space that even works in airplane mode.",
};
export function build(T, kit) {
  const { W, C, font } = kit, end = 1e9;
  const tHit = T("Twelve minutes"), tCost = T("Research shows"), tComp = T("Two hours at"), tCta = T("Study in an");
  const accent = "#C4F558";

  return {
    look: "clean",
    sfx: true,
    scene: [
      { type: "kinetic", text: "2 hours at the desk.\n22 minutes of real focus.", x: W / 2, y: 310, size: 54, maxWidth: 900, anchor: "middle", font: font.display, plate: { edge: "round", fill: "#F6F4EA" }, color: "#121410", show: [0, tComp], out: "fade" },

      // 1. Focus gauge climbs, then crashes when the ad/message arrives.
      { type: "gauge", value: [[0, 18], [0.5, 82, Math.max(1.2, tHit - 0.8), "outCubic"], [tHit + 0.5, 12, 0.45, "outCubic"]], min: 0, max: 100, suffix: "%", label: "Deep focus", x: W / 2, y: 840, r: 260, thick: 34,
        bands: [{ to: 30, color: C.red }, { to: 70, color: C.yellow }, { to: 100, color: accent }],
        emph: [{ at: tHit + 0.45, fx: "shake", dur: 0.45 }], show: [0.2, tCost], out: "fade" },
      { type: "chip", text: "Ad + 1 message · 15 sec", icon: "bell-ringing", fly: "down", at: tHit + 0.35, x: W / 2, y: 1170, anchor: "middle", size: 42, fill: "#3B1716", color: "#FFFFFF", accent: C.red, sfx: "impact", show: [tHit + 0.35, tCost], out: "fade" },

      // 2. The hidden cost: 23 minutes to recover deep focus.
      { type: "counter", from: 0, to: 23, count: [tCost + 0.2, tCost + 1.5], suffix: " min", x: W / 2, y: 780, size: 200, color: C.yellow, show: [tCost, tComp], out: "fade" },
      { type: "text", text: "to rebuild deep focus after one interruption", x: W / 2, y: 950, size: 42, weight: 700, anchor: "middle", color: C.soft, show: [tCost + 0.4, tComp], in: "rise", out: "fade" },

      // 3. Before / After comparison: 120 min interrupted vs clean offline focus.
      { type: "compare", x: 90, y: 420, w: 900, h: 780, rx: 32, at: tComp + 1.1, dur: 1.0, dir: "right", accent,
        title: "Same two hours",
        before: { label: "INTERRUPTED", value: "22 min", lines: ["Real learning time", "Ads & notifications"], fill: "#231516", color: "#FFFFFF", valueColor: C.red },
        after: { label: "AIRPLANE MODE", value: "100%", lines: ["Zero ads, zero trackers", "Offline stops ready"], fill: "#182414", color: "#FFFFFF", valueColor: accent },
        show: [tComp, tCta], out: "fade" },

      { type: "caption", look: "follow", y: 1410, size: 52, accent, show: [0, tCta] },

      // 4. CTA close.
      { type: "cta", src: "img/app-icon.png", brand: "Fieldnote", button: "Try ad-free today", sub: "Works offline · Airplane mode ready", x: W / 2, y: 920, accent, buttonColor: "#121410", font: font.display, show: [tCta, end], at: tCta + 0.1 },
    ],
    transitions: [{ at: tCost, type: "fade" }, { at: tComp, type: "wipe" }, { at: tCta, type: "zoom" }],
  };
}
