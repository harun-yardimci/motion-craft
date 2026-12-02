// Records a screen recording of the made-up product page (assets/src/site.html) for examples/screen-recording.mjs:
// the page loads, the cursor moves, the page scrolls to the features and the pricing. Run from the repository root:
//   node assets/src/record.mjs
import { launchBrowser } from "../../skills/motion-craft/scripts/engine/tools.mjs";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { ffmpegPath } from "../../skills/motion-craft/scripts/engine/tools.mjs";
const root = resolve(new URL("../..", import.meta.url).pathname), dir = mkdtempSync(join(tmpdir(), "mk-rec-"));
const b = await launchBrowser(), ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, recordVideo: { dir, size: { width: 1280, height: 800 } } }), p = await ctx.newPage();
await p.goto(pathToFileURL(join(root, "assets/src/site.html")).href);
const scrollTo = (y, ms) => p.evaluate(([y, ms]) => new Promise((ok) => { const y0 = scrollY, t0 = performance.now(); const f = (t) => { const k = Math.min(1, (t - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; scrollTo(0, y0 + (y - y0) * e); k < 1 ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); }), [y, ms]);
await p.waitForTimeout(1200); await scrollTo(760, 1400); await p.waitForTimeout(1100); await scrollTo(1640, 1400); await p.waitForTimeout(1300); await scrollTo(0, 1200); await p.waitForTimeout(700);
await ctx.close(); await b.close();
const webm = join(dir, readdirSync(dir).find((f) => f.endsWith(".webm")));
// Trim the blank first frames, encode small.
const r = spawnSync(ffmpegPath, ["-v", "error", "-y", "-ss", "0.4", "-i", webm, "-vf", "scale=1280:800,fps=30", "-c:v", "libx264", "-crf", "28", "-preset", "slow", "-pix_fmt", "yuv420p", "-an", join(root, "skills/motion-craft/examples/img/site-recording.mp4")], { stdio: "inherit" });
rmSync(dir, { recursive: true, force: true }); process.exit(r.status ?? 1);
