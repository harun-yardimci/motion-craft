#!/usr/bin/env node
// motionkit <sahne.mjs> [--metin anlatim.txt] [--ses anlatim.mp3] [--kelimeler kelimeler.json]
//           [--denetle | --kareler 1,5,9] [--boyut 1080x1920] [--stil 2] [--cikti klasör] [--dil tr] [--enbuyuk-mb 9.5]
//           [--tema gece] [--gorunum sinema] [--fps 30] [--muzik parca.mp3] [--uyum 1.1]   ·   motionkit --liste: temalar, görünümler, hareketler
// Sahne dosyası kendi `narration = { text, audio?, words? }` bilgisini de taşıyabilir; yollar sahneye göredir.
import { readFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { run, timingOf } from "../src/index.mjs";
import { catalog } from "../src/catalog.mjs";
const a = process.argv.slice(2), opt = (k) => { const i = a.indexOf(k); return i < 0 ? undefined : a[i + 1]; };
if (a.includes("--liste")) { for (const [k, v] of Object.entries(catalog)) console.log(`${k}: ${v.join(", ")}`); process.exit(0); }
if (!a[0] || a[0].startsWith("--")) { console.error("kullanım: motionkit <sahne.mjs> [--denetle | --kareler 1,5] [--metin …] [--ses …] [--boyut 1080x1920]"); process.exit(2); }
const specPath = resolve(a[0]), spec = await import(pathToFileURL(specPath)), n = spec.narration ?? {};
const rel = (p) => p && resolve(dirname(specPath), p);
const text = opt("--metin") ? readFileSync(opt("--metin"), "utf8") : n.text;
if (!text) { console.error("anlatım metni yok: --metin ya da sahnede narration.text"); process.exit(2); }
const audio = opt("--ses") ? resolve(opt("--ses")) : rel(n.audio) ?? null;
const words = opt("--kelimeler") ? JSON.parse(readFileSync(opt("--kelimeler"), "utf8")) : n.words;
const lang = opt("--dil") ?? n.lang ?? "tr", frames = opt("--kareler")?.split(",").map(Number) ?? null;
const r = await run({ spec, specPath, name: spec.name ?? basename(specPath, ".mjs"), timing: timingOf({ text, audio, words, duration: n.duration, lang }), audio, lang,
  outDir: resolve(opt("--cikti") ?? "out"), mode: a.includes("--denetle") ? "denetle" : frames ? "kareler" : "video", frames,
  style: Number(opt("--stil") ?? process.env.MK_STYLE ?? 2), size: opt("--boyut")?.split("x").map(Number), maxMB: Number(opt("--enbuyuk-mb") ?? 9.5), theme: opt("--tema"), look: opt("--gorunum"), fps: Number(opt("--fps") ?? 30), music: opt("--muzik") ? resolve(opt("--muzik")) : undefined, compat: Number(opt("--uyum") ?? spec.compat ?? 1.2) });
process.exit(r.issues?.length ? 1 : 0);
