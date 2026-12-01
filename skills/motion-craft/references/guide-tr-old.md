# Yazar kılavuzu

## İlke
**Gerçek nesne fotoğraftır; çizim yalnız fotoğrafı olamayacak şey içindir** (çubuk, zaman şeridi, ok, açı, oran). Piramidi üçgenle, gezegeni düz daireyle, kişiyi simgeyle çizme: "çocuk çizimi gibi" durur (sahip geri bildirimi, 30 Kasım 2026).

## Görsel kuralları
- Yalnız kamu malı, CC0 ya da CC BY; "aynı lisansla paylaş" (SA) yok. Lisans kayıttan o gün okunur, `kunye.json`'a yazılır.
- Her fotoğrafın künyesi ekranda (`credit`). İşlenmiş renk, canlandırma ya da örnek görselse künye bunu söyler.
- Görsel, söylenen nesnenin kendisi olmalı; değilse künyede açıkça belirt. Uydurma harita, belge, yazıt yok.

## Sahne
```js
export const size = [1080, 1920];              // isteğe bağlı, varsayılan 1280×720
export const narration = { text, audio, words }; // isteğe bağlı; CLI ile de verilir. Anlatımsız video: { duration: 12 } ya da --sure 12
export function build(T) { return { scene: [...], bg: "#060A16" }; }
```
`T("cümleden parça", +sn)` o cümlenin başı, `T.w("kelimeler")` kelimenin başı, `T.end` sonu. Zamanı elle yazma. Aynı parça iki cümlede geçiyorsa ilkini bulur; ayırt edici parça seç.

## Fotoğraf öğeleri
| Tür | Alanlar |
| --- | --- |
| `photo` | `src, from:[odakX,odakY,yakınlık], to, scrim: left/right/bottom/full, dim, credit` tam ekran, yavaş kamera |
| `frame` | `src, x, y, w, h, rx, from, to, label, credit` gölgeli fotoğraf kartı |
| `disc` | `src, x, y, r, sx, sy, sr, spin, light, halo, ring, credit` yuvarlak nesne; `sx, sy, sr` kaynaktaki dairenin merkezi ve yarıçapı (görsel enine/boyuna oran) |
| `pin` | `x, y, lx, ly, text` işaretçi; fotoğrafa kilitlemek için görsele `id` ver, pin'e `on: "id", u, v` yaz (`tx`/`ty` kullanma: o öğe kaydırmasıdır) |
| `glass` | `x, y, text, size, accent` koyu etiket |
| `stars` | `n` yıldızlı zemin |

Ayrıca: `text, chip, rect, circle, poly, arrow, arc, grid, plane, numberline, counter, path, curve, write, caption, icon, image, cross`. Hareket için sayısal alan anahtar listesi (`[[t0, v0], [t1, v1, süre]]`) ya da `dyn` (JS gövdesi) alır.

## Hareket (1.2)
Hepsi isteğe bağlı; adların tam listesi: `node bin/motionkit.mjs --liste`. Örnek: `ornek/vitrin.mjs`.

| Alan | Kullanım |
| --- | --- |
| `in`, `out` | `"rise"` ya da `{ fx: "pop", dur, dist }`; `ease` ve `delay` yalnız `in` içindir. Ad hareketin yönüdür: girişte `rise` aşağıdan gelir, çıkışta yukarı gider. Verilirse o kenarda eski `fade` uygulanmaz. |
| `emph` | `[{ fx: "pulse", at, dur, amp }]` bir anlık vurgu (pulse, shake, wiggle, bounce, tada, flash, nod) |
| `loop` | `"float"` ya da `{ fx, amp, period }` sürekli hafif hareket (float, breathe, sway, drift, blink) |
| `tone` | `"mono"`, `"sepia"`, `"faded"`, `"vivid"`, `"dim"`: tek öğenin rengi |
| yumuşatma | anahtarda dördüncü alan: `[[t0, 0], [t1, 1, 0.8, "outBack"]]` (outExpo, spring, outBounce …) |

