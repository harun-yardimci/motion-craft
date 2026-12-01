// Temalar, görünümler ve gömülü yazı tipleri. Tema: palet + zemin + yazı tipi + görünüm + hareket karakteri.
// Sahne `export const theme = "gece"` der ya da CLI'de --tema verilir; tema yoksa hiçbir şey değişmez.
// Palet anahtarları runtime'daki C ile aynıdır (ink, soft, teal, …); `accent` vurgu rengidir.

// Varsayılan palet (runtime.js'teki C'nin kopyası): build(T, kit) içindeki kit.C bununla başlar.
export const BASE = { bg: "#F7F1E3", ink: "#1E2A4A", soft: "#6B7390", teal: "#2A9D8F", red: "#D9534F", yellow: "#F2B33D", green: "#8CC084", purple: "#7B5EA7", grid: "#D9D1BE", chip: "#2B3557", paper: "#FFFDF7" };

// Yazı tipi aileleri: ad → [paket, dosya öneki, ağırlıklar]. Yalnız sahnede ya da temada adı geçen gömülür.
export const FONTS = {
  MKPoster: ["@fontsource/anton", "anton", [400]],
  MKGeo: ["@fontsource/space-grotesk", "space-grotesk", [500, 700]],
  MKMono: ["@fontsource/jetbrains-mono", "jetbrains-mono", [500, 800]],
  MKSans: ["@fontsource/inter", "inter", [500, 800]],
};

// Görünümler: film işlemi hazır ayarları. Alanlar fx.js'teki `look` ile aynı.
export const LOOKS = {
  temiz: {},
  sinema: { grade: "cinema", vignette: 0.38, grain: 0.1, letterbox: 0 },
  belgesel: { grade: "warm", vignette: 0.3, grain: 0.08 },
  "eski-film": { grade: "sepia", vignette: 0.55, grain: 0.22, flicker: 1, dust: 1 },
  "siyah-beyaz": { grade: "mono", vignette: 0.4, grain: 0.16 },
  soluk: { grade: "faded", grain: 0.07 },
  canli: { grade: "vivid" },
  soguk: { grade: "cold", vignette: 0.3 },
  neon: { grade: "night", bloom: 0.55, vignette: 0.35 },
  vhs: { grade: "faded", chroma: 3, scanlines: 0.16, grain: 0.14, vignette: 0.3 },
  isik: { grade: "warm", leak: 0.35, vignette: 0.25, grain: 0.06 },
};

