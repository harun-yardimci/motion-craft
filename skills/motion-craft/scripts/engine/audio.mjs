// Audio layer (1.3): synthesized sound effects, music mixing and beat detection. No audio files are shipped:
// effects are generated with ffmpeg's source filters (aevalsrc, anoisesrc); music is the file the scene provides.
import { spawnSync } from "node:child_process";
import { ffmpegPath } from "./tools.mjs";

const SR = 44100, sine = (expr, d) => `aevalsrc='${expr}':s=${SR}:d=${d}`, noise = (color, d, seed) => `anoisesrc=c=${color}:r=${SR}:d=${d}:a=0.9:s=${seed}`;
// Effect: [duration, chain(output label)]. The chain builds its own source inside filter_complex.
export const SFX = {
  // Air sound: two noise bands; the low band peaks first, the high band later (the feel of a rising sweep).
  whoosh: (L) => `${noise("pink", 0.55, 11)},highpass=f=180,lowpass=f=1400,afade=t=in:d=0.2:curve=qsin,afade=t=out:st=0.2:d=0.33[${L}a];${noise("white", 0.55, 12)},highpass=f=1800,lowpass=f=7000,afade=t=in:d=0.32:curve=cub,afade=t=out:st=0.32:d=0.2,volume=0.55[${L}b];[${L}a][${L}b]amix=inputs=2:normalize=0[${L}]`,
  swish: (L) => `${noise("white", 0.3, 21)},highpass=f=1200,lowpass=f=6000,afade=t=in:d=0.12:curve=qsin,afade=t=out:st=0.12:d=0.18,volume=0.7[${L}]`,
  // Impact: a falling low sine + a short noise burst.
  impact: (L) => `${sine("0.9*sin(2*PI*(48+70*exp(-t*16))*t)*exp(-t*6)", 0.7)}[${L}a];${noise("brown", 0.12, 31)},lowpass=f=900,afade=t=out:d=0.12,volume=0.8[${L}b];[${L}a][${L}b]amix=inputs=2:normalize=0[${L}]`,
  pop: (L) => `${sine("0.8*sin(2*PI*(260+820*exp(-t*38))*t)*exp(-t*30)", 0.16)}[${L}]`,
  tick: (L) => `${sine("0.6*sin(2*PI*2100*t)*exp(-t*120)", 0.05)}[${L}]`,
  ding: (L) => `${sine("0.5*sin(2*PI*1318.5*t)*exp(-t*4.5)+0.25*sin(2*PI*2637*t)*exp(-t*7)+0.12*sin(2*PI*3955*t)*exp(-t*10)", 1.3)}[${L}]`,
  glitch: (L) => `${sine("(random(0)*2-1)*gt(sin(2*PI*23*t)+sin(2*PI*7.3*t),0.85)*0.55+0.25*sin(2*PI*(90+1400*gt(sin(2*PI*17*t),0))*t)*gt(sin(2*PI*11*t),0.3)", 0.4)},afade=t=out:st=0.3:d=0.1[${L}]`,
  riser: (L) => `${noise("white", 1.2, 41)},highpass=f=900,lowpass=f=8000,afade=t=in:d=1.1:curve=cub,afade=t=out:st=1.12:d=0.08,volume=0.5[${L}a];${sine("0.3*sin(2*PI*(180+520*t*t)*t)*min(1,t)", 1.2)},afade=t=out:st=1.1:d=0.1[${L}b];[${L}a][${L}b]amix=inputs=2:normalize=0[${L}]`,
  shimmer: (L) => `${sine("0.2*(sin(2*PI*1760*t)+sin(2*PI*2217*t)+sin(2*PI*2637*t)+sin(2*PI*3520*t))*sin(PI*t/0.9)*(0.7+0.3*sin(2*PI*9*t))", 0.9)}[${L}]`,
  step: (L) => `${noise("brown", .115, 72)},highpass=f=80,lowpass=f=930,afade=t=out:st=0:d=0.11,volume=2[${L}]`,
  lowDrum: (L) => `${sine("0.9*sin(2*PI*165*t)*exp(-t*7)+0.24*sin(2*PI*268*t)*exp(-t*15)", .75)}[${L}]`,
  highDrum: (L) => `${sine("0.9*sin(2*PI*330*t)*exp(-t*7)+0.24*sin(2*PI*536*t)*exp(-t*15)", .75)}[${L}]`,
  thud: (L) => `${sine("0.9*sin(2*PI*(42+40*exp(-t*22))*t)*exp(-t*9)", 0.45)}[${L}]`,
  air: (L) => `${noise("pink", 0.9, 51)},highpass=f=400,lowpass=f=2400,afade=t=in:d=0.45:curve=qsin,afade=t=out:st=0.45:d=0.45,volume=0.35[${L}]`,
  shutter: (L) => `${noise("white", 0.09, 61)},highpass=f=2500,afade=t=out:d=0.09,volume=0.8[${L}a];${noise("white", 0.07, 62)},highpass=f=1500,afade=t=out:d=0.07,adelay=110:all=1,volume=0.6[${L}b];[${L}a][${L}b]amix=inputs=2:normalize=0[${L}]`,
  type: (L) => `${sine("0.5*sin(2*PI*1500*t)*exp(-t*160)+0.3*(random(1)*2-1)*exp(-t*220)", 0.04)}[${L}]`,
};
// The "hit moment" of the sound within the effect (s): the effect starts this much earlier so that its peak lands on the cut.
const PEAK = { whoosh: 0.27, swish: 0.12, riser: 1.12, air: 0.45, shimmer: 0.4 };
// Transition type → default effect (when sfx: true). Calm transitions are silent.
export const TRANSITION_SFX = { whip: "whoosh", push: "swish", cover: "swish", wipe: "swish", zoom: "whoosh", iris: "swish", clock: "swish", blinds: "swish", flash: "impact", punch: "thud", glitch: "glitch", leak: "shimmer", dissolve: "air", fade: null, dip: null, blur: "air", morph: null, slideOver: "swish", slideBack: "swish", sheet: "swish", tab: null };

