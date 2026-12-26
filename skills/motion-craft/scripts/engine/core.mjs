// Engine: scene + timing → lint / contact sheet / mp4. Knows no project-specific paths.
import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ffmpegPath, launchBrowser } from "./tools.mjs";
import { FONTS, kitOf, lookOf, themeOf } from "./themes.mjs";
import { bindSpeech } from "./dialogue.mjs";
import { ambienceOf, audioArgs, beatKit, collectSounds, detectBeats } from "./audio.mjs";
import { audioDuration } from "./timing.mjs";
import { texOf, texToSvg } from "./formula.mjs";
import { BOARD_WIDTH, boardHtml, describeMove, moveSpan, panelLine, panelsOf, viewsAt } from "./storyboard.mjs";

const here = dirname(fileURLToPath(import.meta.url));
// Package folder: some packages do not expose package.json, so node_modules is searched upward instead of using require.resolve.
const pkg = (name) => { for (let d = here; ; d = dirname(d)) { const p = join(d, "node_modules", name); if (existsSync(p)) return p; if (dirname(d) === d) throw new Error(`package not installed: ${name}`); } };
const mimeOf = (f) => ({ png: "image/png", webp: "image/webp", svg: "image/svg+xml" })[f.split(".").pop().toLowerCase()] ?? "image/jpeg";
const LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212", LATIN_EXT = "U+0100-0130,U+0132-0151,U+0154-024F,U+1E00-1E9F";

/**
 * @param spec    scene module (build(T) and optional size)
 * @param timing  output of timing.mjs · audio: audio file or null (silent draft)
 * @param mode    "video" | "lint" | "frames" (frames: seconds) | "preview" (preview page with sound) | "storyboard" (a labelled panel per sentence and shot) | "signature" (SVG digest at the frames times).
 *                The earlier names "denetle", "kareler", "onizle", "iz" still work and keep the earlier output file names.
 * @param tail    seconds the video runs past the end of the narration (default 1.5; 0 for a video of exact length)
 * @param workers number of parallel pages for video capture (only at compat 1.3+ or in a scene that does not use dyn)
 */
