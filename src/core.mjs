// Motor: sahne + zamanlama → denetim / kare tabakası / mp4. Projeye özgü hiçbir yol bilmez.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ffmpegPath, launchBrowser } from "./tools.mjs";
import { FONTS, kitOf, lookOf, themeOf } from "./themes.mjs";
import { audioArgs, beatKit, collectSounds, detectBeats } from "./audio.mjs";
import { audioDuration } from "./timing.mjs";

const here = dirname(fileURLToPath(import.meta.url));
// Paket klasörü: bazı paketler package.json'u dışarı açmadığı için require.resolve yerine node_modules yukarı doğru aranır.
const pkg = (name) => { for (let d = here; ; d = dirname(d)) { const p = join(d, "node_modules", name); if (existsSync(p)) return p; if (dirname(d) === d) throw new Error(`paket kurulu değil: ${name}`); } };
const mimeOf = (f) => ({ png: "image/png", webp: "image/webp" })[f.split(".").pop().toLowerCase()] ?? "image/jpeg";
const TAIL = 1.5;
const LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212", LATIN_EXT = "U+0100-0130,U+0132-0151,U+0154-024F,U+1E00-1E9F";

/**
 * @param spec    sahne modülü (build(T) ve isteğe bağlı size)
 * @param timing  timing.mjs çıktısı · audio: ses dosyası ya da null (sessiz taslak)
 * @param mode    "video" | "denetle" | "kareler" (frames: saniyeler) | "onizle" (sesli önizleme sayfası) | "iz" (frames anlarının SVG özeti)
 * @param workers video çekiminde koşut sayfa sayısı (yalnız uyum 1.3+ ya da dyn kullanmayan sahnede)
 */