**Geçiş:** `build` çıktısına `transitions: [{ at: T("…"), type: "whip", dur, dir, x, y }]`. `at` anında biten öğeler (`show[1] = at`) eski sahne, başlayanlar (`show[0] = at`) yeni sahnedir; ikisini aynı `T(…)` değerine bağla. Kesimi aşan öğeler (zemin, altyazı) yerinde kalır. Sakin anlatıda `fade`, `dip`, `dissolve`; bölüm değişiminde `wipe`, `push`, `zoom`, `iris`; vurguda `whip`, `punch`, `flash`, `glitch`. Bir videoda iki üç türden fazlasını karıştırma.

**Görünüm:** `look: "sinema"` ya da `{ preset: "sinema", grain: 0.2 }`; alanlar `grade, vignette, grain, leak, bloom, chroma, scanlines, flicker, dust, letterbox`. Hazırlar: temiz, sinema, belgesel, eski-film, siyah-beyaz, soluk, canli, soguk, neon, vhs, isik.

**Tema:** `export const theme = "gece"` (ya da `--tema`): palet, zemin, yazı tipi, görünüm ve varsayılan geçiş birlikte gelir. Temalar: gece, belgesel, arsiv, gazete, afis, neon, teknik, sakin, atlas, pastel. `build(T, kit)`: `kit.C` (palet, `accent` dahil), `kit.font` (`display, mono, poster, geo, sans, hand`), `kit.safe` (güvenli alan), `kit.stagger(n, t0, adım)`. Rengi elle yazma, `kit.C`'den al: tema değişince sahne de değişir.

