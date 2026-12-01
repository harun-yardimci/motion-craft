// Görsel regresyon: örnek sahnelerin seçili anlarındaki SVG özeti, kayıtlı özetle (test/altin.json) karşılaştırılır.
// "Var olan öğelerin çizimi değişmez" kuralının otomatik denetimi. Bilerek yapılan değişiklikten sonra: MK_ALTIN=yaz npm test
// Özet yazı ölçülerine bağlıdır: kayıt hangi makinede (yazı tipleri, Chrome) alındıysa orada geçerlidir.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { run, timingOf } from "../src/index.mjs";

const golden = fileURLToPath(new URL("./altin.json", import.meta.url)), write = process.env.MK_ALTIN === "yaz";
const CASES = [
  ["venus-dikey", [1, 3, 5, 8], { style: 1, compat: 1.1 }], ["venus-dikey", [1, 3, 5, 8], { style: 2, compat: 1.3 }],
  ["kilitli-pin", [1, 3, 5], { style: 1, compat: 1.1 }], ["kilitli-pin", [1, 3, 5], { style: 2, compat: 1.3 }],
  ["vitrin", [1, 3, 4.7, 8, 10.2, 12, 16, 20], { style: 2, compat: 1.2 }], ["kisa-video", [0.9, 2.6, 4.2, 5.2], { style: 2, compat: 1.3 }],
];
const saved = existsSync(golden) ? JSON.parse(readFileSync(golden, "utf8")) : {}, now = {};

test("örnek sahnelerin çizimi kayıtla aynı", { timeout: 180000 }, async (t) => {
  for (const [name, frames, opt] of CASES) {
    const specPath = fileURLToPath(new URL(`../ornek/${name}.mjs`, import.meta.url)), spec = await import(pathToFileURL(specPath)), n = spec.narration ?? {};
    let r;
    try { r = await run({ spec, specPath, name, timing: timingOf({ text: n.text, words: n.words, duration: n.duration }), outDir: "out", mode: "iz", frames, ...opt }); }
    catch (e) { if (/Chrome bulunamadı/.test(e.message)) return t.skip("Chrome yok"); throw e; }
    const key = `${name} · stil ${opt.style} · uyum ${opt.compat}`; now[key] = r.signatures;
    if (!write) assert.deepEqual(r.signatures, saved[key], `${key}: çizim değişti (bilerek yapıldıysa MK_ALTIN=yaz npm test)`);
  }
  if (write) writeFileSync(golden, JSON.stringify(now, null, 1) + "\n");
});
