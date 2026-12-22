// Visual regression: the SVG digest of the sample scenes at selected moments is compared with the saved digest (test/golden.json).
// The automatic check of the "the drawing of existing elements does not change" rule. After an intentional change: MK_GOLDEN=write npm test
// The digest depends on text metrics: it is valid on the machine (fonts, Chrome) where it was recorded.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { run, timingOf, prepareDialogue } from "../engine/index.mjs";

const golden = fileURLToPath(new URL("./golden.json", import.meta.url)), write = process.env.MK_GOLDEN === "write";
const CASES = [
  ["venus-vertical", [0.2, 1, 2, 3, 4, 5, 6.3, 8, 9.5], { style: 1, compat: 1.1 }], ["venus-vertical", [0.2, 1, 3, 5, 6.3, 8], { style: 2, compat: 1.3 }],
  ["locked-pin", [0.3, 1, 3, 5], { style: 1, compat: 1.1 }], ["locked-pin", [1, 3, 5], { style: 2, compat: 1.3 }],
  ["showcase", [0.5, 1, 2, 3, 4.7, 6, 8, 10.2, 11, 12, 14, 16, 18, 20, 22, 24], { style: 2, compat: 1.2 }], ["showcase", [1, 4.7, 10.2, 16, 20], { style: 2, compat: 1.3, theme: "neon" }],
  ["short-video", [0.9, 1.6, 2.6, 4.2, 5.2, 6.5], { style: 2, compat: 1.3 }], ["focus-card", [0.5, 1.5, 2.5, 4, 5.5, 7, 9, 11], { style: 2, compat: 1.3 }],
  ["intro", [1, 2.6, 3.2, 5, 7.2, 7.6, 9, 10.8], { style: 2, compat: 1.3 }], ["quote-card", [1.2, 2.4, 3.1, 6], { style: 2, compat: 1.3 }],
  ["data-story", [1, 2.6, 5.4, 8.4, 12.4], { style: 2, compat: 1.3 }], ["app-walkthrough", [1.5, 4.1, 4.45, 5.6, 6.05, 7.6, 8.3, 9.9], { style: 2, compat: 1.3 }],
  ["math-equation", [2, 5.6, 7.2, 8.5, 10.9, 11.5, 13, 19], { style: 2, compat: 1.3 }], ["math-tangent", [1.2, 3.5, 5.5, 8.5, 10, 14.5], { style: 2, compat: 1.3 }], ["math-geometry", [1.2, 2.6, 5, 8.6, 10.5, 12.5], { style: 2, compat: 1.3 }],
  ["price-ticker", [2, 4.6, 5, 10.2, 15], { style: 2, compat: 1.3 }],
  ["mascot", [0.6, 2.5, 4.1, 7, 11.6, 12.4, 14.3, 16], { style: 2, compat: 1.3, draft: true }], ["compare", [1, 4.9, 6, 8.5], { style: 2, compat: 1.3, draft: true }],
  ["timeline", [3.5, 7.2, 10, 16.5, 21.5], { style: 2, compat: 1.3, draft: true }], ["promo", [1.2, 4.6, 7.4, 9.8, 10.68, 11.4, 13.4], { style: 2, compat: 1.3, draft: true }],
  ["top-three", [2.8, 7, 10.5, 13.5], { style: 2, compat: 1.3, draft: true }], ["last-supper", [3, 9, 16, 21.5, 33, 41, 55, 57], { style: 2, compat: 1.3, draft: true }],
  ["how-dns-works", [2.6, 5.3, 7.4, 10.2, 13.6, 16.6, 19.2, 21.8], { style: 2, compat: 1.3, draft: true }],
  ["population-race", [0.3, 1, 4.5, 9.4, 12.5, 19], { style: 2, compat: 1.3, draft: true }],
  ["code-morph", [1.5, 5, 7.9, 11.5, 13], { style: 2, compat: 1.3, draft: true }],
  ["terminal", [0.8, 4, 5.5, 7.5, 11, 13], { style: 2, compat: 1.3, draft: true }],
  ["electricity-mix", [1.2, 3, 6.5, 9, 12.5, 15, 18], { style: 2, compat: 1.3, draft: true }], ["signup-funnel", [1, 3, 6, 9], { style: 2, compat: 1.3, draft: true }],
  ["mascot-kinds", [0.6, 2.4, 3.9, 5.8], { style: 2, compat: 1.3, draft: true }],
  ["word-swap", [1.5, 2.05, 2.2, 3.4, 5], { style: 2, compat: 1.3, draft: true }],
  ["exploded-screen", [1, 2.6, 3.2, 8, 14.5, 17, 19.5], { style: 2, compat: 1.3, draft: true }],
  ["inbox-doormat", [0.6, 1.4, 1.9, 5.2, 7.7, 9.9, 12.6, 17.4], { style: 2, compat: 1.3, draft: true }],
  ["prime-gates", [0.6, 2.5, 5.6, 8.3, 10, 12, 15.5, 16.5], { style: 2, compat: 1.3, draft: true }],
  ["venus-xray", [2, 7.9, 10.5, 11.6, 12.8, 14.5], { style: 2, compat: 1.3, draft: true }],
  ["owl-magnet", [0.5, 1.2, 2.6, 3.2, 5.8, 6.9, 8.6, 10.6], { style: 2, compat: 1.3, draft: true }], ["venus-storybook", [1, 2, 3.8, 5.8, 6.4, 8.9], { style: 2, compat: 1.3, draft: true }],
  ["log-marks", [2, 4.3, 6.5, 11, 13.5], { style: 2, compat: 1.3, draft: true }],
  ["screen-recording", [1.5, 4.2, 6.2, 8.4, 10, 11.5], { style: 2, compat: 1.3 }],
  ["screen-tour", [0.3, 1.6, 2.5, 4.6, 6, 8.5, 10, 12.4, 14.6, 19.2], { style: 2, compat: 1.3 }],
  ["morph", [1, 1.7, 1.83, 2, 3.5, 4.7, 4.85, 6.7, 6.9, 9.85, 10.5, 12.3, 13.5, 15], { style: 2, compat: 1.3 }],
  ["paper-note", [0.5, 1.4, 3, 3.9, 4.6, 6.5], { style: 2, compat: 1.3 }],
  ["spacetime-solar", [1.5, 5.5, 12.5, 16, 19, 22, 28, 32.5, 38.5], { style: 2, compat: 1.3, draft: true }],
  ["flight-shelf", [1, 4, 6.5, 9.5, 10.6, 12.3, 14.6, 16.3], { style: 2, compat: 1.3, draft: true }],
  ["anime-signal", [0.85, 2.4, 3.28, 4.88], { style: 2, compat: 1.3, draft: true }],
  ["retro-strut", [0.53, 2.34, 2.9, 4.1], { style: 2, compat: 1.3 }],
  ["manga-page", [0.53, 2.34, 3.28, 4.88], { style: 2, compat: 1.3, draft: true }],
  ["idea-deck", [1.6, 3.48, 5.3, 8.8], { style: 2, compat: 1.3, draft: true }],
  ["riddle-duet", [1.65, 3.12, 3.89, 5.72], { style: 2, compat: 1.3, draft: true }],
  ["shadow-wing", [1.5, 2.8, 4.62, 6.7], { style: 2, compat: 1.3, draft: true }],
  ["pixel-garden", [1.5, 2.08, 4.62, 7.8], { style: 2, compat: 1.3 }],
  ["match-puzzle", [1.5, 4.34, 4.62, 6.7], { style: 2, compat: 1.3 }],
  ["studio-duet", [0.85, 2.4, 3.6, 5.6], { style: 2, compat: 1.3, draft: true }],
  ["street-ollie", [0.85, 1.44, 1.93, 4.12], { style: 2, compat: 1.3 }],
  ["reef-eight", [0, 0.65, 1.9, 3.3], { style: 2, compat: 1.3 }],
  ["whiteboard-bridge", [2.6, 4.9, 7.4, 8.8], { style: 2, compat: 1.3, draft: true }],
  ["clay-bloom", [0.85, 2.65, 3.55, 5.62], { style: 2, compat: 1.3 }],
  ["lens-assembly", [0.85, 2.65, 3.55, 5.62], { style: 2, compat: 1.3 }],
  ["park-walk", [0.31, 1.2, 2.2, 3.76], { style: 2, compat: 1.3 }],
  ["night-run", [0.18, 0.41, 2.2, 3.76], { style: 2, compat: 1.3 }],
  ["radio-pair", [0.89, 2.61, 4.09, 5.92], { style: 2, compat: 1.3, draft: true }],
  ["relay-star", [0.86, 2.45, 3.87, 5.27], { style: 2, compat: 1.3 }],
  ["alpine-tram", [0.51, 2.2, 4.35, 6.76], { style: 2, compat: 1.3 }],
  ["pocket-bot", [0.12, 0.72, 2.64, 5.22], { style: 2, compat: 1.3 }],
  ["drum-bear", [0.23, 1.74, 3.23, 5.4], { style: 2, compat: 1.3 }],
  ["snow-hello", [1.13, 2.88, 5.05, 6.75], { style: 2, compat: 1.3 }],
  ["beacon-orbit", [0, 2.3, 5.5, 7.9], { style: 2, compat: 1.3 }],
  ["kite-rescue", [0.54, 2.72, 3.34, 6.22], { style: 2, compat: 1.3, draft: true }],
  ["birthday-cut", [0.81, 2.26, 3.26, 4.78], { style: 2, compat: 1.3, draft: true }],
  ["net-point", [0.47, 1.21, 5.68, 6.92], { style: 2, compat: 1.3 }],
  ["algebra-board", [1.65, 3.81, 4.67, 5.95, 6.74, 8.35], { style: 2, compat: 1.3, draft: true }],
  ["fraction-fold", [1.69, 4.11, 5.02, 7.05, 8.12, 9.12], { style: 2, compat: 1.3, draft: true }],
  ["percent-quiz", [2.74, 4.51, 5.1, 5.73, 6.39, 7.33, 9.71, 12.76], { style: 2, compat: 1.3, draft: true }],
  ["line-meeting", [1.65, 5.03, 6.19, 8.61, 9.78, 11.77, 14.22, 16.23], { style: 2, compat: 1.3, draft: true }],
  ["club-chart", [1.75, 3.79, 4.63, 6.21, 7.12, 8.56, 11.57], { style: 2, compat: 1.3, draft: true }],
  ["mean-median", [2.17, 5.34, 6.41, 8.32, 9.26, 10.18, 13.42], { style: 2, compat: 1.3, draft: true }],
  ["bus-count", [1.56, 3.36, 4.15, 5.19, 5.99, 6.64, 7.99, 9.63], { style: 2, compat: 1.3, draft: true }],
  ["seed-story", [1.13, 2.64, 3.34, 4.51, 5.41, 6.51, 9.04, 10.27], { style: 2, compat: 1.3, draft: true }],
  ["pendulum-energy", [0, 1.27, 2.18, 4.31, 7.02, 9.85], { style: 2, compat: 1.3, draft: true }],
  ["fall-speed", [2.38, 3.26, 5.66, 9.27, 10.25, 12.82, 16.7], { style: 2, compat: 1.3, draft: true }],
  ["methane-shape", [2.28, 3.02, 4.48, 7.52, 8.47, 12.01], { style: 2, compat: 1.3, draft: true }],
  ["methane-moles", [2.78, 3.72, 6.78, 10.2, 11.11, 12.64, 15.14], { style: 2, compat: 1.3, draft: true }],
  ["dna-pairs", [2.43, 3.27, 4.45, 6.39, 7.07, 9.91], { style: 2, compat: 1.3, draft: true }],
  ["dna-share", [4.81, 6.18, 7.67, 10.95, 11.89, 14.02, 16.46], { style: 2, compat: 1.3, draft: true }],
  ["cube-net", [0, 3.44, 4.51, 5.6, 6.89, 8.37, 11.73], { style: 2, compat: 1.3, draft: true }],
  ["prism-diagonal", [0.88, 3.47, 7.17, 9.96, 10.74, 12.68, 16.68], { style: 2, compat: 1.3, draft: true }],
  ["two-dates", [0.84, 2.5, 4.99, 8.42, 10.03, 11.34], { style: 2, compat: 1.3, draft: true }],
  ["history-sources", [1.57, 2.28, 4.56, 8.66, 9.58, 11.58, 12.36], { style: 2, compat: 1.3, draft: true }],
  ["century-check", [3.49, 4.48, 6.89, 11.01, 12.03, 14.13, 14.98, 16.64], { style: 2, compat: 1.3, draft: true }],
  ["water-journey", [0.45, 2.13, 4.5, 7.48, 10.08, 11.98, 13.87], { style: 2, compat: 1.3, draft: true }],
  ["contour-hill", [0.5, 5.14, 7.26, 8.72, 12.42], { style: 2, compat: 1.3, draft: true }],
  ["contour-steps", [1.27, 2, 4.82, 8.41, 9.22, 11.03, 11.79, 14.52], { style: 2, compat: 1.3, draft: true }],
  ["voyager-diary", [1.33, 1.86, 2.86, 4.49, 5.26, 6.85, 7.59, 9.23], { style: 2, compat: 1.3, draft: true }],
  ["moon-cycle", [0, 1.87, 2.81, 4.81, 5.89, 7.45, 8.76, 10.55, 11.86], { style: 2, compat: 1.3, draft: true }],
  ["sunlight-time", [2.43, 3.34, 6.43, 10.56, 11.62, 14.07, 14.87, 16.84], { style: 2, compat: 1.3, draft: true }],
  ["anime-breeze", [0.4, 1.92, 3.1, 4.8], { style: 2, compat: 1.3, draft: true }],
  ["pepper-pop", [0.5, 1.92, 2.35, 4], { style: 2, compat: 1.3, draft: true }],
  ["steel-cradle", [0, 0.5, 1, 3], { style: 2, compat: 1.3, draft: true }],
  ["noir-crossing", [0.5, 2, 3.27, 3.32, 3.9, 5.6], { style: 2, compat: 1.3, draft: true }],
  ["square-proof", [1.91, 4.01, 7.32, 9.42, 13.4], { style: 2, compat: 1.3, draft: true }],
  ["wave-lab", [0.22, 3.38, 5.24, 6.33, 10.41], { style: 2, compat: 1.3, draft: true }],
  ["fraction-quest", [0.93, 4.74, 7.09, 8.83, 10.98], { style: 2, compat: 1.3, draft: true }],
  ["volume-stack", [0.23, 1.13, 5.02, 7.95, 11.04], { style: 2, compat: 1.3, draft: true }],
  ["bubble-school", [0.5, 2.4, 4.9, 7.4], { style: 2, compat: 1.3 }],
  ["forest-echo", [0.7, 2.4, 3.95, 4.3, 6.9], { style: 2, compat: 1.3 }],
  ["orbit-roll-call", [0.2, 1, 2.1, 4.6, 6.4], { style: 2, compat: 1.3 }],
  ["rain-check", [0.14, 2.3, 3.8, 5.5], { style: 2, compat: 1.3 }],
  ["harbor-light", [0.8, 3.1, 5.2, 8.5, 9.5, 11.4], { style: 2, compat: 1.3 }],
  ["first-beat", [0.6, 3.7, 6.8, 11.4, 13.9], { style: 2, compat: 1.3 }],
  ["shadow-lab", [1, 3, 5.2, 7.6, 14.3], { style: 2, compat: 1.3 }],
  ["midnight-spin", [3.7, 6, 9, 11, 16, 19.5], { style: 2, compat: 1.3 }],
  ["balance-box", [3, 7.9, 9.5, 11, 14.3, 16.7], { style: 2, compat: 1.3 }],
  ["garden-border", [2.2, 5, 7, 12, 14, 18.5, 20.6], { style: 2, compat: 1.3 }],
  ["firefly-trail", [1, 2.6, 5.1, 7.3, 10.1, 12.2], { style: 2, compat: 1.3 }],
  ["cargo-chirp", [0.7, 3, 5.4, 6.8, 8.2, 10.6, 12.8], { style: 2, compat: 1.3 }],
  ["magnet-turn", [1.3, 3.6, 5.6, 8.6, 10, 12.4, 13.2], { style: 2, compat: 1.3 }],
  ["seed-window", [1.2, 3.6, 6.2, 8.3, 10.1, 12.4], { style: 2, compat: 1.3 }],
  ["hidden-cubes", [1.3, 4, 7.5, 9.1, 12, 15.5, 17.2], { style: 2, compat: 1.3 }],
  ["token-odds", [2, 5, 7, 9.7, 12, 14, 17.9], { style: 2, compat: 1.3 }],
  ["moon-mail", [1, 2.61, 3.48, 6.78, 9.75, 14.16], { style: 2, compat: 1.3 }],
  ["park-pass", [0.63, 2.06, 5.38, 6.36, 7.32, 10.5], { style: 2, compat: 1.3 }],
  ["coast-cart", [1, 3.66, 5.4, 6.92, 12.56, 15.1], { style: 2, compat: 1.3 }],
  ["pitch-pals", [1.5, 3.08, 4.28, 6.34, 10.87, 15.7], { style: 2, compat: 1.3 }],
  ["island-steps", [0.48, 5, 7.7, 9.24, 12.75, 14.8, 16.47], { style: 2, compat: 1.3 }],
  ["relay-clock", [1, 5.36, 6.6, 7.1, 9.8, 12.47, 16.46], { style: 2, compat: 1.3 }],
  ["creature-casting", [0.5, 1.5], { style: 2, compat: 1.3 }],
];
const saved = existsSync(golden) ? JSON.parse(readFileSync(golden, "utf8")) : {}, now = {};

