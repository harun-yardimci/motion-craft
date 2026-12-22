import { stage3D } from "./stage3d.mjs";
// Themes, looks and embedded fonts. Theme: palette + background + font + look + motion character.
// A scene says `export const theme = "night"` or --theme is passed on the CLI; without a theme nothing changes.
// Palette keys are the same as C in the runtime (ink, soft, teal, …); `accent` is the accent color.

// Default palette (a copy of C in runtime.js): kit.C inside build(T, kit) starts from this.
export const BASE = { bg: "#F7F1E3", ink: "#1E2A4A", soft: "#6B7390", teal: "#2A9D8F", red: "#D9534F", yellow: "#F2B33D", green: "#8CC084", purple: "#7B5EA7", grid: "#D9D1BE", chip: "#2B3557", paper: "#FFFDF7" };

// Font families: name → [package, file prefix, weights]. Only those named in the scene or the theme are embedded.
export const FONTS = {
  MKPoster: ["@fontsource/anton", "anton", [400]],
  MKGeo: ["@fontsource/space-grotesk", "space-grotesk", [500, 700]],
  MKMono: ["@fontsource/jetbrains-mono", "jetbrains-mono", [500, 800]],
  MKSans: ["@fontsource/inter", "inter", [500, 800]],
};

// Looks: film treatment presets. Fields are the same as `look` in fx.js.
export const LOOKS = {
  clean: {},
  cinema: { grade: "cinema", vignette: 0.38, grain: 0.1, letterbox: 0 },
  documentary: { grade: "warm", vignette: 0.3, grain: 0.08 },
  "old-film": { grade: "sepia", vignette: 0.55, grain: 0.22, flicker: 1, dust: 1 },
  "black-white": { grade: "mono", vignette: 0.4, grain: 0.16 },
  faded: { grade: "faded", grain: 0.07 },
  vivid: { grade: "vivid" },
  cold: { grade: "cold", vignette: 0.3 },
  neon: { grade: "night", bloom: 0.55, vignette: 0.35 },
  vhs: { grade: "faded", chroma: 3, scanlines: 0.16, grain: 0.14, vignette: 0.3 },
  "light-leak": { grade: "warm", leak: 0.35, vignette: 0.25, grain: 0.06 },
};

const dark = (bg, ink, soft, extra) => ({ bg, ink, soft, grid: extra.grid, chip: extra.chip, paper: extra.paper, ...extra });
export const THEMES = {
  // Dark, documentary over photos: the language of this repo's photo scenes.
  night: { colors: dark("#060A16", "#FFFFFF", "#A9B4CC", { grid: "#22304F", chip: "#1B2745", paper: "#101A33", accent: "#FFC94A", teal: "#3FD0BF", red: "#FF6B5E", yellow: "#FFC94A", green: "#8FDB8A", purple: "#B79CFF" }),
    fonts: { display: "MKDisplay" }, look: "cinema", transition: "fade", motion: { text: "rise", in: "rise" } },
  // Warm, measured narration: cream text, brick-red accent, slow and soft.
  documentary: { colors: dark("#1C1A17", "#F1E6D0", "#B8AA90", { grid: "#3A342B", chip: "#3A2E22", paper: "#2A251F", accent: "#E0703A", teal: "#7FA88B", red: "#D9532F", yellow: "#E8B04A", green: "#8BA86B", purple: "#A58BB8" }), bg2: "#0F0D0B",
    fonts: { display: "MKDisplay" }, glass: "#17130F", pin: "#E8B04A", look: "documentary", transition: "dip", motion: { text: "reveal", in: "fade" } },
  // Old footage: sepia, flickering light, dissolve transitions.
  archive: { colors: { bg: "#EFE4CC", ink: "#2B2520", soft: "#7A6A55", grid: "#CDBE9F", chip: "#5A4632", paper: "#F8F0DC", accent: "#8C2F1B", teal: "#5E7F73", red: "#8C2F1B", yellow: "#C2963A", green: "#7C8A52", purple: "#6F5A78" }, bg2: "#E2D3B4",
    fonts: { display: "MKDisplay" }, glass: "#2B2520", pin: "#C2963A", look: "old-film", transition: "dissolve", motion: { text: "fade", in: "fade" } },
  // Newspaper / news desk: white paper, black ink, red accent, hard and fast.
  newspaper: { colors: { bg: "#F6F3EC", ink: "#111111", soft: "#5E5E5E", grid: "#D8D3C6", chip: "#111111", paper: "#FFFFFF", accent: "#D00000", teal: "#1F6F78", red: "#D00000", yellow: "#F2C200", green: "#3E7F4F", purple: "#5B4B8A" },
    fonts: { display: "MKPoster", body: "MKSans" }, glass: "#111111", pin: "#D00000", look: "faded", transition: "wipe", motion: { text: "reveal", in: "slideRight" } },
  // Poster: yellow background, huge black title, punchy cuts.
  poster: { colors: { bg: "#FFE600", ink: "#111111", soft: "#4A4300", grid: "#E6CF00", chip: "#111111", paper: "#FFF7B0", accent: "#E5372B", teal: "#005F73", red: "#E5372B", yellow: "#111111", green: "#2D6A4F", purple: "#5A189A" },
    fonts: { display: "MKPoster", body: "MKSans" }, glass: "#111111", pin: "#E5372B", look: "clean", transition: "punch", motion: { text: "pop", in: "pop" } },
  // Neon data: night purple, cyan and pink, glow, glitch transitions.
  neon: { colors: dark("#0A0A14", "#EAF7FF", "#8E9BC2", { grid: "#232345", chip: "#1C1C3A", paper: "#14142B", accent: "#00F5D4", teal: "#00F5D4", red: "#FF4D8D", yellow: "#FEE440", green: "#7CFFB2", purple: "#B388FF" }), bg2: "#16082A", bgAngle: true,
    fonts: { display: "MKGeo", body: "MKGeo" }, glass: "#0D0D22", pin: "#F15BB5", look: "neon", transition: "glitch", motion: { text: "blur", in: "blur" } },
  // Technical drawing: blue paper, white lines, monospaced text; everything arrives by being drawn.
  technical: { colors: dark("#0D2B45", "#E6F1FF", "#8FB3D1", { grid: "#1D4466", chip: "#143A5C", paper: "#123552", accent: "#FFB703", teal: "#5FD0C0", red: "#FF7B6B", yellow: "#FFB703", green: "#9BE08F", purple: "#B9A6FF" }), bg2: "#0A2238",
    fonts: { display: "MKGeo", body: "MKMono" }, glass: "#0A2238", pin: "#FFB703", look: "cold", transition: "wipe", motion: { text: "type", in: "wipe" } },
  // Calm science: light background, soft colors, gentle motion (the theme closest to the language of the old lessons).
  calm: { colors: { bg: "#FAFAF7", ink: "#1F2937", soft: "#6B7280", grid: "#E3E3DB", chip: "#1F2937", paper: "#FFFFFF", accent: "#2A9D8F", teal: "#2A9D8F", red: "#E76F51", yellow: "#E9C46A", green: "#8AB17D", purple: "#7B6FA8" }, bg2: "#EFEFE8",
    fonts: { display: "MKDisplay" }, look: "clean", transition: "fade", motion: { text: "rise", in: "rise" } },
  // Ocean / atlas: deep navy-green, sand-colored accent; for map and route scenes.
  atlas: { colors: dark("#06242B", "#F2EBDD", "#9DB7B5", { grid: "#12404A", chip: "#0E3A44", paper: "#0B2F38", accent: "#F2B66D", teal: "#4FC3B5", red: "#EF6F5B", yellow: "#F2B66D", green: "#8FCB8A", purple: "#A99BD6" }), bg2: "#031418",
    fonts: { display: "MKDisplay", body: "MKSans" }, glass: "#041C22", pin: "#F2B66D", look: "cinema", transition: "zoom", motion: { text: "rise", in: "rise" } },
  // Pastel: soft pink-blue, round and bouncy; for children's and lifestyle content.
  pastel: { colors: { bg: "#FFF4EC", ink: "#3A2E4D", soft: "#8A7C9B", grid: "#F1DFD3", chip: "#6C5B9B", paper: "#FFFFFF", accent: "#FF7AA2", teal: "#5CC8C0", red: "#FF7AA2", yellow: "#FFC857", green: "#8ED6A0", purple: "#9B8CE0" }, bg2: "#F3E8FF",
    fonts: { display: "MKGeo" }, glass: "#3A2E4D", pin: "#FF7AA2", look: "clean", transition: "push", motion: { text: "pop", in: "pop" } },
};

