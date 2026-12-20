// Basic checks that need no browser: node --test
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sentences, timingOf } from "../engine/timing.mjs";
import { audioArgs, beatKit, collectSounds, detectBeats } from "../engine/audio.mjs";
import { ffmpegPath } from "../engine/tools.mjs";

test("sentences: empty text and a dot inside a number", () => {
  assert.deepEqual(sentences("   "), []);
  assert.deepEqual(sentences("!?"), []);
  assert.deepEqual(sentences("Yükseklik 5.550 metre. Sonra indi!"), ["Yükseklik 5.550 metre.", "Sonra indi!"]);
});

test("timingOf: draft, duration without narration, silent word list", () => {
  const d = timingOf({ text: "Bir cümle. İki cümle." });
  assert.equal(d.draft, true); assert.equal(d.cues.length, 2); assert.equal(d.cues[0].start, 0);
  assert.deepEqual(timingOf({ text: "", duration: 12 }), { duration: 12, cues: [] });
  assert.throws(() => timingOf({ text: "" }), /narration text is empty/);
  assert.throws(() => timingOf({ text: "Merhaba.", audio: "/yok/boyle.mp3" }), /audio file not found/);
  // With a duration a missing audio file is not an error: word times are used as given, otherwise times are estimated.
  assert.equal(timingOf({ text: "Merhaba. Dünya.", audio: "/yok/boyle.mp3", duration: 3 }).cues.length, 2);
  assert.equal(timingOf({ text: "Merhaba dünya.", audio: "/yok/boyle.mp3", duration: 2, words: [["Merhaba", 0.1, 0.5], ["dünya.", 0.6, 1]] }).duration, 2);
  const w = timingOf({ text: "Merhaba dünya. Nasılsın?", words: [["Merhaba", 0.2, 0.6], ["dünya.", 0.7, 1.1], ["Nasılsın?", 1.6, 2.2]] });
  assert.equal(w.duration, 2.5); assert.equal(w.cues[1].start, 1.6);
  assert.throws(() => timingOf({ text: "Merhaba.", words: [["!", 0, 0.2]] }), /no words/);
  assert.throws(() => timingOf({ text: "Merhaba.", words: [["a"]] }), /invalid word timing/);
});

test("collectSounds: an explicit sfx on a transition plays even without sfx: true", () => {
  const base = { scene: [], theme: null, resolveFile: (p) => p };
  assert.deepEqual(collectSounds({ ...base, extras: { transitions: [{ at: 2, type: "whip", sfx: "impact" }, { at: 4, type: "whip" }] } }).map((s) => [s.name, s.at]), [["impact", 2]]);
  assert.deepEqual(collectSounds({ ...base, extras: { sfx: true, transitions: [{ at: 4, type: "whip" }, { at: 6, type: "fade" }, { at: 8, type: "whip", sfx: false }] } }).map((s) => s.name), ["whoosh"]);
  assert.throws(() => collectSounds({ ...base, extras: { sounds: [{ at: 1, name: "yok" }] } }), /unknown sound effect/);
  assert.throws(() => collectSounds({ ...base, extras: { sounds: [{ name: "pop" }] } }), /sound has no time/);
});

test("audioArgs: the plain chain is the same as 1.2; an effect starting before the beginning is trimmed", () => {
  assert.equal(audioArgs({ narration: "a.mp3", sounds: [], music: null, total: 5 }).filter, "[1:a]apad=pad_dur=1.0[a]");
  const f = audioArgs({ narration: null, music: null, total: 5, sounds: [{ name: "riser", at: 0.5, gain: 1 }] }).filter;
  assert.match(f, /atrim=start=0\.620,asetpts=PTS-STARTPTS,adelay=0:all=1/);
  assert.doesNotMatch(audioArgs({ narration: null, music: null, total: 5, sounds: [{ name: "pop", at: 2, gain: 1 }] }).filter, /atrim=start/);
});

test("detectBeats: a silent track does not hang, a tempo is found in the sample track", () => {
  const dir = mkdtempSync(join(tmpdir(), "mk-")), silent = join(dir, "sessiz.wav");
  assert.equal(spawnSync(ffmpegPath, ["-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", "4", silent]).status, 0);
  assert.deepEqual(detectBeats(silent), { bpm: 0, beats: [], confidence: 0 });
  const r = detectBeats(new URL("../../examples/audio/beat.m4a", import.meta.url).pathname);
  assert.ok(r.bpm >= 70 && r.bpm <= 180 && r.beats.length > 4);
  assert.equal(beatKit(null).snap(1.23), 1.23);
});

