// Ses katmanı (1.3): sentezlenmiş efekt sesleri, müzik karışımı ve ritim algılama. Ses dosyası dağıtılmaz:
// efektler ffmpeg'in kaynak süzgeçleriyle (aevalsrc, anoisesrc) üretilir; müzik sahnenin verdiği dosyadır.
import { spawnSync } from "node:child_process";
import { ffmpegPath } from "./tools.mjs";

const SR = 44100, sine = (expr, d) => `aevalsrc='${expr}':s=${SR}:d=${d}`, noise = (color, d, seed) => `anoisesrc=c=${color}:r=${SR}:d=${d}:a=0.9:s=${seed}`;
// Efekt: [süre, zincir(çıktı etiketi)] — zincir, filter_complex içinde kendi kaynağını kurar.
export const SFX = {
  // Hava sesi: iki bant gürültü; alçak bant önce, tiz bant sonra tepe yapar (yükselen süpürme duygusu).
  whoosh: (L) => `${noise("pink", 0.55, 11)},highpass=f=180,lowpass=f=1400,afade=t=in:d=0.2:curve=qsin,afade=t=out:st=0.2:d=0.33[${L}a];${noise("white", 0.55, 12)},highpass=f=1800,lowpass=f=7000,afade=t=in:d=0.32:curve=cub,afade=t=out:st=0.32:d=0.2,volume=0.55[${L}b];[${L}a][${L}b]amix=inputs=2:normalize=0[${L}]`,
  swish: (L) => `${noise("white", 0.3, 21)},highpass=f=1200,lowpass=f=6000,afade=t=in:d=0.12:curve=qsin,afade=t=out:st=0.12:d=0.18,volume=0.7[${L}]`,
  // Vuruş: düşen alçak sinüs + kısa gürültü patlaması.
  impact: (L) => `${sine("0.9*sin(2*PI*(48+70*exp(-t*16))*t)*exp(-t*6)", 0.7)}[${L}a];${noise("brown", 0.12, 31)},lowpass=f=900,afade=t=out:d=0.12,volume=0.8[${L}b];[${L}a][${L}b]amix=inputs=2:normalize=0[${L}]`,
  pop: (L) => `${sine("0.8*sin(2*PI*(260+820*exp(-t*38))*t)*exp(-t*30)", 0.16)}[${L}]`,
  tick: (L) => `${sine("0.6*sin(2*PI*2100*t)*exp(-t*120)", 0.05)}[${L}]`,
  ding: (L) => `${sine("0.5*sin(2*PI*1318.5*t)*exp(-t*4.5)+0.25*sin(2*PI*2637*t)*exp(-t*7)+0.12*sin(2*PI*3955*t)*exp(-t*10)", 1.3)}[${L}]`,
  glitch: (L) => `${sine("(random(0)*2-1)*gt(sin(2*PI*23*t)+sin(2*PI*7.3*t),0.85)*0.55+0.25*sin(2*PI*(90+1400*gt(sin(2*PI*17*t),0))*t)*gt(sin(2*PI*11*t),0.3)", 0.4)},afade=t=out:st=0.3:d=0.1[${L}]`,
  riser: (L) => `${noise("white", 1.2, 41)},highpass=f=900,lowpass=f=8000,afade=t=in:d=1.1:curve=cub,afade=t=out:st=1.12:d=0.08,volume=0.5[${L}a];${sine("0.3*sin(2*PI*(180+520*t*t)*t)*min(1,t)", 1.2)},afade=t=out:st=1.1:d=0.1[${L}b];[${L}a][${L}b]amix=inputs=2:normalize=0[${L}]`,
  shimmer: (L) => `${sine("0.2*(sin(2*PI*1760*t)+sin(2*PI*2217*t)+sin(2*PI*2637*t)+sin(2*PI*3520*t))*sin(PI*t/0.9)*(0.7+0.3*sin(2*PI*9*t))", 0.9)}[${L}]`,
  thud: (L) => `${sine("0.9*sin(2*PI*(42+40*exp(-t*22))*t)*exp(-t*9)", 0.45)}[${L}]`,
  air: (L) => `${noise("pink", 0.9, 51)},highpass=f=400,lowpass=f=2400,afade=t=in:d=0.45:curve=qsin,afade=t=out:st=0.45:d=0.45,volume=0.35[${L}]`,
  shutter: (L) => `${noise("white", 0.09, 61)},highpass=f=2500,afade=t=out:d=0.09,volume=0.8[${L}a];${noise("white", 0.07, 62)},highpass=f=1500,afade=t=out:d=0.07,adelay=110:all=1,volume=0.6[${L}b];[${L}a][${L}b]amix=inputs=2:normalize=0[${L}]`,
  type: (L) => `${sine("0.5*sin(2*PI*1500*t)*exp(-t*160)+0.3*(random(1)*2-1)*exp(-t*220)", 0.04)}[${L}]`,
};
// Sesin efekt içindeki "vuruş anı" (sn): efekt bu kadar erken başlar ki tepe noktası kesime denk gelsin.
const PEAK = { whoosh: 0.27, swish: 0.12, riser: 1.12, air: 0.45, shimmer: 0.4 };
// Geçiş türü → varsayılan efekt (sfx: true iken). Sakin geçişler sessizdir.
export const TRANSITION_SFX = { whip: "whoosh", push: "swish", cover: "swish", wipe: "swish", zoom: "whoosh", iris: "swish", clock: "swish", blinds: "swish", flash: "impact", punch: "thud", glitch: "glitch", leak: "shimmer", dissolve: "air", fade: null, dip: null, blur: "air" };

