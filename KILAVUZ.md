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
export const narration = { text, audio, words }; // isteğe bağlı; CLI ile de verilir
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

## Dikkat
- Dikey fotoğrafı yatay `photo` yapma (yüz kesilir): `frame` kullan. Küçük ve grenli görseli tam ekran yapma: `disc` kullan.
- Koyu zeminde başlık `font: "MKDisplay"`, beyaz, `shadow: true`. En küçük içerik yazısı 22 (dikeyde 40).
- Dikeyde üst %12 ve alt %22 boş kalır (uygulama arayüzü). Künyeyi `creditY` ile yukarı al.
- Yön ve açı iddiaları gerçek olsun: ekranda y aşağı büyür; `y = cy − R·sin` saat yönünün tersidir.
- Fotoğraflı video büyür; 9,5 MB aşılırsa motor yeniden kodlar.

- Yalnız bu bilgisayarda bulunan yazı tipine (ör. hiyeroglif) güvenme: başka makinede kutu çıkar. O işaretleri görsel olarak kullan.
- Sayaç ya da başlığın üstünden hareketli parçacık geçirme.

## Teslim
`--denetle` temiz → `--kareler` (her sahneden ve her geçişten) tabakasına bak → düzelt → **son hâlin tabakasına yeniden bak** → video. Videoyu biri baştan sona sesli izler.
