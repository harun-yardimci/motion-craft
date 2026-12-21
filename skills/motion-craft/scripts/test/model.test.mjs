// The SVG digests omit embedded PNG data. Check actual WebGL pixels for a two-link rig.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { launchBrowser, run, timingOf } from "../engine/index.mjs";

test("model: a child follows both pivots, dolly and orbit in the rendered picture", { timeout: 180000 }, async (t) => {
  const model = {
    type: "model", size: 100, fade: 0,
    bones: [
      { id: "shoulder", rot: [0,0,[[0,0],[1,90,0]]] },
      { id: "elbow", parent: "shoulder", at: [1,0,0], rot: [0,0,[[0,0],[2,-90,0]]] },
    ],
    parts: [{ shape: "sphere", bone: "elbow", at: [0.5,0,0], r: 0.1 }],
    orbit: { elevation: 0, distance: [[0,8],[3,4,0]], azimuth: [[0,0],[4,90,0]], target: [0,[[0,0],[4,1,0]],0] },
  };
  const dir = mkdtempSync(join(tmpdir(), "mk-orbit-"));
  let browser;
  try {
    const { preview } = await run({ spec: { build: () => ({ scene: [model] }) }, name: "orbit",
      specPath: join(dir,"orbit.mjs"), outDir: dir, mode: "preview", timing: timingOf({ duration: 5 }) });
    try { browser = await launchBrowser(); }
    catch (e) { if (/Chrome not found/.test(e.message)) return t.skip("Chrome not available"); throw e; }
    const page = await browser.newPage();
    await page.goto(pathToFileURL(preview).href);
    await page.waitForFunction(() => window.__mkPreviewReady);
    const points = await page.evaluate(async () => {
      const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d"), centres = [];
      for (const time of [0,1,2,3,4]) {
        window.renderAt(time);
        const image = new Image();
        image.src = document.querySelector("#stage image[data-pose]").getAttribute("href");
        await image.decode();
        canvas.width = image.width; canvas.height = image.height;
        ctx.drawImage(image,0,0);
        const pixels = ctx.getImageData(0,0,image.width,image.height).data;
        let x = 0, y = 0, mass = 0;
        for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) {
          const index = (i-3)/4;
          x += (index % image.width + 0.5)*pixels[i];
          y += (Math.floor(index/image.width) + 0.5)*pixels[i];
          mass += pixels[i];
        }
        centres.push([x/mass - image.width/2, image.height/2 - y/mass]);
      }
      return centres;
    });
    // Pixel offsets from the optical axis, positive Y up.
    const expected = [[150,0],[0,150],[50,100],[100,200],[0,0]];
    for (const [i,[x,y]] of points.entries()) {
      assert.ok(Math.hypot(x-expected[i][0],y-expected[i][1]) < 1, `frame ${i}: got ${x}, ${y}`);
    }
  } finally {
    await browser?.close();
    rmSync(dir,{recursive:true,force:true});
  }
});