// Sahneden ses olaylarını topla: sounds: [{ at, name | src, gain }], öğede sfx: "pop" | { name, at, gain },
// sfx: true ise geçişlerin kendi sesi (transitions[].sfx ile değiştirilir ya da false ile kapatılır).
export function collectSounds({ scene, extras, theme, resolveFile }) {
  const out = [], push = (x, at) => { if (x === false || x == null) return; const s = typeof x === "string" ? { name: x } : x; out.push({ gain: 1, ...s, at: s.at ?? at, src: s.src ? resolveFile(s.src) : undefined }); };
  for (const s of extras.sounds ?? []) push(s, s.at);
  for (const o of scene) if (o.sfx) for (const s of Array.isArray(o.sfx) ? o.sfx : [o.sfx]) push(s, o.show?.[0] ?? 0);
  // Geçişte açıkça yazılan sfx her zaman çalar; varsayılan geçiş sesi yalnız sfx: true iken.
  for (const tr of extras.transitions ?? []) push(tr.sfx === undefined ? (extras.sfx ? TRANSITION_SFX[tr.type ?? theme?.transition ?? "fade"] : null) : tr.sfx === true ? TRANSITION_SFX[tr.type ?? theme?.transition ?? "fade"] : tr.sfx, tr.at);
  for (const s of out) if (!Number.isFinite(s.at)) throw new Error(`ses zamanı yok: ${JSON.stringify(s.name ?? s.src)} (at: saniye)`);
  for (const s of out) if (!s.src && !SFX[s.name]) throw new Error(`efekt sesi yok: "${s.name}" (olanlar: ${Object.keys(SFX).join(", ")})`);
  return out.sort((a, b) => a.at - b.at);
}

