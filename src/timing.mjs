// Anlatımın cümle zamanları. Girdi: { text, duration?, words?: [[sözcük, başla, bitir]], audio? }.
// Öncelik: kelime zamanı → sesteki sessizlikler → harf hızından tahmin (taslak, ses yok).
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { ffmpegPath } from "./tools.mjs";

export function sentences(text) {
  // "5.550" ve "3.000.000" gibi sayılardaki nokta cümle sonu değildir: rakamdan önce gelen nokta cümleyi bölmez.
  return (String(text ?? "").replace(/\s+/g, " ").trim().match(/(?:[^.!?]|\.(?=\d))+[.!?]+["'”’)]*\s*|(?:[^.!?]|\.(?=\d))+$/g) ?? []).map((s) => s.trim()).filter(Boolean);
}

function silenceEnds(mp3) {
  // silencedetect raporu stderr'e yazılır.
  const r = spawnSync(ffmpegPath, ["-hide_banner", "-i", mp3, "-af", "silencedetect=noise=-38dB:d=0.18", "-f", "null", "-"], { encoding: "utf8" });
  return [...r.stderr.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
}

export const DRAFT_CHARS_PER_SECOND = 17;

export function timingOf({ text, duration, words, audio, lang = "tr" }) {
  const sents = sentences(text);
  // Eksik ses dosyası yalnız süre de bilinmiyorsa engeldir. Süre verilmişse (bağdaştırıcıların kaydı) 1.3.0'daki gibi sürer:
  // kelime zamanı varsa dosyaya hiç bakılmaz, yoksa cümleler harf sayısına göre dağıtılır (sessizlik okunamaz) ve uyarı yazılır.
  // Böylece sesi yerelde olmayan eski dersin denetimi ve kare tabakası çalışır; video çekimi eksik seste yine hata verir (core).
  if (audio && !existsSync(audio)) {
    if (!duration) throw new Error(`ses dosyası yok: ${audio}`);
    if (sents.length && !words?.length) console.error(`uyarı: ses dosyası yok, cümle zamanları tahminî: ${audio}`);
  }
  if (duration != null && duration !== 0 && !(duration > 0)) throw new Error(`süre geçersiz: ${duration}`);
  // Anlatımsız video (müzikli jenerik, alıntı kartı): metin yok, süre açıkça verilir.
  if (!sents.length) {
    if (!duration && !audio) throw new Error("anlatım metni boş: metin ya da açık süre (duration) gerekli");
    return { duration: duration ?? audioDuration(audio), cues: [], ...(words?.length ? { words } : {}) };
  }
  if (!audio && !words?.length) {
    let t = 0;
    const cues = sents.map((s) => { const start = Math.round(t * 100) / 100; t += s.length / DRAFT_CHARS_PER_SECOND + 0.3; return { text: s, start, end: Math.round(t * 100) / 100 }; });
    return { duration: Math.round(t * 100) / 100, cues, draft: true };
  }
  if (Array.isArray(words) && words.length) {
    for (const w of words) if (!Array.isArray(w) || typeof w[0] !== "string" || !Number.isFinite(w[1])) throw new Error(`kelime zamanı geçersiz: ${JSON.stringify(w)} ([sözcük, başla, bitir] bekleniyor)`);
    // Ses yoksa süre son kelimenin bitişinden alınır.
    if (!duration) duration = audio ? audioDuration(audio) : Math.round(Math.max(...words.map((w) => w[2] ?? w[1])) * 100) / 100 + 0.3;
    const norm = (w) => w.toLocaleLowerCase(lang).replace(/[^\p{L}\p{N}]/gu, "");
    const ws = words.map(([w, s]) => [norm(w), s]).filter(([w]) => w);
    if (!ws.length) throw new Error("kelime zamanlarında sözcük yok (yalnız noktalama)");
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
  if (!m) throw new Error(`ses süresi okunamadı: ${path}`);
  return Math.round((+m[1] * 3600 + +m[2] * 60 + +m[3]) * 100) / 100;
}

// ── Altyazı dosyası (1.5) ───────────────────────────────────────────────────────────────────
const stamp = (t, sep) => { const ms = Math.max(0, Math.round(t * 1000)), p = (n, l = 2) => String(n).padStart(l, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}${sep}${p(ms % 1000, 3)}`; };
// Altyazı parçaları: kelime zamanı varsa kısa parçalar (en çok maxChars harf, cümle sonunda ve uzun duraklamada bölünür),
// yoksa cümleler. Çıktı: [{ start, end, text }].
export function subtitleCues(timing, { maxChars = 38, maxGap = 0.6 } = {}) {
  const ws = timing.words;
  if (!ws?.length) return timing.cues.map((c) => ({ start: c.start, end: c.end, text: c.text }));
  const out = []; let cur = [];
  const flush = () => { if (cur.length) out.push({ start: cur[0][1], end: cur[cur.length - 1][2] ?? cur[cur.length - 1][1] + 0.4, text: cur.map((w) => w[0]).join(" ") }); cur = []; };
  ws.forEach((w, i) => {
    const len = cur.reduce((a, x) => a + x[0].length + 1, 0), gap = cur.length ? w[1] - (ws[i - 1][2] ?? ws[i - 1][1]) : 0;
    if (cur.length && (len + w[0].length > maxChars || gap > maxGap)) flush();
    cur.push(w);
    if (/[.!?…]["'”’)]*$/.test(w[0])) flush();
  });
  flush();
  // Parça bir sonraki başlayana kadar ekranda kalır (en çok 0,8 sn), üst üste binmez.
  out.forEach((c, i) => { const next = out[i + 1]?.start ?? timing.duration; c.end = Math.round(Math.max(c.start + 0.2, Math.min(next, c.end + 0.8)) * 1000) / 1000; });
  return out;
}
export function srtOf(timing, opt) { return subtitleCues(timing, opt).map((c, i) => `${i + 1}\n${stamp(c.start, ",")} --> ${stamp(c.end, ",")}\n${c.text}\n`).join("\n"); }
export function vttOf(timing, opt) { return "WEBVTT\n\n" + subtitleCues(timing, opt).map((c) => `${stamp(c.start, ".")} --> ${stamp(c.end, ".")}\n${c.text}\n`).join("\n"); }
// SRT/VTT → kelime zamanları: her parçanın süresi sözcüklerine harf sayısıyla orantılı dağıtılır (yaklaşık; gerçek kelime
// hizalaması yoksa altyazı görünümleri ve T.w için yeterli).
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
  if (!words.length) throw new Error("altyazı dosyasında zamanlı satır yok");
  return words;
}