export async function run({ spec, specPath, name, timing, audio: mp3 = null, outDir, mode = "video", frames = null, style = 1, size, lang = "tr", maxMB = 9.5, theme: themeName, look: lookArg, fps: FPS = 30, music: musicArg, compat: compatArg, workers = 1 }) {
// Uyum düzeyi: 1.1 = eski sahneler (çizim aynen korunur), 1.2+ = düzeltmeler açık (yazı tiplerinde "ı"). CLI yeni sahnede 1.2 verir.
const compat = compatArg ?? spec.compat ?? 1.1;
const [W, H] = size ?? spec.size ?? [1280, 720];
// Ön denetim: yanlış değer Chrome açılmadan, hangi alan olduğu söylenerek reddedilir.
const bad = (m) => { throw new Error(m); };
if (!["video", "denetle", "kareler", "onizle", "iz"].includes(mode)) bad(`mod yok: "${mode}" (video, denetle, kareler, onizle, iz)`);
if (!(Number.isInteger(workers) && workers >= 1 && workers <= 16)) bad(`koşut sayfa sayısı geçersiz: ${workers} (1–16)`);
if (![W, H].every((v) => Number.isInteger(v) && v >= 16 && v <= 8192)) bad(`boyut geçersiz: ${W}x${H} (16–8192 arası tam sayı)`);
if (mode === "video" && (W % 2 || H % 2)) bad(`boyut çift sayı olmalı (video kodlayıcı tek sayıyı kabul etmez): ${W}x${H}`);
if (!(FPS > 0 && FPS <= 120)) bad(`fps geçersiz: ${FPS}`);
if (!(compat >= 1)) bad(`uyum düzeyi geçersiz: ${compat}`);
if (!(timing?.duration >= 0) || !Array.isArray(timing.cues)) bad("zamanlama geçersiz: timingOf() çıktısı bekleniyor");
if ((mode === "kareler" || mode === "iz") && !(Array.isArray(frames) && frames.length && frames.every((t) => Number.isFinite(t) && t >= 0))) bad(`kare zamanları geçersiz: ${JSON.stringify(frames)} (ör. 1,5,9)`);
if (typeof name !== "string" || !name || /[\\/]/.test(name) || name === "..") bad(`çıktı adı geçersiz: "${name}"`);
// Eksik ses yalnız videoda engeldir; denetim ve kare tabakası sesi kullanmaz, uyarıp sürer (1.5.1: 1.3.1'de her modda hataydı, sesi yerelde olmayan eski dersler denetlenemiyordu).
if (mp3 && !existsSync(mp3)) { if (mode === "video") bad(`ses dosyası yok: ${mp3}`); console.error(`uyarı: ses dosyası yok (video çekiminde hata olur): ${mp3}`); }
if (typeof spec.build !== "function") bad("sahne dosyasında build(T, kit) yok");
const lint = mode === "denetle", framesArg = mode === "kareler" ? frames : null;

const norm = (s) => s.toLocaleLowerCase(lang).replace(/\s+/g, " ");
const T = (phrase, offset = 0) => {
  const cue = timing.cues.find((c) => norm(c.text).includes(norm(phrase)));
  if (!cue) throw new Error(`anlatımda yok: "${phrase}"`);
  return Math.round((cue.start + offset) * 100) / 100;
};
T.end = timing.duration;
// Kelime düzeyinde zaman: T.w("iki üç kelime", +sn) o kelime dizisinin anlatımdaki başlangıcı.
const wnorm = (w) => w.toLocaleLowerCase(lang).replace(/[^\p{L}\p{N}]/gu, "");
T.w = (phrase, offset = 0, after = 0) => {
  const ws = timing.words ?? []; const toks = phrase.split(/\s+/).map(wnorm).filter(Boolean);
  for (let i = 0; i < ws.length; i++) {
    if (ws[i][1] < after) continue;
    if (toks.every((tk, j) => ws[i + j] && wnorm(ws[i + j][0]).startsWith(tk))) return Math.round((ws[i][1] + offset) * 100) / 100;
  }
  throw new Error(`kelime zamanı yok: "${phrase}"`);
};
// build(T) ya bir öğe listesi ya da { scene, camera, sketch, bg } döndürür (kamera/el çizimi isteğe bağlı).
// Tema (isteğe bağlı): palet, zemin, yazı tipi, görünüm ve varsayılan geçiş. build ikinci değişken olarak takımı alır.
const theme = themeOf(themeName ?? spec.theme), kit = kitOf(theme, [W, H]);
// Müzik (isteğe bağlı): { src, gain, duck, start }. Vuruşlar dosyadan hesaplanır; build içinde kit.beat.snap(t) ile kesimler ritme oturur.
const musicSpec = musicArg ?? spec.music ?? null, music = musicSpec ? { ...(typeof musicSpec === "string" ? { src: musicSpec } : musicSpec) } : null;
let beats = [];
if (music) {
  music.file = resolve(dirname(specPath), music.src);
  if (!existsSync(music.file)) bad(`müzik dosyası yok: ${music.file}`);
  const st = music.start ?? 0, full = audioDuration(music.file), len = full - st, end = timing.duration + TAIL;
  if (!(st >= 0) || len < 0.5) bad(`müzik başlangıcı geçersiz: start ${st} sn, parça ${full} sn`);
  const info = detectBeats(music.file, { start: st });
  // Müzik videodan kısaysa başa sarar. İlk tur `start`tan başlar; sonraki turlar dosyanın en başından çalar
  // (ffmpeg -stream_loop böyle sarar), bu yüzden o turların vuruşları dosyanın başından hesaplanır.
  for (const b of info.beats) if (b < len && b <= end) beats.push(Math.round(b * 1000) / 1000);
  if (len < end && info.beats.length) {
    const loop = st > 0 ? detectBeats(music.file, { start: 0 }).beats : info.beats;
    for (let k = 0; len + k * full < end; k++) for (const b of loop) if (b < full && len + k * full + b <= end) beats.push(Math.round((len + k * full + b) * 1000) / 1000);
  }
  kit.beat = beatKit({ ...info, beats });
  if (mode === "video") console.log(`müzik: ${info.bpm} vuruş/dk, ${beats.length} vuruş, güven ${info.confidence}`);
} else kit.beat = beatKit(null);
const built = spec.build(T, kit);
const scene = Array.isArray(built) ? built : built?.scene;
if (!Array.isArray(scene)) bad("build() bir öğe listesi ya da { scene: [...] } döndürmeli");
const extras = Array.isArray(built) ? {} : built;
scene.forEach((o, i) => { if (!o || typeof o.type !== "string") bad(`sahne öğesi ${i}: type yok`); });
// Görsel dosyası: eksik alan ya da dosya, hangi öğe olduğu söylenerek bildirilir.
const asset = (o, src, what = "src") => {
  const who = `${o.type}${o.id ? ` "${o.id}"` : ""} (öğe ${scene.indexOf(o)})`;
  if (typeof src !== "string" || !src) bad(`${who}: ${what} yok`);
  const file = resolve(dirname(specPath), src);
  if (!existsSync(file)) bad(`${who}: görsel dosyası yok: ${file}`);
  return file;
};
// Resimleri gömülü veriye çevir (sayfa setContent ile açıldığı için dosya yolu yüklenmez).
const images = {};
for (const o of scene) if (["photo", "frame", "disc"].includes(o.type)) {
  const file = asset(o, o.src);
  if (!images[file]) images[file] = `data:${mimeOf(file)};base64,${readFileSync(file).toString("base64")}`;
  o.img = file;
}
// Derinlik haritası dosyası (depth: { src }) da gömülür.
for (const o of scene) if (o.depth?.src) { const file = asset(o, o.depth.src, "depth.src"); images[file] ??= `data:${mimeOf(file)};base64,${readFileSync(file).toString("base64")}`; o.depth.img = file; }
for (const o of scene) if (o.type === "image") {
  const file = asset(o, o.src);
  const ext = file.split(".").pop().toLowerCase();
  const mime = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
  o.href = `data:${mime};base64,${readFileSync(file).toString("base64")}`;
}
// Piktogramlar: sahnede adı geçen Phosphor simgelerinin SVG gövdesi sayfaya gömülür.
const icons = {};
for (const o of scene) if (o.type === "icon") {
  const w = o.weight ?? "fill", key = `${o.name}:${w}`;
  if (icons[key]) continue;
  const file = join(pkg("@phosphor-icons/core"), "assets", w, `${o.name}${w === "regular" ? "" : "-" + w}.svg`);
  if (!existsSync(file)) throw new Error(`simge yok: ${o.name} (${w})`);
  icons[key] = readFileSync(file, "utf8").replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
}
// Ses olayları her modda toplanır: yanlış efekt adı ya da eksik ses dosyası denetimde de yakalanır.
const sounds = collectSounds({ scene, extras, theme, resolveFile: (p) => resolve(dirname(specPath), p) });
for (const s of sounds) if (s.src && !existsSync(s.src)) bad(`efekt ses dosyası yok: ${s.src}`);
mkdirSync(outDir, { recursive: true });
// Sahne verisi <script> içine gömülür: metindeki "</script>" ya da "<!--" betiği kesmesin diye "<" kaçırılır.
const js = (v) => JSON.stringify(v).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
const look = lookOf(lookArg ?? extras.look, theme), bg = extras.bg ?? theme?.colors.bg ?? null;
// Ek yazı tipleri: yalnız sahnede ya da temada adı geçen aile gömülür.
const used = JSON.stringify([scene, theme?.fonts ?? {}]);
const extraFonts = Object.entries(FONTS).filter(([fam]) => used.includes(`"${fam}"`)).flatMap(([fam, [pk, file, wts]]) => ["latin", "latin-ext"].flatMap((sub) => wts.map((wt) =>
  `@font-face { font-family: ${fam}; font-weight: ${wt}; src: url(data:font/woff2;base64,${readFileSync(join(pkg(pk), "files", `${file}-${sub}-${wt}-normal.woff2`)).toString("base64")}); unicode-range: ${sub === "latin" ? LATIN : LATIN_EXT}; }`)));
// Eski aralıkta "ı" (U+0131) latin-ext dosyasına düşüyordu ama o harf latin dosyasındadır: el yazısında başka yazı tipinden geliyordu.
const RANGE = (sub) => (compat >= 1.2 ? (sub === "latin" ? LATIN : LATIN_EXT) : sub === "latin" ? "U+0000-00FF" : "U+0100-024F");

// Stil 2: ince kontur, kart gölgesi, degrade zemin ve yuvarlak olmayan yazı tipi (runtime.js, S2).
// MK_STYLE=2 ortam değişkeniyle açılır; varsayılan 1, yayındaki eski videolar aynı çıksın diye.
const STYLE = style;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: MK; src: url("file:///System/Library/Fonts/${STYLE === 2 ? "SFNS.ttf" : "SFNSRounded.ttf"}"); }
${["latin", "latin-ext"].flatMap((sub) => [400, 700].map((wt) => `@font-face { font-family: MKHand; font-weight: ${wt}; src: url(data:font/woff2;base64,${readFileSync(join(pkg("@fontsource/kalam"), "files", `kalam-${sub}-${wt}-normal.woff2`)).toString("base64")}); unicode-range: ${RANGE(sub)}; }`)).join("\n")}
${["latin", "latin-ext"].flatMap((sub) => [600, 800].map((wt) => `@font-face { font-family: MKDisplay; font-weight: ${wt}; src: url(data:font/woff2;base64,${readFileSync(join(pkg("@fontsource/fraunces"), "files", `fraunces-${sub}-${wt}-normal.woff2`)).toString("base64")}); unicode-range: ${RANGE(sub)}; }`)).join("\n")}
${extraFonts.join("\n")}
html,body{margin:0;background:#F7F1E3} svg{display:block;font-family:${theme?.fonts?.body ? theme.fonts.body + "," : ""}MK,"SF Pro Rounded",system-ui,sans-serif}
</style></head><body><svg id="stage" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"></svg>
<script>window.MK_SCENE = ${js(scene)}; window.MK_CAMERA = ${js(extras.camera ?? null)}; window.MK_SKETCH = ${js(extras.sketch ?? false)}; window.MK_BG = ${js(bg)}; window.MK_THEME = ${js(theme)}; window.MK_LOOK = ${js(look)}; window.MK_TRANS = ${js(extras.transitions ?? [])}; window.MK_LANG = ${js(lang)}; window.MK_BEATS = ${js(beats)}; window.MK_WORDS = ${js(timing.words ?? [])}; window.MK_STYLE = ${STYLE}; window.MK_COMPAT = ${js(compat)}; window.MK_SIZE = ${js([W, H])}; window.MK_ICONS = ${js(icons)}; window.MK_IMAGES = ${js(images)};</script>
<script>${readFileSync(join(here, "runtime.js"), "utf8")}</script><script>${readFileSync(join(here, "fx.js"), "utf8")}</script></body></html>`;

// Önizleme: aynı sayfa, altına zaman çubuğu ve ses eklenerek dosyaya yazılır; tarayıcıda açılır, çekim yapılmaz.
if (mode === "onizle") {
  const file = join(outDir, `${name}-onizleme.html`), url = (p) => (p ? pathToFileURL(p).href : null);
  const data = { name, total: timing.duration + TAIL, fps: FPS, cues: timing.cues, beats, trans: (extras.transitions ?? []).map((x) => ({ at: x.at, type: x.type ?? theme?.transition ?? "fade" })), sounds: sounds.map((x) => ({ at: x.at, name: x.name ?? "dosya" })),
    audio: url(mp3), music: music ? { src: url(music.file), gain: music.gain ?? 0.22, start: music.start ?? 0 } : null, safe: H > W ? [0.12, 0.22] : null, draft: !!timing.draft };
  writeFileSync(file, html.replace("</body></html>", `<script>window.MK_PREVIEW = ${js(data)};</script><script>${readFileSync(join(here, "preview.js"), "utf8")}</script></body></html>`));
  console.log(file);
  return { preview: file };
}

const browser = await launchBrowser();
let ff = null, tmpOut = null;
try {
// Sayfa kurulumu: video çekiminde birden çok sayfa açılabildiği için işlev.
const openPage = async () => {
const page = await browser.newPage({ viewport: { width: W, height: H } });
// Sahnedeki yanlış ad (öğe türü, hareket, geçiş) yüklenirken hata verir; mesajı olduğu gibi göster.
let pageError = null; page.on("pageerror", (e) => (pageError ??= e));
await page.setContent(html, { waitUntil: "load" });
if (pageError) throw new Error(pageError.message);
await page.evaluate(async (fams) => { for (const f of fams) await document.fonts.load(`700 30px ${f}`, "ğüşıöçİ"); }, Object.keys(FONTS).filter((f) => used.includes(`"${f}"`)));
await page.evaluate(async () => { await document.fonts.load('700 30px MKHand', "ğüşıöçİ"); await document.fonts.load('800 30px MKDisplay', "ğüşıöçİ"); await document.fonts.ready; });
await page.evaluate(async () => {
  // Fotoğrafları önceden çöz, boyutlarını sahneye yaz, düğümlerini bir kez bağla (ilk kareler boş çıkmasın).
  const dims = {};
  await Promise.all(Object.entries(window.MK_IMAGES).map(async ([k, href]) => { const i = new Image(); i.src = href; await i.decode(); dims[k] = [i.naturalWidth, i.naturalHeight]; }));
  for (const o of window.MK_SCENE) if (o.img) o.size = dims[o.img];
  for (const o of window.MK_SCENE) if (o.img) { window.renderAt(((o.show?.[0] ?? 0) + Math.min(o.show?.[1] ?? 1e9, (o.show?.[0] ?? 0) + 2)) / 2); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }
  await new Promise((r) => setTimeout(r, 600));
});
return page;
};
const page = await openPage();
const shotOn = async (p, t) => { await p.evaluate((x) => window.renderAt(x), t); return p.screenshot({ type: "jpeg", quality: 92 }); };

if (mode === "iz") {
  // SVG özeti: görsel regresyon için. Gömülü görsel verisi ve çizim sırasına göre artan kimlik numaraları ayıklanır,
  // böylece aynı çizim her koşuda aynı özeti verir (JPEG kareler dönen fotoğrafta koşudan koşuya oynar).
  const sigs = {};
  for (const t of frames) {
    const svg = await page.evaluate((x) => { window.renderAt(x); return document.getElementById("stage").outerHTML; }, t);
    const normal = svg.replace(/href="data:[^"]*"/g, 'href=""').replace(/\b(id|data-grp)="([a-z]+)\d+"/gi, '$1="$2"').replace(/url\((?:&quot;)?#([a-z]+)\d+(?:&quot;)?\)/gi, "url(#$1)");
    sigs[t] = createHash("sha256").update(normal).digest("hex").slice(0, 16);
  }
  return { signatures: sigs };
}

if (lint) {
  // Otomatik denetim: her 0,25 sn'de görünür yazıların kutusu tuval dışına taşıyor mu,
  // iki yazı/etiket üst üste biniyor mu? Aynı sorun bir kez (ilk görüldüğü anla) yazılır.
  const seen = new Map();
  let emptySince = null;
  for (let t = 0; t <= timing.duration + TAIL; t += 0.25) {
    const issues = await page.evaluate(([x, W, H]) => {
      window.renderAt(x);
      const out = [];
      // Boşluk: başlık (y 82, 46 punto) dışında görünür öğe yoksa "boş" sayılır.
      const content = [...document.querySelectorAll("#stage g[opacity]")].filter((g) => Number(g.getAttribute("opacity")) > 0.6)
        .filter((g) => !(g.children.length === 1 && g.firstChild.tagName === "text" && g.firstChild.getAttribute("font-size") === "46"));
      if (!content.length) out.push("__bos__");
      const boxes = [...document.querySelectorAll("#stage g[opacity]")].filter((g) => Number(g.getAttribute("opacity")) > 0.6)
        .flatMap((g) => [...g.querySelectorAll("text")].map((n) => { const r = n.getBoundingClientRect(); return { n, text: n.textContent, grp: n.getAttribute("data-grp"), layer: n.closest("[data-mk-layer]")?.getAttribute("data-mk-layer") ?? null, b: { x: r.x, y: r.y, width: r.width, height: r.height } }; }))
        .filter((x, i, all) => all.findIndex((y) => y.text === x.text && y.grp === x.grp && y.b.x === x.b.x && y.b.y === x.b.y) === i);
      // Odak kartı (focus): kartın kendi kaynağını örtmesi sorun değildir; karttan önce çizilmiş (altında kalan) yazı sorundur.
      // Kartın kendi etiketi ve karttan sonra çizilen yazı sayılmaz. Kart eğik olduğu için yazı kutusu kartın kendi eksenlerinde sınanır.
      const cards = [...document.querySelectorAll("#stage [data-mk-focus]")].map((n) => ({ n, own: n.closest("g[opacity]"), box: n.getBBox(), inv: n.getScreenCTM().inverse(), r: n.getBoundingClientRect() })).filter((c) => Number(c.own.getAttribute("opacity")) > 0.6);
      for (const c of cards) for (const { n, text, b } of boxes) {
        if (c.own.contains(n) || !(c.n.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_PRECEDING)) continue;
        const pts = [[b.x + b.width / 2, b.y + b.height / 2], [b.x + 4, b.y + 4], [b.x + b.width - 4, b.y + 4], [b.x + 4, b.y + b.height - 4], [b.x + b.width - 4, b.y + b.height - 4]];
        if (pts.some(([px, py]) => { const q = new DOMPoint(px, py).matrixTransform(c.inv); return q.x > c.box.x && q.x < c.box.x + c.box.width && q.y > c.box.y && q.y < c.box.y + c.box.height; })) out.push(`örtülü yazı: "${text}" focus kartının altında kalıyor`);
      }
      const c0 = window.__mkCam(x), c1 = window.__mkCam(Math.max(0, x - 0.15));
      const camFree = !c0 || (Math.abs(c0.z - 1) < 0.01 && Math.abs(c0.x - c1.x) < 0.5 && Math.abs(c0.y - c1.y) < 0.5 && Math.abs(c0.z - c1.z) < 0.001);
      if (!camFree) return out.concat(overlaps(boxes));
      for (const c of cards) if (!c.n.closest("[data-mk-layer]") && (c.r.x < -1 || c.r.y < -1 || c.r.x + c.r.width > W + 1 || c.r.y + c.r.height > H + 1)) out.push(`taşma: focus kartı ("${c.n.getAttribute("data-mk-focus")}") tuvalin dışına çıkıyor`);
      for (const { text, b, layer } of boxes) {
        if (layer) continue; // geçiş sırasında kayan katmandaki yazı taşma sayılmaz
        const offscreen = b.x + b.width < 0 || b.x > W || b.y + b.height < 0 || b.y > H; // kameranın dışında kalan dünya yazısı
        if (!offscreen && (b.x < 16 || b.y < 8 || b.x + b.width > W - 16 || b.y + b.height > H - 8)) out.push(`taşma: "${text}"`);
      }
      return out.concat(overlaps(boxes));
      function overlaps(boxes) {
        const r = [];
        for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i].b, c = boxes[j].b;
          const w = Math.min(a.x + a.width, c.x + c.width) - Math.max(a.x, c.x), h = Math.min(a.y + a.height, c.y + c.height) - Math.max(a.y, c.y);
          if (w > 4 && h > 4 && boxes[i].text !== boxes[j].text && !(boxes[i].grp && boxes[i].grp === boxes[j].grp) && boxes[i].layer === boxes[j].layer) r.push(`çakışma: "${boxes[i].text}" × "${boxes[j].text}"`);
        }
        return r;
      }
    }, [t, W, H]);
    const empty = issues.includes("__bos__");
    if (empty && emptySince === null) emptySince = t;
    if (!empty && emptySince !== null) { if (t - emptySince > 3) seen.set(`boş sahne: ${emptySince.toFixed(1)}–${t.toFixed(1)} sn yalnız başlık var`, emptySince); emptySince = null; }
    for (const k of issues) if (k !== "__bos__" && !seen.has(k)) seen.set(k, t);
  }
  if (emptySince !== null && timing.duration - emptySince > 3) seen.set(`boş sahne: ${emptySince.toFixed(1)} sn'den sona kadar yalnız başlık var`, emptySince);
  for (const [k, t] of [...seen].sort((a, b) => a[1] - b[1])) console.log(`${t.toFixed(2).padStart(7)} sn  ${k}`);
  console.log(seen.size ? `DENETİM: ${seen.size} sorun` : "DENETİM: temiz");
  return { issues: [...seen] };
}

