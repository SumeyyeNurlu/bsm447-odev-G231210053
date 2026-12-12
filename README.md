<p align="center">
  <img src="assets/icon.png" width="120" alt="Uzay Bülteni simgesi" />
</p>

<h1 align="center">Uzay Bülteni</h1>

<p align="center">BSM447 Mobil Uygulama Geliştirme · Dönem Ödevi</p>

## Ödev bilgileri

| | |
|---|---|
| **Öğrenci No** | G231210053 |
| **Konu ve varyant** | K09 Uzay Haberleri · Varyant **a**: Haberler |
| **Ek kural** | 1 · Aşağı çekince yenileme (pull-to-refresh) |
| **Kalıcı veri yöntemi** | AsyncStorage (`@react-native-async-storage/async-storage`) |
| **API** | `https://api.spaceflightnewsapi.net/v4/articles/?limit=30` |
| **APK** | [Uzay Bülteni APK'sını indir](https://expo.dev/artifacts/eas/TIeHTlXiUUYKac73v6mRfq4eLZ2trSU10IOmUux4Axc.apk) |
| **Ekran kaydı (≤ 1 dk)** | [tanitim.mp4 (44 sn)](https://github.com/SumeyyeNurlu/bsm447-odev-G231210053/blob/main/docs/tanitim.mp4) |

## Ekran görüntüleri

| Liste | Detay | Kaydedilenler |
|---|---|---|
| <img src="docs/screenshots/1-liste.png" width="240" /> | <img src="docs/screenshots/2-detay.png" width="240" /> | <img src="docs/screenshots/3-kaydedilenler.png" width="240" /> |

## Özellikler

**Liste (Haberler)**
- Haberler `fetch` ile çalışma anında API'den çekilir (`useEffect`). Yüklenirken ve hata olduğunda ayrı ekran gösterilir, hata ekranında "Tekrar dene" butonu vardır.
- `FlatList`, `keyExtractor` olarak haberin `id` değerini kullanır.
- Her kartta başlık, görsel (`image_url`), kaynak (`news_site`) ve "3 saat önce / 2 gün önce" biçiminde zaman bilgisi yer alır.
- Arama kutusu (`TextInput`) başlıkta büyük/küçük harf duyarsız arama yapar.
- Listenin üstündeki kaynak çipleri (`news_site`) ile filtreleme yapılabilir.
- **Ek kural:** Liste aşağı çekilince veriler yeniden çekilir. Yenileme sürerken dönen gezegen animasyonu (`PlanetLoader`) gösterilir.

**Detay**
- Haber, `route.params` ile gelir (global değişken kullanılmaz).
- Özet (`summary`), yayın tarihi (`published_at`) ve "Haberi aç" butonu bulunur. Buton, haberi `Linking.openURL(url)` ile tarayıcıda açar.
- Kaydet / Kaydedilenlerden çıkar butonu vardır.

**Kaydedilenler**
- Kaydedilen haberler `SavedContext` üzerinden yönetilir ve AsyncStorage'a (`kaydedilen_haberler` anahtarı) yazılır.
- Uygulama kapatılıp açıldığında kayıtlar korunur.

**Görsel dokunuşlar:** yıldız alanı arka planı, kayan yıldız, yaprak biçimli kartlar, yörünge afişi, parallax detay görseli, kaydetme patlama efekti, yukarı çıkan roket butonu ve titreşim geri bildirimi (`expo-haptics`).

## Gezinme yapısı

```
Stack
├── Tabs (Bottom Tab)
│   ├── Haberler      → NewsListScreen
│   └── Kaydedilenler → SavedScreen
└── Detail            → DetailScreen  (route.params.article)
```

## Proje yapısı

```
App.js                     Gezinme (Stack + Bottom Tab) ve tema
src/theme.js               Renkler ve degradeler
src/context/SavedContext.js  Kaydedilenler durumu + AsyncStorage
src/screens/               NewsListScreen, DetailScreen, SavedScreen
src/components/            NewsCard, PlanetLoader, Starfield, OrbitBanner, RocketTopButton
src/utils/time.js          "x saat önce" ve tarih biçimlendirme
```

## Kullanılan teknolojiler

Expo SDK 58 · React Native · React Navigation 7 (native-stack, bottom-tabs) · AsyncStorage · expo-linear-gradient · expo-haptics · @expo/vector-icons

## Çalıştırma

```bash
npm install
npx expo start
```

Expo Go ile QR kodu okutarak telefonda açılabilir.

APK üretmek için:

```bash
npx eas-cli@latest build -p android --profile preview
```
