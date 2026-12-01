// 1.4 denemesi: odak kartı (focus). Fotoğrafın bir bölgesi öne çıkar, gerisi kararır; kart kayan fotoğrafı izler.
//   node bin/motionkit.mjs ornek/odak-karti.mjs --denetle
//   node bin/motionkit.mjs ornek/odak-karti.mjs --kareler 1.5,2.75,2.9,3.3,4.5,5.3,6,6.35,6.6,8,9.4,10.2,10.5,10.62,11.5,12.5
export const size = [1080, 1920];
export const narration = { text: "Güneş'in yüzeyi her yerde aynı değildir. Şu parlak bölge öne çıkar, gerisi kararır. Venüs'ün radar görüntüsünde kamera kayar, kart yerinden şaşmaz. Sonunda kart yerine oturur." };
const IMG = (n) => `gorsel/${n}.jpg`;
export function build(T, kit) {
  const b = T("Şu parlak"), c = T("Venüs'ün radar"), d = T("Sonunda"), end = T.end + 1.5;
  const head = (text, show) => ({ type: "text", text, x: 540, y: 330, size: 78, weight: 800, font: "MKDisplay", color: "#fff", anchor: "middle", shadow: true, show });
  return { bg: "#060A16", scene: [
    { type: "stars", n: 260, show: [0, 1e9], opacity: 0.8 },
    // 1 · kart fotoğraf kartının içinden kalkar; etiket ve vurgu rengi karta bağlıdır
    { id: "g", type: "frame", src: IMG("gunes"), x: 90, y: 460, w: 900, h: 860, from: [0.5, 0.5, 1], to: [0.5, 0.5, 1.06], show: [0, c], credit: "NASA/SDO", creditSize: 24, creditY: 1380 },
    head("Her yer aynı değil", [0, b]), head("Parlak bölge", [b, c]),
    { type: "focus", on: "g", u: 0.6, v: 0.14, w: 0.3, h: 0.28, scale: 1.7, dim: 0.55, stroke: "#FFC94A", label: "etkin bölge", show: [b, c - 0.5], emph: [{ fx: "pulse", at: b + 2.2, amp: 0.05 }] },
    // 2 · tam ekran fotoğraf kayar; kart bölgeyi izler, güvenli alanın içinde kalır, gerisi bulanır
    { id: "r", type: "photo", src: IMG("venus-radar"), from: [0.42, 0.5, 1.1], to: [0.58, 0.5, 1.3], show: [c, end], credit: "NASA/JPL, Magellan radarı", creditSize: 24, creditY: 1480 },
    { type: "focus", on: "r", u: 0.38, v: 0.42, w: 0.24, h: 0.16, scale: 1.5, tilt: 2, pad: 10, dim: 0.35, defocus: 6, safe: kit.safe, show: [c + 0.8, d + 1.2] },
    // tam ekran fotoğrafta karartma bütün kareyi kaplar: başlık focus'tan sonra yazılır ki kararmasın
    head("Kart kaymaz", [c, d]), head("Yerine oturur", [d, end]),
  ] };
}
