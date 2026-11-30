// Dikey (9:16) örnek: sessiz taslak. node bin/motionkit.mjs ornek/venus-dikey.mjs --kareler 1,5,9,13
export const size = [1080, 1920];
export const narration = { text: "Venüs'te Güneş batıdan doğar. Çünkü gezegen ters yönde döner. Kalın bulutlar yüzeyi saklar. Yüzeyi ancak radar görebilir." };
const IMG = (n) => `gorsel/${n}.jpg`;
export function build(T) {
  const b = T("ters yönde"), c = T("Kalın bulutlar"), d = T("radar"), end = T.end + 2;
  const head = (text, show) => ({ type: "text", text, x: 540, y: 330, size: 84, weight: 800, font: "MKDisplay", color: "#fff", anchor: "middle", shadow: true, show });
  const cr = { creditSize: 24, creditY: 1500 };
  return { bg: "#060A16", scene: [
    { type: "stars", n: 260, show: [0, 1e9], opacity: 0.8 },
    head("Güneş batıdan doğar", [0, b]),
    { type: "disc", src: IMG("gunes"), sr: 0.397, sy: 0.51, halo: "#FF8A2B", r: 130, show: [0, c], dyn: `const q = Math.min(1, t / ${c}); return { x: 130 + 820 * q, y: 980 - 420 * Math.sin(Math.PI * q) };` },
    { type: "disc", src: IMG("venus-radar"), sr: 0.45, x: 540, y: 2300, r: 1250, show: [0, c], dyn: "return { spin: -t };", credit: "Güneş: NASA/SDO · Venüs: NASA/JPL", ...cr },
    { type: "glass", text: "batı", x: 170, y: 1380, size: 46, color: "#FFC94A", show: [0, c] }, { type: "glass", text: "doğu", x: 910, y: 1380, size: 46, color: "#FFC94A", show: [0, c] },
    head("Ters yönde döner", [b, c]),
    head("Bulutlar saklar", [c, d]), head("Radar görür", [d, end]),
    { type: "disc", src: IMG("venus-bulut"), sr: 0.447, sx: 0.452, x: 540, y: 900, r: 430, show: [c, d + 0.6], fade: 0.8, credit: "NASA, Mariner 10 (işlenmiş renk)", ...cr },
    { type: "disc", src: IMG("venus-radar"), sr: 0.45, x: 540, y: 900, r: 430, show: [d, end], fade: 0.8, credit: "NASA/JPL, Magellan radarı", ...cr },
    { type: "pin", x: 640, y: 960, lx: 540, ly: 1400, text: "radarla görünen yüzey", size: 46, show: [d + 0.6, end] },
  ] };
}
