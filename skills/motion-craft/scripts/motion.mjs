#!/usr/bin/env node
// motionkit <sahne.mjs> [--metin anlatim.txt] [--ses anlatim.mp3] [--kelimeler kelimeler.json | altyazi.srt] [--sure 12]
//           [--denetle | --kareler 1,5,9 | --onizle] [--is 4] [--altyazi] [--boyut 1080x1920] [--stil 2] [--cikti klasör] [--dil tr] [--enbuyuk-mb 9.5]
//           [--tema gece] [--gorunum sinema] [--fps 30] [--muzik parca.mp3] [--uyum 1.1]   ·   motionkit --liste: temalar, görünümler, hareketler
// Sahne dosyası kendi `narration = { text, audio?, words?, duration? }` bilgisini de taşıyabilir; yollar sahneye göredir.
// Anlatımsız video (müzikli jenerik, alıntı kartı): metin vermeden --sure <sn> ya da narration.duration.
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { basename, dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { run, srtOf, timingOf, wordsFromSubtitles } from "./engine/index.mjs";
import { catalog } from "./engine/catalog.mjs";

const USAGE = "kullanım: motionkit <sahne.mjs> [--denetle | --kareler 1,5 | --onizle] [--metin …] [--ses …] [--sure 12] [--boyut 1080x1920]   ·   adlar: motionkit --liste";
const VALUE = ["--metin", "--ses", "--kelimeler", "--sure", "--kareler", "--boyut", "--stil", "--cikti", "--dil", "--enbuyuk-mb", "--tema", "--gorunum", "--fps", "--muzik", "--uyum", "--is"], FLAG = ["--denetle", "--liste", "--onizle", "--altyazi", "--acma"];
const die = (m, code = 2) => { console.error(m); process.exit(code); };

// Argümanlar sahne yüklenmeden ayrıştırılır: bilinmeyen ya da değersiz seçenek yanlış işi başlatmaz.
const a = process.argv.slice(2), o = {}, rest = [];
for (let i = 0; i < a.length; i++) {
  const k = a[i];
  if (!k.startsWith("--")) { rest.push(k); continue; }
  if (FLAG.includes(k)) { o[k] = true; continue; }
  if (!VALUE.includes(k)) die(`bilinmeyen seçenek: ${k}\n${USAGE}`);
  const v = a[++i];
  if (v === undefined || v.startsWith("--")) die(`${k} bir değer ister`);
  o[k] = v;
}
if (o["--liste"]) { for (const [k, v] of Object.entries(catalog)) console.log(`${k}: ${v.join(", ")}`); process.exit(0); }
if (rest.length !== 1) die(USAGE);
if ([o["--denetle"], o["--kareler"], o["--onizle"]].filter(Boolean).length > 1) die("--denetle, --kareler ve --onizle birlikte verilmez");
const num = (k, def) => { if (o[k] === undefined) return def; const v = Number(o[k]); if (!Number.isFinite(v)) die(`${k} sayı olmalı: "${o[k]}"`); return v; };
const file = (k) => { if (o[k] === undefined) return undefined; const p = resolve(o[k]); if (!existsSync(p)) die(`${k}: dosya yok: ${p}`); return p; };
const frames = o["--kareler"]?.split(",").map((x) => (x.trim() === "" ? NaN : Number(x))) ?? null;
if (frames && !frames.every((t) => Number.isFinite(t) && t >= 0)) die(`--kareler saniyeleri virgülle ister (ör. 1,5,9): "${o["--kareler"]}"`);
const size = o["--boyut"] ? (/^\d+x\d+$/.test(o["--boyut"]) ? o["--boyut"].split("x").map(Number) : die(`--boyut GENİŞLİKxYÜKSEKLİK ister (ör. 1080x1920): "${o["--boyut"]}"`)) : undefined;
const fps = num("--fps", 30), maxMB = num("--enbuyuk-mb", 9.5), style = num("--stil", Number(process.env.MK_STYLE ?? 2)), sure = num("--sure"), uyum = num("--uyum"), is = num("--is", 1);
const metin = file("--metin"), ses = file("--ses"), kelimeler = file("--kelimeler"), muzik = file("--muzik");

const specPath = resolve(rest[0]);
if (!existsSync(specPath)) die(`sahne dosyası yok: ${specPath}`);
try {
  const spec = await import(pathToFileURL(specPath)), n = spec.narration ?? {};
  const rel = (p) => p && resolve(dirname(specPath), p);
  const text = metin ? readFileSync(metin, "utf8") : n.text;
  const audio = ses ?? rel(n.audio) ?? null;
  // --ses ile kayıt değişirse sahnedeki eski kelime zamanları ve süre o kayda ait değildir: kullanılmaz.
  // --kelimeler: [[sözcük, başla, bitir]] JSON'u ya da .srt/.vtt altyazı dosyası (kelime zamanı parçadan yaklaşık çıkarılır).
  const words = kelimeler ? (/\.(srt|vtt)$/i.test(kelimeler) ? wordsFromSubtitles(readFileSync(kelimeler, "utf8")) : JSON.parse(readFileSync(kelimeler, "utf8"))) : ses ? undefined : n.words;
  const duration = sure ?? (ses ? undefined : n.duration);
  if (!text?.trim() && !duration && !audio) die("anlatım metni yok: --metin ya da sahnede narration.text (anlatımsız video için --sure <sn>)");
  const lang = o["--dil"] ?? n.lang ?? "tr";
  const name = spec.name ?? basename(specPath, ".mjs"), outDir = resolve(o["--cikti"] ?? "out"), timing = timingOf({ text, audio, words, duration, lang });
  if (o["--altyazi"]) { mkdirSync(outDir, { recursive: true }); const p = join(outDir, `${name}.srt`); writeFileSync(p, srtOf(timing)); console.log(p); }
  const r = await run({ spec, specPath, name, timing, audio, lang,
    outDir, mode: o["--denetle"] ? "denetle" : frames ? "kareler" : o["--onizle"] ? "onizle" : "video", frames,
    style, size, maxMB, theme: o["--tema"], look: o["--gorunum"], fps, music: muzik, compat: uyum ?? spec.compat ?? 1.3, workers: is });
  // Önizleme sayfası varsayılan tarayıcıda açılır (--acma: yalnız dosyayı yaz).
  if (r.preview && !o["--acma"] && process.platform === "darwin") execFile("open", [r.preview]);
  process.exit(r.issues?.length ? 1 : 0);
} catch (e) {
  // Beklenen hatalar (yanlış ad, eksik dosya, anlatımda olmayan parça) tek satırda; ayrıntı için MK_DEBUG=1.
  die(process.env.MK_DEBUG ? e.stack : `hata: ${e.message}`, 1);
}