if (framesArg) {
  // Denetim tabakası: istenen anların kareleri iki sütunda, küçültülmüş.
  const files = [];
  for (const t of framesArg) { const p = join(outDir, `${name}-kare-${t}.jpg`); await page.evaluate((x) => window.renderAt(x), t); await page.screenshot({ path: p, type: "jpeg", quality: 85 }); files.push(p); }
  const sheet = join(outDir, `${name}-kareler.png`);
  const CW = W >= H ? 640 : 360, CH = Math.round((CW * H) / W / 2) * 2, cols = W >= H ? 2 : 4;
  const inputs = files.flatMap((f) => ["-i", f]);
  const layout = files.map((_, i) => `${(i % cols) * CW}_${Math.floor(i / cols) * CH}`).join("|");
  // xstack en az iki girdi ister: tek kare yalnız küçültülür.
  const filter = files.length === 1 ? `[0:v]scale=${CW}:${CH}` : files.map((_, i) => `[${i}:v]scale=${CW}:${CH}[s${i}]`).join(";") + ";" + files.map((_, i) => `[s${i}]`).join("") + `xstack=inputs=${files.length}:layout=${layout}:fill=white`;
  await ffRun(["-nostdin", "-v", "error", "-y", ...inputs, "-filter_complex", filter, "-frames:v", "1", sheet], "kare tabakası");
  console.log(sheet);
  return { sheet };
}

