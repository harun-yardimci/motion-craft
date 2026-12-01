// Ad kataloğu: `motionkit --liste` ve sahne yazan ajanlar için. Hareket adları fx.js ile aynı olmalı
// (ornek/vitrin.mjs her birini kullanır; yanlış ad yüklenirken hata verir).
import { LOOKS, THEMES } from "./themes.mjs";
import { SFX } from "./audio.mjs";
export const catalog = {
  "temalar (theme / --tema)": Object.keys(THEMES),
  "görünümler (look / --gorunum)": Object.keys(LOOKS),
  "geçişler (transitions[].type)": ["fade", "wipe", "push", "whip", "cover", "zoom", "blur", "iris", "clock", "blinds", "dissolve", "flash", "dip", "punch", "glitch", "leak"],
  "giriş/çıkış (in / out)": ["fade", "rise", "drop", "slideRight", "slideLeft", "pop", "zoom", "stamp", "blur", "spin", "flip", "swing", "wipe", "iris"],
  "vurgu (emph[].fx)": ["pulse", "shake", "wiggle", "bounce", "tada", "flash", "nod"],
  "döngü (loop)": ["float", "breathe", "sway", "drift", "blink", "beat"],
  "efekt sesi (sfx / sounds[].name)": Object.keys(SFX),
  "derinlik (depth)": ["floor", "center", "sphere", "{ src }"],
  "ton (tone)": ["mono", "sepia", "faded", "vivid", "dim", "invert"],
  "yazı hareketi (kinetic.fx)": ["rise", "drop", "fade", "pop", "blur", "slide", "reveal", "type", "track"],
  "altyazı görünümü (caption.look)": ["pop", "box", "karaoke", "build"],
  "renk işlemi (look.grade)": ["cinema", "warm", "cold", "faded", "vivid", "night", "mono", "sepia"],
  "yumuşatma ([t, v, süre, ad])": ["linear", "in/out/inOut + Quad, Cubic, Quart, Quint, Sine, Expo, Back", "outElastic", "outBounce", "inBounce", "spring", "springSoft", "steps4", "steps8"],
  "yeni öğeler (type)": ["kinetic", "lower", "bars", "particles", "route", "spotlight", "mark", "burst", "focus"],
  "odak kartı (focus) girişi/çıkışı": ["lift (varsayılan; yalnız focus)", "ya da genel giriş/çıkış adları"],
  "odak kartı etiketi (focus.labelAt)": ["bottom", "top", "tl", "tr", "bl", "br"],
  "parçacık (particles.kind)": ["dust", "snow", "rain", "embers", "confetti", "bokeh"],
  "el çizimi vurgu (mark.kind)": ["underline", "circle", "box", "strike", "highlight"],
};
