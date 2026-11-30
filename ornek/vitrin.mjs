// Vitrin: geçişler, giriş/çıkış hareketleri, hareketli yazı, yeni öğeler (1.2); efekt sesleri, ritme oturan kesimler, fotoğrafta derinlik (1.3). Tema ve görünüm CLI'den değiştirilebilir:
//   node bin/motionkit.mjs ornek/vitrin.mjs --kareler 2,4.9,7,10.3,13,14.9,17,19.8,22,24.1,26,28
//   node bin/motionkit.mjs ornek/vitrin.mjs --tema neon        (ya da belgesel, arsiv, gazete, afis, teknik, atlas …)
export const theme = "gece";
// Müzik: bu depoda ffmpeg ile sentezlenmiş deneme döngüsü (telifsiz). Kesimler kit.beat.snap ile en yakın vuruşa oturur.
export const music = { src: "ses/ritim.m4a", gain: 0.2 };
export const narration = { text: "Güneş, sistemimizin tek yıldızıdır ve bütün gezegenler onun çevresinde döner. Venüs ise kalın bulutların ardına saklanır, yüzeyi kurşunu eritecek kadar sıcaktır. Yüzeyini ancak radar görebilir, çünkü ışık bulutları geçemez. Sayılar da artık kendiliğinden canlanır ve sütunlar sırayla yükselir. Bir güzergâh çizilir ve aylar sürecek yolculuk başlar. Hepsi bu kadar." };
const IMG = (n) => `gorsel/${n}.jpg`;
export function build(T, kit) {
  const { C, W, H, font, beat } = kit, [t2, t3, t4, t5, t6] = ["Venüs ise", "Yüzeyini", "Sayılar", "Bir güzergâh", "Hepsi"].map((s) => beat.snap(T(s), 0.3)), end = T.end + 2;
  const title = (text, show, extra = {}) => ({ type: "kinetic", text, x: 80, y: 120, size: 64, font: font.display, color: "#fff", show, shadow: extra.color === undefined, ...extra });
  return {
    sfx: true,
    transitions: [{ at: t2, type: "whip" }, { at: t3, type: "iris", x: 860, y: 380 }, { at: t4, type: "dissolve" }, { at: t5, type: "zoom" }, { at: t6, type: "leak" }],
    scene: [
      { type: "stars", n: 200, show: [0, 1e9], opacity: 0.7 },
      // 1 · fotoğraf + hareketli başlık + alt bant + parçacık
      { id: "g", type: "photo", src: IMG("gunes"), from: [0.5, 0.5, 1.05], to: [0.62, 0.45, 1.35], scrim: "left", show: [0, t2], credit: "NASA/SDO", depth: { type: "sphere", cx: 0.5, cy: 0.51, r: 0.397, amp: 18 } },
      { type: "particles", kind: "embers", n: 40, show: [0, t2] },
      title("Sistemin tek yıldızı", [0, t2], { keys: ["yıldız"], fx: "reveal" }),
      { type: "lower", x: 80, y: 560, title: "Güneş", sub: "G2V türü yıldız · 4,6 milyar yaşında", show: [1.2, t2] },
      { type: "pin", on: "g", u: 0.745, v: 0.275, lx: 980, ly: 200, text: "etkin bölge", show: [1.6, t2] },
      // 2 · giriş hareketleri + döngü + el çizimi vurgu
      { type: "disc", src: IMG("venus-bulut"), sr: 0.447, sx: 0.452, x: 900, y: 380, r: 230, show: [t2, t3], halo: "#E9C46A", loop: { fx: "float", amp: 10 }, depth: "sphere", credit: "NASA, Mariner 10 (işlenmiş renk)" },
      title("Bulutların ardında", [t2, t3], { by: "char", fx: "blur" }),
      { type: "glass", text: "96 % karbondioksit", x: 300, y: 330, size: 34, show: [t2 + 0.9, t3], in: "pop", sfx: "pop" },
      { type: "glass", text: "yüzeyde 465 °C", x: 300, y: 430, size: 34, show: [t2 + 1.3, t3], in: "slideRight", emph: [{ fx: "tada", at: t2 + 2.3 }] },
      { type: "mark", kind: "circle", x: 190, y: 400, w: 220, h: 60, color: C.accent, at: t2 + 2.1, show: [t2 + 2.1, t3] },
      // 3 · spot ışığı + ton
      { id: "r", type: "photo", src: IMG("venus-radar"), from: [0.5, 0.5, 1.1], to: [0.45, 0.55, 1.3], dim: 0.15, depth: { type: "sphere", amp: 20, period: 5 }, show: [t3, t4], credit: "NASA/JPL, Magellan radarı" },
      { type: "spotlight", on: "r", u: 0.42, v: 0.55, r: [[t3, 900], [t3 + 0.8, 190, 1.0, "outExpo"]], dim: 0.72, show: [t3, t4] },
      title("Radar görür", [t3, t4], { fx: "pop" }),
      { type: "burst", x: 250, y: 120, r: 190, n: 14, at: t3 + 0.5, show: [t3, t4], sfx: { name: "ding", at: t3 + 0.5, gain: 0.6 } },
      // 4 · sütun grafiği + sayaç + fosforlu kalem
      title("Yüzey sıcaklığı, °C", [t4, t5], { keys: ["sıcaklığı"], marker: true, color: C.ink }),
      { type: "bars", x: 240, y: 230, w: 800, h: 340, color: C.ink, size: 26, suffix: "°", show: [t4, t5], at: t4 + 0.4,
        data: [{ label: "Merkür", value: 167 }, { label: "Venüs", value: 465, color: C.accent }, { label: "Dünya", value: 15 }, { label: "Mars", value: 20, color: C.purple }] },
      // 5 · güzergâh
      title("Dünya'dan Venüs'e", [t5, t6], { fx: "type", font: font.mono, size: 46 }),
      { type: "disc", src: IMG("venus-radar"), sr: 0.45, x: 1040, y: 250, r: 90, show: [t5, t6], in: { fx: "pop", delay: 0.3 } },
      { type: "circle", x: 230, y: 560, r: 54, fill: C.teal, stroke: "none", show: [t5, t6], in: "pop", loop: "beat" },
      { type: "route", points: [[230, 560], [470, 640], [760, 520], [900, 330], [1040, 250]], draw: [[t5 + 0.5, 0], [t5 + 0.5, 1, 2.6, "inOutSine"]], dash: "2 16", label: "≈ 4 ay", show: [t5 + 0.4, t6] },
      // 6 · kapanış
      { type: "kinetic", text: "Hepsi\nbu kadar.", x: W / 2, y: H / 2 - 40, valign: "middle", anchor: "middle", size: 110, font: font.display, color: "#fff", by: "line", fx: "reveal", show: [t6, end], out: "blur" },
      { type: "particles", kind: "confetti", at: t6 + 0.3, show: [t6, end], sfx: { name: "impact", at: t6 + 0.3 } },
    ],
  };
}
