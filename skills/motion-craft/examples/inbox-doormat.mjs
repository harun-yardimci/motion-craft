// A vertical short built on one metaphor (references/storytelling.md): the inbox is a doormat. It opens with the proof (48
// emails cleared), rewinds, then explains. One `stream` runs through the whole video, so the same 48 envelopes come back in
// every sentence and the numbers always add up; red means a problem, green means done. Captions: look "select".
//   node scripts/motion.mjs examples/inbox-doormat.mjs --preview
export const size = [1080, 1920], theme = "night";
export const narration = { text: "Forty-eight emails, cleared in seconds. Here is the trick. Your inbox is a doormat. Mail lands on it, but it should never live there. Six need a reply, so they go on your desk. The other forty-two go to the archive. Nothing is deleted. So tomorrow, keep the mat clear." };
export function build(T, kit) {
  const { W, C } = kit, end = 1e9, cleared = T.w("cleared"), trick = T("Here is the trick"), mat = T.w("doormat"), six = T("Six need"), rest = T("The other forty-two");
  const fringe = Array.from({ length: 21 }, (_, i) => `M106,${590 + i * 20} h-30 M974,${590 + i * 20} h30`).join(" ");
  return {
    look: "clean",
    scene: [
      // The mat: its fringe and its word arrive when the voice says "doormat"; the pile hides the word until the mail is gone.
      { type: "path", d: fringe, stroke: C.soft, width: 5, show: [mat, end], in: "fade" },
      { type: "text", text: "WELCOME", x: W / 2, y: 790, size: 120, weight: 800, tracking: 14, anchor: "middle", color: C.soft, opacity: 0.55, show: [mat, end], in: "fade" },
      { type: "caption", look: "select", y: 330, size: 84, keys: ["cleared", "doormat", "never", "reply", "archive", "nothing", "clear"], accent: C.teal, show: [0, end] },
      { type: "stream", item: "mail", itemSize: 78, size: 40, show: [0, end],
        places: [
          { id: "inbox", x: W / 2, y: 790, w: 860, h: 440, layout: "pile", start: 48, label: [[0, "inbox"], [mat, "on the doormat"]], color: [[0, C.red], [cleared + 1.5, C.green], [trick + 0.6, C.red], [rest + 2, C.green]] },
          { id: "desk", x: 290, y: 1230, w: 360, h: 260, layout: "grid", label: "to answer", labelAt: "bottom" },
          { id: "archive", x: 730, y: 1230, w: 480, h: 260, layout: "grid", label: "archived", labelAt: "bottom" },
        ],
        moves: [
          { at: cleared, from: "inbox", to: "archive", dur: 1.5 },
          { at: trick, from: "archive", to: "inbox", dur: 1.2 },   // the rewind: back to the problem
          { at: six + 0.3, from: "inbox", to: "desk", n: 6, dur: 1.4 },
          { at: rest, from: "inbox", to: "archive", dur: 2 },
        ] },
    ],
  };
}
