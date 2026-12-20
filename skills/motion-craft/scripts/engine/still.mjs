// Stillness check (2.12): does the video keep moving? Samples 6 frames a second at 135×240, grey, and compares each with
// the frame 0.5 s earlier. A pair counts as still when fewer than `threshold` of its pixels moved by more than 10 grey levels.
// The video is "too still" when the still share passes `limit`. Defaults calibrated on two narrated shorts of the same
// explainer: one its viewer called "too static" scored 19.8 %, the reworked one that was approved 15.3 %.
import { spawnSync } from "node:child_process";
import { ffmpegPath } from "./tools.mjs";

export const STILL = { threshold: 0.01, limit: 0.18, fps: 6, lag: 0.5, w: 135, h: 240, grey: 10, run: 1 };

export function stillness(file, { threshold = STILL.threshold, limit = STILL.limit } = {}) {
  const { fps, w, h } = STILL, lag = Math.round(STILL.lag * fps);
  const r = spawnSync(ffmpegPath, ["-v", "error", "-i", file, "-vf", `fps=${fps},scale=${w}:${h},format=gray`, "-f", "rawvideo", "-"], { maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`stillness: ffmpeg could not read ${file}`);
  const buf = r.stdout, px = w * h, n = Math.floor(buf.length / px), pairs = [];
  for (let i = lag; i < n; i++) { let c = 0; const A = i * px, B = (i - lag) * px; for (let k = 0; k < px; k++) if (Math.abs(buf[A + k] - buf[B + k]) > STILL.grey) c++; pairs.push({ t: i / fps, moved: c / px }); }
  if (!pairs.length) return { share: 0, limit, tooStill: false, stretches: [] };
  const still = pairs.map((p) => p.moved < threshold), share = still.filter(Boolean).length / pairs.length;
  // Stretches of at least `run` seconds in which nothing moved: the places to add motion.
  const stretches = []; let from = null;
  pairs.forEach((p, i) => { if (still[i] && from === null) from = p.t - STILL.lag; if ((!still[i] || i === pairs.length - 1) && from !== null) { const to = still[i] ? p.t : pairs[i - 1].t; if (to - from >= STILL.run) stretches.push([+from.toFixed(1), +to.toFixed(1)]); from = null; } });
  return { share: Math.round(share * 1000) / 1000, limit, tooStill: share > limit, stretches };
}

export const stillLine = (s) => `still: ${(s.share * 100).toFixed(1)} % of the video (limit ${(s.limit * 100).toFixed(0)} %)${s.stretches.length ? ` · still stretches: ${s.stretches.map(([a, b]) => `${a}–${b} s`).join(", ")}` : ""}`;