// Collect sound events from the scene: sounds: [{ at, name | src, gain }], on an element sfx: "pop" | { name, at, gain },
// and with sfx: true the transitions' own sounds (changed with transitions[].sfx or turned off with false).
export function collectSounds({ scene, extras, theme, resolveFile }) {
  const out = [], push = (x, at) => { if (x === false || x == null) return; const s = typeof x === "string" ? { name: x } : x; out.push({ gain: 1, ...s, at: s.at ?? at, src: s.src ? resolveFile(s.src) : undefined }); };
  for (const s of extras.sounds ?? []) push(s, s.at);
  for (const o of scene) if (o.sfx) for (const s of Array.isArray(o.sfx) ? o.sfx : [o.sfx]) push(s, o.show?.[0] ?? 0);
  // An sfx written explicitly on a transition always plays; the default transition sound only when sfx: true.
  for (const tr of extras.transitions ?? []) push(tr.sfx === undefined ? (extras.sfx ? TRANSITION_SFX[tr.type ?? theme?.transition ?? "fade"] : null) : tr.sfx === true ? TRANSITION_SFX[tr.type ?? theme?.transition ?? "fade"] : tr.sfx, tr.at);
  for (const s of out) if (!Number.isFinite(s.at)) throw new Error(`sound has no time: ${JSON.stringify(s.name ?? s.src)} (at: seconds)`);
  for (const s of out) if (!s.src && !SFX[s.name]) throw new Error(`unknown sound effect: "${s.name}" (available: ${Object.keys(SFX).join(", ")})`);
  return out.sort((a, b) => a.at - b.at);
}

// Seeded continuous beds. Each graph produces a single mono stream.
export const AMBIENCE = {
  rain: d => `${noise("pink",d,71)},highpass=f=850,lowpass=f=9800,tremolo=f=0.17:d=0.24,volume=2.2`,
  ocean: d => `${noise("pink",d,23)},highpass=f=100,lowpass=f=2600,tremolo=f=0.22:d=0.88,tremolo=f=0.11:d=0.35,volume=3`,
  forest: d => `${noise("pink",d,82)},lowpass=f=1300,tremolo=f=0.25:d=0.66[leaves];` +
    `${sine("0.16*sin(2*PI*2460*t+38*sin(21*t))*pow(max(0,cos(2.4*t)),14)*pow(max(0,sin(25*t)),2)",d)}[birds];[leaves][birds]amix=inputs=2:normalize=0`,
  spacecraft: d => sine("0.15*sin(2*PI*88*t)+0.12*sin(2*PI*88.35*t)+0.05*sin(2*PI*176*t+sin(3*t))+0.025*sin(2*PI*440*t)",d),
};
export function ambienceOf(value) {
  if (value == null) return null;
  const {name, gain = .13} = typeof value === "string" ? {name:value} : value;
  if (!Object.hasOwn(AMBIENCE, name)) throw new Error("Unknown ambience: " + name);
  if (!Number.isFinite(gain) || gain < 0 || gain > 2) throw new Error("Invalid ambience gain");
  return {name, gain};
}

