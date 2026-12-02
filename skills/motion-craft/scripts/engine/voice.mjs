// Voice-over: speak a narration with a text-to-speech provider, and find word times in any recording.
//
//   speak({ text, voice: "say:Samantha", out })   → { audio, words? }
//   wordsFromAudio({ text, audio })                → [[word, start, end], …]
//
// Providers: "say" (macOS, free, offline), "openai" (OPENAI_API_KEY), "elevenlabs" (ELEVENLABS_API_KEY; returns its own
// word times). The narration text is sent to the provider only when one of the two services is chosen.
// Word times without a model: the recording's pauses are matched to the breaks in the text (sentence ends, commas), and
// inside each phrase the words share its time in proportion to their length. Exact for phrase boundaries, approximate
// inside a phrase; good enough for word-level captions and for T.w. A word list from an aligner (Whisper, the TTS service)
// is better when you have one: pass it as --words.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { ffmpegPath } from "./tools.mjs";
import { audioDuration } from "./timing.mjs";

const PROVIDERS = ["say", "openai", "elevenlabs"];
/** "say:Samantha" | "openai:alloy" | "elevenlabs:<voice id>" | "Samantha" (a bare name means say) */
export function parseVoice(v) {
  const s = String(v ?? "").trim(); if (!s) throw new Error("voice: give a voice, e.g. say:Samantha, openai:alloy or elevenlabs:<voice id>");
  const i = s.indexOf(":"), provider = i > 0 && PROVIDERS.includes(s.slice(0, i)) ? s.slice(0, i) : "say", name = i > 0 && provider === s.slice(0, i) ? s.slice(i + 1) : s;
  return { provider, name };
}

const run = (cmd, args, what) => { const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 1 << 26 }); if (r.status !== 0) throw new Error(`${what} failed: ${(r.stderr || r.error?.message || "").trim().split("\n").pop()}`); return r; };
const toM4a = (src, out) => run(ffmpegPath, ["-v", "error", "-y", "-i", src, "-ac", "1", "-ar", "44100", "-c:a", "aac", "-b:a", "128k", out], "ffmpeg");

/**
 * Speaks `text` into `out` (an .m4a file). Results are cached next to it: the same text, voice and rate are not spoken twice.
 * @returns { audio: path, words: [[w, s, e]] | null, cached: boolean }
 */
