# motionkit

Sesli anlatıma oturan, gerçek fotoğraf üstünde hareketli grafik videosu. Sahne zamanın saf fonksiyonudur: her kare SVG olarak yeniden kurulur, Chrome ile çekilir, ffmpeg ile mp4 olur. Görsel ya da video üreten model kullanmaz.

```bash
npm install
node bin/motionkit.mjs ornek/vitrin.mjs --onizle          # tarayıcıda sesli önizleme
node bin/motionkit.mjs ornek/venus-dikey.mjs --denetle
node bin/motionkit.mjs ornek/venus-dikey.mjs --kareler 1,5,9
node bin/motionkit.mjs sahne.mjs --metin anlatim.txt --ses anlatim.mp3 --boyut 1080x1920
```

- **Girdi:** sahne dosyası (`build(T)`), anlatım metni, isteğe bağlı ses ve kelime zamanları. Ses yoksa süreler harf hızından tahmin edilir, video sessiz çıkar.
- **Denetim:** taşan yazı, çakışan yazı, 3 saniyeden uzun boş sahne. Kare tabakasına göz denetimi ayrıca şarttır.
- **Öğeler ve kurallar:** [KILAVUZ.md](KILAVUZ.md).
- **Ses:** efekt sesleri sentezlenir, müzikten ritim çıkarılır, kesimler vuruşa oturur (`sfx`, `music`, `kit.beat`).
- **Odak kartı:** ekran görüntüsünün ya da fotoğrafın anlatılan bölgesi öne çıkar, gerisi kararır (`focus`, `ornek/odak-karti.mjs`).
- **Hareket, geçiş, tema:** `node bin/motionkit.mjs --liste` adları sayar; `ornek/vitrin.mjs` bir kısmını bir arada gösterir (`--tema neon` gibi bir temayla yeniden dene).
- **Anlatımsız video:** metin vermeden `--sure 12` (ya da sahnede `narration = { duration: 12 }`); müzikli jenerik, alıntı kartı.
- **Önizleme ve hız:** `--onizle` sesli, sürüklenebilir önizleme sayfası; `--is 4` koşut çekim; `--altyazi` `.srt` çıktısı.
- **Test:** `npm test`: temel denetimler ve görsel regresyon (örnek sahnelerin SVG özeti `test/altin.json` ile karşılaştırılır). Çizimi bilerek değiştirdiysen `MK_ALTIN=yaz npm test`. Kayıt, alındığı makinenin yazı tiplerine bağlıdır.

## Kullanan projeler

Motor bu depoda geliştirilir, projelere kopyalanır; kopya elle değiştirilmez.

| Proje | Kopya | Bağdaştırıcı |
| --- | --- | --- |
| bilgi-atlasi | `services/content-platform/scripts/lesson-video/motionkit/engine` | `render.mjs`, `timing.mjs` |
| studio-desk | `engine/motionkit` | `engine/motion.mjs` |

```bash
node bin/esitle.mjs <hedef klasör>            # kopyala
node bin/esitle.mjs <hedef klasör> --denetle  # kopya güncel mi, elle değişmiş mi
```

## Değişiklik kuralı

1. Değişiklik burada yapılır, `package.json` sürümü artar, DEGISIKLIK.md'ye yazılır.
2. Var olan öğelerin çizimi değişmez (bilgi-atlasi'nda 900'den fazla sahne bu motora bağlı). Yeni görünüm yeni öğe ya da yeni stil numarasıdır.
3. Eşitlemeden önce projenin eski sahnelerinden örnek kareler bayt bayt karşılaştırılır.

Lisanslar: Phosphor simgeleri MIT; Fraunces, Kalam, Anton, Space Grotesk, JetBrains Mono ve Inter OFL. Sistem yazı tipi (SF) yalnız macOS'ta, dosyası dağıtılmadan kullanılır; yoksa system-ui'ye düşer.
