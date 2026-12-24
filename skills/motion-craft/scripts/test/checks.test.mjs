// Reading time and voice check. The recognizer is replaced by a small script: no model is needed.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkSpeech, compareSpeech, numberWords, readingIssues, readingTime, spokenWords } from "../engine/index.mjs";

const dir = mkdtempSync(join(tmpdir(), "mk-checks-")), audio = join(dir, "voice.mp3"); writeFileSync(audio, "sound");
const script = (name, body) => { const f = join(dir, name); writeFileSync(f, `#!/usr/bin/env node\n${body}`); chmodSync(f, 0o755); return f; };
const hears = (text) => script("asr", `let s="";process.stdin.on("data",(d)=>s+=d).on("end",()=>{for(const l of s.trim().split("\\n"))console.log(JSON.stringify({id:JSON.parse(l).id,text:${JSON.stringify(text)}}))})`);
const broken = () => script("asr-broken", `console.error("model missing");process.exit(1)`);

test("reading time: too short is an error, tight is a warning, a fixed length only warns", () => {
  const f = (n, end, more) => readingIssues([{ name: "title", text: "a".repeat(n), start: 0, end, ...more }]);
  assert.equal(readingTime("a b"), 1); assert.equal(readingTime("a".repeat(30)), 2.5);
  assert.deepEqual(f(30, 2.5), []); assert.equal(f(30, 2.2)[0].level, "warning");
  const e = f(30, 1.5)[0]; assert.equal(e.level, "error"); assert.equal(e.need, 2); assert.equal(e.shown, 1.5);
  assert.equal(f(30, 0.5, { fixed: true })[0].level, "warning"); assert.deepEqual(f(0, 0), []);
});

test("numbers are compared as they are spoken", () => {
  assert.equal(numberWords(1500), "one thousand five hundred"); assert.equal(numberWords(42), "forty two"); assert.equal(numberWords(0), "zero"); assert.equal(numberWords(1000000), "one million");
  assert.equal(numberWords(1500, "tr"), "bin beş yüz"); assert.equal(numberWords(12000000, "tr"), "on iki milyon"); assert.equal(numberWords(1001, "tr"), "bin bir"); assert.equal(numberWords(12, "de"), "12");
  assert.equal(spokenWords("1,200 people, 20% of 3.05").join(" "), "one thousand two hundred people twenty percent of three point zero five");
  assert.equal(spokenWords("%20, 12,05 g ve 1.120 kişi; 12,8", { lang: "tr" }).join(" "), "yüzde yirmi on iki virgül sıfır beş g ve bin yüz yirmi kişi on iki virgül sekiz");
  assert.equal(spokenWords("%2,5", { lang: "tr" }).join(" "), "yüzde iki virgül beş");
});

test("compareSpeech: joined words and digits match, a wrong word is named", () => {
  assert.deepEqual(compareSpeech("Was he any one of 167?", "was he anyone of one hundred sixty seven"), { similarity: 1, suspects: [] });
  assert.deepEqual(compareSpeech("Kısa mıydı? 167 santim.", "kısamıydı yüz altmış yedi santim", { lang: "tr" }), { similarity: 1, suspects: [] });
  assert.deepEqual(compareSpeech("The bread weighed half a kilo", "the lemon weighed half a kilo").suspects, ["bread"]);
  assert.equal(compareSpeech("kcal", "kilocalorie", { say: (t) => t.replace(/kcal/g, "kilocalorie") }).similarity, 1);
});

test("checkSpeech: ok, warning, error; a missing or broken recognizer is reported, not hidden", async () => {
  const P = [{ name: "scene 1", file: audio, text: "The bread on the table weighed half a kilo." }];
  const level = async (t) => (await checkSpeech(P, { python: hears(t) })).results[0].level;
  assert.equal(await level("the bread on the table weighed half a kilo"), "ok"); assert.equal(await level("the lemon on the table weighed half a kilo"), "warning"); assert.equal(await level("the bread"), "error");
  assert.deepEqual(await checkSpeech(P, { python: null }), { status: "unavailable", results: [] });
  const b = await checkSpeech(P, { python: broken() }); assert.equal(b.status, "failed"); assert.match(b.reason, /model missing/);
  let kept = null; const cache = { read: () => kept, write: (x) => { kept = x; } };
  await checkSpeech(P, { python: hears("the bread on the table weighed half a kilo"), cache }); assert.ok(kept.key);
  assert.equal((await checkSpeech(P, { python: broken(), cache })).status, "checked", "the same recording is not listened to twice");
});

test("--listen: exit code 0 when the voice matches, 1 when it does not, 2 without a recognizer", () => {
  const txt = join(dir, "text.txt"); writeFileSync(txt, "The bread on the table weighed half a kilo.");
  const cli = (python, ...more) => spawnSync(process.execPath, [join(dirname(fileURLToPath(import.meta.url)), "..", "motion.mjs"), "--listen", audio, ...more], { encoding: "utf8", env: { ...process.env, MK_ASR_PYTHON: python } });
  assert.equal(cli(hears("the bread on the table weighed half a kilo"), "--text", txt).status, 0);
  const r = cli(hears("the lemon on the table weighed half a kilo"), "--text", txt); assert.equal(r.status, 1); assert.match(r.stdout, /bread/);
  assert.equal(cli("", "--text", txt).status, 2); assert.equal(cli(broken(), "--text", txt).status, 2); assert.match(cli("").stderr, /needs --text/);
});
