# Tile & Style

İskandinav ve botanik estetiğine sahip (krem, meşe, adaçayı ve pişmiş toprak tonları), 3D-lite izometrik oda dekorasyonlu mobil eşleştirme (Match-3) oyunu.

## Oyun Modları ve İzolasyon

* **Normal Mod:** 100 bölümlük ilerleme, yıldız hedefleri, mobilya/sandık keşfi ve oda dekorasyonu.
* **Zamana Karşı Mod:** Süreli oynanış ve bonus sandık odağı; Normal modun mobilya ve oda ilerlemesinden tamamen ayrı tutulur.
* **Sonsuz Mod:** Süre ve hamle sınırı olmadan rekor kırmaya yönelik mod; `localStorage` üzerinde en yüksek skor (`endlessBestScore`) saklanır ve mobilya/dekor ilerlemesine dokunmaz.

## Öne Çıkan Özellikler

* **3D-Lite İzometrik Odalar:** Pivot tabanlı hizalama, yerleşim animasyonları ve kilitli/açık durum ayrımı.
* **Merkezi Hareket Sistemi (`src/game/motion.ts`):** GPU odaklı geçişler (`transform`, `opacity`), kayan alt gezinme çubuğu ve `prefers-reduced-motion` desteği.
* **Dengeli Dükkan & Ekonomi (`src/game/economy.ts`):** Karıştır, Çekiç, +5 Hamle / +10 sn ve Fırça güçlendiricileri için bölüm kilitleri, başlangıç stokları ve jeton maliyetleri.
* **TR / EN Yerelleştirme:** Türkçe ve İngilizce arayüz desteği (`Açık/Kapalı`, `Müzik` dahil).
* **Döngülü Ambiyans Müziği (`src/game/audio.ts`):** WebAudio tabanlı, kullanıcı etkileşimiyle açılan ve sekme/arka plan geçişlerinde duraklayan sakin döngü.
* **Mobil Uyumluluk:** `dvh` tabanlı yerleşim ve `safe-area-inset` boşluk desteği.

## Geliştirme ve Doğrulama

```bash
npm install
npx --yes tsx --test src/game/matchEngine.test.ts src/game/motion.test.ts src/game/isoLayout.test.ts
npx tsc --noEmit
npm run lint
npm run build