// The record holds this repository's reference machine (macOS fonts). Elsewhere, such as CI on Linux, the same scenes are
// still rendered and linted by the workflow, but the hashes are not compared unless MK_VISUAL=1.
const skipHere = process.env.CI && process.env.MK_VISUAL !== "1";
// Each case launches Chrome. Keep the timeout local to that case as the gallery grows.
for (const [name, frames, { draft, ...opt }] of CASES) {
  const key = `${name} · style ${opt.style} · compat ${opt.compat}${opt.theme ? ` · ${opt.theme}` : ""}`;
  test(`visual: ${key}`, { timeout: 180000, skip: skipHere ? "reference record is for macOS fonts (set MK_VISUAL=1 to compare)" : false }, async (t) => {
    // Draft scenes use the CLI's estimated word times for T.w, talk and sync.
    const specPath = fileURLToPath(new URL(`../../examples/${name}.mjs`, import.meta.url)), spec = await import(pathToFileURL(specPath)), n = spec.narration ?? {}, lang = n.lang ?? spec.lang ?? "en";
    let r;
    const timing = spec.dialogue ? (await prepareDialogue(spec.dialogue, {lang})).timing :
      timingOf({ text: n.text, words: n.words, duration: n.duration, lang, estimateWords: !!draft });
    try { r = await run({ spec, specPath, name, timing, lang, outDir: "out", mode: "signature", frames, ...opt }); }
    catch (e) { if (/Chrome not found/.test(e.message)) return t.skip("Chrome not available"); throw e; }
    if (!write) return assert.deepEqual(r.signatures, saved[key], `${key}: drawing changed (if intentional, run MK_GOLDEN=write npm test)`);
    now[key] = r.signatures;
    // A filtered, skipped or failed run must never replace the complete reference file.
    if (Object.keys(now).length === CASES.length) writeFileSync(golden, JSON.stringify(now, null, 1) + "\n");
  });
}
