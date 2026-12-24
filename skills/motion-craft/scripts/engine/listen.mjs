// Voice check (2.19): does the recording say the narration? A local speech recognizer (listen.py, optional) writes down what
// it hears and the two texts are compared letter by letter.
//
//   compareSpeech(text, heard, { lang })            → { similarity, suspects: [word] }
//   checkSpeech([{ name, file, text }], { python }) → { status, reason?, results: [{ level, name, text, heard, similarity, suspects }] }
//
// status: "checked", "unavailable" (no recognizer) or "failed" (reason says why). It never throws for a recognizer problem,
// and an unchecked recording is never reported as good: the caller has to look at status.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { letters } from "./reading.mjs";

// Below `similarity` the recording does not say the text (cut off, wrong file, garbled): an error. Single words are only
// warnings, because the recognizer itself gets names and short words wrong. Very short lines are never an error.
export const LISTEN = { similarity: 0.75, word: 0.6, minLetters: 20 };

const threes = (s) => { const g = []; for (; s; s = s.slice(0, -3)) g.push(Number(s.slice(-3))); return g; };
const EN1 = ["", ..."one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ")], EN10 = ["", "", ..."twenty thirty forty fifty sixty seventy eighty ninety".split(" ")];
const TR1 = ["", ..."bir iki üç dört beş altı yedi sekiz dokuz".split(" ")], TR10 = ["", ..."on yirmi otuz kırk elli altmış yetmiş seksen doksan".split(" ")];
const join1 = (x) => x.filter(Boolean).join(" ");
const LANG = {
  en: { zero: "zero", ones: EN1, point: "point", decimal: ".", thousands: ",", percent: (n) => `${n} percent`, scale: ["", "thousand", "million", "billion", "trillion"],
    three: (g) => join1([g >= 100 ? `${EN1[Math.floor(g / 100)]} hundred` : "", g % 100 < 20 ? EN1[g % 100] : join1([EN10[Math.floor((g % 100) / 10)], EN1[g % 10]])]) },
  tr: { zero: "sıfır", ones: TR1, point: "virgül", decimal: ",", thousands: ".", percent: (n) => `yüzde ${n}`, scale: ["", "bin", "milyon", "milyar", "trilyon"], bareThousand: true,
    three: (g) => join1([g >= 200 ? TR1[Math.floor(g / 100)] : "", g >= 100 ? "yüz" : "", TR10[Math.floor((g % 100) / 10)], TR1[g % 10]]) },
};
const langOf = (lang) => LANG[String(lang ?? "en").toLowerCase().split("-")[0]];

/** 1500 → "one thousand five hundred" (en), "bin beş yüz" (tr). Other languages keep the digits. */
export function numberWords(n, lang = "en") {
  const L = langOf(lang), s = String(n).replace(/^0+(?=\d)/, ""); if (!L) return s;
  if (s === "0") return L.zero;
  if (s.length > 15) return [...s].map((d) => L.ones[d] || L.zero).join(" ");
  return join1(threes(s).map((g, k) => (!g ? "" : L.bareThousand && k === 1 && g === 1 ? L.scale[1] : join1([L.three(g), L.scale[k]]))).reverse());
}

