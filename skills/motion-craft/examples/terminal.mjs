// A terminal session: a project is created, installed and started. Each command is typed at the prompt, a spinner runs while
// it works, its output follows line by line, and the window scrolls once it is full.
//   node scripts/motion.mjs examples/terminal.mjs --preview
export const theme = "calm";
export const narration = { text: "Start a new project with one command. Install its packages; this takes a few seconds. Run the tests to check that everything works. Then start the server, and open it in your browser." };
export function build(T, kit) {
  const { W } = kit, end = 1e9, [t1, t2, t3, t4] = ["Start a new", "Install its", "Run the tests", "Then start"].map((s) => T(s));
  return {
    scene: [
      { type: "text", text: "From zero to running", x: W / 2, y: 70, size: 34, weight: 800, anchor: "middle", show: [0, end], in: "rise" },
      { type: "terminal", show: [0.2, end], in: "rise", title: "~/projects", y: 130, rows: 13, size: 22, w: 900,
        lines: [
          { cmd: "npm create app@latest notes", at: t1 + 0.6, out: ["✓ Project created in ./notes"] },
          { cmd: "cd notes && npm install", at: t2 + 0.2, spin: { text: "Installing packages", dur: 2.2, done: "✓ added 214 packages in 2s" } },
          { cmd: "npm test", at: t3 + 0.2, out: ["", " PASS  src/notes.test.js", "   ✓ creates a note (4 ms)", "   ✓ deletes a note (2 ms)", "", "Tests: 2 passed, 2 total"] },
          { cmd: "npm run dev", at: t4 + 0.3, out: ["", "  ready in 312 ms", "", { text: "  ➜  Local:   http://localhost:5173/", color: "#78C2FF" }] },
        ] },
    ],
  };
}