test("subtitles: SRT export and word timings from SRT", async () => {
  const { srtOf, vttOf, subtitleCues, wordsFromSubtitles } = await import("../engine/timing.mjs");
  const timing = timingOf({ text: "Merhaba dünya. Nasılsın?", words: [["Merhaba", 0.2, 0.6], ["dünya.", 0.7, 1.1], ["Nasılsın?", 1.6, 2.2]] });
  assert.deepEqual(subtitleCues(timing).map((c) => c.text), ["Merhaba dünya.", "Nasılsın?"]);
  assert.match(srtOf(timing), /^1\n00:00:00,200 --> 00:00:01,600\nMerhaba dünya\.\n\n2\n00:00:01,600 --> /);
  assert.match(vttOf(timing), /^WEBVTT\n\n00:00:00\.200 --> /);
  const w = wordsFromSubtitles("1\n00:00:01,000 --> 00:00:03,000\nBir <i>iki</i> üç\n\n2\n00:00:04,000 --> 00:00:05,000\nDört\n");
  assert.deepEqual(w.map((x) => x[0]), ["Bir", "iki", "üç", "Dört"]);
  assert.equal(w[0][1], 1); assert.equal(w[3][1], 4); assert.ok(w[2][2] <= 3);
  assert.throws(() => wordsFromSubtitles("boş"), /no timed lines/);
});

test("catalog: new transitions are listed and have a default sound entry", async () => {
  const { catalog } = await import("../engine/catalog.mjs"), { TRANSITION_SFX } = await import("../engine/audio.mjs");
  const names = catalog["transitions (transitions[].type)"];
  for (const n of ["morph", "slideOver", "slideBack", "sheet", "tab"]) assert.ok(names.includes(n), n);
  for (const n of names) assert.ok(n in TRANSITION_SFX, `no sound entry for ${n}`);
  assert.ok(catalog["elements (type)"].includes("pointer"));
  assert.deepEqual(catalog["drawing tool (pen on path / poly / curve / route / mark)"], ["pen", "marker", "{ src, tip } (your own image)"]);
});

test("formula: LaTeX is typeset to outlines, errors are reported, steps are collected", async () => {
  const { texToSvg, texOf } = await import("../engine/formula.mjs");
  const f = texToSvg("x = \\frac{1}{2}");
  assert.equal(f.vb.length, 4); assert.ok(f.vb[2] > 1000 && f.vb[3] > 1000);
  assert.match(f.body, /<path data-c="1D465"/); assert.match(f.body, /<path data-c="3D"/); assert.doesNotMatch(f.body, /<use|<defs/);
  assert.throws(() => texToSvg("\\frac{1}{"), /formula:/);
  assert.deepEqual(texOf({ tex: "a" }), ["a"]);
  assert.deepEqual(texOf({ steps: [[0, "a = b"], [2, "b = a", 1]] }), ["a = b", "b = a"]);
  assert.deepEqual(texOf({}), []);
});

test("voice: provider names, and word times found from the pauses of a recording", async () => {
  const { parseVoice, wordsFromAudio } = await import("../engine/voice.mjs");
  assert.deepEqual(parseVoice("say:Samantha"), { provider: "say", name: "Samantha" });
  assert.deepEqual(parseVoice("openai:alloy"), { provider: "openai", name: "alloy" });
  assert.deepEqual(parseVoice("Yelda"), { provider: "say", name: "Yelda" });
  assert.throws(() => parseVoice(""), /give a voice/);
  // Three "phrases" of tone separated by silence: 0–1.2 s, 1.6–2.4 s, 3.0–4.0 s.
  const dir = mkdtempSync(join(tmpdir(), "mk-")), f = join(dir, "v.wav");
  const tone = (a, b) => `between(t,${a},${b})*0.5*sin(2*PI*220*t)`;
  assert.equal(spawnSync(ffmpegPath, ["-v", "error", "-y", "-f", "lavfi", "-i", `aevalsrc='${tone(0, 1.2)}+${tone(1.6, 2.4)}+${tone(3.0, 4.0)}':s=44100:d=4.3`, f]).status, 0);
  const w = wordsFromAudio({ text: "One two three four. Five six, seven eight nine.", audio: f });
  assert.equal(w.length, 9);
  const at = (word) => w.find((x) => x[0].startsWith(word))[1];
  assert.ok(Math.abs(at("One") - 0) < 0.05); assert.ok(Math.abs(at("Five") - 1.6) < 0.05); assert.ok(Math.abs(at("seven") - 3.0) < 0.05);
  for (let i = 1; i < w.length; i++) assert.ok(w[i][1] >= w[i - 1][1]);
});

test("stillness: a frozen video is too still, a moving one is not", { timeout: 60000 }, async () => {
  const { stillness } = await import("../engine/still.mjs");
  const { ffmpegPath } = await import("../engine/tools.mjs");
  const { spawnSync } = await import("node:child_process");
  const { mkdtempSync } = await import("node:fs"); const { tmpdir } = await import("node:os"); const { join } = await import("node:path");
  const dir = mkdtempSync(join(tmpdir(), "mk-still-")), mk = (src, f) => { spawnSync(ffmpegPath, ["-v", "error", "-y", "-f", "lavfi", "-i", src, "-t", "4", "-pix_fmt", "yuv420p", join(dir, f)]); return join(dir, f); };
  const frozen = stillness(mk("color=c=0x3366aa:s=270x480:r=30", "frozen.mp4")), moving = stillness(mk("testsrc2=s=270x480:r=30", "moving.mp4"));
  assert.equal(frozen.tooStill, true); assert.equal(frozen.share, 1); assert.deepEqual(frozen.stretches.length, 1);
  assert.equal(moving.tooStill, false); assert.ok(moving.share < 0.05);
});
