// Marked phrases: in a log and in a settings file only the words that matter get a colored band (red for the failure, green for
// the rescue). The log is an invented example.
//   node scripts/motion.mjs examples/log-marks.mjs --preview
export const theme = "technical";
export const narration = { text: "At two in the morning the main database stopped answering. Nobody woke up, because the copy took over four seconds later. It takes one setting: name a second database, and switch to it when the first one fails." };
export function build(T, kit) {
  const { W, C } = kit, end = 1e9, set = T("It takes one setting");
  return {
    scene: [
      { type: "text", text: "Nobody woke up", x: W / 2, y: 76, size: 40, weight: 800, anchor: "middle", show: [0, end], in: "rise" },
      { type: "terminal", x: 140, y: 150, w: 1000, rows: 8, size: 25, title: "example log", cursor: false, show: [0, set], out: "fade",
        lines: [{ cmd: "tail -f app.log", at: 0.2, cps: 30, step: 0.1, out: ["02:14:07 GET /orders 200"] }, { at: T.w("stopped"), out: ["02:14:09 db-main: connection refused"] }, { at: T.w("copy"), out: ["02:14:13 switched to db-copy", "02:14:13 GET /orders 200"] }],
        marks: [{ text: "connection refused", color: "red", at: T.w("answering") }, { text: "switched to db-copy", color: "green", at: T.w("took") }] },
      { type: "code", lang: "json", x: 300, y: 190, w: 680, size: 28, title: "settings.json", show: [set, end], in: "rise",
        code: [[set, '{\n  "database": "db-main"\n}'], [T.w("second"), '{\n  "database": "db-main",\n  "fallback": "db-copy",\n  "switchAfter": "4s"\n}']],
        marks: [{ text: '"fallback": "db-copy"', color: "green" }, { text: '"switchAfter": "4s"', color: C.yellow, at: T.w("switch") }] },
    ],
  };
}