## Ses, ritim, derinlik (1.3)
- **Efekt sesi:** `build` çıktısına `sfx: true` yaz, geçişler kendi sesini alır (sakin geçişler sessizdir). Tek geçişte `transitions[].sfx: "impact"` (üstte `sfx: true` olmasa da çalar) ya da `false`. Öğede `sfx: "pop"` (göründüğü an) ya da `{ name, at, gain }`. Serbest: `sounds: [{ at, name }]` ya da kendi dosyan `{ at, src }`. Adlar: `--liste`. Efekt anlatımın önüne geçmesin: sahne başına en çok bir iki ses.
- **Müzik:** `export const music = { src: "ses/parca.mp3", gain: 0.2 }`. Yalnız kullanım hakkı açık parça; künyesi gerekiyorsa ekranda. `duck: false` kısılmayı kapatır.
- **Ritme oturtma:** `const t2 = kit.beat.snap(T("…"), 0.3)`: kesim en yakın vuruşa 0,3 sn'den yakınsa oraya çekilir. Aynı değeri hem `transitions[].at` hem öğelerin `show` sınırı için kullan. Müzik yoksa `snap` zamanı aynen döndürür. Render başında yazılan "güven" 0,3'ün altındaysa parçada belirgin vuruş yoktur, oturtma.
- **Derinlik:** `depth: "sphere"` (gezegen, küre; `disc`'te kaynağın dairesini kendisi alır), `"floor"` (manzara: alt yakın, üst uzak; `horizon`), `"center"` (ortadaki nesne yakın; `cx, cy, r`), `{ src: "derinlik.png" }` (gri harita, beyaz yakın). Ayar: `amp` (piksel, varsayılan 14), `period`, `x`, `y`. Büyük `amp` yüzleri ve düz çizgileri büker: 10–20 arasında kal. Derinlikli fotoğrafa kilitli `pin` birkaç piksel kayabilir.
- **Uyum:** bağdaştırıcı yeni sahne için `run({ compat: 1.3 })` verir; eski sahneler 1.1'de kalır. 1.3'te `dyn` saftır: her karede öğe özgün değerlerinden başlar, `dyn` yalnız o an döndürdüğü alanları değiştirir (eskiden bir kez yazılan alan kalıcıydı).
- **`dyn`:** her zaman aynı alanları döndür; koşullu alan (`t > 5 ? { x: 200 } : {}`) 1.3'ten önce çekim sırasına göre farklı çıkabilir.

## Yeni öğeler (1.2)
| Tür | Alanlar |
| --- | --- |
| `kinetic` | `text, x, y, size, by: word/char/line, fx: rise/drop/fade/pop/blur/slide/reveal/type/track, step, dur, maxWidth, maxHeight, sync, anchor, valign, keys, accent, marker, upper` parça parça gelen başlık; `marker: true` anahtar sözcüğe fosforlu kalem |
| `caption` + `look` | `look: pop/box/karaoke/build, size, y, maxWords, maxChars, maxWidth, accent, plate, upper` kısa video altyazısı (kelime zamanı gerekir) |
| `lower` | `x, y, title, sub, size, accent` alt bant |
| `bars` | `x, y, w, h, data: [{ label, value, color }], max, at, step, dir: up/right, prefix, suffix, decimals` |
| `route` | `points, draw, color, width, dash, label, head, straight` ucu nabız atan güzergâh |
| `spotlight` | `x, y, r` (ya da `w, h, rx`; ya da `on, u, v`), `dim, feather` bölge dışını karartır |
| `mark` | `kind: underline/circle/box/strike/highlight, x, y, w, h` (hedefin kutusu), `at, dur, color` el çizimi vurgu |
| `burst` | `x, y, r, n, at, kind: lines/ring` vurgu patlaması |
| `particles` | `kind: dust/snow/rain/embers/confetti/bokeh, n, color, speed` |

## Odak kartı (1.4)
Çekim neyi anlatıyorsa o öne çıkar: `focus`, bir `photo` / `frame` / `disc` kaynağının (tipik olarak uygulama ekran görüntüsü) bir bölgesini kırpar, büyütür, köşesini yuvarlar, açık zemin, yumuşak gölge ve hafif eğim verir. Kart bölgenin kaynaktaki yerinden kalkar ve kaynağın kaymasını kilitli `pin` gibi izler. Örnek: `ornek/odak-karti.mjs`.

```js
{ id: "ekran", type: "frame", src: "gorsel/ana-ekran.png", x: 240, y: 330, w: 600, h: 1300, from: [0.5, 0.5, 1], to: [0.5, 0.5, 1], show: [0, t2] },
{ type: "focus", on: "ekran", u: 0.05, v: 0.15, w: 0.9, h: 0.2, dim: 0.4, label: "günlük kalori", show: [T("kalori"), t2 - 0.5] },
```

| Alan | Kullanım |
| --- | --- |
| `on` | kaynağın `id`'si (photo, frame, disc) |
| `u, v, w, h` | bölge, kaynak görselin 0–1 oranıyla: `u, v` sol üst köşe, `w, h` boyut (ekrandaki kutu değil, görselin kendisi) |
| `scale`, `tilt` | büyütme (varsayılan 1,2) ve eğim (derece, varsayılan −2) |
| `rx`, `pad`, `fill` | köşe yarıçapı (varsayılan kısa kenarın %12'si), kırpımın çevresinde zemin payı (piksel, varsayılan 0), zemin rengi (beyaz) |
| `stroke`, `width` | kenar çizgisi: varsayılan ince beyaz; vurgu rengi verilebilir, `"none"` kapatır |
| `dx, dy` | öndeki kartı kaydırır (piksel; ör. dikeyde boş kalan alt yarıya doğru) |
| `dim`, `defocus` | kart öndeyken kaynağın geri kalanını karartır (0–1) / bulandırır (piksel). Varsayılan kapalı. `dimAll: true` bütün kareyi karartır |
| `label`, `labelAt`, `labelSize` | karta tutturulmuş cam etiket ya da numara; yer: `bottom` (varsayılan), `top`, `tl`, `tr`, `bl`, `br` |
| `safe`, `margin`, `clamp` | kart bu alanın dışına çıkmaz, sığmıyorsa ölçek küçülür: `safe: kit.safe` ya da kenar payı `margin` (varsayılan 24); `clamp: false` kapatır |
| `in`, `out` | varsayılan `"lift"`: kart bölgeyle birebir üst üste başlar (ölçek 1, eğim ve gölge yok), hafif taşarak öne gelir; çıkışta yerine oturur. `{ fx: "lift", dur, ease, delay }`. Başka giriş/çıkış adı da verilebilir |
| `lift` | kalkışı elle sür: `[[t0, 0], [t1, 1, 0.6, "outBack"]]` (0 = yerinde, 1 = önde) |

- `emph` ve `loop` yalnız kartı oynatır (ör. `emph: [{ fx: "pulse", at }]`); karartma yerinde kalır.
- Kartı kaynak sönmeden yarım saniye önce bitir (`show[1]`), yerine oturduğu görülsün. Kaynak sönerse kart da onunla söner.
- `dim`, focus'tan önce yazılmış her şeyi karartır (tam ekran `photo`'da bütün kareyi). Başlığı ve altyazıyı focus'tan sonra yaz.
- Bölge, kart yerindeyken de kadrajda olmalı: kayan fotoğrafta bölgenin ekrandan çıkmadığı bir `from`/`to` seç (denetim söyler).
- Dönen `disc`'te kart da döner; `depth` verilmiş kaynakta kart kalkarken birkaç piksel oynar. Kamera (`camera`) altında güvenli alan sınırı uygulanmaz.
- Denetim: karttan önce yazılıp kartın altında kalan yazı `örtülü yazı`, tuvalden taşan kart `taşma` olarak yazılır; kartın kendi kaynağını örtmesi sorun sayılmaz.
- Aynı anda tek odak kartı; kart bir vurgudur, sahnenin her yerine koyma.

## Dikkat
- Dikey fotoğrafı yatay `photo` yapma (yüz kesilir): `frame` kullan. Küçük ve grenli görseli tam ekran yapma: `disc` kullan.
- Koyu zeminde başlık `font: "MKDisplay"`, beyaz, `shadow: true`. En küçük içerik yazısı 22 (dikeyde 40).
- Dikeyde üst %12 ve alt %22 boş kalır (uygulama arayüzü). Künyeyi `creditY` ile yukarı al.
- Yön ve açı iddiaları gerçek olsun: ekranda y aşağı büyür; `y = cy − R·sin` saat yönünün tersidir.
- Fotoğraflı video büyür; 9,5 MB aşılırsa motor yeniden kodlar. Yine de sınırın üstünde kalırsa uyarı yazar, `run()` çıktısında `overLimit: true` döner.
- Tuval boyutu video için çift sayı olmalı; `plane` ve `numberline` adımı pozitif olmalı.

- Yalnız bu bilgisayarda bulunan yazı tipine (ör. hiyeroglif) güvenme: başka makinede kutu çıkar. O işaretleri görsel olarak kullan.
- Sayaç ya da başlığın üstünden hareketli parçacık geçirme.
- Hareket anlatıma hizmet eder: aynı anda en çok bir vurgu, sahne başına bir giriş türü. Fotoğrafa `pop`, `spin`, `flip` verme; fotoğraf `fade` ya da geçişle gelir.
- `bloom`, `chroma` ve `dissolve`/`glitch` kare başına süreyi artırır; uzun videoda ölç.

## Önizleme, hız, altyazı (1.5)
- **Önizleme:** `--onizle` sahneyi tarayıcıda sesle oynatan bir sayfa yazar ve açar (`--acma`: yalnız yaz). Zaman çubuğunda cümleler, geçişler, vuruşlar ve efekt anları görünür. Boşluk oynatır, ← → kare kare, ⇧← ⇧→ saniye saniye, ↑ ↓ cümleden cümleye gider, G dikeyde güvenli alanı gösterir. Efekt sesleri önizlemede çalmaz; son karar yine videodadır.
- **Koşut çekim:** `--is 4` videoyu dört sayfayla çeker (iki üç kat hızlı). Uyum 1.3'ün altında `dyn` kullanan sahnede kendiliğinden tek sayfaya düşer.
- **Altyazı dosyası:** `--altyazi` çıktı klasörüne `.srt` yazar (kelime zamanı varsa kısa parçalar, yoksa cümleler). `--kelimeler altyazi.srt` hazır altyazıdan yaklaşık kelime zamanı çıkarır; `caption` görünümleri ve `T.w` onunla çalışır.
- **Anlatıma eşlenen başlık:** `kinetic` öğesinde `sync: true`: her sözcük (ya da `by: "line"` ile satır) anlatımda söylendiği anda gelir. Başlığın sözcükleri anlatımdaki sırayla geçmeli; bulunamayan sözcük sabit adımla gelir. Kelime zamanı gerekir.
- **Sığdırma:** `kinetic` öğesinde `maxHeight` (ve `maxWidth`): yazı o kutuya sığana dek küçülür (`minScale`, varsayılan 0,4). Uzunluğu önceden bilinmeyen başlık ve alıntı için.
- Örnek: `ornek/kisa-video.mjs`.

## Teslim
`--onizle` ile kur → `--denetle` temiz → `--kareler` (her sahneden ve her geçişten) tabakasına bak → düzelt → **son hâlin tabakasına yeniden bak** → video. Videoyu biri baştan sona sesli izler.
