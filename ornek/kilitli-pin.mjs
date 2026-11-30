// 1.1 denemesi: kayan fotoğrafa kilitli işaretçi ve sıfıra inip dönen saydamlık.
export const narration = { text: "Güneş kayar ve işaretçi onunla gider. İkinci cümle de burada durur." };
export function build(T) {
  return { bg: "#060A16", scene: [
    { id: "g", type: "photo", src: "gorsel/gunes.jpg", from: [0.3, 0.3, 1.2], to: [0.7, 0.6, 1.8], show: [0, 1e9] },
    { type: "pin", on: "g", u: 0.745, v: 0.275, lx: 980, ly: 110, text: "parlak bölge", show: [0, 1e9] },
    { type: "circle", x: 120, y: 600, r: 40, fill: "#3FD0BF", show: [0, 1e9], dyn: "return { opacity: t % 2 < 1 ? 0 : 1 };" },
  ] };
}