// ffmpeg ses bölümü: girdiler (anlatım ya da sessizlik hep 1. girdi; müzik ve dosya efektleri ardından) + filter_complex → [a].
export function audioArgs({ narration, sounds, music, total }) {
  const inputs = narration ? ["-i", narration] : ["-f", "lavfi", "-i", `anullsrc=r=${SR}:cl=mono`], parts = ["[1:a]aresample=44100,apad[nar]"], mix = [];
  let n = 2, narOut = "[nar]";
  if (music) {
    inputs.push("-stream_loop", "-1", "-ss", String(music.start ?? 0), "-i", music.file);
    const g = music.gain ?? 0.22, fade = `afade=t=in:d=${music.fadeIn ?? 0.6},afade=t=out:st=${Math.max(0, total - (music.fadeOut ?? 1.4)).toFixed(2)}:d=${music.fadeOut ?? 1.4}`;
    parts.push(`[${n}:a]aresample=44100,aformat=channel_layouts=mono,atrim=0:${total.toFixed(2)},volume=${g},${fade}[mus0]`);
    // Anlatım konuşurken müzik kısılır (yan zincir sıkıştırma); anlatım yoksa ya da duck: false ise dokunulmaz.
    if (narration && music.duck !== false) { parts.push("[nar]asplit=2[nar1][nar2]", `[mus0][nar2]sidechaincompress=threshold=0.02:ratio=${typeof music.duck === "number" ? music.duck : 6}:attack=15:release=450[mus]`); narOut = "[nar1]"; mix.push("[mus]"); } else mix.push("[mus0]");
    n++;
  }
  sounds.forEach((s, i) => {
    // Efekt videonun başından önce başlayacaksa başı kırpılır: tepe noktası yine kesime denk gelir (eskiden geç kalıyordu).
    const L = `fx${i}`, raw = s.at - (s.lead ?? PEAK[s.name] ?? 0), ms = Math.round(Math.max(0, raw) * 1000), cut = raw < -0.001 ? `atrim=start=${(-raw).toFixed(3)},asetpts=PTS-STARTPTS,` : "";
    if (s.src) { inputs.push("-i", s.src); parts.push(`[${n++}:a]aresample=44100,aformat=channel_layouts=mono,${cut}adelay=${ms}:all=1,volume=${s.gain}[${L}d]`); }
    else parts.push(SFX[s.name](L), `[${L}]aformat=channel_layouts=mono,${cut}adelay=${ms}:all=1,volume=${(s.gain * 0.5).toFixed(3)}[${L}d]`);
    mix.push(`[${L}d]`);
  });
  if (!mix.length) return { inputs, filter: "[1:a]apad=pad_dur=1.0[a]" }; // 1.2 ile aynı ses zinciri
  parts.push(`${narOut}${mix.join("")}amix=inputs=${mix.length + 1}:normalize=0:duration=first,alimiter=limit=0.95[a]`);
  return { inputs, filter: parts.join(";") };
}

