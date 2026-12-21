// Visual regression: the SVG digest of the sample scenes at selected moments is compared with the saved digest (test/golden.json).
// The automatic check of the "the drawing of existing elements does not change" rule. After an intentional change: MK_GOLDEN=write npm test
// The digest depends on text metrics: it is valid on the machine (fonts, Chrome) where it was recorded.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { run, timingOf } from "../engine/index.mjs";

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
  ["riddle-duet", [1.7, 3.3, 4.2, 6.5], { style: 2, compat: 1.3, draft: true }],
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
  ["radio-pair", [0.86, 2.66, 4.39, 6.14], { style: 2, compat: 1.3, draft: true }],
  ["relay-star", [0.86, 2.45, 3.87, 5.27], { style: 2, compat: 1.3 }],
  ["alpine-tram", [0.51, 2.2, 4.35, 6.76], { style: 2, compat: 1.3 }],
  ["pocket-bot", [0.12, 0.72, 2.64, 5.22], { style: 2, compat: 1.3 }],
  ["drum-bear", [0.23, 1.74, 3.23, 5.4], { style: 2, compat: 1.3 }],
  ["snow-hello", [1.13, 2.88, 5.05, 6.75], { style: 2, compat: 1.3 }],
  ["beacon-orbit", [0, 2.3, 5.5, 7.9], { style: 2, compat: 1.3 }],
  ["kite-rescue", [0.56, 2.84, 3.42, 6.1], { style: 2, compat: 1.3, draft: true }],
  ["birthday-cut", [0.85, 2.68, 3.88, 5.32], { style: 2, compat: 1.3, draft: true }],
  ["net-point", [0.47, 1.21, 5.68, 6.92], { style: 2, compat: 1.3 }],
  ["algebra-board", [1.84, 4.09, 4.94, 6.15, 6.95, 8.67], { style: 2, compat: 1.3, draft: true }],
  ["fraction-fold", [1.79, 3.9, 4.71, 6.66, 7.65, 8.53], { style: 2, compat: 1.3, draft: true }],
  ["percent-quiz", [2.45, 4.44, 5.18, 5.96, 6.65, 7.53, 9.55, 12.43], { style: 2, compat: 1.3, draft: true }],
  ["line-meeting", [1.56, 4.21, 5.18, 7.51, 8.59, 10.27, 12.39, 14.54], { style: 2, compat: 1.3, draft: true }],
  ["club-chart", [1.89, 4.43, 5.35, 6.79, 7.65, 9.09, 12.38], { style: 2, compat: 1.3, draft: true }],
  ["mean-median", [1.89, 4.38, 5.29, 7.2, 8.18, 9.2, 11.77], { style: 2, compat: 1.3, draft: true }],
  ["bus-count", [1.46, 3.1, 3.82, 4.8, 5.54, 6.13, 7.37, 8.61], { style: 2, compat: 1.3, draft: true }],
  ["seed-story", [1.27, 2.77, 3.47, 4.68, 5.48, 6.35, 8.37, 9.79], { style: 2, compat: 1.3, draft: true }],
  ["pendulum-energy", [0, 1.17, 2.01, 4.54, 6.66, 9.67], { style: 2, compat: 1.3, draft: true }],
  ["fall-speed", [2.89, 3.76, 5.74, 9.12, 10.01, 12.19, 15.34], { style: 2, compat: 1.3, draft: true }],
  ["methane-shape", [2.28, 3.05, 4.63, 8.1, 9.01, 11.8], { style: 2, compat: 1.3, draft: true }],
  ["methane-moles", [1.82, 2.52, 5.06, 8.13, 8.95, 10.32, 12.74], { style: 2, compat: 1.3, draft: true }],
  ["dna-pairs", [2.18, 2.94, 4.01, 5.97, 6.65, 9.44], { style: 2, compat: 1.3, draft: true }],
  ["dna-share", [3.35, 4.29, 5.31, 8.27, 9.12, 10.96, 13.5], { style: 2, compat: 1.3, draft: true }],
  ["cube-net", [0, 2.85, 3.84, 4.84, 5.93, 7.2, 10.2], { style: 2, compat: 1.3, draft: true }],
  ["prism-diagonal", [1.2, 4.45, 7.6, 9.83, 10.6, 12.5, 15.9], { style: 2, compat: 1.3, draft: true }],
  ["two-dates", [0.93, 2.8, 4.7, 7.1, 8.53, 9.81], { style: 2, compat: 1.3, draft: true }],
  ["history-sources", [2.13, 2.88, 4.91, 8.35, 9.24, 11.68, 12.54], { style: 2, compat: 1.3, draft: true }],
  ["century-check", [2.89, 3.76, 6.04, 9.77, 10.71, 12.74, 13.54, 15.07], { style: 2, compat: 1.3, draft: true }],
  ["water-journey", [0.42, 2, 4.12, 6.41, 8.87, 10.56, 12.1], { style: 2, compat: 1.3, draft: true }],
  ["contour-hill", [0.6, 5.8, 8.3, 10.1, 13.3], { style: 2, compat: 1.3, draft: true }],
  ["contour-steps", [1.73, 2.41, 4.59, 7.85, 8.71, 10.95, 11.78, 14.47], { style: 2, compat: 1.3, draft: true }],
  ["voyager-diary", [1.68, 2.35, 3.62, 5.41, 6.06, 7.23, 7.89, 9.57], { style: 2, compat: 1.3, draft: true }],
  ["moon-cycle", [0, 1.75, 2.65, 4.72, 5.78, 6.98, 8.02, 9.63, 10.8], { style: 2, compat: 1.3, draft: true }],
  ["sunlight-time", [2.33, 3.11, 5.55, 9.15, 10.06, 12.09, 12.89, 15.38], { style: 2, compat: 1.3, draft: true }],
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
    try { r = await run({ spec, specPath, name, timing: timingOf({ text: n.text, words: n.words, duration: n.duration, lang, estimateWords: !!draft }), lang, outDir: "out", mode: "signature", frames, ...opt }); }
    catch (e) { if (/Chrome not found/.test(e.message)) return t.skip("Chrome not available"); throw e; }
    if (!write) return assert.deepEqual(r.signatures, saved[key], `${key}: drawing changed (if intentional, run MK_GOLDEN=write npm test)`);
    now[key] = r.signatures;
    // A filtered, skipped or failed run must never replace the complete reference file.
    if (Object.keys(now).length === CASES.length) writeFileSync(golden, JSON.stringify(now, null, 1) + "\n");
  });
}