const dark = (bg, ink, soft, extra) => ({ bg, ink, soft, grid: extra.grid, chip: extra.chip, paper: extra.paper, ...extra });
export const THEMES = {
  // Koyu, fotoğraf üstü belgesel: bu deponun fotoğraflı sahnelerinin dili.
  gece: { colors: dark("#060A16", "#FFFFFF", "#A9B4CC", { grid: "#22304F", chip: "#1B2745", paper: "#101A33", accent: "#FFC94A", teal: "#3FD0BF", red: "#FF6B5E", yellow: "#FFC94A", green: "#8FDB8A", purple: "#B79CFF" }),
    fonts: { display: "MKDisplay" }, look: "sinema", transition: "fade", motion: { text: "rise", in: "rise" } },
  // Sıcak, ağırbaşlı anlatı: krem yazı, kiremit vurgu, yavaş ve yumuşak.
  belgesel: { colors: dark("#1C1A17", "#F1E6D0", "#B8AA90", { grid: "#3A342B", chip: "#3A2E22", paper: "#2A251F", accent: "#E0703A", teal: "#7FA88B", red: "#D9532F", yellow: "#E8B04A", green: "#8BA86B", purple: "#A58BB8" }), bg2: "#0F0D0B",
    fonts: { display: "MKDisplay" }, glass: "#17130F", pin: "#E8B04A", look: "belgesel", transition: "dip", motion: { text: "reveal", in: "fade" } },
  // Eski kayıt: sepya, titreyen ışık, çözülerek geçiş.
  arsiv: { colors: { bg: "#EFE4CC", ink: "#2B2520", soft: "#7A6A55", grid: "#CDBE9F", chip: "#5A4632", paper: "#F8F0DC", accent: "#8C2F1B", teal: "#5E7F73", red: "#8C2F1B", yellow: "#C2963A", green: "#7C8A52", purple: "#6F5A78" }, bg2: "#E2D3B4",
    fonts: { display: "MKDisplay" }, glass: "#2B2520", pin: "#C2963A", look: "eski-film", transition: "dissolve", motion: { text: "fade", in: "fade" } },
  // Gazete / haber masası: beyaz kâğıt, siyah mürekkep, kırmızı vurgu, sert ve hızlı.
  gazete: { colors: { bg: "#F6F3EC", ink: "#111111", soft: "#5E5E5E", grid: "#D8D3C6", chip: "#111111", paper: "#FFFFFF", accent: "#D00000", teal: "#1F6F78", red: "#D00000", yellow: "#F2C200", green: "#3E7F4F", purple: "#5B4B8A" },
    fonts: { display: "MKPoster", body: "MKSans" }, glass: "#111111", pin: "#D00000", look: "soluk", transition: "wipe", motion: { text: "reveal", in: "slideRight" } },
  // Afiş: sarı zemin, siyah dev başlık, vurgulu kesimler.
  afis: { colors: { bg: "#FFE600", ink: "#111111", soft: "#4A4300", grid: "#E6CF00", chip: "#111111", paper: "#FFF7B0", accent: "#E5372B", teal: "#005F73", red: "#E5372B", yellow: "#111111", green: "#2D6A4F", purple: "#5A189A" },
    fonts: { display: "MKPoster", body: "MKSans" }, glass: "#111111", pin: "#E5372B", look: "temiz", transition: "punch", motion: { text: "pop", in: "pop" } },
  // Neon veri: gece moru, camgöbeği ve pembe, parıltı, bozulmalı geçiş.
  neon: { colors: dark("#0A0A14", "#EAF7FF", "#8E9BC2", { grid: "#232345", chip: "#1C1C3A", paper: "#14142B", accent: "#00F5D4", teal: "#00F5D4", red: "#FF4D8D", yellow: "#FEE440", green: "#7CFFB2", purple: "#B388FF" }), bg2: "#16082A", bgAngle: true,
    fonts: { display: "MKGeo", body: "MKGeo" }, glass: "#0D0D22", pin: "#F15BB5", look: "neon", transition: "glitch", motion: { text: "blur", in: "blur" } },
  // Teknik çizim: mavi kâğıt, beyaz çizgi, tek aralıklı yazı; her şey çizilerek gelir.
  teknik: { colors: dark("#0D2B45", "#E6F1FF", "#8FB3D1", { grid: "#1D4466", chip: "#143A5C", paper: "#123552", accent: "#FFB703", teal: "#5FD0C0", red: "#FF7B6B", yellow: "#FFB703", green: "#9BE08F", purple: "#B9A6FF" }), bg2: "#0A2238",
    fonts: { display: "MKGeo", body: "MKMono" }, glass: "#0A2238", pin: "#FFB703", look: "soguk", transition: "wipe", motion: { text: "type", in: "wipe" } },
  // Sakin bilim: açık zemin, yumuşak renk, hafif hareket (eski derslerin diline en yakın tema).
  sakin: { colors: { bg: "#FAFAF7", ink: "#1F2937", soft: "#6B7280", grid: "#E3E3DB", chip: "#1F2937", paper: "#FFFFFF", accent: "#2A9D8F", teal: "#2A9D8F", red: "#E76F51", yellow: "#E9C46A", green: "#8AB17D", purple: "#7B6FA8" }, bg2: "#EFEFE8",
    fonts: { display: "MKDisplay" }, look: "temiz", transition: "fade", motion: { text: "rise", in: "rise" } },
  // Okyanus / atlas: derin lacivert-yeşil, kum rengi vurgu; harita ve güzergâh sahneleri için.
  atlas: { colors: dark("#06242B", "#F2EBDD", "#9DB7B5", { grid: "#12404A", chip: "#0E3A44", paper: "#0B2F38", accent: "#F2B66D", teal: "#4FC3B5", red: "#EF6F5B", yellow: "#F2B66D", green: "#8FCB8A", purple: "#A99BD6" }), bg2: "#031418",
    fonts: { display: "MKDisplay", body: "MKSans" }, glass: "#041C22", pin: "#F2B66D", look: "sinema", transition: "zoom", motion: { text: "rise", in: "rise" } },
  // Pastel: yumuşak pembe-mavi, yuvarlak ve zıplak; çocuk ve yaşam içerikleri.
  pastel: { colors: { bg: "#FFF4EC", ink: "#3A2E4D", soft: "#8A7C9B", grid: "#F1DFD3", chip: "#6C5B9B", paper: "#FFFFFF", accent: "#FF7AA2", teal: "#5CC8C0", red: "#FF7AA2", yellow: "#FFC857", green: "#8ED6A0", purple: "#9B8CE0" }, bg2: "#F3E8FF",
    fonts: { display: "MKGeo" }, glass: "#3A2E4D", pin: "#FF7AA2", look: "temiz", transition: "push", motion: { text: "pop", in: "pop" } },
};

export function themeOf(name) {
  if (!name) return null;
  const th = THEMES[name]; if (!th) throw new Error(`tema yok: "${name}" (olanlar: ${Object.keys(THEMES).join(", ")})`);
  return { name, ...th };
}
export function lookOf(v, theme) {
  const x = v ?? theme?.look ?? null;
  if (!x) return null;
  if (typeof x !== "string") return x.preset ? { ...lookOf(x.preset), ...x } : x;
  if (!LOOKS[x]) throw new Error(`görünüm yok: "${x}" (olanlar: ${Object.keys(LOOKS).join(", ")})`);
  return LOOKS[x];
}
// build(T, kit): sahne yazarının elindeki takım. C: geçerli palet, safe: dikeyde arayüz payı bırakılmış güvenli alan,
// stagger(n, t0, adım): n öğe için ardışık zamanlar, font: tema yazı tipleri.
export function kitOf(theme, [W, H]) {
  const vertical = H > W;
  return {
    W, H, theme: theme?.name ?? null, C: { ...BASE, accent: BASE.red, ...(theme?.colors ?? {}) },
    font: { display: theme?.fonts?.display ?? "MKDisplay", body: theme?.fonts?.body ?? null, hand: "MKHand", mono: "MKMono", poster: "MKPoster", geo: "MKGeo", sans: "MKSans" },
    motion: { in: theme?.motion?.in ?? "fade", text: theme?.motion?.text ?? "rise", transition: theme?.transition ?? "fade" },
    safe: { x: Math.round(W * 0.06), y: Math.round(H * (vertical ? 0.12 : 0.06)), w: Math.round(W * 0.88), h: Math.round(H * (vertical ? 0.66 : 0.88)) },
    stagger: (n, t0, step = 0.12) => Array.from({ length: n }, (_, i) => Math.round((t0 + i * step) * 100) / 100),
  };
}
