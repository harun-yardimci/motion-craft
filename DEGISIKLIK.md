# Değişiklikler

## 1.4.0 (1 Aralık 2026)
- **Odak kartı** (`focus`): kaynağın (`photo`, `frame`, `disc`) bir bölgesi kırpılır, büyütülür, yuvarlak köşe, açık zemin, yumuşak gölge ve hafif eğimle bölgenin kendi yerinden öne çıkar. `{ on, u, v, w, h, scale, tilt, rx, pad, stroke, dx, dy }`; kaynağın kaymasını ve dönmesini kilitli `pin` gibi izler.
- **Kalkış:** `in` / `out: "lift"` (focus'ta varsayılan). Kart bölgeyle birebir üst üste başlar, hafif taşarak öne gelir, çıkışta yerine oturur. `lift` anahtar listesiyle elle de sürülür. `emph` ve `loop` kartta çalışır.
- **Odak:** `dim` kaynağın geri kalanını karartır, `defocus` bulandırır (ikisi de varsayılan kapalı, kartla birlikte gelir ve gider).
- **Etiket ve sınır:** `label` karta tutturulmuş cam etiket / numara; `safe` (`kit.safe`) ya da `margin` ile kart güvenli alanın dışına çıkmaz.
- **Denetim:** odak kartının altında kalan yazı (`örtülü yazı`) ve tuvalden taşan kart (`taşma`) yazılır; kartın kendi kaynağını örtmesi sorun sayılmaz.
- Yeni öğedir: `focus` kullanmayan sahne aynı çizilir (üç eski örnekte 19 kareden 19'u bayt bayt aynı). Örnek: `ornek/odak-karti.mjs`.

## 1.3.0 (30 Kasım 2026)
- **Efekt sesleri** (`src/audio.mjs`): 13 ses ffmpeg ile sentezlenir, dosya dağıtılmaz (whoosh, swish, impact, pop, tick, ding, glitch, riser, shimmer, thud, air, shutter, type). `sfx: true` geçişlere kendi sesini verir; öğede `sfx: "pop"`, sahnede `sounds: [{ at, name | src, gain }]`.
- **Müzik:** `export const music = { src, gain, duck, start }` ya da `--muzik`. Anlatım konuşurken kısılır, kısaysa başa sarar, sonda söner.
- **Ritim:** müzikten tempo ve vuruş zamanları hesaplanır. `kit.beat.snap(t, tolerans)` kesimi en yakın vuruşa oturtur; `kit.beat.beats`, `.bpm`, `.between(t0, t1)`; öğede `loop: "beat"` her vuruşta hafif büyür.
- **Derinlik (2.5D):** `photo`, `frame`, `disc` için `depth: "floor" | "center" | "sphere" | { src }`. Fotoğraf derinlik haritasına göre hafifçe bükülür; model kullanılmaz.
- **Uyum düzeyi:** `--uyum` / `export const compat` / `run({ compat })`. 1.2 ve üstünde `MKHand` ve `MKDisplay` yazı tiplerinde "ı" doğru dosyadan gelir (eskiden başka yazı tipine düşüyordu). CLI yeni sahnede 1.2 verir; `run()` doğrudan çağrılırsa varsayılan 1.1'dir, yani bağdaştırıcılar değişene kadar eski sahneler aynı çizilir.
- Ses, müzik ve efekt kullanmayan videonun ses zinciri 1.2 ile aynıdır.

## 1.2.0 (30 Kasım 2026)
Hareket katmanı (`src/fx.js`) ve temalar (`src/themes.mjs`). Hepsi isteğe bağlı: yeni alanları kullanmayan sahne eskisi gibi çizilir (iki eski örnekte 22 kareden 17'si bayt bayt aynı; kalan 5'i dönen fotoğraflı karelerdir ve eski motorun kendi iki koşusu arasında da aynı ölçüde, 70 dB üstü, oynar).
- **Geçişler:** `transitions: [{ at, type }]` ile 16 sahne geçişi: fade, wipe, push, whip, cover, zoom, blur, iris, clock, blinds, dissolve, flash, dip, punch, glitch, leak. Kamera altında da ekran uzayında çalışır.
- **Giriş/çıkış:** öğede `in` / `out` (14 hareket), `emph` (7 vurgu), `loop` (5 döngü), `tone` (6 ton).
- **Yumuşatma:** anahtarda dördüncü alan: `[t, değer, süre, "outBack"]`. 30'dan fazla eğri, yay dahil.
- **Yeni öğeler:** `kinetic` (sözcük/harf/satır hareketli yazı, fosforlu kalem), `lower` (alt bant), `bars` (sütun grafiği), `particles`, `route` (güzergâh), `spotlight`, `mark` (el çizimi vurgu), `burst`.
- **Altyazı:** `caption` için `look: "pop" | "box" | "karaoke" | "build"` (çok satır, kontur, etkin sözcük vurgusu).
- **Görünüm:** `look` / `--gorunum`: renk işlemi, vinyet, gren, ışık sızıntısı, parıltı, renk kayması, tarama çizgisi, titreme, toz, sinema bandı; 11 hazır ayar.
- **Tema:** `export const theme` / `--tema`: 10 tema (palet, zemin, yazı tipi, görünüm, varsayılan geçiş). `build(T, kit)` ikinci değişkenle paleti, güvenli alanı ve yazı tiplerini alır.
- Yeni yazı tipleri (OFL, yalnız kullanılınca gömülür): Anton (`MKPoster`), Space Grotesk (`MKGeo`), JetBrains Mono (`MKMono`), Inter (`MKSans`).
- `--fps`, `--liste`. Yanlış yazılmış öğe türü, hareket ya da geçiş adı yüklenirken açık hata verir.
- Denetim: geçiş sırasında kayan katmanlar ve aynı öbeğin sözcükleri taşma/çakışma sayılmaz.
- Künye, hareket eden öğeyle birlikte kaymaz.

## 1.1.0 (30 Kasım 2026)
İlk sekiz keşif sahnesinin yazarlarının bildirdikleri:
- **Hata:** `dyn` saydamlığı bir kez 0 yaparsa öğe bir daha çizilmiyordu; `dyn` artık saydamlıktan önce çalışır.
- `pin`: `on` + `u`, `v` ile fotoğrafa kilitlenir (kamera ve dönme dahil).
- `frame`: `credit`.
- Künye açık zeminde de okunur (koyu kontur).

## 1.0.0 (30 Kasım 2026)
- bilgi-atlasi'ndan ayrıldı; motor projeye özgü yol bilmiyor. 8 eski derste iki stilde 64 kare eski motorla birebir aynı.
- Fotoğraf katmanı: `photo`, `frame`, `disc`, `pin`, `glass`, `stars`.
- Serbest boyut (`size`, `--boyut`), dikey denetim tabakası, dil ayarı, dışarıdan ses ve zaman.
- `counter` için `plain` (binlik ayraç yok).
