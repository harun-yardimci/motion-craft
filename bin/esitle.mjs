#!/usr/bin/env node
// Motoru bir projeye kopyalar: node bin/esitle.mjs <hedef klasör> [--denetle]
// Hedefe src/*, LICENSES notu değil yalnız motor gider; SURUM.json sürümü ve dosya özetini taşır.
// --denetle: kopya elle değiştirilmiş ya da eskiyse 1 ile çıkar (düzeltme hep bu depoda yapılır).
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const root = resolve(dirname(fileURLToPath(import.meta.url)), ".."), target = resolve(process.argv[2] ?? "");
if (!process.argv[2] || target === root) { console.error("kullanım: esitle.mjs <hedef klasör> [--denetle]"); process.exit(2); }
const files = readdirSync(join(root, "src")), version = JSON.parse(readFileSync(join(root, "package.json"))).version;
const sha = (p) => createHash("sha256").update(readFileSync(p)).digest("hex").slice(0, 16);
if (process.argv.includes("--denetle")) {
  const bad = files.filter((f) => !existsSync(join(target, f)) || sha(join(target, f)) !== sha(join(root, "src", f)));
  console.log(bad.length ? `FARKLI: ${bad.join(", ")}` : `aynı (motionkit ${version})`); process.exit(bad.length ? 1 : 0);
}
mkdirSync(target, { recursive: true });
for (const f of files) writeFileSync(join(target, f), readFileSync(join(root, "src", f)));
writeFileSync(join(target, "SURUM.json"), JSON.stringify({ motionkit: version, dosyalar: Object.fromEntries(files.map((f) => [f, sha(join(root, "src", f))])) }, null, 1) + "\n");
console.log(`motionkit ${version} → ${target}`);