export async function run({ spec, specPath, name, timing, audio: mp3 = null, outDir, mode = "video", frames = null, style = 1, size, lang = "tr", maxMB = 9.5, theme: themeName, look: lookArg, fps: FPS = 30, music: musicArg, compat: compatArg, workers = 1, tail: TAIL = 1.5 }) {
// Compat level: 1.1 = old scenes (drawing kept exactly as is), 1.2+ = fixes on ("ı" in fonts). The CLI passes 1.2 for new scenes.
const compat = compatArg ?? spec.compat ?? 1.1;
const [W, H] = size ?? spec.size ?? [1280, 720];
// Pre-check: a wrong value is rejected before Chrome opens, naming the field.
const bad = (m) => { throw new Error(m); };
const LEGACY_MODES = { denetle: "lint", kareler: "frames", onizle: "preview", iz: "signature" }, legacy = mode in LEGACY_MODES;
mode = LEGACY_MODES[mode] ?? mode;
if (!["video", "lint", "frames", "preview", "storyboard", "signature"].includes(mode)) bad(`unknown mode: "${mode}" (video, lint, frames, preview, storyboard, signature)`);
if (!(Number.isInteger(workers) && workers >= 1 && workers <= 16)) bad(`invalid parallel page count: ${workers} (1–16)`);
if (![W, H].every((v) => Number.isInteger(v) && v >= 16 && v <= 8192)) bad(`invalid size: ${W}x${H} (integers from 16 to 8192)`);
if (mode === "video" && (W % 2 || H % 2)) bad(`size must be even (the video encoder rejects odd numbers): ${W}x${H}`);
if (!(TAIL >= 0 && TAIL <= 30)) bad(`invalid tail: ${TAIL}`);
if (!(FPS > 0 && FPS <= 120)) bad(`invalid fps: ${FPS}`);
if (!(compat >= 1)) bad(`invalid compat level: ${compat}`);
if (!(timing?.duration >= 0) || !Array.isArray(timing.cues)) bad("invalid timing: expected the output of timingOf()");
if ((mode === "frames" || mode === "signature") && !(Array.isArray(frames) && frames.length && frames.every((t) => Number.isFinite(t) && t >= 0))) bad(`invalid frame times: ${JSON.stringify(frames)} (e.g. 1,5,9)`);
if (typeof name !== "string" || !name || /[\\/]/.test(name) || name === "..") bad(`invalid output name: "${name}"`);
// A missing audio file blocks only the video render; lint and the contact sheet do not use the audio, so they warn and go on
// (projects whose recordings are not on this machine can still lint their scenes).
if (mp3 && !existsSync(mp3)) { if (mode === "video") bad(`audio file not found: ${mp3}`); console.error(`warning: audio file not found (rendering the video will fail): ${mp3}`); }
if (typeof spec.build !== "function") bad("scene file has no build(T, kit)");
const lint = mode === "lint", framesArg = mode === "frames" ? frames : null;

const norm = (s) => s.toLocaleLowerCase(lang).replace(/\s+/g, " ");
const T = (phrase, offset = 0) => {
  const cue = timing.cues.find((c) => norm(c.text).includes(norm(phrase)));
  if (!cue) throw new Error(`not in the narration: "${phrase}"`);
  return Math.round((cue.start + offset) * 100) / 100;
};
T.end = timing.duration;
T.turns = timing.turns ?? [];
// Word-level time: T.w("two three words", +s) is where that word sequence starts in the narration.
const wnorm = (w) => w.toLocaleLowerCase(lang).replace(/[^\p{L}\p{N}]/gu, "");
T.w = (phrase, offset = 0, after = 0) => {
  const ws = timing.words ?? []; const toks = phrase.split(/\s+/).map(wnorm).filter(Boolean);
  for (let i = 0; i < ws.length; i++) {
    if (ws[i][1] < after) continue;
    if (toks.every((tk, j) => ws[i + j] && wnorm(ws[i + j][0]).startsWith(tk))) return Math.round((ws[i][1] + offset) * 100) / 100;
  }
  throw new Error(`no word timing for: "${phrase}"`);
};
// build(T) returns either a list of elements or { scene, camera, sketch, bg } (camera/sketch are optional).
// Theme (optional): palette, background, font, look and default transition. build receives the kit as its second argument.
const theme = themeOf(themeName ?? spec.theme), kit = kitOf(theme, [W, H]);
// Music (optional): { src, gain, duck, start }. Beats are computed from the file; inside build, kit.beat.snap(t) snaps cuts to the rhythm.
const musicSpec = musicArg ?? spec.music ?? null, music = musicSpec ? { ...(typeof musicSpec === "string" ? { src: musicSpec } : musicSpec) } : null;
let beats = [];
if (music) {
  music.file = resolve(dirname(specPath), music.src);
  if (!existsSync(music.file)) bad(`music file not found: ${music.file}`);
  const st = music.start ?? 0, full = audioDuration(music.file), len = full - st, end = timing.duration + TAIL;
  if (!(st >= 0) || len < 0.5) bad(`invalid music start: start ${st} s, track ${full} s`);
  const info = detectBeats(music.file, { start: st });
  // If the music is shorter than the video it loops. The first pass starts at `start`; later passes play from the very beginning of the file
  // (this is how ffmpeg -stream_loop wraps), so the beats of those passes are computed from the start of the file.
  for (const b of info.beats) if (b < len && b <= end) beats.push(Math.round(b * 1000) / 1000);
  if (len < end && info.beats.length) {
    const loop = st > 0 ? detectBeats(music.file, { start: 0 }).beats : info.beats;
    for (let k = 0; len + k * full < end; k++) for (const b of loop) if (b < full && len + k * full + b <= end) beats.push(Math.round((len + k * full + b) * 1000) / 1000);
  }
  kit.beat = beatKit({ ...info, beats });
  if (mode === "video") console.log(`music: ${info.bpm} bpm, ${beats.length} beats, confidence ${info.confidence}`);
} else kit.beat = beatKit(null);
const built = spec.build(T, kit);
let scene = Array.isArray(built) ? built : built?.scene;
if (!Array.isArray(scene)) bad("build() must return a list of elements or { scene: [...] }");
const extras = Array.isArray(built) ? {} : built;
scene.forEach((o, i) => { if (!o || typeof o.type !== "string") bad(`scene element ${i}: missing type`); });
scene = scene.map(o => bindSpeech(o, timing, spec.dialogue?.cast));
const ambience = ambienceOf(extras.ambience);
// Image file: a missing field or file is reported naming the element.
const asset = (o, src, what = "src") => {
  const who = `${o.type}${o.id ? ` "${o.id}"` : ""} (element ${scene.indexOf(o)})`;
  if (typeof src !== "string" || !src) bad(`${who}: missing ${what}`);
  const file = resolve(dirname(specPath), src);
  if (!existsSync(file)) bad(`${who}: image file not found: ${file}`);
  return file;
};
// Convert images to embedded data (the page is opened with setContent, so file paths do not load).
const images = {};
for (const o of scene) if (["photo", "frame", "disc", "screen"].includes(o.type) || (o.type === "cta" && o.src)) {
  const file = asset(o, o.src);
  if (!images[file]) images[file] = `data:${mimeOf(file)};base64,${readFileSync(file).toString("base64")}`;
  o.img = file;
}
// explode: each layer's image (default the element's src) is embedded too.
for (const o of scene) if (o.type === "explode") for (const L of o.layers ?? []) { const src = L.src ?? o.src; if (!src) continue; const file = asset(o, src, "explode layer src"); images[file] ??= `data:${mimeOf(file)};base64,${readFileSync(file).toString("base64")}`; L.img = file; }
// stream: a picture used as the travelling item is embedded too.
for (const o of scene) if (o.type === "stream" && o.item?.src) { const file = asset(o, o.item.src, "stream item.src"); images[file] ??= `data:${mimeOf(file)};base64,${readFileSync(file).toString("base64")}`; o.item.img = file; }
// xray: the outside and the inside picture.
for (const o of scene) if (o.type === "xray") for (const [src, key] of [[o.src, "outImg"], [o.inside, "inImg"]]) { if (!src) continue; const file = asset(o, src, "xray picture"); images[file] ??= `data:${mimeOf(file)};base64,${readFileSync(file).toString("base64")}`; o[key] = file; }
// storybook pages, the cut-out and what it pulls, and the pictures of a mascot's poses.
const embed = (o, src, what) => { const file = asset(o, src, what); images[file] ??= `data:${mimeOf(file)};base64,${readFileSync(file).toString("base64")}`; return file; };
for (const o of scene) {
  if (o.type === "storybook") { if (!Array.isArray(o.pages) || !o.pages.length) bad("storybook: give pages: [{ src, at }, …]"); o.pageImgs = o.pages.map((p, i) => embed(o, p?.src, `page ${i + 1} src`)); }
  if (o.type === "spacetime") for (const [i, b] of (o.bodies ?? []).entries()) if (b?.src) b.img = embed(o, b.src, `body ${b.id ?? i + 1} src`);
  if (o.type === "cutout") { o.cutImg = embed(o, o.src, "src"); if (o.pull) o.pullImg = embed(o, o.pull.src, "pull.src"); }
  if (o.type === "mascot" && o.poses) { if (!Object.keys(o.poses).length) bad("mascot: poses is empty (give { name: \"picture.png\", … })"); o.kind = "pictures"; o.poseImgs = Object.fromEntries(Object.entries(o.poses).map(([k, src]) => [k, embed(o, src, `pose "${k}" picture`)])); }
}
// The depth map file (depth: { src }) is embedded too.
for (const o of scene) if (o.depth?.src) { const file = asset(o, o.depth.src, "depth.src"); images[file] ??= `data:${mimeOf(file)};base64,${readFileSync(file).toString("base64")}`; o.depth.img = file; }
// An image used as a drawing tool (pen: { src }) is embedded too.
for (const o of scene) if (o.pen?.src) { const file = asset(o, o.pen.src, "pen.src"); images[file] ??= `data:${mimeOf(file)};base64,${readFileSync(file).toString("base64")}`; o.pen.img = file; }
for (const o of scene) if (o.type === "image") {
  const file = asset(o, o.src);
  const ext = file.split(".").pop().toLowerCase();
  const mime = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
  o.href = `data:${mime};base64,${readFileSync(file).toString("base64")}`;
}
// Pictograms: the SVG body of each Phosphor icon named in the scene is embedded in the page.
const icons = {};
// A `pointer` element is drawn with the hand or cursor icon of the same set.
for (const o of scene) if (o.type === "icon" || o.type === "pointer") {
  const name = o.type === "pointer" ? (o.kind === "cursor" ? "cursor" : "hand-pointing") : o.name, w = o.type === "pointer" ? "fill" : (o.weight ?? "fill"), key = `${name}:${w}`;
  if (icons[key]) continue;
  const file = join(pkg("@phosphor-icons/core"), "assets", w, `${name}${w === "regular" ? "" : "-" + w}.svg`);
  if (!existsSync(file)) throw new Error(`icon not found: ${name} (${w})`);
  icons[key] = readFileSync(file, "utf8").replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
}
// A feature chip with a Phosphor icon name (icon: "lightning") draws it in the bold weight on its badge.
const boldIcon = (name) => {
  if (icons[`${name}:bold`]) return;
  const file = join(pkg("@phosphor-icons/core"), "assets", "bold", `${name}-bold.svg`);
  if (!existsSync(file)) throw new Error(`icon not found: ${name} (bold)`);
  icons[`${name}:bold`] = readFileSync(file, "utf8").replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
};
for (const o of scene) if (o.type === "chip" && typeof o.icon === "string" && o.icon !== "check") boldIcon(o.icon);
// Flow diagram nodes with an icon name draw it in the bold weight.
for (const o of scene) if (o.type === "flow") for (const n of o.nodes ?? []) if (typeof n.icon === "string") boldIcon(n.icon);
// Formulas: every LaTeX string in the scene is typeset here and embedded as outlines.
const formulas = {};
for (const o of scene) if (o.type === "formula") { const list = texOf(o); if (!list.length) bad(`formula (element ${scene.indexOf(o)}): give tex: "…" or steps: [[t, "…"], …]`); for (const tex of list) formulas[tex] ??= texToSvg(tex); }
if (scene.some((o) => o.type === "caption") && !timing.words?.length) console.warn("warning: the scene has a caption but the narration has no word times, so captions will not be drawn (give --words, or word times in narration.words)");
// Sound events are collected in every mode: a wrong effect name or a missing audio file is caught in lint too.
// Video clips: the frames of each clip are decoded by ffmpeg at the render frame rate, scaled to the clip's box, and handed
// to the page as JPEGs; the clip's sound (audio: true) joins the mix like a sound effect.
const videos = {};
for (const o of scene) if (o.type === "video") {
  const file = asset(o, o.src), from = Number(o.from ?? 0), rate = Number(o.rate ?? 1), len = audioDuration(file) - from;
  if (!(len > 0)) bad(`video (element ${scene.indexOf(o)}): from ${from} s is past the end of the clip`);
  const [s0, s1] = o.show ?? [0, timing.duration + TAIL], p0 = o.start ?? s0, span = Math.min((Math.min(s1, timing.duration + TAIL) - p0) * rate, len, o.maxSeconds ?? 120);
  const vh0 = (o.h ?? H) - (o.chrome === "browser" ? Math.round((o.barH ?? 46) * (Math.max(W, H) / 1280)) : 0), k = Math.min(1, 1920 / Math.max(o.w ?? W, vh0)), bw = Math.max(2, Math.round(((o.w ?? W) * k) / 2) * 2), bh = Math.max(2, Math.round((vh0 * k) / 2) * 2);
  const fit = o.fit === "contain" ? `scale=${bw}:${bh}:force_original_aspect_ratio=decrease` : `scale=${bw}:${bh}:force_original_aspect_ratio=increase,crop=${bw}:${bh}`;
  const r = spawnSync(ffmpegPath, ["-v", "error", "-ss", String(from), "-t", String(span.toFixed(3)), "-i", file, "-vf", `fps=${FPS / rate},${fit}`, "-q:v", String(o.quality ?? 4), "-f", "image2pipe", "-c:v", "mjpeg", "-"], { maxBuffer: 1 << 30 });
  if (r.status !== 0) bad(`video (element ${scene.indexOf(o)}): ffmpeg could not read ${file}`);
  // Split the MJPEG stream at JPEG start/end markers.
  const buf = r.stdout, frames = []; let a = -1;
  for (let i = 0; i < buf.length - 1; i++) { if (buf[i] === 0xff && buf[i + 1] === 0xd8 && a < 0) a = i; else if (buf[i] === 0xff && buf[i + 1] === 0xd9 && a >= 0) { frames.push("data:image/jpeg;base64," + buf.subarray(a, i + 2).toString("base64")); a = -1; i++; } }
  if (!frames.length) bad(`video (element ${scene.indexOf(o)}): no frames decoded from ${file}`);
  o.__vid = file; videos[file] = { frames, fps: FPS / rate };
  if (o.audio) { o.sfx = [].concat(o.sfx ?? [], { src: o.src, at: p0, from, gain: o.volume ?? 1, dur: span / rate }); }
}
const sounds = collectSounds({ scene, extras, theme, resolveFile: (p) => resolve(dirname(specPath), p) });
for (const s of sounds) if (s.src && !existsSync(s.src)) bad(`sound effect file not found: ${s.src}`);
mkdirSync(outDir, { recursive: true });
// Scene data is embedded in a <script>: "<" is escaped so that "</script>" or "<!--" in the text cannot cut the script short.
const js = (v) => JSON.stringify(v).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
const look = lookOf(lookArg ?? extras.look, theme), bg = extras.bg ?? theme?.colors.bg ?? null;
// Extra fonts: only a family named in the scene or the theme is embedded.
// price and ticker default to the bundled sans (tabular figures), so it is embedded for them even when no font is named.
const used = JSON.stringify([scene, theme?.fonts ?? {}]) + (scene.some((o) => (o.type === "price" || o.type === "ticker") && !o.font) ? '"MKSans"' : "") + (scene.some((o) => (o.type === "code" || o.type === "terminal") && !o.font) ? '"MKMono"' : "");
const extraFonts = Object.entries(FONTS).filter(([fam]) => used.includes(`"${fam}"`)).flatMap(([fam, [pk, file, wts]]) => ["latin", "latin-ext"].flatMap((sub) => wts.map((wt) =>
  `@font-face { font-family: ${fam}; font-weight: ${wt}; src: url(data:font/woff2;base64,${readFileSync(join(pkg(pk), "files", `${file}-${sub}-${wt}-normal.woff2`)).toString("base64")}); unicode-range: ${sub === "latin" ? LATIN : LATIN_EXT}; }`)));
// In the old range "ı" (U+0131) fell into the latin-ext file, but that letter lives in the latin file: in the handwriting font it came from a different font.
const RANGE = (sub) => (compat >= 1.2 ? (sub === "latin" ? LATIN : LATIN_EXT) : sub === "latin" ? "U+0000-00FF" : "U+0100-024F");

// Style 2: thin outline, card shadow, gradient background and a non-rounded font (runtime.js, S2).
// Enabled with the MK_STYLE=2 environment variable; the default is 1 so that already published videos come out the same.
const STYLE = style;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: MK; src: url("file:///System/Library/Fonts/${STYLE === 2 ? "SFNS.ttf" : "SFNSRounded.ttf"}"); }
${["latin", "latin-ext"].flatMap((sub) => [400, 700].map((wt) => `@font-face { font-family: MKHand; font-weight: ${wt}; src: url(data:font/woff2;base64,${readFileSync(join(pkg("@fontsource/kalam"), "files", `kalam-${sub}-${wt}-normal.woff2`)).toString("base64")}); unicode-range: ${RANGE(sub)}; }`)).join("\n")}
${["latin", "latin-ext"].flatMap((sub) => [600, 800].map((wt) => `@font-face { font-family: MKDisplay; font-weight: ${wt}; src: url(data:font/woff2;base64,${readFileSync(join(pkg("@fontsource/fraunces"), "files", `fraunces-${sub}-${wt}-normal.woff2`)).toString("base64")}); unicode-range: ${RANGE(sub)}; }`)).join("\n")}
${extraFonts.join("\n")}
html,body{margin:0;background:#F7F1E3} svg{display:block;font-family:${theme?.fonts?.body ? theme.fonts.body + "," : ""}MK,"SF Pro Rounded",system-ui,sans-serif}
</style></head><body><svg id="stage" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"></svg>
<script>window.MK_SCENE = ${js(scene)}; window.MK_CAMERA = ${js(extras.camera ?? null)}; window.MK_SKETCH = ${js(extras.sketch ?? false)}; window.MK_BG = ${js(bg)}; window.MK_THEME = ${js(theme)}; window.MK_LOOK = ${js(look)}; window.MK_TRANS = ${js(extras.transitions ?? [])}; window.MK_LANG = ${js(lang)}; window.MK_BEATS = ${js(beats)}; window.MK_WORDS = ${js(timing.words ?? [])}; window.MK_STYLE = ${STYLE}; window.MK_COMPAT = ${js(compat)}; window.MK_SIZE = ${js([W, H])}; window.MK_ICONS = ${js(icons)}; window.MK_FORMULAS = ${js(formulas)}; window.MK_VIDEOS = ${js(videos)}; window.MK_IMAGES = ${js(images)};</script>
<script>${readFileSync(join(here, "runtime.js"), "utf8")}</script><script>${readFileSync(join(here, "human.js"), "utf8")}</script><script>${readFileSync(join(here, "toons.js"), "utf8")}</script><script>${readFileSync(join(here, "elements.js"), "utf8")}</script><script>${readFileSync(join(here, "explain.js"), "utf8")}</script><script>${readFileSync(join(here, "space.js"), "utf8")}</script><script>${readFileSync(join(here, "model.js"), "utf8")}</script><script>${readFileSync(join(here, "stage.js"), "utf8")}</script><script>${readFileSync(join(here, "fx.js"), "utf8")}</script></body></html>`;

// Preview: the same page, written to a file with a timeline and audio added below it; it opens in the browser, nothing is captured.
if (mode === "preview") {
  const file = join(outDir, `${name}-${legacy ? "onizleme" : "preview"}.html`), url = (p) => (p ? pathToFileURL(p).href : null);
  const data = { name, total: timing.duration + TAIL, fps: FPS, cues: timing.cues, beats, trans: (extras.transitions ?? []).map((x) => ({ at: x.at, type: x.type ?? theme?.transition ?? "fade" })), sounds: sounds.map((x) => ({ at: x.at, name: x.name ?? "file" })),
    audio: url(mp3), music: music ? { src: url(music.file), gain: music.gain ?? 0.22, start: music.start ?? 0 } : null, safe: H > W ? [0.12, 0.22] : null, draft: !!timing.draft };
  writeFileSync(file, html.replace("</body></html>", `<script>window.MK_PREVIEW = ${js(data)};</script><script>${readFileSync(join(here, "preview.js"), "utf8")}</script></body></html>`));
  console.log(file);
  return { preview: file };
}

const browser = await launchBrowser();
let ff = null, tmpOut = null;
try {
// Page setup: a function, because video capture can open several pages.
const openPage = async () => {
const page = await browser.newPage({ viewport: { width: W, height: H } });
// A wrong name in the scene (element type, motion, transition) throws while loading; show the message as is.
let pageError = null; page.on("pageerror", (e) => (pageError ??= e));
await page.setContent(html, { waitUntil: "load" });
if (pageError) throw new Error(pageError.message);
await page.evaluate(async (fams) => { for (const f of fams) await document.fonts.load(`700 30px ${f}`, "ğüşıöçİ"); }, Object.keys(FONTS).filter((f) => used.includes(`"${f}"`)));
// code and terminal measure their character width once, so the mono font must be loaded before the first frame (only for them,
// so other scenes that name it draw as before).
const needMono = scene.some((o) => o.type === "code" || o.type === "terminal");
await page.evaluate(async (mono) => { await document.fonts.load('700 30px MKHand', "ğüşıöçİ"); await document.fonts.load('800 30px MKDisplay', "ğüşıöçİ"); if (mono) for (const w of [500, 800]) await document.fonts.load(`${w} 30px MKMono`, "ğüşıöçİ{}"); await document.fonts.ready; }, needMono);
await page.evaluate(async () => {
  // Decode photos ahead of time, write their sizes into the scene, attach their nodes once (so the first frames are not blank).
  const dims = {};
  window.__mkVid = {};
  for (const [k, v] of Object.entries(window.MK_VIDEOS ?? {})) window.__mkVid[k] = await Promise.all(v.frames.map(async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; }));
  await Promise.all(Object.entries(window.MK_IMAGES).map(async ([k, href]) => { const i = new Image(); i.src = href; await i.decode(); dims[k] = [i.naturalWidth, i.naturalHeight]; }));
  for (const o of window.MK_SCENE) { if (o.img) o.size = dims[o.img]; if (o.pen?.img) o.pen.natural = dims[o.pen.img]; if (o.outImg) o.outDim = dims[o.outImg]; if (o.inImg) o.inDim = dims[o.inImg]; }
  for (const o of window.MK_SCENE) if (o.img || o.outImg || o.cutImg || o.pageImgs || o.poseImgs) { window.renderAt(((o.show?.[0] ?? 0) + Math.min(o.show?.[1] ?? 1e9, (o.show?.[0] ?? 0) + 2)) / 2); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }
  await new Promise((r) => setTimeout(r, 600));
});
return page;
};
const page = await openPage();
const shotOn = async (p, t) => { await p.evaluate((x) => window.renderAt(x), t); return p.screenshot({ type: "jpeg", quality: 92 }); };

if (mode === "signature") {
  // SVG digest: for visual regression. Embedded image data and id numbers that increase in drawing order are stripped,
  // so the same drawing gives the same digest on every run (JPEG frames vary from run to run on a rotating photo).
  const sigs = {};
  for (const t of frames) {
    const svg = await page.evaluate((x) => { window.renderAt(x); return document.getElementById("stage").outerHTML; }, t);
    const normal = svg.replace(/href="data:[^"]*"/g, 'href=""').replace(/\b(id|data-grp)="([a-z]+)\d+"/gi, '$1="$2"').replace(/url\((?:&quot;)?#([a-z]+)\d+(?:&quot;)?\)/gi, "url(#$1)");
    sigs[t] = createHash("sha256").update(normal).digest("hex").slice(0, 16);
  }
  return { signatures: sigs };
}

if (lint) {
  // Automatic lint: every 0.25 s, does the box of any visible text overflow the canvas,
  // do two texts/labels overlap? Each issue is reported once (with the moment it was first seen).
  const seen = new Map();
  let emptySince = null;
  for (let t = 0; t <= timing.duration + TAIL; t += 0.25) {
    const issues = await page.evaluate(([x, W, H]) => {
      window.renderAt(x);
      const out = [];
      // Emptiness: if no element is visible other than the title (y 82, size 46), the frame counts as "empty".
      const content = [...document.querySelectorAll("#stage g[opacity]")].filter((g) => Number(g.getAttribute("opacity")) > 0.6)
        .filter((g) => !(g.children.length === 1 && g.firstChild.tagName === "text" && g.firstChild.getAttribute("font-size") === "46"));
      if (!content.length) out.push("__empty__");
      const boxes = [...document.querySelectorAll("#stage g[opacity]")].filter((g) => Number(g.getAttribute("opacity")) > 0.6)
        .flatMap((g) => [...g.querySelectorAll("text, [data-mk-box]")].map((n) => { const r = n.getBoundingClientRect(); return { n, text: n.getAttribute("data-mk-box") ?? n.textContent, grp: n.getAttribute("data-grp"), layer: n.closest("[data-mk-layer]")?.getAttribute("data-mk-layer") ?? null, b: { x: r.x, y: r.y, width: r.width, height: r.height } }; }))
        .filter((x, i, all) => all.findIndex((y) => y.text === x.text && y.grp === x.grp && y.b.x === x.b.x && y.b.y === x.b.y) === i);
      // Focus card (focus): the card covering its own source is not an issue; text drawn before the card (left underneath it) is.
      // The card's own label and text drawn after the card do not count. The card is tilted, so the text box is tested in the card's own axes.
      const cards = [...document.querySelectorAll("#stage [data-mk-focus]")].map((n) => ({ n, own: n.closest("g[opacity]"), box: n.getBBox(), inv: n.getScreenCTM().inverse(), r: n.getBoundingClientRect() })).filter((c) => Number(c.own.getAttribute("opacity")) > 0.6);
      for (const c of cards) for (const { n, text, b } of boxes) {
        if (c.own.contains(n) || !(c.n.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_PRECEDING)) continue;
        const pts = [[b.x + b.width / 2, b.y + b.height / 2], [b.x + 4, b.y + 4], [b.x + b.width - 4, b.y + 4], [b.x + 4, b.y + b.height - 4], [b.x + b.width - 4, b.y + b.height - 4]];
        if (pts.some(([px, py]) => { const q = new DOMPoint(px, py).matrixTransform(c.inv); return q.x > c.box.x && q.x < c.box.x + c.box.width && q.y > c.box.y && q.y < c.box.y + c.box.height; })) out.push(`covered text: "${text}" is hidden under the focus card`);
      }
      const c0 = window.__mkCam(x), c1 = window.__mkCam(Math.max(0, x - 0.15));
      const camFree = !c0 || (Math.abs(c0.z - 1) < 0.01 && Math.abs(c0.x - c1.x) < 0.5 && Math.abs(c0.y - c1.y) < 0.5 && Math.abs(c0.z - c1.z) < 0.001);
      if (!camFree) return out.concat(overlaps(boxes));
      for (const c of cards) if (!c.n.closest("[data-mk-layer]") && (c.r.x < -1 || c.r.y < -1 || c.r.x + c.r.width > W + 1 || c.r.y + c.r.height > H + 1)) out.push(`overflow: focus card ("${c.n.getAttribute("data-mk-focus")}") extends outside the canvas`);
      for (const { text, b, layer } of boxes) {
        if (layer) continue; // text in a layer that slides during a transition does not count as overflow
        const offscreen = b.x + b.width < 0 || b.x > W || b.y + b.height < 0 || b.y > H; // world text that is outside the camera
        if (!offscreen && (b.x < 16 || b.y < 8 || b.x + b.width > W - 16 || b.y + b.height > H - 8)) out.push(`overflow: "${text}"`);
      }
      return out.concat(overlaps(boxes));
      function overlaps(boxes) {
        const r = [];
        for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i].b, c = boxes[j].b;
          const w = Math.min(a.x + a.width, c.x + c.width) - Math.max(a.x, c.x), h = Math.min(a.y + a.height, c.y + c.height) - Math.max(a.y, c.y);
          if (w > 4 && h > 4 && boxes[i].text !== boxes[j].text && !(boxes[i].grp && boxes[i].grp === boxes[j].grp) && boxes[i].layer === boxes[j].layer) r.push(`overlap: "${boxes[i].text}" × "${boxes[j].text}"`);
        }
        return r;
      }
    }, [t, W, H]);
    const empty = issues.includes("__empty__");
    if (empty && emptySince === null) emptySince = t;
    if (!empty && emptySince !== null) { if (t - emptySince > 3) seen.set(`empty scene: ${emptySince.toFixed(1)}–${t.toFixed(1)} s shows only the title`, emptySince); emptySince = null; }
    for (const k of issues) if (k !== "__empty__" && !seen.has(k)) seen.set(k, t);
  }
  if (emptySince !== null && timing.duration - emptySince > 3) seen.set(`empty scene: from ${emptySince.toFixed(1)} s to the end shows only the title`, emptySince);
  for (const [k, t] of [...seen].sort((a, b) => a[1] - b[1])) console.log(`${t.toFixed(2).padStart(7)} s  ${k}`);
  console.log(seen.size ? `LINT: ${seen.size} issue(s)` : "LINT: clean");
  return { issues: [...seen] };
}

if (mode === "storyboard") {
  const total = timing.duration + TAIL, panels = panelsOf({ timing, total, transitions: extras.transitions ?? [], camera: extras.camera, scene, transition: theme?.transition ?? "fade" });
  for (const p of panels) {
    p.img = `data:image/jpeg;base64,${(await shotOn(page, p.at)).toString("base64")}`;
    const [a, b] = moveSpan(p); p.move = describeMove(await page.evaluate(viewsAt, a), await page.evaluate(viewsAt, b), [W, H]);
  }
  const board = await browser.newPage({ viewport: { width: BOARD_WIDTH, height: 200 } }), file = join(outDir, `${name}-storyboard.png`);
  await board.setContent(boardHtml({ name, panels, size: [W, H], total, lang, draft: !!timing.draft }), { waitUntil: "load" });
  await board.screenshot({ path: file, fullPage: true });
  for (const p of panels) console.log(panelLine(p));
  console.log(file);
  return { storyboard: file, panels: panels.map(({ img, ...p }) => p) };
}

if (framesArg) {
  // Contact sheet: frames of the requested moments in two columns, scaled down.
  const files = [];
  for (const t of framesArg) { const p = join(outDir, `${name}-${legacy ? "kare" : "frame"}-${t}.jpg`); await page.evaluate((x) => window.renderAt(x), t); await page.screenshot({ path: p, type: "jpeg", quality: 85 }); files.push(p); }
  const sheet = join(outDir, `${name}-${legacy ? "kareler" : "frames"}.png`);
  const CW = W >= H ? 640 : 360, CH = Math.round((CW * H) / W / 2) * 2, cols = W >= H ? 2 : 4;
  const inputs = files.flatMap((f) => ["-i", f]);
  const layout = files.map((_, i) => `${(i % cols) * CW}_${Math.floor(i / cols) * CH}`).join("|");
  // xstack needs at least two inputs: a single frame is only scaled down.
  const filter = files.length === 1 ? `[0:v]scale=${CW}:${CH}` : files.map((_, i) => `[${i}:v]scale=${CW}:${CH}[s${i}]`).join(";") + ";" + files.map((_, i) => `[s${i}]`).join("") + `xstack=inputs=${files.length}:layout=${layout}:fill=white`;
  await ffRun(["-nostdin", "-v", "error", "-y", ...inputs, "-filter_complex", filter, "-frames:v", "1", sheet], "contact sheet");
  console.log(sheet);
  return { sheet };
}

const total = timing.duration + TAIL;
const out = join(outDir, `${name}.mp4`);
// The video is first written to a temporary file and moved to its real name when done: an interrupted render does not damage the previous video.
tmpOut = join(outDir, `.${name}.${process.pid}.${Date.now().toString(36)}.mp4`);
// Audio: narration + music (if any) + sound effects. With none of them the chain is the same as in 1.2.
const snd = audioArgs({ narration: mp3, music, total, sounds, ambience });
ff = spawn(ffmpegPath, ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", ...snd.inputs,
  "-filter_complex", snd.filter, "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-tune", "animation",
  "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-t", total.toFixed(2), "-movflags", "+faststart", tmpOut], { stdio: ["pipe", "inherit", "inherit"] });
// ffmpeg's result is watched from the start: if it exits early (missing audio, broken filter) the frame feed does not hang, it comes back as an error.
let ffDead = null;
const ffDone = new Promise((ok) => { ff.on("error", (e) => { ffDead = e; ok(); }); ff.on("close", (code, sig) => { if (code !== 0) ffDead ??= new Error(`ffmpeg video encoding failed (${sig ?? "exit " + code})`); else ffDead ??= false; ok(); }); });
ff.stdin.on("error", () => {}); // EPIPE: the real cause is ffmpeg's exit, which is reported above
const n = Math.ceil(total * FPS);
// Parallel capture: each page draws one of the next frames, and frames are handed to ffmpeg in order. At old compat levels dyn can
// depend on capture order, so this is enabled only at compat 1.3+ or in a scene that does not use dyn.
const canPar = compat >= 1.3 || !scene.some((o) => o.dyn);
if (workers > 1 && !canPar) console.warn("parallel capture is off: the scene uses dyn and compat is below 1.3 (capturing with a single page)");
const pages = [page]; while (canPar && pages.length < Math.min(workers, n)) pages.push(await openPage());
const started = Date.now();
for (let i = 0; i < n && ffDead === null; i += pages.length) {
  const bufs = await Promise.all(pages.map((p, k) => (i + k < n ? shotOn(p, (i + k) / FPS) : null)));
  for (const buf of bufs) { if (!buf || ffDead !== null) break; if (!ff.stdin.write(buf)) await Promise.race([new Promise((r) => ff.stdin.once("drain", r)), ffDone]); }
  if (Math.floor(i / (FPS * 10)) !== Math.floor((i - pages.length) / (FPS * 10))) process.stderr.write(`\r${basename(out)} ${Math.round((i / n) * 100)}%`);
}
ff.stdin.end();
await ffDone;
if (ffDead) throw ffDead;
ff = null;
// The publishing server accepts at most 10 MB per request: if larger, encode more tightly (scenes with a lot of motion).
let recoded = false;
if (statSync(tmpOut).size > maxMB * 1024 * 1024) {
  const tmp = tmpOut.replace(/\.mp4$/, ".recode.mp4");
  try { await ffRun(["-v", "error", "-y", "-i", tmpOut, "-c:v", "libx264", "-preset", "slow", "-crf", "30", "-tune", "animation", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", tmp], "re-encode"); renameSync(tmp, tmpOut); recoded = true; }
  finally { rmSync(tmp, { force: true }); }
}
renameSync(tmpOut, out); tmpOut = null;
const mb = statSync(out).size / 1048576, overLimit = mb > maxMB;
if (recoded) console.log(`\nsize limit: re-encoded → ${mb.toFixed(1)} MB`);
if (overLimit) console.warn(`\nWARNING: video is ${mb.toFixed(1)} MB, still over the ${maxMB} MB limit (reduce the duration or the motion).`);
console.log(`\n${out} · ${n} frames (${(n / FPS).toFixed(1)} s video) · rendered in ${Math.round((Date.now() - started) / 1000)} s`);
return { out, seconds: n / FPS, sizeMB: Math.round(mb * 100) / 100, overLimit };
} finally {
  // On the error path too, the browser is closed, ffmpeg is terminated and the partial file is deleted.
  if (ff) { try { ff.stdin.destroy(); ff.kill("SIGKILL"); } catch {} }
  if (tmpOut) rmSync(tmpOut, { force: true });
  await browser.close().catch(() => {});
}
}

// Runs ffmpeg and waits for it to finish; a non-zero exit or a signal is an error.
function ffRun(args, what) {
  return new Promise((ok, no) => { const p = spawn(ffmpegPath, args, { stdio: "inherit" }); p.on("error", no); p.on("close", (code, sig) => (code === 0 ? ok() : no(new Error(`ffmpeg: ${what} failed (${sig ?? "exit " + code})`)))); });
}
