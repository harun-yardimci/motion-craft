#!/usr/bin/env node
// motion.mjs <scene.mjs> [--text narration.txt] [--audio narration.mp3] [--words words.json | subs.srt] [--duration 12]
//            [--lint | --frames 1,5,9 | --preview | --storyboard] [--workers 4] [--subtitles] [--size 1080x1920] [--style 2] [--out dir]
//            [--lang en] [--max-mb 9.5] [--theme night] [--look cinema] [--fps 30] [--music track.mp3] [--compat 1.1]
//   motion.mjs --list   prints every theme, look, motion, transition and sound name.
// A scene file can carry its own `narration = { text, audio?, words?, duration?, lang? }`; paths are relative to the scene.
// Video without narration (title card, music-led intro): give --duration <s> or narration.duration instead of text.
// Narration can be spoken by a text-to-speech voice (--voice, or narration.voice in the scene); word times are then
// found in the recording, so captions and T.w work without an aligner.
// The Turkish option names of earlier versions (--denetle, --kareler, --metin, ...) still work.
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { prepareDialogue, run, srtOf, timingOf, wordsFromSubtitles } from "./engine/index.mjs";
import { speak, wordsFromAudio } from "./engine/voice.mjs";
import { catalog } from "./engine/catalog.mjs";
import { stillness, stillLine } from "./engine/still.mjs";
import { checkSpeech } from "./engine/listen.mjs";

const USAGE = `usage: motion.mjs <scene.mjs> [mode] [options]
  mode (default: render the MP4)
    --preview            write <out>/<name>-preview.html and open it (--no-open: only write it)
    --lint               report overflowing, overlapping or covered text and empty stretches; exit 1 on issues
    --frames 1,5,9       write a contact sheet <out>/<name>-frames.png (and one JPEG per time)
    --storyboard         write <out>/<name>-storyboard.png: a panel per shot and sentence with its time, words and camera move
    --timing             print when every sentence and word is spoken, then stop (to choose times and offsets)
  motion.mjs --still video.mp4   check that a finished video keeps moving (also printed after every render); exit 1 if too still
  motion.mjs --listen voice.mp3 --text narration.txt   check that a recording or video says the text (needs a local recognizer,
                         see engine/listen.py); exit 1 if words differ, 2 if it could not be checked
  narration
    --text file          narration text (or narration.text in the scene)
    --audio file         voice-over recording (word times are found in it when --words is not given)
    --dub                perform dialogue turns with cast voices or recordings (otherwise a silent speech draft)
    --voice name         speak the text: say:Samantha (macOS), openai:alloy, elevenlabs:<voice id>   --rate 180 (words/min)
    --words file         word times: [[word, start, end]] JSON, or an .srt / .vtt file
    --duration s         exact length of a video without narration
    --lang en            narration language: case folding and number format
  output
    --out dir            output directory (default ./out, relative to the current directory)
    --size 1080x1920     canvas size        --fps 30          --max-mb 9.5
    --workers 4          capture on several browser pages
    --subtitles          also write <name>.srt when rendering
  style
    --theme name         --look name        --style 1|2       --music file      --compat 1.1
  motion.mjs --list      every theme, look, motion, transition and sound name`;