// ffmpeg audio section: inputs (narration or silence is always input 1; music and file effects follow) + filter_complex → [a].
export function audioArgs({ narration, sounds, music, total, ambience }) {
  const inputs = narration ? ["-i", narration] : ["-f", "lavfi", "-i", `anullsrc=r=${SR}:cl=mono`], parts = ["[1:a]aresample=44100,apad[nar]"], mix = [];
  let n = 2, narOut = "[nar]";
  if (ambience) {
    const {name, gain} = ambienceOf(ambience), fade = Math.min(.55, total/3);
    parts.push(`${AMBIENCE[name](total)},volume=${gain},afade=t=in:d=${fade},afade=t=out:st=${total-fade}:d=${fade}[room]`);
    mix.push("[room]");
  }
  if (music) {
    inputs.push("-stream_loop", "-1", "-ss", String(music.start ?? 0), "-i", music.file);
    const g = music.gain ?? 0.22, fade = `afade=t=in:d=${music.fadeIn ?? 0.6},afade=t=out:st=${Math.max(0, total - (music.fadeOut ?? 1.4)).toFixed(2)}:d=${music.fadeOut ?? 1.4}`;
    parts.push(`[${n}:a]aresample=44100,aformat=channel_layouts=mono,atrim=0:${total.toFixed(2)},volume=${g},${fade}[mus0]`);
    // Music is ducked while the narration speaks (sidechain compression); with no narration or with duck: false it is left untouched.
    if (narration && music.duck !== false) { parts.push("[nar]asplit=2[nar1][nar2]", `[mus0][nar2]sidechaincompress=threshold=0.02:ratio=${typeof music.duck === "number" ? music.duck : 6}:attack=15:release=450[mus]`); narOut = "[nar1]"; mix.push("[mus]"); } else mix.push("[mus0]");
    n++;
  }
  sounds.forEach((s, i) => {
    // If an effect would start before the beginning of the video its head is trimmed: the peak still lands on the cut (it used to arrive late).
    const L = `fx${i}`, raw = s.at - (s.lead ?? PEAK[s.name] ?? 0), ms = Math.round(Math.max(0, raw) * 1000), cut = raw < -0.001 ? `atrim=start=${(-raw).toFixed(3)},asetpts=PTS-STARTPTS,` : "";
    if (s.src) { inputs.push(...(s.from ? ["-ss", String(s.from)] : []), ...(s.dur ? ["-t", String(s.dur)] : []), "-i", s.src); parts.push(`[${n++}:a]aresample=44100,aformat=channel_layouts=mono,${cut}adelay=${ms}:all=1,volume=${s.gain}[${L}d]`); }
    else parts.push(SFX[s.name](L), `[${L}]aformat=channel_layouts=mono,${cut}adelay=${ms}:all=1,volume=${(s.gain * 0.5).toFixed(3)}[${L}d]`);
    mix.push(`[${L}d]`);
  });
  if (!mix.length) return { inputs, filter: "[1:a]apad=pad_dur=1.0[a]" }; // same audio chain as 1.2
  parts.push(`${narOut}${mix.join("")}amix=inputs=${mix.length + 1}:normalize=0:duration=first,alimiter=limit=0.95[a]`);
  return { inputs, filter: parts.join(";") };
}

