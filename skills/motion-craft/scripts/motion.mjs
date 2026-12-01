#!/usr/bin/env node
// motion.mjs <scene.mjs> [--text narration.txt] [--audio narration.mp3] [--words words.json | subs.srt] [--duration 12]
//            [--lint | --frames 1,5,9 | --preview] [--workers 4] [--subtitles] [--size 1080x1920] [--style 2] [--out dir]
//            [--lang en] [--max-mb 9.5] [--theme night] [--look cinema] [--fps 30] [--music track.mp3] [--compat 1.1]
//   motion.mjs --list   prints every theme, look, motion, transition and sound name.
// A scene file can carry its own `narration = { text, audio?, words?, duration?, lang? }`; paths are relative to the scene.
// Video without narration (title card, music-led intro): give --duration <s> or narration.duration instead of text.
// The Turkish option names of earlier versions (--denetle, --kareler, --metin, ...) still work.
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { run, srtOf, timingOf, wordsFromSubtitles } from "./engine/index.mjs";
import { catalog } from "./engine/catalog.mjs";

const USAGE = "usage: motion.mjs <scene.mjs> [--lint | --frames 1,5 | --preview] [--text file] [--audio file] [--duration 12] [--size 1080x1920]   ·   names: motion.mjs --list";
const VALUE = ["--text", "--audio", "--words", "--duration", "--frames", "--size", "--style", "--out", "--lang", "--max-mb", "--theme", "--look", "--fps", "--music", "--compat", "--workers"];
const FLAG = ["--lint", "--list", "--preview", "--subtitles", "--no-open"];
// Earlier (Turkish) option names → current names.
const ALIAS = { "--metin": "--text", "--ses": "--audio", "--kelimeler": "--words", "--sure": "--duration", "--kareler": "--frames", "--boyut": "--size", "--stil": "--style", "--cikti": "--out", "--dil": "--lang", "--enbuyuk-mb": "--max-mb",
  "--tema": "--theme", "--gorunum": "--look", "--muzik": "--music", "--uyum": "--compat", "--is": "--workers", "--denetle": "--lint", "--liste": "--list", "--onizle": "--preview", "--altyazi": "--subtitles", "--acma": "--no-open" };
const die = (m, code = 2) => { console.error(m); process.exit(code); };

// Options are parsed before the scene is loaded, so an unknown option or a missing value never starts the wrong job.
const a = process.argv.slice(2), o = {}, rest = [];
let legacy = false; // Turkish option names keep the earlier output file names (-kareler.png, -onizleme.html)
for (let i = 0; i < a.length; i++) {
  let k = a[i];
  if (!k.startsWith("--")) { rest.push(k); continue; }
  if (ALIAS[k]) { k = ALIAS[k]; legacy = true; }
  if (FLAG.includes(k)) { o[k] = true; continue; }
  if (!VALUE.includes(k)) die(`unknown option: ${a[i]}\n${USAGE}`);
  const v = a[++i];
  if (v === undefined || v.startsWith("--")) die(`${a[i - 1]} needs a value`);
  o[k] = v;
}
if (o["--list"]) { for (const [k, v] of Object.entries(catalog)) console.log(`${k}: ${v.join(", ")}`); process.exit(0); }
if (rest.length !== 1) die(USAGE);
if ([o["--lint"], o["--frames"], o["--preview"]].filter(Boolean).length > 1) die("--lint, --frames and --preview cannot be combined");
const num = (k, def) => { if (o[k] === undefined) return def; const v = Number(o[k]); if (!Number.isFinite(v)) die(`${k} must be a number: "${o[k]}"`); return v; };
const file = (k) => { if (o[k] === undefined) return undefined; const p = resolve(o[k]); if (!existsSync(p)) die(`${k}: file not found: ${p}`); return p; };
const frames = o["--frames"]?.split(",").map((x) => (x.trim() === "" ? NaN : Number(x))) ?? null;
if (frames && !frames.every((t) => Number.isFinite(t) && t >= 0)) die(`--frames takes seconds separated by commas (e.g. 1,5,9): "${o["--frames"]}"`);
const size = o["--size"] ? (/^\d+x\d+$/.test(o["--size"]) ? o["--size"].split("x").map(Number) : die(`--size takes WIDTHxHEIGHT (e.g. 1080x1920): "${o["--size"]}"`)) : undefined;
const fps = num("--fps", 30), maxMB = num("--max-mb", 9.5), style = num("--style", Number(process.env.MK_STYLE ?? 2)), duration0 = num("--duration"), compat = num("--compat"), workers = num("--workers", 1);
const textFile = file("--text"), audioFile = file("--audio"), wordsFile = file("--words"), musicFile = file("--music");

const specPath = resolve(rest[0]);
if (!existsSync(specPath)) die(`scene file not found: ${specPath}`);
try {
  const spec = await import(pathToFileURL(specPath)), n = spec.narration ?? {};
  const rel = (p) => p && resolve(dirname(specPath), p);
  const text = textFile ? readFileSync(textFile, "utf8") : n.text;
  const audio = audioFile ?? rel(n.audio) ?? null;
  // --words: a [[word, start, end]] JSON file, or an .srt/.vtt subtitle file (word times are estimated from each cue).
  // When --audio replaces the recording, word times and duration stored in the scene belong to the old recording and are ignored.
  const words = wordsFile ? (/\.(srt|vtt)$/i.test(wordsFile) ? wordsFromSubtitles(readFileSync(wordsFile, "utf8")) : JSON.parse(readFileSync(wordsFile, "utf8"))) : audioFile ? undefined : n.words;
  const duration = duration0 ?? (audioFile ? undefined : n.duration);
  if (!text?.trim() && !duration && !audio) die("no narration text: give --text or narration.text in the scene (for a video without narration: --duration <s>)");
  const lang = o["--lang"] ?? n.lang ?? spec.lang ?? "en";
  const name = spec.name ?? basename(specPath, ".mjs"), outDir = resolve(o["--out"] ?? "out"), timing = timingOf({ text, audio, words, duration, lang });
  if (o["--subtitles"]) { mkdirSync(outDir, { recursive: true }); const p = join(outDir, `${name}.srt`); writeFileSync(p, srtOf(timing)); console.log(p); }
  const mode = o["--lint"] ? "lint" : frames ? "frames" : o["--preview"] ? "preview" : "video";
  const r = await run({ spec, specPath, name, timing, audio, lang, outDir, mode: legacy ? { lint: "denetle", frames: "kareler", preview: "onizle" }[mode] ?? mode : mode, frames,
    style, size, maxMB, theme: o["--theme"], look: o["--look"], fps, music: musicFile, compat: compat ?? spec.compat ?? 1.3, workers });
  // The preview page opens in the default browser (--no-open: only write the file).
  if (r.preview && !o["--no-open"]) { const cmd = process.platform === "darwin" ? "open" : process.platform === "win32" ? "explorer" : "xdg-open"; execFile(cmd, [r.preview], () => {}); }
  process.exit(r.issues?.length ? 1 : 0);
} catch (e) {
  // Expected errors (wrong name, missing file, phrase not in the narration) print one line; MK_DEBUG=1 prints the stack.
  die(process.env.MK_DEBUG ? e.stack : `error: ${e.message}`, 1);
}
