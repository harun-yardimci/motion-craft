// Tarayıcı gerektirmeyen temel denetimler: node --test
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sentences, timingOf } from "../src/timing.mjs";
import { audioArgs, beatKit, collectSounds, detectBeats } from "../src/audio.mjs";
import { ffmpegPath } from "../src/tools.mjs";

test("sentences: boş metin ve sayı içindeki nokta", () => {
  assert.deepEqual(sentences("   "), []);
  assert.deepEqual(sentences("!?"), []);
  assert.deepEqual(sentences("Yükseklik 5.550 metre. Sonra indi!"), ["Yükseklik 5.550 metre.", "Sonra indi!"]);
});

test("timingOf: taslak, anlatımsız süre, sessiz kelime listesi", () => {
  const d = timingOf({ text: "Bir cümle. İki cümle." });
  assert.equal(d.draft, true); assert.equal(d.cues.length, 2); assert.equal(d.cues[0].start, 0);
  assert.deepEqual(timingOf({ text: "", duration: 12 }), { duration: 12, cues: [] });
  assert.throws(() => timingOf({ text: "" }), /anlatım metni boş/);
  assert.throws(() => timingOf({ text: "Merhaba.", audio: "/yok/boyle.mp3" }), /ses dosyası yok/);
  // Süre verilmişse eksik ses engel değildir (bağdaştırıcı kayıtları): kelime zamanı varsa dosya okunmaz, yoksa zamanlar tahminîdir.
  assert.equal(timingOf({ text: "Merhaba. Dünya.", audio: "/yok/boyle.mp3", duration: 3 }).cues.length, 2);
  assert.equal(timingOf({ text: "Merhaba dünya.", audio: "/yok/boyle.mp3", duration: 2, words: [["Merhaba", 0.1, 0.5], ["dünya.", 0.6, 1]] }).duration, 2);
  const w = timingOf({ text: "Merhaba dünya. Nasılsın?", words: [["Merhaba", 0.2, 0.6], ["dünya.", 0.7, 1.1], ["Nasılsın?", 1.6, 2.2]] });
  assert.equal(w.duration, 2.5); assert.equal(w.cues[1].start, 1.6);
  assert.throws(() => timingOf({ text: "Merhaba.", words: [["!", 0, 0.2]] }), /sözcük yok/);
  assert.throws(() => timingOf({ text: "Merhaba.", words: [["a"]] }), /kelime zamanı geçersiz/);
});

test("collectSounds: geçişte açık sfx, sfx: true olmadan da çalar", () => {
  const base = { scene: [], theme: null, resolveFile: (p) => p };
  assert.deepEqual(collectSounds({ ...base, extras: { transitions: [{ at: 2, type: "whip", sfx: "impact" }, { at: 4, type: "whip" }] } }).map((s) => [s.name, s.at]), [["impact", 2]]);
  assert.deepEqual(collectSounds({ ...base, extras: { sfx: true, transitions: [{ at: 4, type: "whip" }, { at: 6, type: "fade" }, { at: 8, type: "whip", sfx: false }] } }).map((s) => s.name), ["whoosh"]);
  assert.throws(() => collectSounds({ ...base, extras: { sounds: [{ at: 1, name: "yok" }] } }), /efekt sesi yok/);
  assert.throws(() => collectSounds({ ...base, extras: { sounds: [{ name: "pop" }] } }), /ses zamanı yok/);
});

test("audioArgs: sade zincir 1.2 ile aynı; baştan önce başlayan efekt kırpılır", () => {
  assert.equal(audioArgs({ narration: "a.mp3", sounds: [], music: null, total: 5 }).filter, "[1:a]apad=pad_dur=1.0[a]");
  const f = audioArgs({ narration: null, music: null, total: 5, sounds: [{ name: "riser", at: 0.5, gain: 1 }] }).filter;
  assert.match(f, /atrim=start=0\.620,asetpts=PTS-STARTPTS,adelay=0:all=1/);
  assert.doesNotMatch(audioArgs({ narration: null, music: null, total: 5, sounds: [{ name: "pop", at: 2, gain: 1 }] }).filter, /atrim=start/);
});

test("detectBeats: sessiz parça kilitlenmez, örnek parçada tempo bulunur", () => {
  const dir = mkdtempSync(join(tmpdir(), "mk-")), silent = join(dir, "sessiz.wav");
  assert.equal(spawnSync(ffmpegPath, ["-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", "4", silent]).status, 0);
  assert.deepEqual(detectBeats(silent), { bpm: 0, beats: [], confidence: 0 });
  const r = detectBeats(new URL("../ornek/ses/ritim.m4a", import.meta.url).pathname);
  assert.ok(r.bpm >= 70 && r.bpm <= 180 && r.beats.length > 4);
  assert.equal(beatKit(null).snap(1.23), 1.23);
});

test("altyazı: SRT dışa aktarım ve SRT'den kelime zamanı", async () => {
  const { srtOf, vttOf, subtitleCues, wordsFromSubtitles } = await import("../src/timing.mjs");
  const timing = timingOf({ text: "Merhaba dünya. Nasılsın?", words: [["Merhaba", 0.2, 0.6], ["dünya.", 0.7, 1.1], ["Nasılsın?", 1.6, 2.2]] });
  assert.deepEqual(subtitleCues(timing).map((c) => c.text), ["Merhaba dünya.", "Nasılsın?"]);
  assert.match(srtOf(timing), /^1\n00:00:00,200 --> 00:00:01,600\nMerhaba dünya\.\n\n2\n00:00:01,600 --> /);
  assert.match(vttOf(timing), /^WEBVTT\n\n00:00:00\.200 --> /);
  const w = wordsFromSubtitles("1\n00:00:01,000 --> 00:00:03,000\nBir <i>iki</i> üç\n\n2\n00:00:04,000 --> 00:00:05,000\nDört\n");
  assert.deepEqual(w.map((x) => x[0]), ["Bir", "iki", "üç", "Dört"]);
  assert.equal(w[0][1], 1); assert.equal(w[3][1], 4); assert.ok(w[2][2] <= 3);
  assert.throws(() => wordsFromSubtitles("boş"), /zamanlı satır yok/);
});