/** Words as they are spoken: lower case, no punctuation, numbers and percentages in words. say: extra rewriting of both texts, e.g. units and brand names. */
export function spokenWords(text, { lang = "en", say = (t) => t } = {}) {
  const L = langOf(lang); let s = say(String(text ?? "")).toLocaleLowerCase(lang).normalize("NFC");
  if (L) {
    const esc = (c) => "\\" + c, num = `\\d+(?:${esc(L.decimal)}\\d+)?`;
    s = s.replace(new RegExp(`\\d{1,3}(?:${esc(L.thousands)}\\d{3})+(?!\\d)`, "g"), (x) => x.split(L.thousands).join(""))
      .replace(new RegExp(`%\\s*(${num})|(${num})\\s*%`, "g"), (_, a, b) => ` ${L.percent(a ?? b)} `)
      // Digits after the point: one by one in English, as a number in Turkish unless they start with a zero.
      .replace(new RegExp(`(\\d+)${esc(L.decimal)}(\\d+)`, "g"), (_, a, b) => ` ${numberWords(a, lang)} ${L.point} ${L === LANG.tr && b[0] !== "0" ? numberWords(b, lang) : [...b].map((d) => numberWords(d, lang)).join(" ")} `)
      .replace(/\d+/g, (x) => ` ${numberWords(x, lang)} `);
    if (L === LANG.tr) s = s.replace(/[âîû]/g, (c) => ({ â: "a", î: "i", û: "u" })[c]);
  }
  return s.replace(/['’]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim().split(" ").filter(Boolean);
}

/** Letter alignment (spaces do not count: "any one" and "anyone" are the same). suspects: words of the text that were heard differently. */
export function compareSpeech(text, heard, opts) {
  const words = spokenWords(text, opts), a = [...words.join("")], b = [...spokenWords(heard, opts).join("")];
  if (!a.length) return { similarity: 1, suspects: [] };
  const w = b.length + 1, D = new Uint32Array((a.length + 1) * w), cost = (i, j) => (a[i - 1] === b[j - 1] ? 0 : 1);
  for (let j = 0; j < w; j++) D[j] = j;
  for (let i = 1; i <= a.length; i++) { D[i * w] = i; for (let j = 1; j < w; j++) D[i * w + j] = Math.min(D[(i - 1) * w + j - 1] + cost(i, j), D[(i - 1) * w + j] + 1, D[i * w + j - 1] + 1); }
  const kept = new Uint8Array(a.length);
  for (let i = a.length, j = b.length; i > 0 && j > 0; ) {
    if (D[i * w + j] === D[(i - 1) * w + j - 1] + cost(i, j)) { if (!cost(i, j)) kept[i - 1] = 1; i--; j--; }
    else if (D[i * w + j] === D[(i - 1) * w + j] + 1) i--; else j--;
  }
  const suspects = []; let k = 0;
  for (const x of words) { const n = [...x].length; let hit = 0; for (let q = 0; q < n; q++) hit += kept[k + q]; k += n; if (n > 2 && hit / n < LISTEN.word) suspects.push(x); }
  return { similarity: Math.max(0, 1 - D[a.length * w + b.length] / Math.max(a.length, b.length)), suspects: [...new Set(suspects)] };
}

/** Python with faster-whisper installed: MK_ASR_PYTHON, or null. Setup: see listen.py. */
export const asrPython = () => { const p = process.env.MK_ASR_PYTHON; return p && existsSync(p) ? p : null; };

/** jobs: [{ id, file, lang }] → Map(id → { text } | { error }) */
export function transcribe(jobs, { python = asrPython(), timeout = 10 * 60_000 } = {}) {
  if (!python) return Promise.reject(new Error("no speech recognizer (set MK_ASR_PYTHON; see engine/listen.py)"));
  return new Promise((ok, fail) => {
    const c = spawn(python, [join(dirname(fileURLToPath(import.meta.url)), "listen.py")], { stdio: ["pipe", "pipe", "pipe"] }); let out = "", err = "", late = false;
    c.stdout.setEncoding("utf8"); c.stderr.setEncoding("utf8");
    c.stdout.on("data", (d) => { out += d; }); c.stderr.on("data", (d) => { err = (err + d).slice(-2000); });
    const t = setTimeout(() => { late = true; c.kill("SIGTERM"); }, timeout);
    c.stdin.on("error", () => {}); // it stopped early: the exit code says why
    c.on("error", (e) => { clearTimeout(t); fail(e); });
    c.on("close", (code) => {
      clearTimeout(t);
      if (code !== 0) return fail(new Error(late ? `no answer in ${Math.round(timeout / 1000)} s` : err.trim().split("\n").pop()?.slice(0, 160) || `exit code ${code}`));
      try { ok(new Map(out.split("\n").filter((x) => x.startsWith("{")).map((x) => JSON.parse(x)).map((x) => [x.id, x]))); } catch (e) { fail(e); }
    });
    c.stdin.end(jobs.map((j) => JSON.stringify(j) + "\n").join(""));
  });
}

/**
 * @param parts [{ name, file, text }]
 * @param cache { read(), write(entry) }: the same recordings and texts are not listened to twice.
 */
export async function checkSpeech(parts, { python = asrPython(), lang = "en", say, cache, timeout } = {}) {
  const P = parts.filter((p) => p.file && String(p.text ?? "").trim());
  if (!P.length) return { status: "checked", results: [] };
  if (!python) return { status: "unavailable", results: [] };
  let heard;
  try {
    const h = createHash("sha256").update(lang); for (const p of P) h.update(readFileSync(p.file)).update(p.text); const key = h.digest("hex").slice(0, 16), old = cache?.read();
    if (old?.key === key) heard = old.heard;
    else {
      const got = await transcribe(P.map((p, i) => ({ id: String(i), file: p.file, lang })), { python, timeout });
      heard = P.map((_, i) => { const r = got.get(String(i)); if (!r || r.error) throw new Error(r?.error ?? "no output"); return r.text; });
      cache?.write({ key, heard });
    }
  } catch (e) { return { status: "failed", reason: String(e.message).slice(0, 160), results: [] }; }
  return { status: "checked", results: P.map((p, i) => {
    const r = compareSpeech(p.text, heard[i], { lang, say }), bad = r.similarity < LISTEN.similarity && letters(p.text) >= LISTEN.minLetters;
    return { level: bad ? "error" : r.suspects.length ? "warning" : "ok", name: p.name, text: p.text, heard: heard[i], ...r };
  }) };
}
