// Storyboard panels, camera words and the per-element clock (holdFps).
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { cameraMove, panelsOf, run } from "../engine/index.mjs";

const cue = (text, start, end) => ({ text, start, end });
const go = async (spec, mode, more = {}) => {
  try { return await run({ spec, specPath: import.meta.filename, name: "t", timing: { duration: 4, cues: [] }, lang: "en", outDir: mkdtempSync(join(tmpdir(), "mk-board-")), mode, compat: 1.3, tail: 0, ...more }); }
  catch (e) { if (/Chrome not found/.test(e.message)) return null; throw e; }
};

test("panelsOf: transitions and hard camera cuts open shots, sentences open panels", () => {
  const timing = { duration: 12, cues: [cue("One.", 0, 3), cue("Two.", 3, 6.1), cue("Three.", 6.1, 9), cue("Four.", 9, 12)] };
  const p = panelsOf({ timing, total: 12, transitions: [{ at: 6, type: "whip", dur: 0.4 }], camera: { z: [[0, 1], [9, 2, 0], [10, 3, 1]] } });
  assert.deepEqual(p.map((x) => [x.label, x.start, x.enter, x.text]), [["1a", 0, "start", "One."], ["1b", 3, null, "Two."], ["2", 6, "whip", "Three."], ["3", 9, "cut", "Four."]]);
  for (const x of p) assert.ok(x.at > x.start && x.at < x.end);
  assert.ok(p[1].at < 5.8 && p[2].at > 6.2, "the drawn moment is outside the transition");
});

test("panelsOf: a long stretch is divided, a static orbit is not a cut, every sentence appears once", () => {
  const p = panelsOf({ timing: { duration: 14, cues: [] }, total: 14, scene: [{ type: "model", orbit: { target: [0, 1, 0], azimuth: [[0, 5], [7, 5, 0]] } }] });
  assert.deepEqual(p.map((x) => x.label), ["1a", "1b", "1c"]); assert.equal(p[2].end, 14); assert.equal(p[0].text, "");
  const cues = Array.from({ length: 9 }, (_, i) => cue(`S${i}.`, i * 1.1, (i + 1) * 1.1));
  const text = panelsOf({ timing: { duration: 9.9, cues }, total: 11.4, transitions: [{ at: 2.5 }, { at: 5.2 }] }).filter((x) => !x.continued).map((x) => x.text).join(" ");
  assert.equal(text, cues.map((c) => c.text).join(" "));
});

test("cameraMove: names the move, ignores a tiny one", () => {
  const v = (x, y, z) => ({ x, y, z }), S = [1280, 720];
  assert.equal(cameraMove(null, null, S), ""); assert.equal(cameraMove(v(640, 360, 1), v(645, 360, 1.01), S), "");
  assert.equal(cameraMove(v(640, 360, 1), v(900, 200, 1.5), S), "push in 1.00→1.50×, pan right, pan up"); assert.equal(cameraMove(v(640, 360, 2), v(640, 360, 1), S), "pull out 2.00→1.00×");
});

test("storyboard mode writes the board and returns its panels", { timeout: 120000 }, async (t) => {
  const spec = { build: () => ({ scene: [{ type: "circle", x: 640, y: 360, r: 90, fill: "#c00" }], camera: { z: [[0, 1], [0, 1.5, 4, "linear"]] } }) };
  const r = await go(spec, "storyboard", { timing: { duration: 4, cues: [cue("A <b> & c.", 0, 2), cue("End.", 2, 4)] } }); if (!r) return t.skip("Chrome not available");
  assert.ok(existsSync(r.storyboard)); assert.equal(r.panels.length, 2); assert.match(r.panels[0].move, /push in/); assert.equal(r.panels[0].img, undefined);
});

test("holdFps: a drawing steps on a shared clock, the camera stays smooth, a bad rate is an error", { timeout: 120000 }, async (t) => {
  const at = [1, 1.1, 1.26], dot = { type: "circle", x: 0, y: 360, r: 40, fade: 0, dyn: "return { tx: 100 * t }" };
  const sig = async (o, camera) => (await go({ build: () => ({ scene: [].concat(o), camera }) }, "signature", { frames: at }))?.signatures;
  const held = await sig({ ...dot, holdFps: 4 }); if (!held) return t.skip("Chrome not available");
  assert.equal(held[1], held[1.1]); assert.notEqual(held[1.1], held[1.26]);
  const free = await sig(dot); assert.notEqual(free[1], free[1.1]);
  // Two parts that start at different times change on the same frames.
  const pair = await sig([{ ...dot, holdFps: 4 }, { ...dot, y: 100, show: [0.9, 9], holdFps: 4 }]); assert.equal(pair[1], pair[1.1]);
  const cam = await sig({ ...dot, holdFps: 4 }, { x: [[0, 640], [0, 900, 4, "linear"]] }); assert.notEqual(cam[1], cam[1.1]);
  await assert.rejects(sig({ ...dot, holdFps: 0 }), /holdFps/);
});