// Names used before 2.0 still work.
export const THEME_ALIASES = {"gece": "night", "belgesel": "documentary", "arsiv": "archive", "gazete": "newspaper", "afis": "poster", "teknik": "technical", "sakin": "calm"};
export const LOOK_ALIASES = {"temiz": "clean", "sinema": "cinema", "belgesel": "documentary", "eski-film": "old-film", "siyah-beyaz": "black-white", "soluk": "faded", "canli": "vivid", "soguk": "cold", "isik": "light-leak"};

export function themeOf(name) {
  if (!name) return null;
  const th = THEMES[THEME_ALIASES[name] ?? name]; if (!th) throw new Error(`unknown theme: "${name}" (available: ${Object.keys(THEMES).join(", ")})`);
  return { name, ...th };
}
export function lookOf(v, theme) {
  const x = v ?? theme?.look ?? null;
  if (!x) return null;
  if (typeof x !== "string") return x.preset ? { ...lookOf(x.preset), ...x } : x;
  if (LOOK_ALIASES[x] && !LOOKS[x]) return LOOKS[LOOK_ALIASES[x]];
  if (!LOOKS[x]) throw new Error(`unknown look: "${x}" (available: ${Object.keys(LOOKS).join(", ")})`);
  return LOOKS[x];
}
// build(T, kit): the kit in the scene author's hands. C: current palette, safe: safe area that leaves room for the app UI on vertical video,
// stagger(n, t0, step): successive times for n elements, font: theme fonts.
export function kitOf(theme, [W, H]) {
  const vertical = H > W;
  return {
    stage3D: (T, options) => stage3D(T, options, W, H),
    W, H, theme: theme?.name ?? null, C: { ...BASE, accent: BASE.red, ...(theme?.colors ?? {}) },
    font: { display: theme?.fonts?.display ?? "MKDisplay", body: theme?.fonts?.body ?? null, hand: "MKHand", mono: "MKMono", poster: "MKPoster", geo: "MKGeo", sans: "MKSans" },
    motion: { in: theme?.motion?.in ?? "fade", text: theme?.motion?.text ?? "rise", transition: theme?.transition ?? "fade" },
    safe: { x: Math.round(W * 0.06), y: Math.round(H * (vertical ? 0.12 : 0.06)), w: Math.round(W * 0.88), h: Math.round(H * (vertical ? 0.66 : 0.88)) },
    stagger: (n, t0, step = 0.12) => Array.from({ length: n }, (_, i) => Math.round((t0 + i * step) * 100) / 100),
  };
}