const VALUE = ["--text", "--audio", "--words", "--duration", "--frames", "--size", "--style", "--out", "--lang", "--max-mb", "--theme", "--look", "--fps", "--music", "--compat", "--workers", "--voice", "--rate"];
const FLAG = ["--dub", "--lint", "--storyboard", "--list", "--preview", "--subtitles", "--no-open", "--help", "--timing", "--still", "--listen"];
// Earlier (Turkish) option names → current names.
const ALIAS = { "--metin": "--text", "--ses": "--audio", "--kelimeler": "--words", "--sure": "--duration", "--kareler": "--frames", "--boyut": "--size", "--stil": "--style", "--cikti": "--out", "--dil": "--lang", "--enbuyuk-mb": "--max-mb",
  "--ses-uret": "--voice", "--tema": "--theme", "--gorunum": "--look", "--muzik": "--music", "--uyum": "--compat", "--is": "--workers", "--denetle": "--lint", "--liste": "--list", "--onizle": "--preview", "--altyazi": "--subtitles", "--acma": "--no-open" };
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
if (o["--help"] || a.includes("-h")) { console.log(USAGE); process.exit(0); }
if (o["--list"]) { for (const [k, v] of Object.entries(catalog)) console.log(`${k}: ${v.join(", ")}`); process.exit(0); }
if (rest.length !== 1) die(USAGE);
// --still: the stillness check on a finished video (any MP4, not only one made here).
if (o["--still"]) { const f = resolve(rest[0]); if (!existsSync(f)) die(`video not found: ${f}`); const s = stillness(f); console.log(stillLine(s)); if (s.tooStill) console.warn("TOO STILL: add motion in the still stretches (an object that keeps turning, a camera drift, a thing that acts)."); process.exit(s.tooStill ? 1 : 0); }
// --listen: does a recording (or a finished video) say the text?
if (o["--listen"]) {
  const f = resolve(rest[0]); if (!existsSync(f)) die(`file not found: ${f}`); if (!o["--text"]) die("--listen needs --text"); const t = resolve(o["--text"]); if (!existsSync(t)) die(`--text: file not found: ${t}`);
  const r = await checkSpeech([{ name: basename(f), file: f, text: readFileSync(t, "utf8") }], { lang: o["--lang"] ?? "en" });
  if (r.status !== "checked") die(`NOT CHECKED: ${r.reason ?? "no speech recognizer; set MK_ASR_PYTHON (setup: engine/listen.py)"}`);
  const x = r.results[0]; if (!x) die("--text: the file is empty");
  console.log(`voice: ${(x.similarity * 100).toFixed(0)} % like the text`);
  if (x.level === "error") console.log("DIFFERENT: the recording does not say the text."); if (x.suspects.length) console.log(`heard differently, listen to: ${x.suspects.join(", ")}`); if (x.level !== "ok") console.log(`heard: ${x.heard}`);
  process.exit(x.level === "ok" ? 0 : 1);
}
if ([o["--lint"], o["--frames"], o["--preview"], o["--storyboard"]].filter(Boolean).length > 1) die("--lint, --frames, --preview and --storyboard cannot be combined");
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
  const name = spec.name ?? basename(specPath, ".mjs"), outDir = resolve(o["--out"] ?? "out");
  if (o["--dub"] && !spec.dialogue) die("--dub needs an exported dialogue");
  const lang = o["--lang"] ?? n.lang ?? spec.lang ?? "en";
  let timing, audio;
  if (spec.dialogue) {
    if (spec.narration || textFile || audioFile || wordsFile || o["--voice"] || o["--rate"] || duration0 != null)
      die("dialogue owns timing and voices. Set recordings and settings on its turns and cast.");
    ({timing, audio} = await prepareDialogue(spec.dialogue, {dub: !!o["--dub"], specPath, name, outDir, lang}));
  } else {
    let spoken = null;
    audio = audioFile ?? rel(n.audio) ?? null;
    // A voice speaks the text into <out>/<name>.voice.m4a (cached: the same text and voice are spoken once).
    const voice = o["--voice"] ?? (audio ? undefined : n.voice);
    if (voice && !audio) {
      if (!text?.trim()) die("--voice needs narration text");
      spoken = await speak({ text, voice, out: join(outDir, `${name}.voice.m4a`), rate: num("--rate"), lang: o["--lang"] ?? n.lang ?? spec.lang ?? "en" });
      audio = spoken.audio; console.error(`${spoken.cached ? "voice (cached)" : "voice"}: ${audio}`);
    }
    // --words: a [[word, start, end]] JSON file, or an .srt/.vtt subtitle file (word times are estimated from each cue).
    // When --audio replaces the recording, word times and duration stored in the scene belong to the old recording and are ignored.
    // narration.words in the scene may be the list itself or a path to such a file, relative to the scene.
    const loadWords = (p) => (/\.(srt|vtt)$/i.test(p) ? wordsFromSubtitles(readFileSync(p, "utf8")) : JSON.parse(readFileSync(p, "utf8")));
    const sceneWords = () => { if (typeof n.words !== "string") return n.words; const p = rel(n.words); if (!existsSync(p)) die(`narration.words: file not found: ${p}`); return loadWords(p); };
    // Word times: given (--words or narration.words), from the voice service, or found in the recording.
    let words = wordsFile ? loadWords(wordsFile) : audioFile ? undefined : sceneWords();
    if (!words?.length && spoken?.words?.length) words = spoken.words;
    if (!words?.length && audio && text?.trim()) words = wordsFromAudio({ text, audio });
    const duration = duration0 ?? (audioFile ? undefined : n.duration);
    if (!text?.trim() && !duration && !audio) die("no narration text: give --text or narration.text in the scene (for a video without narration: --duration <s>)");
    timing = timingOf({ text, audio, words, duration, lang, estimateWords: true });
  }
  if (o["--timing"]) {
    const f = (x) => x.toFixed(2).padStart(6);
    console.log(`${timing.draft ? "draft timing (estimated, no recording)" : audio ? "timing from " + audio : "timing from word times"} · ${timing.duration.toFixed(2)} s`);
    for (const c of timing.cues) console.log(`${f(c.start)} – ${f(c.end)}  ${c.text}`);
    if (timing.words?.length) { console.log("\nwords:"); let line = ""; for (const w of timing.words) { const s = `${w[0]} ${w[1].toFixed(2)}`; if ((line + s).length > 100) { console.log("  " + line.trim()); line = ""; } line += s + "   "; } if (line) console.log("  " + line.trim()); }
    process.exit(0);
  }
  // A video without narration is exactly as long as asked; a narrated one runs 1.5 s past the last word.
  const tail = spec.dialogue || text?.trim() || audio ? 1.5 : 0;
  const mode = o["--lint"] ? "lint" : frames ? "frames" : o["--preview"] ? "preview" : o["--storyboard"] ? "storyboard" : "video";
  if (o["--subtitles"] && mode === "video") { mkdirSync(outDir, { recursive: true }); const p = join(outDir, `${name}.srt`); writeFileSync(p, srtOf(timing)); console.log(p); }
  const r = await run({ spec, specPath, name, timing, audio, lang, outDir, mode: legacy ? { lint: "denetle", frames: "kareler", preview: "onizle" }[mode] ?? mode : mode, frames,
    style, size, maxMB, theme: o["--theme"], look: o["--look"], fps, music: musicFile, compat: compat ?? spec.compat ?? 1.3, workers, tail });
  // After a render: does the video keep moving? A warning only; the video is written either way.
  if (r.out) { const s = stillness(r.out); console.log(stillLine(s)); if (s.tooStill) console.warn("WARNING: the video is too still; add motion in the still stretches (motion-and-style.md)."); }
  // The preview page opens in the default browser (--no-open: only write the file).
  if (r.preview && !o["--no-open"]) { const cmd = process.platform === "darwin" ? "open" : process.platform === "win32" ? "explorer" : "xdg-open"; execFile(cmd, [r.preview], () => {}); }
  process.exit(r.issues?.length ? 1 : 0);
} catch (e) {
  // Expected errors (wrong name, missing file, phrase not in the narration) print one line; MK_DEBUG=1 prints the stack.
  die(process.env.MK_DEBUG ? e.stack : `error: ${e.message}`, 1);
}
