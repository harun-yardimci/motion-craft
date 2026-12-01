// Dikey kısa video örneği (1.5): anlatıma eşlenen kinetik başlık (sync), kutuya sığdırma (maxHeight), altyazı.
// Kelime zamanları örnek olsun diye elle yazıldı; gerçek sahnede seslendirmenin kelime zamanları (ya da --kelimeler x.srt) kullanılır.
export const size = [1080, 1920], theme = "gece";
const SOZ = "Venüs'te bir gün, bir yıldan uzundur. Çünkü gezegen çok yavaş ve ters yönde döner.".split(" ");
let t = 0.3;
export const narration = { text: SOZ.join(" "), words: SOZ.map((w) => { const d = 0.16 + w.length * 0.045, r = [w, +t.toFixed(2), +(t + d).toFixed(2)]; t += d + (/[.,]$/.test(w) ? 0.45 : 0.06); return r; }) };
export function build(T, kit) {
  const { C, font, safe } = kit, t2 = T("Çünkü");
  return { scene: [
    { type: "stars", n: 160, show: [0, 1e9], opacity: 0.6 },
    { type: "disc", src: "gorsel/venus-bulut.jpg", x: 540, y: 1180, r: 330, sr: 0.46, halo: "#E8C27A", spin: [[0, 0], [T.end, -14, T.end]], show: [0, 1e9], credit: "NASA, Mariner 10 (işlenmiş renk)", creditY: 1480 },
    // Sözcükler söylendiği anda gelir; uzun başlık 300 piksel yüksekliğe sığacak kadar küçülür.
    { type: "kinetic", text: "Venüs'te bir gün, bir yıldan uzundur", x: 540, y: 520, size: 120, anchor: "middle", valign: "middle", maxWidth: 900, maxHeight: 300, sync: true, fx: "rise", keys: ["gün", "yıldan"], color: "#fff", font: font.display, show: [0, t2], out: "fade" },
    { type: "kinetic", text: "Çok yavaş ve ters yönde döner", x: 540, y: 520, size: 120, anchor: "middle", valign: "middle", maxWidth: 900, maxHeight: 300, sync: true, fx: "pop", keys: ["ters"], marker: true, color: "#fff", font: font.display, show: [t2, 1e9] },
    { type: "caption", look: "box", y: 1560, size: 58, show: [0, 1e9] },
  ], transitions: [{ at: t2, type: "fade" }] };
}