// ── Ritim algılama ──────────────────────────────────────────────────────────────────────────
// Müzik dosyasından vuruş zamanları: enerji artışı zarfı → özilinti ile tempo → en iyi faz. Model yok, saf hesap.
export function detectBeats(file, { start = 0, duration = 180 } = {}) {
  const sr = 11025, r = spawnSync(ffmpegPath, ["-v", "error", "-ss", String(start), "-t", String(duration), "-i", file, "-ac", "1", "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 });
  if (r.status !== 0 || !r.stdout.length) throw new Error(`müzik okunamadı: ${file}`);
  const len4 = Math.floor(r.stdout.length / 4), pcm = new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + len4 * 4)), hop = 256, win = 1024, fps = sr / hop, n = Math.max(0, Math.floor((pcm.length - win) / hop));
  // Zarf: alçak (davul) ve tüm bant enerjisinin karede artışı. Alçak bant tek kutuplu süzgeçle ayrılır.
  const env = new Float32Array(n); let lp = 0, prevLo = 0, prevAll = 0;
  for (let i = 0; i < n; i++) {
    let lo = 0, all = 0;
    for (let j = 0; j < win; j++) { const x = pcm[i * hop + j]; lp += 0.06 * (x - lp); lo += lp * lp; all += x * x; }
    lo = Math.log1p(lo * 40); all = Math.log1p(all * 10);
    env[i] = Math.max(0, lo - prevLo) * 1.5 + Math.max(0, all - prevAll); prevLo = lo; prevAll = all;
  }
  if (n < fps * 2) return { bpm: 0, beats: [], confidence: 0 };
  const mean = env.reduce((a, b) => a + b, 0) / n; for (let i = 0; i < n; i++) env[i] = Math.max(0, env[i] - mean);
  // Tempo: 70–180 vuruş/dk aralığında özilinti tepesi (iki katı ve yarısı da hesaba katılır).
  let best = 0, bestLag = 0; const ac = (lag) => { let s = 0; for (let i = lag; i < n; i++) s += env[i] * env[i - lag]; return s / (n - lag); };
  for (let lag = Math.round((fps * 60) / 180); lag <= Math.round((fps * 60) / 70); lag++) { const s = ac(lag) + 0.5 * ac(lag * 2) + 0.25 * ac(Math.round(lag / 2)); if (s > best) { best = s; bestLag = lag; } }
  // Sessiz ya da vuruşsuz parça: tempo tepesi yoksa vuruş da yoktur (eskiden sıfır adımlı döngüde kilitleniyordu).
  if (!(best > 0) || !bestLag) return { bpm: 0, beats: [], confidence: 0 };
  // Kesirli gecikme: tepe çevresinde parabol.
  const a0 = ac(bestLag - 1), a1 = ac(bestLag), a2 = ac(bestLag + 1), frac = a0 - 2 * a1 + a2 ? (0.5 * (a0 - a2)) / (a0 - 2 * a1 + a2) : 0, period = bestLag + Math.max(-0.5, Math.min(0.5, frac));
  // İnce ayar: tempo ±%3 aralığında ve faz, vuruş ızgarası zarfın en çok enerjisini toplayacak biçimde aranır
  // (özilintinin kare çözünürlüğü uzun parçada kayma yapar).
  const at = (k) => { const i = Math.floor(k), f = k - i; return (env[i] ?? 0) * (1 - f) + (env[i + 1] ?? 0) * f; };
  let bestPh = 0, bestSum = -1, per = period;
  for (let p = period * 0.97; p <= period * 1.03; p += 0.02) for (let ph = 0; ph < p; ph += 0.5) { let s = 0, c = 0; for (let k = ph; k < n - 1; k += p) { s += at(k); c++; } s /= c || 1; if (s > bestSum) { bestSum = s; bestPh = ph; per = p; } }
  for (let ph = bestPh - 0.5; ph <= bestPh + 0.5; ph += 0.1) { let s = 0, c = 0; for (let k = Math.max(0, ph); k < n - 1; k += per) { s += at(k); c++; } s /= c || 1; if (s > bestSum) { bestSum = s; bestPh = Math.max(0, ph); } }
  const beats = []; for (let k = bestPh % per; k < n; k += per) beats.push(Math.round(((k * hop + win - hop / 2) / sr) * 1000) / 1000);
  const energy = env.reduce((a, b) => a + b * b, 0) / n;
  return { bpm: Math.round((60 * fps) / per * 10) / 10, beats, confidence: energy ? Math.round(Math.min(1, ac(bestLag) / energy) * 100) / 100 : 0 };
}
// Ritim yardımcıları (kit.beat): en yakın vuruş, zamanı vuruşa oturtma, aralıktaki vuruşlar.
export function beatKit(info) {
  const B = info?.beats ?? [], near = (t) => B.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a), B[0] ?? t);
  return { bpm: info?.bpm ?? 0, beats: B, confidence: info?.confidence ?? 0, near,
    // snap(t, tolerans): t en yakın vuruşa `tolerans` saniyeden yakınsa oraya çekilir; değilse aynen kalır.
    snap: (t, tol = 0.25) => { if (!B.length) return t; const b = near(t); return Math.abs(b - t) <= tol ? Math.round(b * 100) / 100 : t; },
    between: (t0, t1, every = 1) => B.filter((b) => b >= t0 && b <= t1).filter((_, i) => i % every === 0) };
}
