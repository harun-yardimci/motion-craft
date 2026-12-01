// Görsel regresyon: örnek sahnelerin seçili anlarındaki SVG özeti, kayıtlı özetle (test/golden.json) karşılaştırılır.
// "Var olan öğelerin çizimi değişmez" kuralının otomatik denetimi. Bilerek yapılan değişiklikten sonra: MK_GOLDEN=write npm test
// Özet yazı ölçülerine bağlıdır: kayıt hangi makinede (yazı tipleri, Chrome) alındıysa orada geçerlidir.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { run, timingOf } from "../engine/index.mjs";

const golden = fileURLToPath(new URL("./golden.json", import.meta.url)), write = process.env.MK_GOLDEN === "write";
const CASES = [
  ["venus-vertical", [0.2, 1, 2, 3, 4, 5, 6.3, 8, 9.5], { style: 1, compat: 1.1 }], ["venus-vertical", [0.2, 1, 3, 5, 6.3, 8], { style: 2, compat: 1.3 }],
  ["locked-pin", [0.3, 1, 3, 5], { style: 1, compat: 1.1 }], ["locked-pin", [1, 3, 5], { style: 2, compat: 1.3 }],
  ["showcase", [0.5, 1, 2, 3, 4.7, 6, 8, 10.2, 11, 12, 14, 16, 18, 20, 22, 24], { style: 2, compat: 1.2 }], ["showcase", [1, 4.7, 10.2, 16, 20], { style: 2, compat: 1.3, theme: "neon" }],
  ["short-video", [0.9, 1.6, 2.6, 4.2, 5.2, 6.5], { style: 2, compat: 1.3 }], ["focus-card", [0.5, 1.5, 2.5, 4, 5.5, 7, 9, 11], { style: 2, compat: 1.3 }],
];
const saved = existsSync(golden) ? JSON.parse(readFileSync(golden, "utf8")) : {}, now = {};

test("örnek sahnelerin çizimi kayıtla aynı", { timeout: 180000 }, async (t) => {
  for (const [name, frames, opt] of CASES) {
    const specPath = fileURLToPath(new URL(`../../examples/${name}.mjs`, import.meta.url)), spec = await import(pathToFileURL(specPath)), n = spec.narration ?? {};
    let r;
    try { r = await run({ spec, specPath, name, timing: timingOf({ text: n.text, words: n.words, duration: n.duration }), outDir: "out", mode: "iz", frames, ...opt }); }
    catch (e) { if (/Chrome bulunamadı/.test(e.message)) return t.skip("Chrome yok"); throw e; }
    const key = `${name} · style ${opt.style} · compat ${opt.compat}${opt.theme ? ` · ${opt.theme}` : ""}`; now[key] = r.signatures;
    if (!write) assert.deepEqual(r.signatures, saved[key], `${key}: çizim değişti (bilerek yapıldıysa MK_GOLDEN=write npm test)`);
  }
  if (write) writeFileSync(golden, JSON.stringify(now, null, 1) + "\n");
});