// ── Beat detection ──────────────────────────────────────────────────────────────────────────
// Beat times from a music file: energy-rise envelope → tempo by autocorrelation → best phase. No model, pure computation.
export function detectBeats(file, { start = 0, duration = 180 } = {}) {
  const sr = 11025, r = spawnSync(ffmpegPath, ["-v", "error", "-ss", String(start), "-t", String(duration), "-i", file, "-ac", "1", "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 });
  if (r.status !== 0 || !r.stdout.length) throw new Error(`could not read music: ${file}`);
  const len4 = Math.floor(r.stdout.length / 4), pcm = new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + len4 * 4)), hop = 256, win = 1024, fps = sr / hop, n = Math.max(0, Math.floor((pcm.length - win) / hop));
  // Envelope: the per-frame rise in low (drum) and full-band energy. The low band is separated with a one-pole filter.
  const env = new Float32Array(n); let lp = 0, prevLo = 0, prevAll = 0;
  for (let i = 0; i < n; i++) {
    let lo = 0, all = 0;
    for (let j = 0; j < win; j++) { const x = pcm[i * hop + j]; lp += 0.06 * (x - lp); lo += lp * lp; all += x * x; }
    lo = Math.log1p(lo * 40); all = Math.log1p(all * 10);
    env[i] = Math.max(0, lo - prevLo) * 1.5 + Math.max(0, all - prevAll); prevLo = lo; prevAll = all;
  }
  if (n < fps * 2) return { bpm: 0, beats: [], confidence: 0 };
  const mean = env.reduce((a, b) => a + b, 0) / n; for (let i = 0; i < n; i++) env[i] = Math.max(0, env[i] - mean);
  // Tempo: autocorrelation peak in the 70–180 bpm range (double and half are taken into account too).
  let best = 0, bestLag = 0; const ac = (lag) => { let s = 0; for (let i = lag; i < n; i++) s += env[i] * env[i - lag]; return s / (n - lag); };
  for (let lag = Math.round((fps * 60) / 180); lag <= Math.round((fps * 60) / 70); lag++) { const s = ac(lag) + 0.5 * ac(lag * 2) + 0.25 * ac(Math.round(lag / 2)); if (s > best) { best = s; bestLag = lag; } }
  // Silent or beatless track: with no tempo peak there are no beats either (it used to hang in a zero-step loop).
  if (!(best > 0) || !bestLag) return { bpm: 0, beats: [], confidence: 0 };
  // Fractional lag: a parabola around the peak.
  const a0 = ac(bestLag - 1), a1 = ac(bestLag), a2 = ac(bestLag + 1), frac = a0 - 2 * a1 + a2 ? (0.5 * (a0 - a2)) / (a0 - 2 * a1 + a2) : 0, period = bestLag + Math.max(-0.5, Math.min(0.5, frac));
  // Fine tuning: the tempo within ±3% and the phase are searched so that the beat grid collects the most envelope energy
  // (the frame resolution of the autocorrelation drifts on a long track).
  const at = (k) => { const i = Math.floor(k), f = k - i; return (env[i] ?? 0) * (1 - f) + (env[i + 1] ?? 0) * f; };
  let bestPh = 0, bestSum = -1, per = period;
  for (let p = period * 0.97; p <= period * 1.03; p += 0.02) for (let ph = 0; ph < p; ph += 0.5) { let s = 0, c = 0; for (let k = ph; k < n - 1; k += p) { s += at(k); c++; } s /= c || 1; if (s > bestSum) { bestSum = s; bestPh = ph; per = p; } }
  for (let ph = bestPh - 0.5; ph <= bestPh + 0.5; ph += 0.1) { let s = 0, c = 0; for (let k = Math.max(0, ph); k < n - 1; k += per) { s += at(k); c++; } s /= c || 1; if (s > bestSum) { bestSum = s; bestPh = Math.max(0, ph); } }
  const beats = []; for (let k = bestPh % per; k < n; k += per) beats.push(Math.round(((k * hop + win - hop / 2) / sr) * 1000) / 1000);
  const energy = env.reduce((a, b) => a + b * b, 0) / n;
  return { bpm: Math.round((60 * fps) / per * 10) / 10, beats, confidence: energy ? Math.round(Math.min(1, ac(bestLag) / energy) * 100) / 100 : 0 };
}
// Beat helpers (kit.beat): nearest beat, snapping a time to a beat, beats in a range.
export function beatKit(info) {
  const B = info?.beats ?? [], near = (t) => B.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a), B[0] ?? t);
  return { bpm: info?.bpm ?? 0, beats: B, confidence: info?.confidence ?? 0, near,
    // snap(t, tolerance): if t is within `tolerance` seconds of the nearest beat it is pulled there; otherwise it stays as is.
    snap: (t, tol = 0.25) => { if (!B.length) return t; const b = near(t); return Math.abs(b - t) <= tol ? Math.round(b * 100) / 100 : t; },
    between: (t0, t1, every = 1) => B.filter((b) => b >= t0 && b <= t1).filter((_, i) => i % every === 0) };
}