export async function speak({ text, voice, out, rate, lang }) {
  const { provider, name } = parseVoice(voice), key = createHash("sha256").update(JSON.stringify([text, provider, name, rate ?? null])).digest("hex").slice(0, 16);
  const meta = out.replace(/\.[^.]+$/, "") + ".json";
  if (existsSync(out) && existsSync(meta)) { try { const m = JSON.parse(readFileSync(meta, "utf8")); if (m.key === key) return { audio: out, words: m.words ?? null, cached: true }; } catch {} }
  mkdirSync(dirname(out), { recursive: true });
  let words = null;
  if (provider === "say") {
    if (process.platform !== "darwin") throw new Error("voice: the say provider needs macOS; use openai:… or elevenlabs:…, or record the narration yourself");
    const tmp = out + ".aiff", txt = out + ".txt"; writeFileSync(txt, text);
    try { run("say", ["-v", name, ...(rate ? ["-r", String(rate)] : []), "-o", tmp, "-f", txt], `say -v ${name}`); toM4a(tmp, out); }
    finally { rmSync(tmp, { force: true }); rmSync(txt, { force: true }); }
  } else if (provider === "openai") {
    const k = process.env.OPENAI_API_KEY; if (!k) throw new Error("voice: set OPENAI_API_KEY to use openai voices");
    const r = await fetch("https://api.openai.com/v1/audio/speech", { method: "POST", headers: { authorization: `Bearer ${k}`, "content-type": "application/json" },
      body: JSON.stringify({ model: process.env.MK_OPENAI_TTS_MODEL ?? "gpt-4o-mini-tts", voice: name || "alloy", input: text, response_format: "mp3", ...(rate ? { speed: rate / 175 } : {}) }) });
    if (!r.ok) throw new Error(`voice: OpenAI answered ${r.status}: ${(await r.text()).slice(0, 200)}`);
    const tmp = out + ".mp3"; writeFileSync(tmp, Buffer.from(await r.arrayBuffer())); try { toM4a(tmp, out); } finally { rmSync(tmp, { force: true }); }
  } else {
    const k = process.env.ELEVENLABS_API_KEY; if (!k) throw new Error("voice: set ELEVENLABS_API_KEY to use elevenlabs voices");
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(name)}/with-timestamps`, { method: "POST", headers: { "xi-api-key": k, "content-type": "application/json" },
      body: JSON.stringify({ text, model_id: process.env.MK_ELEVENLABS_MODEL ?? "eleven_multilingual_v2" }) });
    if (!r.ok) throw new Error(`voice: ElevenLabs answered ${r.status}: ${(await r.text()).slice(0, 200)}`);
    const j = await r.json(), tmp = out + ".mp3"; writeFileSync(tmp, Buffer.from(j.audio_base64, "base64")); try { toM4a(tmp, out); } finally { rmSync(tmp, { force: true }); }
    const A = j.alignment; if (A?.characters?.length) words = wordsFromCharacters(A.characters, A.character_start_times_seconds, A.character_end_times_seconds);
  }
  if (!words) words = wordsFromAudio({ text, audio: out, lang });
  writeFileSync(meta, JSON.stringify({ key, voice, words }, null, 0) + "\n");
  return { audio: out, words, cached: false };
}

// Character times (ElevenLabs) → word times.
function wordsFromCharacters(chars, starts, ends) {
  const out = []; let cur = "", s = null, e = null;
  chars.forEach((c, i) => { if (/\s/.test(c)) { if (cur) out.push([cur, s, e]); cur = ""; s = null; return; } if (s === null) s = starts[i]; cur += c; e = ends[i]; });
  if (cur) out.push([cur, s, e]);
  return out.map(([w, a, b]) => [w, Math.round(a * 1000) / 1000, Math.round(b * 1000) / 1000]);
}

/** Pauses in a recording: [[start, end], …] in seconds. */
export function silences(audio, { noise = -38, min = 0.12 } = {}) {
  const r = spawnSync(ffmpegPath, ["-hide_banner", "-i", audio, "-af", `silencedetect=noise=${noise}dB:d=${min}`, "-f", "null", "-"], { encoding: "utf8", maxBuffer: 1 << 26 });
  if (r.status !== 0) throw new Error(`could not read audio: ${audio}`);
  const out = []; let s = null;
  for (const m of r.stderr.matchAll(/silence_(start|end): ([\d.]+)/g)) { if (m[1] === "start") s = Number(m[2]); else { out.push([s ?? 0, Number(m[2])]); s = null; } }
  if (s !== null) out.push([s, Infinity]);
  return out;
}

/**
 * Word times for a recording of `text`, without a model. Breaks in the text (after . ! ? … strongly, after , ; : weakly) are
 * matched in order to the pauses nearest to where they are expected; each phrase's words then share its span by length.
 */
export function wordsFromAudio({ text, audio, duration }) {
  const toks = String(text).replace(/\s+/g, " ").trim().split(" ").filter(Boolean); if (!toks.length) return [];
  const D = duration ?? audioDuration(audio), sil = silences(audio).map(([a, b]) => [a, Math.min(b, D)]);
  const lead = sil.length && sil[0][0] <= 0.05 ? sil[0][1] : 0, tail = sil.length && sil[sil.length - 1][1] >= D - 0.05 ? sil[sil.length - 1][0] : D;
  const inner = sil.filter(([a, b]) => a > lead + 0.05 && b < tail - 0.05);
  const weight = (w) => w.replace(/[^\p{L}\p{N}]/gu, "").length + 1, total = toks.reduce((n, w) => n + weight(w), 0);
  // Candidate breaks after token i, with the share of the text before them.
  const breaks = []; let acc = 0;
  toks.forEach((w, i) => { acc += weight(w); if (i < toks.length - 1) { const strong = /[.!?…]["'”’)]*$/.test(w), weak = /[,;:—–]["'”’)]*$/.test(w); if (strong || weak) breaks.push({ i, at: lead + (acc / total) * (tail - lead), strong }); } });
  // Match breaks to pauses in order: a pause can serve one break; strong breaks may look further away than weak ones.
  const cuts = []; let from = 0;
  for (const b of breaks) {
    let best = -1, bd = Infinity;
    for (let k = from; k < inner.length; k++) { const mid = (inner[k][0] + inner[k][1]) / 2, d = Math.abs(mid - b.at), tol = b.strong ? 2.5 : 1.0; if (d <= tol && d < bd) { bd = d; best = k; } }
    if (best >= 0) { cuts.push({ i: b.i, end: inner[best][0], start: inner[best][1] }); from = best + 1; }
  }
  // Phrases between cuts; words share each phrase's span by length.
  const words = []; let i0 = 0, s0 = lead;
  for (const c of [...cuts, { i: toks.length - 1, end: tail, start: tail }]) {
    const ph = toks.slice(i0, c.i + 1), w = ph.reduce((n, x) => n + weight(x), 0), span = Math.max(0.05, c.end - s0); let t = s0;
    for (const x of ph) { const d = (weight(x) / w) * span; words.push([x, Math.round(t * 1000) / 1000, Math.round((t + d * 0.92) * 1000) / 1000]); t += d; }
    i0 = c.i + 1; s0 = c.start;
  }
  return words;
}
