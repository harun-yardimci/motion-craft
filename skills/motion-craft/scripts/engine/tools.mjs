// Dış araçlar: ffmpeg ve Chrome. Sıra: ortam değişkeni → paketin kendi ikilisi → sistemdeki Chrome.
import { existsSync } from "node:fs";
import staticPath from "ffmpeg-static";
export const ffmpegPath = process.env.FFMPEG_BIN ?? process.env.FFMPEG ?? (staticPath && existsSync(staticPath) ? staticPath : "ffmpeg");
const CHROMES = ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"];
export async function launchBrowser() {
  const { chromium } = await import("playwright-core");
  const own = chromium.executablePath();
  const executablePath = process.env.MK_CHROME ?? (own && existsSync(own) ? own : CHROMES.find(existsSync));
  if (!executablePath) throw new Error("Chrome bulunamadı: MK_CHROME ile yolunu ver.");
  return chromium.launch({ executablePath });
}
