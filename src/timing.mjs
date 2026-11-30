// Anlatımın cümle zamanları. Girdi: { text, duration?, words?: [[sözcük, başla, bitir]], audio? }.
// Öncelik: kelime zamanı → sesteki sessizlikler → harf hızından tahmin (taslak, ses yok).
import { spawnSync } from "node:child_process";
import { ffmpegPath } from "./tools.mjs";

export function sentences(text) {
  // "5.550" ve "3.000.000" gibi sayılardaki nokta cümle sonu değildir: rakamdan önce gelen nokta cümleyi bölmez.
  return text.replace(/\s+/g, " ").trim().match(/(?:[^.!?]|\.(?=\d))+[.!?]+["'”’)]*\s*|(?:[^.!?]|\.(?=\d))+$/g).map((s) => s.trim()).filter(Boolean);
}

function silenceEnds(mp3) {
  // silencedetect raporu stderr'e yazılır.
  const r = spawnSync(ffmpegPath, ["-hide_banner", "-i", mp3, "-af", "silencedetect=noise=-38dB:d=0.18", "-f", "null", "-"], { encoding: "utf8" });
  return [...r.stderr.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
}

export const DRAFT_CHARS_PER_SECOND = 17;

export function timingOf({ text, duration, words, audio, lang = "tr" }) {
  const sents = sentences(text);
  if (!audio && !words?.length) {
    let t = 0;
    const cues = sents.map((s) => { const start = Math.round(t * 100) / 100; t += s.length / DRAFT_CHARS_PER_SECOND + 0.3; return { text: s, start, end: Math.round(t * 100) / 100 }; });
    return { duration: Math.round(t * 100) / 100, cues, draft: true };
  }
  if (!duration) duration = audioDuration(audio);
  if (Array.isArray(words) && words.length) {
    const norm = (w) => w.toLocaleLowerCase(lang).replace(/[^\p{L}\p{N}]/gu, "");
    const ws = words.map(([w, s]) => [norm(w), s]).filter(([w]) => w);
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
  if (!m) throw new Error(`ses süresi okunamadı: ${path}`);
  return Math.round((+m[1] * 3600 + +m[2] * 60 + +m[3]) * 100) / 100;
}
