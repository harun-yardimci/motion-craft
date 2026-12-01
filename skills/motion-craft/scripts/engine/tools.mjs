// External tools: ffmpeg and Chrome. Order: environment variable → the package's own binary → the system Chrome.
import { existsSync } from "node:fs";
import staticPath from "ffmpeg-static";
export const ffmpegPath = process.env.FFMPEG_BIN ?? process.env.FFMPEG ?? (staticPath && existsSync(staticPath) ? staticPath : "ffmpeg");
const CHROMES = ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"];
export async function launchBrowser() {
  const { chromium } = await import("playwright-core");
  const own = chromium.executablePath();
  const executablePath = process.env.MK_CHROME ?? (own && existsSync(own) ? own : CHROMES.find(existsSync));
  if (!executablePath) throw new Error("Chrome not found: set its path with MK_CHROME.");
  return chromium.launch({ executablePath });
}
