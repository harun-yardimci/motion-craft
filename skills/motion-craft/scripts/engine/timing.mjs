// Sentence timings of the narration. Input: { text, duration?, words?: [[word, start, end]], audio? }.
// Priority: word timings → silences in the audio → estimate from character rate (draft, no audio).
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { ffmpegPath } from "./tools.mjs";

export function sentences(text) {
  // The dot in numbers like "5.550" and "3.000.000" is not a sentence end: a dot that comes before a digit does not split the sentence.
  return (String(text ?? "").replace(/\s+/g, " ").trim().match(/(?:[^.!?]|\.(?=\d))+[.!?]+["'”’)]*\s*|(?:[^.!?]|\.(?=\d))+$/g) ?? []).map((s) => s.trim()).filter(Boolean);
}

function silenceEnds(mp3) {
  // The silencedetect report is written to stderr.
  const r = spawnSync(ffmpegPath, ["-hide_banner", "-i", mp3, "-af", "silencedetect=noise=-38dB:d=0.18", "-f", "null", "-"], { encoding: "utf8" });
  return [...r.stderr.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
}

export const DRAFT_CHARS_PER_SECOND = 17;

// estimateWords: in a draft (no audio, no word times) also estimate a time for every word, so captions, kinetic sync
// and T.w work before the voice exists. Off by default so that callers of earlier versions get the same result.
export function timingOf({ text, duration, words, audio, lang = "tr", estimateWords = false }) {
  if (words != null && !Array.isArray(words)) throw new Error("word times must be a list of [word, start, end] (a file path is accepted by the CLI: --words, or narration.words in the scene)");
  const sents = sentences(text);
  // A missing audio file is an error only when the duration is unknown too. With a duration (an adapter's record) timing goes on:
  // with word times the file is never read; without them sentences are spread by character count (silences cannot be read) and a
  // warning is printed. Lint and the contact sheet then work without the recording; rendering the video still fails (core).
  if (audio && !existsSync(audio)) {
    if (!duration) throw new Error(`audio file not found: ${audio}`);
    if (sents.length && !words?.length) console.error(`warning: audio file not found, sentence times are estimated: ${audio}`);
  }
  if (duration != null && duration !== 0 && !(duration > 0)) throw new Error(`invalid duration: ${duration}`);
  // Video without narration (title sequence with music, quote card): no text, the duration is given explicitly.
  if (!sents.length) {
    if (!duration && !audio) throw new Error("narration text is empty: text or an explicit duration (duration) is required");
    return { duration: duration ?? audioDuration(audio), cues: [], ...(words?.length ? { words } : {}) };
  }
  if (!audio && !words?.length) {
    let t = 0;
    const cues = sents.map((s) => { const start = Math.round(t * 100) / 100; t += s.length / DRAFT_CHARS_PER_SECOND + 0.3; return { text: s, start, end: Math.round(t * 100) / 100 }; });
    const out = { duration: Math.round(t * 100) / 100, cues, draft: true };
    if (estimateWords) out.words = cues.flatMap((c) => { const toks = c.text.split(/\s+/).filter(Boolean), total = toks.reduce((n, w) => n + w.length + 1, 0), span = c.end - c.start - 0.3; let at = c.start; return toks.map((w) => { const d = ((w.length + 1) / total) * span, r = [w, Math.round(at * 100) / 100, Math.round((at + d * 0.9) * 100) / 100]; at += d; return r; }); });
    return out;
  }
  if (Array.isArray(words) && words.length) {
    for (const w of words) if (!Array.isArray(w) || typeof w[0] !== "string" || !Number.isFinite(w[1])) throw new Error(`invalid word timing: ${JSON.stringify(w)} (expected [word, start, end])`);
    // Without audio the duration is taken from the end of the last word.
    if (!duration) duration = audio ? audioDuration(audio) : Math.round(Math.max(...words.map((w) => w[2] ?? w[1])) * 100) / 100 + 0.3;
    const norm = (w) => w.toLocaleLowerCase(lang).replace(/[^\p{L}\p{N}]/gu, "");
    const ws = words.map(([w, s]) => [norm(w), s]).filter(([w]) => w);
    if (!ws.length) throw new Error("no words in the word timings (punctuation only)");
    let wi = 0;
    const starts = sents.map((s) => {
      const toks = s.split(/\s+/).map(norm).filter(Boolean);
      let k = wi;
      while (k < ws.length && ws[k][0] !== toks[0]) k++;
      if (k >= ws.length) k = wi;
      wi = k + toks.length;
      return Math.round(ws[Math.min(k, ws.length - 1)][1] * 100) / 100;
    });
    starts[0] = 0;
    return { duration, words, cues: sents.map((s, i) => ({ text: s, start: starts[i], end: i + 1 < sents.length ? starts[i + 1] : duration })) };
  }
  if (!duration) duration = audioDuration(audio);
  const ends = silenceEnds(audio);
  const total = sents.reduce((a, s) => a + s.length, 0);
  let acc = 0;
  let prev = 0;
  const starts = sents.map((s, i) => {
    const expected = (acc / total) * duration;
    acc += s.length;
    if (i === 0) return 0;
    let best = null;
    for (const e of ends) if (e > prev + 0.6 && Math.abs(e - expected) <= 3 && (best === null || Math.abs(e - expected) < Math.abs(best - expected))) best = e;
    prev = best ?? Math.max(expected, prev + 0.6);
    return Math.round(prev * 100) / 100;
  });
  return {
    duration,
    cues: sents.map((s, i) => ({ text: s, start: starts[i], end: i + 1 < sents.length ? starts[i + 1] : duration })),
  };
}


export function audioDuration(path) {
  const m = /Duration: (\d+):(\d+):([\d.]+)/.exec(spawnSync(ffmpegPath, ["-hide_banner", "-i", path], { encoding: "utf8" }).stderr ?? "");
  if (!m) throw new Error(`could not read audio duration: ${path}`);
  return Math.round((+m[1] * 3600 + +m[2] * 60 + +m[3]) * 100) / 100;
}

// ── Subtitle file (1.5) ───────────────────────────────────────────────────────────────────
const stamp = (t, sep) => { const ms = Math.max(0, Math.round(t * 1000)), p = (n, l = 2) => String(n).padStart(l, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}${sep}${p(ms % 1000, 3)}`; };
// Subtitle chunks: with word timings, short chunks (at most maxChars characters, split at sentence ends and at long pauses),
// otherwise sentences. Output: [{ start, end, text }].
export function subtitleCues(timing, { maxChars = 38, maxGap = 0.6 } = {}) {
  const ws = timing.words;
  if (!ws?.length) return timing.cues.map((c) => ({ start: c.start, end: c.end, text: c.text }));
  // Groups end at sentence ends and at long pauses; a group longer than maxChars is cut into balanced pieces, so no
  // chunk is left with a single orphaned word.
  const groups = []; let g = [];
  ws.forEach((w, i) => {
    const gap = g.length ? w[1] - (ws[i - 1][2] ?? ws[i - 1][1]) : 0;
    if (g.length && gap > maxGap) { groups.push(g); g = []; }
    g.push(w); if (/[.!?…]["'”’)]*$/.test(w[0])) { groups.push(g); g = []; }
  });
  if (g.length) groups.push(g);
  const out = [], push = (c) => out.push({ start: c[0][1], end: c[c.length - 1][2] ?? c[c.length - 1][1] + 0.4, text: c.map((w) => w[0]).join(" ") });
  for (const grp of groups) {
    const len = grp.reduce((a, w) => a + w[0].length + 1, 0) - 1, n = Math.ceil(len / maxChars);
    if (n <= 1) { push(grp); continue; }
    // Cut at the word boundary nearest each 1/n of the length; prefer a comma within a few characters.
    let start = 0, acc = 0; const target = len / n, cuts = [];
    grp.forEach((w, i) => { acc += w[0].length + 1; if (cuts.length < n - 1 && i < grp.length - 1 && acc >= target * (cuts.length + 1) - (/[,;:]$/.test(w[0]) ? 6 : 0)) cuts.push(i + 1); });
    for (const c of [...cuts, grp.length]) { push(grp.slice(start, c)); start = c; }
  }
  // A chunk stays on screen until the next one starts (at most 0.8 s) and never overlaps.
  out.forEach((c, i) => { const next = out[i + 1]?.start ?? timing.duration; c.end = Math.round(Math.max(c.start + 0.2, Math.min(next, c.end + 0.8)) * 1000) / 1000; });
  return out;
}
export function srtOf(timing, opt) { return subtitleCues(timing, opt).map((c, i) => `${i + 1}\n${stamp(c.start, ",")} --> ${stamp(c.end, ",")}\n${c.text}\n`).join("\n"); }
export function vttOf(timing, opt) { return "WEBVTT\n\n" + subtitleCues(timing, opt).map((c) => `${stamp(c.start, ".")} --> ${stamp(c.end, ".")}\n${c.text}\n`).join("\n"); }
// SRT/VTT → word timings: each chunk's duration is spread over its words in proportion to character count (approximate; without real
// word alignment it is enough for caption looks and T.w).
export function wordsFromSubtitles(text) {
  const sec = (s) => { const m = /(?:(\d+):)?(\d+):(\d+)[.,](\d+)/.exec(s); return +(m[1] ?? 0) * 3600 + +m[2] * 60 + +m[3] + +m[4].padEnd(3, "0").slice(0, 3) / 1000; };
  const words = [];
  for (const block of String(text).replace(/\r/g, "").split(/\n\s*\n/)) {
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean), ti = lines.findIndex((l) => l.includes("-->"));
    if (ti < 0) continue;
    const [a, b] = lines[ti].split("-->").map((x) => sec(x.trim())), toks = lines.slice(ti + 1).join(" ").replace(/<[^>]+>/g, "").split(/\s+/).filter(Boolean);
    if (!toks.length || !(b > a)) continue;
    const total = toks.reduce((n, w) => n + w.length + 1, 0); let t = a;
    for (const w of toks) { const d = ((w.length + 1) / total) * (b - a); words.push([w, Math.round(t * 1000) / 1000, Math.round((t + d * 0.92) * 1000) / 1000]); t += d; }
  }
  if (!words.length) throw new Error("no timed lines in the subtitle file");
  return words;
}
