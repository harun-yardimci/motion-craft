// Story elements (mascot, compare, timeline, cta, feature chip): the catalog matches the engine, and the behaviour that a
// contact sheet cannot prove frame by frame: the mouth follows the word times, blinks, unknown names fail at load.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { run, timingOf, catalog } from "../engine/index.mjs";

const toons = readFileSync(new URL("../engine/toons.js", import.meta.url), "utf8");
const engine = readFileSync(new URL("../engine/elements.js", import.meta.url), "utf8") + toons;
const specPath = fileURLToPath(new URL("../../examples/story-test.mjs", import.meta.url));   // only for resolving relative paths; not read

test("catalog: story elements, mascot kinds and poses are the ones the engine draws", () => {
  for (const n of ["mascot", "compare", "timeline", "cta"]) assert.ok(catalog["elements (type)"].includes(n), n);
  for (const k of catalog["mascot (mascot.kind)"]) assert.match(engine, new RegExp(`MASCOTS\\.${k} = \\{`), `kind ${k}`);
  assert.ok(catalog["elements (type)"].includes("panel"));
  assert.deepEqual(catalog["cartoon joints (mascot.rig)"], JSON.parse(toons.match(/const JOINTS = (\[.*?\])/)[1]));
  assert.deepEqual(catalog["comic panel (panel.effect)"], JSON.parse(toons.match(/const EFFECTS = (\[.*?\])/)[1]));
  const poses = engine.slice(engine.indexOf("const POSES = {"), engine.indexOf("};", engine.indexOf("const POSES = {")));
  const drawn = [...poses.matchAll(/^\s+(\w+): \{/gm)].map((m) => m[1]);
  assert.deepEqual([...catalog["mascot pose (mascot.pose)"]].sort(), drawn.sort());
});

// Signature of a one-element scene at the given moments (an SVG digest; equal digests = identical drawing).
async function sig(scene, frames, narration = "Hello there, little sprout.") {
  const words = [["Hello", 1, 1.4], ["there,", 1.5, 1.9], ["little", 2.6, 3.0], ["sprout.", 3.1, 3.6]];
  const timing = timingOf({ text: narration, words, lang: "en" });
  try { return (await run({ spec: { build: () => ({ scene }) }, specPath, name: "story-test", timing, lang: "en", outDir: "out", mode: "signature", frames, style: 2, compat: 1.3 })).signatures; }
  catch (e) { if (/Chrome not found/.test(e.message)) return null; throw e; }
}

test("mascot: the mouth moves inside spoken words only; unknown names fail at load", { timeout: 120000 }, async (t) => {
  const base = { type: "mascot", x: 640, y: 680, size: 400, show: [0, 1e9], blink: false, breathe: false };
  // 1.1 is mid-syllable in "Hello", 2.2 is the pause after "there,": with talk the two differ from a silent mascot only inside the word.
  const talking = await sig([{ ...base, talk: true }], [1.1, 2.2]); if (!talking) return t.skip("Chrome not available");
  const silent = await sig([{ ...base }], [1.1, 2.2]);
  assert.notEqual(talking["1.1"], silent["1.1"], "mouth should be open inside a word");
  assert.equal(talking["2.2"], silent["2.2"], "mouth should be closed between words");
  // A pose change is drawn differently from the pose before it.
  const posed = await sig([{ ...base, pose: [[0, "idle"], [1, "celebrate"]] }], [0.5, 2.5]);
  assert.notEqual(posed["0.5"], posed["2.5"]);
  await assert.rejects(sig([{ ...base, pose: "dance" }], [1]), /unknown mascot pose: "dance"/);
  await assert.rejects(sig([{ ...base, kind: "robot" }], [1]), /unknown mascot kind: "robot"/);
});

test("compare, timeline, chip: the divider reveals the second panel; steps arrive on time; a plain chip is unchanged", { timeout: 120000 }, async (t) => {
  const cmp = await sig([{ type: "compare", at: 1, dur: 0.5, before: { label: "Before", value: "4 min" }, after: { label: "After", value: "52 s" }, show: [0, 1e9] }], [0.8, 0.95, 2]);
  if (!cmp) return t.skip("Chrome not available");
  assert.equal(cmp["0.8"], cmp["0.95"], "the panel has settled and nothing moves before the sweep");
  assert.notEqual(cmp["0.95"], cmp["2"]);
  const tl = await sig([{ type: "timeline", steps: [{ date: "1989", title: "A" }, { date: "1993", title: "B" }], at: [1, 3], show: [0, 1e9] }], [0.5, 2, 2.9, 3.6]);
  assert.notEqual(tl["0.5"], tl["2"], "first step has arrived");
  assert.notEqual(tl["2.9"], tl["3.6"], "second step has arrived");
  // A chip with none of the new fields draws exactly like the chip before 2.4 (same digest as with fly: undefined).
  const plain = await sig([{ type: "chip", text: "Plain", x: 100, y: 100, show: [0, 1e9] }], [1]);
  const plain2 = await sig([{ type: "chip", text: "Plain", x: 100, y: 100, fly: undefined, show: [0, 1e9] }], [1]);
  assert.deepEqual(plain, plain2);
  await assert.rejects(sig([{ type: "chip", text: "x", x: 1, y: 1, fly: "sideways", show: [0, 1e9] }], [1]), /unknown fly direction/);
  // Any CSS form of a light fill gets dark text (a short hex or a name is not white-on-white).
  const card = (fill, color) => sig([{ type: "chip", text: "Works offline", icon: true, x: 100, y: 100, fill, color, show: [0, 1e9] }], [1]);
  for (const fill of ["#fff", "white", "rgb(255, 255, 255)"]) assert.deepEqual(await card(fill), await card(fill, "#1E2A4A"), fill);
  assert.notDeepEqual(await card("#1E2A4A"), await card("#1E2A4A", "#1E2A4A"), "a dark fill keeps white text");
  // Mistakes that would otherwise fail silently are rejected at load.
  await assert.rejects(sig([{ type: "timeline", steps: [{ title: "A" }, { title: "B" }, { title: "C" }], at: [1, 2], show: [0, 1e9] }], [1]), /at has 2 times for 3 steps/);
  await assert.rejects(sig([{ type: "timeline", steps: [{ title: "A" }], dir: "across", show: [0, 1e9] }], [1]), /timeline: unknown dir/);
  await assert.rejects(sig([{ type: "compare", before: { value: "1" }, after: { value: "2" }, dir: "horizontal", show: [0, 1e9] }], [1]), /compare: unknown dir/);
});

test("squash emphasis moves only while it plays; anticipate is an easing", { timeout: 120000 }, async (t) => {
  const box = { type: "rect", x: 500, y: 300, w: 200, h: 200, fill: "#2A9D8F", stroke: "none", show: [0, 1e9] };
  const squashed = await sig([{ ...box, emph: [{ fx: "squash", at: 1 }] }], [0.9, 1.15, 2]); if (!squashed) return t.skip("Chrome not available");
  const still = await sig([box], [0.9, 1.15, 2]);
  assert.equal(squashed["0.9"], still["0.9"]); assert.equal(squashed["2"], still["2"]);
  assert.notEqual(squashed["1.15"], still["1.15"], "flattened on impact");
  const move = (ease) => sig([{ ...box, x: [[0, 200], [1, 800, 1, ease]] }], [1.2]);
  assert.notDeepEqual(await move("anticipate"), await move("outCubic"));
});

test("follow captions: the words still to come take the rest color", { timeout: 120000 }, async (t) => {
  const cap = (rest) => sig([{ type: "caption", look: "follow", rest, show: [0, 1e9] }], [1.1]);
  const grey = await cap(undefined); if (!grey) return t.skip("Chrome not available");
  assert.notDeepEqual(grey, await cap("#FFFFFF"));
  assert.deepEqual(grey, await cap("#B9BBC2"));
});

test("flow: an edge draws itself when it is first used, a packet travels, the active node is highlighted; bad wiring fails", { timeout: 120000 }, async (t) => {
  const nodes = [{ id: "a1", label: "A", x: 200, y: 360 }, { id: "b1", label: "B", x: 900, y: 360 }];
  const flow = (extra = {}) => [{ type: "flow", show: [0, 1e9], at: 0, nodes, edges: [{ from: "a1", to: "b1", at: 1, dur: 0.5, packets: [2] }], ...extra }];
  const s = await sig(flow(), [0.9, 1.6, 2.4, 3.8]); if (!s) return t.skip("Chrome not available");
  assert.notEqual(s["0.9"], s["1.6"], "the edge has drawn");
  assert.notEqual(s["1.6"], s["2.4"], "a packet is on its way");
  assert.equal(s["3.8"], (await sig(flow(), [3.8]))["3.8"], "the drawing is a function of time");
  const lit = await sig(flow({ active: [[0, ""], [3, "b1"]] }), [2.9, 3.8]);
  assert.notEqual(lit["3.8"], s["3.8"], "the active node is drawn differently");
  await assert.rejects(sig([{ type: "flow", show: [0, 1e9], nodes, edges: [{ from: "a1", to: "zz" }] }], [1]), /flow: edge refers to an unknown node "zz"/);
  await assert.rejects(sig([{ type: "flow", show: [0, 1e9], nodes: [{ id: "a1", label: "A", x: 1, y: 1, shape: "star" }] }], [1]), /flow: unknown node shape "star"/);
});

test("race: bars move with the periods and re-sort; mismatched data fails at load", { timeout: 120000 }, async (t) => {
  const series = [{ label: "A", values: [10, 30] }, { label: "B", values: [20, 15] }];
  const race = (extra = {}) => [{ type: "race", show: [0, 1e9], series, keys: ["2000", "2010"], times: [1, 3], ...extra }];
  const s = await sig(race(), [1.2, 1.4, 3.5, 4]); if (!s) return t.skip("Chrome not available");
  assert.notEqual(s["1.2"], s["3.5"], "values and order have changed");
  assert.equal(s["3.5"], s["4"], "after the last period nothing moves");
  await assert.rejects(sig([{ type: "race", show: [0, 1e9], series: [{ label: "A", values: [1, 2] }, { label: "B", values: [1] }] }], [1]), /race: "B" has 1 values for 2 periods/);
  await assert.rejects(sig(race({ times: [1] }), [1]), /race: times has 1 entries for 2 periods/);
});

test("code: typing reveals the first version, a new version morphs in and settles; unknown languages fail", { timeout: 120000 }, async (t) => {
  const code = (extra = {}) => [{ type: "code", show: [0, 1e9], code: [[0.5, "let a = 1;\nlet b = 2;"], [2, "const a = 1;"]], ...extra }];
  const s = await sig(code({ typing: 10 }), [0.8, 1.6, 2.4, 3.5, 4]); if (!s) return t.skip("Chrome not available");
  assert.notEqual(s["0.8"], s["1.6"], "more characters typed");
  assert.notEqual(s["2.4"], s["3.5"], "mid-morph differs from the settled version");
  assert.equal(s["3.5"], s["4"], "a settled version does not move");
  const lit = await sig(code({ highlight: [[0, [1, 1]]] }), [1]);
  assert.notEqual(lit["1"], (await sig(code(), [1]))["1"], "a highlight dims the other lines");
  await assert.rejects(sig([{ type: "code", code: "x", lang: "cobol", show: [0, 1e9] }], [1]), /code: unknown lang "cobol"/);
});

test("terminal: a command is typed, a spinner turns into its result, output follows; empty lines fail", { timeout: 120000 }, async (t) => {
  const term = [{ type: "terminal", show: [0, 1e9], lines: [{ cmd: "npm i", at: 0.5, cps: 10, spin: { text: "Installing", dur: 1 } }, { out: ["done"] }] }];
  const s = await sig(term, [0.6, 0.9, 1.3, 1.6, 3.5]); if (!s) return t.skip("Chrome not available");
  assert.notEqual(s["0.6"], s["0.9"], "the command is being typed");
  assert.notEqual(s["1.3"], s["1.6"], "the spinner turns");
  assert.notEqual(s["1.6"], s["3.5"], "the spinner has finished and the output is in");
  await assert.rejects(sig([{ type: "terminal", show: [0, 1e9], lines: [] }], [1]), /terminal: give lines/);
  await assert.rejects(sig([{ type: "terminal", show: [0, 1e9], lines: [{ at: 1 }] }], [1]), /terminal: each line needs cmd, out or spin/);
});

test("donut, gauge, funnel, slope: each grows in and settles; bad data fails at load", { timeout: 120000 }, async (t) => {
  const data = [{ label: "A", value: 3 }, { label: "B", value: 1 }];
  const cases = [
    { type: "donut", data, at: 0.5, center: { value: 4, label: "total" } },
    { type: "gauge", value: 70, at: 0.5, label: "score" },
    { type: "funnel", data, at: 0.5 },
    { type: "slope", data: [{ label: "A", from: 1, to: 3 }, { label: "B", from: 2, to: 1 }], left: "2015", right: "2025", at: 0.5 },
  ];
  for (const c of cases) {
    const s = await sig([{ ...c, show: [0, 1e9] }], [0.7, 4, 5]); if (!s) return t.skip("Chrome not available");
    assert.notEqual(s["0.7"], s["4"], `${c.type} grows in`);
    assert.equal(s["4"], s["5"], `${c.type} settles`);
  }
  const act = await sig([{ ...cases[0], active: [[0, -1], [3, 0]], show: [0, 1e9] }], [2.5, 4]);
  assert.notEqual(act["2.5"], act["4"], "an active slice is pulled out");
  await assert.rejects(sig([{ type: "donut", data: [{ label: "A", value: -1 }], show: [0, 1e9] }], [1]), /donut: "A" needs a value of 0 or more/);
  await assert.rejects(sig([{ type: "slope", data: [{ label: "A", from: 1 }], show: [0, 1e9] }], [1]), /slope: "A" needs numeric from and to/);
  await assert.rejects(sig([{ type: "gauge", value: 1, bands: [{ to: 50 }, { to: 20 }], show: [0, 1e9] }], [1]), /gauge: bands must be in rising order/);
  await assert.rejects(sig([{ type: "funnel", data, times: [1], show: [0, 1e9] }], [1]), /funnel: times has 1 entries for 2 stages/);
});

test("swap: each fx changes the word and settles; unknown fx fails", { timeout: 120000 }, async (t) => {
  for (const fx of ["morph", "slot", "fade"]) {
    const s = await sig([{ type: "swap", fx, prefix: "It is", text: [[0, "fast"], [1, "simple"]], x: 640, y: 360, anchor: "middle", show: [0, 1e9] }], [0.5, 1.25, 3, 3.5]);
    if (!s) return t.skip("Chrome not available");
    assert.notEqual(s["0.5"], s["1.25"], `${fx}: the word is changing`);
    assert.notEqual(s["0.5"], s["3"], `${fx}: a new word`);
    assert.equal(s["3"], s["3.5"], `${fx}: settled`);
  }
  await assert.rejects(sig([{ type: "swap", fx: "spin", text: "x", show: [0, 1e9] }], [1]), /swap: unknown fx "spin"/);
});

test("explode: the layers lift apart and stack back; a bad region fails", { timeout: 120000 }, async (t) => {
  const ex = [{ type: "explode", x: 640, y: 360, w: 200, h: 400, show: [0, 1e9], at: 1.2, dur: 1, close: 3.5, layers: [{ fill: "#ddd", label: "Base" }, { region: [0.1, 0.1, 0.8, 0.2], fill: "#9cf", label: "Card" }] }];
  const s = await sig(ex, [1.1, 1.7, 2.5, 4.7, 5.5]); if (!s) return t.skip("Chrome not available");
  assert.notEqual(s["1.1"], s["1.7"], "lifting");
  assert.notEqual(s["1.1"], s["2.5"], "exploded");
  assert.equal(s["1.1"], s["4.7"], "stacked back exactly as it started");
  assert.equal(s["4.7"], s["5.5"]);
  await assert.rejects(sig([{ type: "explode", layers: [{ region: [0, 0, 2, 1] }], show: [0, 1e9] }], [1]), /explode: region \[0,0,2,1\] must be four numbers from 0 to 1/);
});

test("select captions: words appear as they are spoken, said words dim, a key word gets its box", { timeout: 120000 }, async (t) => {
  const cap = (extra, frames) => sig([{ type: "caption", look: "select", ...extra, show: [0, 1e9] }], frames);
  const s = await cap({}, [1.3, 1.9]); if (!s) return t.skip("Chrome not available");
  assert.notEqual(s["1.3"], s["1.9"], "the second word has appeared");
  const dimmed = await cap({ past: "#123456" }, [1.3, 1.9]);
  assert.equal(dimmed["1.3"], s["1.3"], "nothing has been said and passed yet");
  assert.notEqual(dimmed["1.9"], s["1.9"], "the first word takes the past color");
  const boxed = await cap({ keys: ["there"] }, [1.3, 1.9]);
  assert.equal(boxed["1.3"], s["1.3"], "no box before the key word");
  assert.notEqual(boxed["1.9"], s["1.9"], "the key word is boxed");
});

test("stream: things travel and settle, come back to where they were; bad moves fail", { timeout: 120000 }, async (t) => {
  const places = () => [{ id: "a", x: 300, y: 360, start: 5 }, { id: "b", x: 900, y: 360, layout: "pile" }];
  const st = (moves, extra = {}) => [{ type: "stream", places: places(), moves, show: [0, 1e9], ...extra }];
  const there = { at: 1, from: "a", to: "b", dur: 1 };
  const s = await sig(st([there, { at: 3, from: "b", to: "a", dur: 1 }]), [0.5, 1.5, 2.5, 2.8, 4.5]); if (!s) return t.skip("Chrome not available");
  assert.notEqual(s["0.5"], s["1.5"], "in the air");
  assert.notEqual(s["0.5"], s["2.5"], "moved");
  assert.equal(s["2.5"], s["2.8"], "settled");
  assert.equal(s["0.5"], s["4.5"], "back exactly as it started");
  const copied = await sig(st([{ ...there, copy: true }]), [2.5]);
  assert.notEqual(copied["2.5"], s["2.5"], "a copy leaves the originals");
  for (const item of ["card", "mail", "coin", "dot"]) assert.notEqual((await sig(st([], { item }), [0.5]))["0.5"], s["0.5"], item);
  await assert.rejects(sig(st([{ ...there, n: 9 }]), [1]), /stream: the move at 1\.00 takes 9 from "a", which holds 5/);
  await assert.rejects(sig(st([{ ...there, to: "c" }]), [1]), /stream: a move refers to an unknown place "c"/);
  await assert.rejects(sig(st([], { item: "fish" }), [1]), /stream: unknown item "fish"/);
});

test("gates: the crowd is sorted exactly, the result holds still; impossible numbers fail", { timeout: 120000 }, async (t) => {
  const g = (extra) => [{ type: "gates", show: [0, 1e9], ...extra }], items = [{ text: "a" }, { text: "b", out: 0 }, { text: "c", out: 1 }], two = [{ label: "one", at: 1.5 }, { label: "two", at: 3 }];
  const s = await sig(g({ items, gates: two }), [1.2, 2, 4.6, 4.7]); if (!s) return t.skip("Chrome not available");
  assert.notEqual(s["1.2"], s["2"], "the first gate sorts");
  assert.equal(s["4.6"], s["4.7"], "settled");
  const other = await sig(g({ items: [{ text: "a" }, { text: "b" }, { text: "c", out: 1 }], gates: two }), [4.6]);
  assert.notEqual(other["4.6"], s["4.6"], "one more gets through");
  await assert.rejects(sig(g({ total: 10, gates: [{ label: "x", left: 4 }, { label: "y", left: 6 }] }), [1]), /gates: gate 2 \("y"\) needs left: a whole number from 0 to 4/);
  await assert.rejects(sig(g({ gates: [{ label: "x", left: 4 }] }), [1]), /gates: give total/);
  await assert.rejects(sig(g({ items: [{ text: "a", out: 2 }], gates: two }), [1]), /out must be the index of a gate \(0 to 1\)/);
  await assert.rejects(sig(g({ items, gates: [{ at: 3 }, { at: 2 }] }), [1]), /gates: gate 2 must come after gate 1/);
});

test("xray: the inside appears at its time and goes at close; a missing picture or unknown fx fails", { timeout: 120000 }, async (t) => {
  const x = (extra) => [{ type: "xray", src: "img/venus-clouds.jpg", inside: "img/venus-radar.jpg", x: 300, y: 60, w: 600, h: 600, at: 1, dur: 1, show: [0, 1e9], ...extra }];
  const s = await sig(x({ close: 3 }), [0.6, 1.5, 2.5, 4.5]); if (!s) return t.skip("Chrome not available");
  assert.notEqual(s["0.6"], s["1.5"], "scanning");
  assert.notEqual(s["1.5"], s["2.5"], "open");
  assert.equal(s["0.6"], s["4.5"], "closed again, exactly as before");
  for (const fx of ["lens", "fade"]) assert.notEqual((await sig(x({ fx }), [1.5]))["1.5"], s["1.5"], fx);
  await assert.rejects(sig(x({ fx: "melt" }), [1]), /xray: unknown fx "melt"/);
  await assert.rejects(sig(x({ inside: undefined }), [1]), /xray: give src/);
});

test("marks: a phrase is marked at its time and only then; an unknown phrase fails", { timeout: 120000 }, async (t) => {
  const code = (marks) => [{ type: "code", code: "let a = 1;\nlet b = 2;", show: [0, 1e9], marks }], term = (marks) => [{ type: "terminal", lines: [{ at: 0.2, out: ["all good", "one refused"] }], cursor: false, show: [0, 1e9], marks }];
  for (const [make, text] of [[code, "b = 2"], [term, "refused"]]) {
    const plain = await sig(make(undefined), [1, 2.5]); if (!plain) return t.skip("Chrome not available");
    const m = await sig(make([{ text, at: 1.5, color: "red" }]), [1, 2.5]);
    assert.equal(m["1"], plain["1"], "nothing before its time");
    assert.notEqual(m["2.5"], plain["2.5"], "marked");
    await assert.rejects(sig(make([{ text: "nowhere" }]), [1]), /marks: no line contains "nowhere"/);
  }
});

test("cta: a comment is typed and sent; without one the close draws as before", { timeout: 120000 }, async (t) => {
  const c = (extra) => [{ type: "cta", brand: "Which one?", at: 0.2, show: [0, 1e9], ...extra }];
  const s = await sig(c({ comment: "97", commentAt: 1.5 }), [1.3, 1.65, 2.9]); if (!s) return t.skip("Chrome not available");
  assert.equal(new Set(Object.values(s)).size, 3, "waiting, typing, sent");
  assert.notEqual((await sig(c({}), [2.9]))["2.9"], s["2.9"]);
});

// ── Illustrated shorts (2.9) ──
// Signatures as a list in the order of the asked moments.
const sigs = async (scene, frames) => { const r = await sig(scene, frames); return r && frames.map((f) => r[f]); };
const stage = readFileSync(fileURLToPath(new URL("../engine/stage.js", import.meta.url)), "utf8"), IMG = (n) => `img/${n}`;

test("catalog: storybook, cutout, their moves and shades are the ones the engine draws", () => {
  for (const n of ["storybook", "cutout"]) { assert.ok(catalog["elements (type)"].includes(n), n); assert.match(stage, new RegExp(`draw\\.${n} = `)); }
  const list = (name) => JSON.parse(stage.match(new RegExp(`${name} = (\\[[^\\]]+\\])`))[1]);
  assert.deepEqual(catalog["cut-out move (cutout.move)"], list("MOVES")); assert.deepEqual(catalog["storybook shade (storybook.shade)"], list("SHADES"));
});

test("mascot with poses: each pose shows its own picture, and it sways for as long as it talks, not word by word", { timeout: 120000 }, async (t) => {
  const base = { type: "mascot", poses: { a: IMG("owl-curious.svg"), b: IMG("owl-happy.svg") }, x: 640, y: 680, size: 400, show: [0, 1e9], breathe: false };
  const quiet = await sigs([{ ...base }], [1.1, 2.2]); if (!quiet) return t.skip("Chrome not available");
  // A picture has no mouth, so the syllables do not drive it: 1.1 is inside "Hello", 2.2 is the pause after "there,", and it sways at both.
  const talking = await sigs([{ ...base, talk: true }], [1.1, 2.2]);
  assert.notDeepEqual(talking[0], quiet[0], "sways in a word"); assert.notDeepEqual(talking[1], quiet[1], "sways in a pause too");
  assert.deepEqual(await sigs([{ ...base, talk: true, chatter: true }], [1.1, 2.2]), talking, "chatter does not change it");
  // talk ranges limit the sway: 1.5 is inside [1, 2]; 2.8 is inside the word "little" but outside the range, so the figure is still.
  const ranged = await sigs([{ ...base, talk: [[1, 2]] }], [1.5, 2.8]), still = await sigs([{ ...base }], [1.5, 2.8]);
  assert.notDeepEqual(ranged[0], still[0], "sways inside its range"); assert.deepEqual(ranged[1], still[1], "still outside its range");
  assert.deepEqual(await sigs([{ ...base, pose: "a" }], [2.2]), [quiet[1]], "the first pose is the default");
  assert.notDeepEqual((await sigs([{ ...base, pose: [[0, "b"]] }], [2.2]))[0], quiet[1], "another pose is another picture");
  await assert.rejects(sig([{ ...base, pose: "c" }], [1]), /unknown mascot pose: "c" \(available: a, b\)/);
  await assert.rejects(sig([{ ...base, poses: {} }], [1]), /poses is empty/);
  await assert.rejects(sig([{ ...base, poses: { a: "img/none.png" } }], [1]), /image file not found/);
  await assert.rejects(sig([{ type: "mascot", kind: "pictures", show: [0, 1e9] }], [1]), /needs poses/);
});

test("cutout: off stage before its drop, at rest after it, pulled copies arrive; bad moves and places fail", { timeout: 120000 }, async (t) => {
  const c = (extra) => [{ type: "cutout", src: IMG("magnet.svg"), x: 640, y: 600, size: 300, breathe: false, show: [0, 1e9], ...extra }];
  const still = await sigs(c({}), [0.5, 3]); if (!still) return t.skip("Chrome not available");
  const drop = await sigs(c({ move: [[1, "drop"]] }), [0.5, 1.2, 3]);
  assert.notDeepEqual(drop[0], still[0], "not there yet"); assert.notDeepEqual(drop[1], still[1], "falling"); assert.deepEqual(drop[2], still[1], "rests where it stands");
  const pull = await sigs(c({ pull: { src: IMG("paper-clip.svg"), at: 1, to: [[0.4, 0.1]] } }), [0.5, 3]);
  assert.deepEqual(pull[0], still[0], "nothing before its time"); assert.notDeepEqual(pull[1], still[1], "a clip is on it");
  await assert.rejects(sig(c({ move: "jump" }), [1]), /cutout: unknown move "jump"/);
  await assert.rejects(sig(c({ pull: { src: IMG("paper-clip.svg"), to: [[1]] } }), [1]), /pull\.to is a list/);
  await assert.rejects(sig(c({ src: undefined }), [1]), /missing src/);
});

test("storybook: one picture outside a crossfade, two inside; pages must be in order and have a picture", { timeout: 120000 }, async (t) => {
  const s = (pages, extra) => [{ type: "storybook", pages, show: [0, 1e9], ...extra }], sun = { src: IMG("sun.jpg") }, sky = (at) => ({ src: IMG("venus-clouds.jpg"), at });
  const two = await sigs(s([sun, sky(2)]), [1, 2.2, 3.5]); if (!two) return t.skip("Chrome not available");
  assert.equal(new Set(two).size, 3);
  await assert.rejects(sig(s([sun, { src: IMG("sun.jpg") }]), [1]), /page 2 has no at/);
  await assert.rejects(sig(s([sun, sky(3), sky(2)]), [1]), /page 3 starts at 2 s, not after page 2/);
  await assert.rejects(sig(s([]), [1]), /give pages/); await assert.rejects(sig(s([{ at: 0 }]), [1]), /missing page 1 src/);
  await assert.rejects(sig(s([sun], { shade: "left" }), [1]), /unknown shade "left"/);
});

test("kinetic plate and doodle arrow: the plate widens with the typed letters, the head follows the line, unknown edges fail", { timeout: 120000 }, async (t) => {
  const head = { type: "kinetic", text: "Here it is", x: 100, y: 200, size: 60, by: "char", fx: "type", step: 0.1, at: 0.5, cursor: false, show: [0, 1e9] };
  const plated = await sig([{ ...head, plate: true }], [0.65, 0.85, 2]); if (!plated) return t.skip("Chrome not available");
  assert.notEqual(plated["0.65"], plated["0.85"], "the plate widens as letters arrive");
  // Without a plate the headline draws exactly as before (same digest as with plate: undefined).
  assert.deepEqual(await sig([{ ...head }], [2]), await sig([{ ...head, plate: undefined }], [2]));
  const fixed = await sig([{ ...head, plate: { grow: false } }], [0.65, 2]);
  assert.notEqual(fixed["0.65"], plated["0.65"], "grow: false shows the whole plate with the first letter");
  await assert.rejects(sig([{ ...head, plate: { edge: "zigzag" } }], [1]), /unknown plate edge: "zigzag"/);
  const arrow = { type: "mark", kind: "arrow", x1: 100, y1: 100, x2: 400, y2: 300, at: 1, dur: 1, ease: "linear", show: [0, 1e9] };
  const a = await sig([arrow], [1.5, 1.7, 1.9, 2.5]);
  assert.notEqual(a["1.5"], a["1.7"], "the line is being drawn");
  assert.notEqual(a["1.7"], a["1.9"], "the head follows once the line has arrived");
  assert.notEqual(a["2.5"], (await sig([{ ...arrow, head: false }], [2.5]))["2.5"], "head: false leaves the head out");
  assert.notEqual(a["2.5"], (await sig([{ ...arrow, curl: true }], [2.5]))["2.5"], "curl makes a loop");
  assert.ok(catalog["hand-drawn marks (mark.kind)"].includes("arrow"));
  assert.deepEqual(catalog["paper plate edge (kinetic.plate.edge)"], ["torn", "cloud", "round"]);
});

test("spacetime: a dropped ball dents the sheet, a hidden body leaves no well, a throw stops at the centre; bad bodies fail", { timeout: 180000 }, async (t) => {
  const sheet = (bodies, extra = {}) => [{ type: "spacetime", show: [0, 1e9], grid: { points: 60 }, bodies, ...extra }];
  const ball = { id: "ball", pos: [0.4, 0.2], size: 0.08, mass: 0.6, width: 0.1, drop: 0.5, at: 1 };
  const s = await sig(sheet([ball]), [0.5, 1.2, 3]); if (!s) return t.skip("Chrome not available");
  const empty = await sig(sheet([]), [0.5, 3]);
  assert.equal(s["0.5"], empty["0.5"], "before it appears the ball draws nothing and bends nothing");
  assert.notEqual(s["1.2"], s["3"], "the ball falls and the well opens after it lands");
  assert.deepEqual(await sig(sheet([{ ...ball, opacity: 0 }]), [0.5, 3]), empty, "opacity 0 hides the body and its well");
  // Thrown too slowly, a stone falls in and is gone; the same throw at orbital speed is still there.
  const stone = (speed) => sheet([{ id: "s", throw: { from: [-0.9, 0], speed, at: 0.2 }, size: 0.04 }], { masses: [{ x: 0, y: 0, mass: 1, width: 0.105 }] });
  const slow = await sig(stone(0.2), [4]), right = await sig(stone(1), [4]), none = await sig(sheet([], { masses: [{ x: 0, y: 0, mass: 1, width: 0.105 }] }), [4]);
  assert.equal(slow["4"], none["4"], "a slow stone has hit the centre and disappeared");
  assert.notEqual(right["4"], none["4"], "a stone at orbital speed is still going round");
  // The camera can follow a body; orbits keep a fixed angle at phaseAt.
  const orbit = sheet([{ id: "p", orbit: { r: 0.5, phaseAt: [2, 90] }, size: 0.04 }]);
  assert.equal((await sig(orbit, [2]))["2"], (await sig(sheet([{ id: "p", pos: [0, 0.5], size: 0.04 }]), [2]))["2"], "at phaseAt the orbiting body is exactly at its angle");
  await assert.rejects(sig(sheet([{ id: "x", size: 0.1 }]), [1]), /needs exactly one of orbit/);
  await assert.rejects(sig(sheet([{ orbit: { r: 0.5, around: "sun" } }]), [1]), /orbit around an unknown body "sun"/);
  await assert.rejects(sig(sheet([{ pos: [0, 0], arrows: [{ kind: "spin" }] }]), [1]), /unknown arrow kind "spin"/);
  await assert.rejects(sig(sheet([], { camera: [[0, { follow: "earth" }]] }), [1]), /camera follows an unknown body "earth"/);
  assert.ok(catalog["elements (type)"].includes("spacetime"));
  assert.deepEqual(catalog["spacetime arrow (spacetime.bodies.arrows.kind)"], ["velocity", "gravity"]);
});

test("model: draws only while shown, turns with yaw, spins a part, fades; bad shapes fail", { timeout: 180000 }, async (t) => {
  const coin = (extra = {}) => [{ type: "model", shape: "disc", r: 1, color: "#D0D4DC", x: 640, y: 360, size: 120, show: [1, 1e9], ...extra }];
  const s = await sig(coin(), [0.5, 2]); if (!s) return t.skip("Chrome not available");
  const blank = await sig([], [0.5]);
  assert.equal(s["0.5"], blank["0.5"], "before show[0] the model draws nothing");
  assert.notEqual(s["2"], blank["0.5"], "once shown it draws");
  const [a, b] = await sigs(coin({ yaw: [[0, 0], [2, 60, 1]] }), [2, 3.5]);
  assert.notEqual(a, b, "yaw keyframes turn it");
  const [still, again] = await sigs(coin(), [2, 3.5]);
  assert.equal(still, again, "with no motion fields the same picture comes back (deterministic)");
  const fan = (spin) => [{ type: "model", x: 640, y: 360, size: 120, show: [0, 1e9], parts: [{ shape: "box", w: 0.1, h: 1.6, d: 0.05, color: "#E0D6C0", spin }] }];
  const [f1, f2] = await sigs(fan({ axis: "z", speed: 45, at: 1 }), [1, 2]);
  assert.notEqual(f1, f2, "a spinning part turns after spin.at");
  assert.equal((await sig(coin({ fade: 1, fadeColor: "#F7F1E3" }), [2]))["2"] !== s["2"], true, "fade mixes the object into a color");
  await assert.rejects(sig([{ type: "model", shape: "teapot" }], [0]), /unknown shape "teapot"/);
  await assert.rejects(sig([{ type: "model", shape: "lathe" }], [0]), /lathe needs a profile/);
  await assert.rejects(sig([{ type: "model", parts: [{ shape: "box", spin: { axis: "w" } }] }], [0]), /spin.axis is x, y or z/);
  assert.ok(catalog["elements (type)"].includes("model"));
  assert.deepEqual(catalog["model shape (model.parts.shape)"], ["box", "sphere", "disc", "cylinder", "cone", "bullet", "lathe", "extrude"]);
});

test("toon rigs: joint overrides, hard pose cuts and deterministic panels", { timeout: 120000 }, async (t) => {
  const base = { type: "mascot", kind: "pilot", breathe: false, blink: false, show: [0, 5], blend: 0 };
  const cut = (name) => sig([{ ...base, pose: [[0, "idle"], [2, name]] }], [1.8, 2]);
  const sad = await cut("sad"); if (!sad) return t.skip("Chrome not available");
  const wave = await cut("wave");
  assert.equal(sad[1.8], wave[1.8]);
  assert.notEqual(sad[2], wave[2], "zero blend draws the destination on the exact key");
  const cat = { ...base, kind: "cat", panel: { effect: "tone" } };
  const keyed = await sig([{ ...cat, rig: { head: [[0, 0], [2, 15, 0.4]], armR: 75 } }], [1.8, 2.5]);
  assert.notEqual(keyed[1.8], keyed[2.5]);
  assert.equal(keyed[2.5], (await sig([{ ...cat, rig: { head: 15, armR: 75 } }], [2.5]))[2.5]);
  const panels = [{ type: "panel", effect: "speed" }, { ...base, panel: { effect: "impact" } }];
  const ahead = await sig(panels, [1.8, 2.5]);
  assert.notEqual(ahead[1.8], ahead[2.5]);
  assert.deepEqual(await sig(panels, [2.5, 1.8]), ahead);
  await assert.rejects(sig([{ ...base, panel: { effect: "bad" } }], [1]), /unknown effect/);
  await assert.rejects(sig([{ ...base, rig: { neck: 42 } }], [1]), /unknown joint/);
  await assert.rejects(sig([{ ...base, talk: [[1, 2], [3]] }], [1]), /talk is true/);
});

test("human rig: planted crouch, wrist keys and outfit selection", { timeout: 120000 }, async (t) => {
  const actor = { type: "mascot", kind: "human", blink: false, breathe: false, fade: 0 };
  const first = await sig([actor], [2]); if (!first) return t.skip("Chrome not available");
  const motion = await sig([{ ...actor, rig: { crouch: [[0, 0], [2, 1, 0.4]], wristR: [[0, 0], [2.6, 65, 0.3]] } }], [2, 2.5, 3]);
  assert.equal(first[2], motion[2]);
  assert.notEqual(motion[2], motion[2.5]);
  assert.notEqual(motion[2.5], motion[3]);
  assert.notEqual(first[2], (await sig([{ ...actor, outfit: "street" }], [2]))[2]);
  await assert.rejects(sig([{ ...actor, outfit: "missing" }], [2]), /human outfit/);
  await assert.rejects(sig([{ ...actor, kind: "pilot", rig: { crouch: 1 } }], [2]), /unknown joint/);
});

test("model: offset keys move a part, held frames share a pose, seeking is repeatable", { timeout: 120000 }, async (t) => {
  const part = { shape: "box", offset: [0, [[0, 0], [1, 1, 1, "linear"]], 0] };
  const model = { type: "model", fade: 0, show: [1, 4], holdFps: 5, parts: [part] };
  const times = [1.02, 1.19, 1.2, 1.6];
  const held = await sig([model], times); if (!held) return t.skip("Chrome not available");
  assert.equal(held[1.02], held[1.19]);
  assert.notEqual(held[1.19], held[1.2]);
  assert.deepEqual(await sig([model], [...times].reverse()), held);
  await assert.rejects(sig([{ ...model, parts: [{ offset: [0, [[0, "left"]], 0] }] }], [1]), /offset needs/);
  await assert.rejects(sig([{ ...model, holdFps: 0 }], [1]), /holdFps/);
  await assert.rejects(sig([{ ...model, parts: [{ offset: [1, 2] }] }], [1]), /offset needs/);
});

test("human motion: walk, run, palm targets and speech are seekable and opt-in", { timeout: 120000 }, async (t) => {
  const human = { type: "mascot", kind: "human", blink: false, breathe: false, fade: 0 };
  const walk = { ...human, gait: "walk" }, run = { ...human, gait: "run" };
  // Compare a full cycle after the shared 1.2 s arrival stretch has settled.
  const steps = await sig([walk], [2, 2.25, 3]); if (!steps) return t.skip("Chrome not available");
  assert.equal(steps[2], steps[3]);
  assert.notEqual(steps[2], steps[2.25]);
  assert.notEqual(steps[2], (await sig([run], [2]))[2]);
  const line = { ...human, talk: [[1,1.4]], speech: "vowels", flip: true, reachR: [508, [[0,342],[1,393,0.5]]] };
  const times = [1.1,1.3,1.7];
  const speaking = await sig([line], times);
  assert.deepEqual(await sig([line], [...times].reverse()), speaking);
  const ordinary = await sig([{ ...line, speech: undefined }], times);
  assert.notEqual(speaking[1.1], ordinary[1.1]);
  assert.notEqual(speaking[1.3], ordinary[1.3]);
  assert.equal(speaking[1.7], ordinary[1.7]);
  await assert.rejects(sig([{ ...human, gait: "skip" }], [1]), /gait is/);
  await assert.rejects(sig([{ ...human, reachL: [32] }], [1]), /reachL needs/);
});

test("model: nested bones inherit motion, camera moves between held poses and seeks independently", { timeout: 180000 }, async (t) => {
  const bones = [{ id: "arm", rot: [0,0,[[0,0],[1,90,1,"linear"]]] }, { id: "wrist", parent: "arm", at: [1,0,0] }];
  const base = { type: "model", bones, parts: [{ shape: "box", bone: "wrist" }], fade: 0, holdFps: 2 };
  const frames = [1.02,1.21,1.62,2.02];
  const held = await sig([base], frames); if (!held) return t.skip("Chrome not available");
  assert.equal(held[1.02], held[1.21]);
  assert.notEqual(held[1.02], held[1.62]);
  const camera = { ...base, orbit: { azimuth: [[0,-30],[1,45,1]], target: [0,0.5,0] } };
  const moving = await sig([camera], frames);
  assert.notEqual(moving[1.02], moving[1.21]);
  assert.deepEqual(moving, await sig([camera], [...frames].reverse()));
  await assert.rejects(sig([{ ...base, bones: [...bones].reverse() }], [1]), /define parent/);
  await assert.rejects(sig([{ ...base, bones: [bones[0]] }], [1]), /unknown bone/);
  await assert.rejects(sig([{ ...base, orbit: { distance: [[0,8],[1,0]] } }], [1]), /distance must stay positive/);
});

test("model: stretch follows the part clock, can be replayed and rejects collapsed axes", { timeout: 120000 }, async t => {
  const model = { type:"model", fade:0, holdFps:4, parts:[
    {shape:"cylinder", stretch:[1,[[0,1],[1,2,1]],1], spin:{axis:"z",speed:0}},
  ] };
  const times = [1,1.12,1.75,2];
  const first = await sig([model],times);
  if (!first) return t.skip("Chrome not available");
  assert.equal(first[1],first[1.12]);
  assert.notEqual(first[1],first[1.75]);
  assert.deepEqual(first,await sig([model],times.reverse()));
  await assert.rejects(sig([{ ...model, parts:[{stretch:[1,0,1]}] }],[1]),/stretch needs/);
});