const total = timing.duration + TAIL;
const out = join(outDir, `${name}.mp4`);
// Video önce geçici dosyaya yazılır, bitince asıl ada taşınır: yarıda kalan render önceki videoyu bozmaz.
tmpOut = join(outDir, `.${name}.${process.pid}.${Date.now().toString(36)}.mp4`);
// Ses: anlatım + (varsa) müzik + efekt sesleri. Hiçbiri yoksa zincir 1.2 ile aynıdır.
const snd = audioArgs({ narration: mp3, music, total, sounds });
ff = spawn(ffmpegPath, ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", ...snd.inputs,
  "-filter_complex", snd.filter, "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-tune", "animation",
  "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-t", total.toFixed(2), "-movflags", "+faststart", tmpOut], { stdio: ["pipe", "inherit", "inherit"] });
// ffmpeg'in sonucu baştan izlenir: erken çıkarsa (eksik ses, bozuk süzgeç) kare beslemesi asılı kalmaz, hata olarak döner.
let ffDead = null;
const ffDone = new Promise((ok) => { ff.on("error", (e) => { ffDead = e; ok(); }); ff.on("close", (code, sig) => { if (code !== 0) ffDead ??= new Error(`ffmpeg video kodlaması başarısız (${sig ?? "çıkış " + code})`); else ffDead ??= false; ok(); }); });
ff.stdin.on("error", () => {}); // EPIPE: asıl neden ffmpeg'in çıkışıdır, yukarıda bildirilir
const n = Math.ceil(total * FPS);
// Koşut çekim: her sayfa sıradaki karelerden birini çizer, kareler ffmpeg'e sırayla verilir. Eski uyumda dyn çekim
// sırasına bağlı olabildiği için yalnız uyum 1.3+ ya da dyn kullanmayan sahnede açılır.
const canPar = compat >= 1.3 || !scene.some((o) => o.dyn);
if (workers > 1 && !canPar) console.warn("koşut çekim kapalı: sahne dyn kullanıyor ve uyum 1.3'ün altında (tek sayfayla çekiliyor)");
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
// Yayın sunucusu tek istekte en çok 10 MB kabul eder: büyükse daha sıkı kodla (çok hareketli sahneler).
let recoded = false;
if (statSync(tmpOut).size > maxMB * 1024 * 1024) {
  const tmp = tmpOut.replace(/\.mp4$/, ".sikistir.mp4");
  try { await ffRun(["-v", "error", "-y", "-i", tmpOut, "-c:v", "libx264", "-preset", "slow", "-crf", "30", "-tune", "animation", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", tmp], "yeniden kodlama"); renameSync(tmp, tmpOut); recoded = true; }
  finally { rmSync(tmp, { force: true }); }
}
renameSync(tmpOut, out); tmpOut = null;
const mb = statSync(out).size / 1048576, overLimit = mb > maxMB;
if (recoded) console.log(`\nboyut sınırı: yeniden kodlandı → ${mb.toFixed(1)} MB`);
if (overLimit) console.warn(`\nUYARI: video ${mb.toFixed(1)} MB, ${maxMB} MB sınırının üstünde kaldı (süreyi ya da hareketi azalt).`);
console.log(`\n${out} · ${n} kare (${(n / FPS).toFixed(1)} sn video) · render ${Math.round((Date.now() - started) / 1000)} sn`);
return { out, seconds: n / FPS, sizeMB: Math.round(mb * 100) / 100, overLimit };
} finally {
  // Hata yolunda da tarayıcı kapanır, ffmpeg sonlanır, yarım dosya silinir.
  if (ff) { try { ff.stdin.destroy(); ff.kill("SIGKILL"); } catch {} }
  if (tmpOut) rmSync(tmpOut, { force: true });
  await browser.close().catch(() => {});
}
}

// ffmpeg'i çalıştırıp bitmesini bekler; sıfır dışı çıkış ya da sinyal hatadır.
function ffRun(args, what) {
  return new Promise((ok, no) => { const p = spawn(ffmpegPath, args, { stdio: "inherit" }); p.on("error", no); p.on("close", (code, sig) => (code === 0 ? ok() : no(new Error(`ffmpeg: ${what} başarısız (${sig ?? "çıkış " + code})`)))); });
}
