<div align="center">

# Anatomy of Love

**115 dilde "seni seviyorum" yazılarından oluşan, müzikle atan 3B kalp.**

<img src="onizleme.webp" width="342" alt="Farklı dillerdeki sevgi sözlerinden oluşan 3B kalp dönüyor, altında kaynak kodu akıyor">

`JavaScript` · `Three.js` · `WebGL / GLSL` · `Canvas` · `Python`

EKRCTL LABS · [@ekrctl](https://www.instagram.com/ekrctl/)

</div>

## Çalıştır

1. Yeşil **Code** düğmesinden **Download ZIP** ile indirip klasöre çıkarın.
2. `index.html` dosyasını Chrome veya Edge ile açın.
3. **Müzikle başlat** düğmesine basın.

Kurulum ya da internet gerekmez, WebGL yeterlidir.

| Kontrol | Ne yapar |
|---|---|
| Tıklama / boşluk | Duraklatır, devam ettirir |
| Fare tekerleği | Kalbe yaklaşır |
| Sürükleme | Yakınken kadrajı kaydırır |
| `0` | Kadrajı sıfırlar |
| `R` | Baştan başlatır |

## Sahne akışı

| Süre | Ne olur |
|---|---|
| 0–2,8 sn | Farklı dillerdeki ifadeler bir araya gelir |
| 2,8–15,4 sn | Kalp tek bir 360° dönüş yapar |
| 14,8–23,3 sn | Kamera "Seni seviyorum" yazısına yaklaşır |
| 23–30 sn | Harfler dağılıp kapanış mesajını oluşturur |

## Nasıl yapıldı

- **Hazır 3B model yok.** Karıncıklar, kulakçıklar ve damarlar `heart.js` içinde kesitlerden, matematikle üretilir.
- **Yazılar yüzeyin kendisi.** Bütün ifadeler tek bir dokuya yazılıp kalbe sarılır, ışık ve atış GLSL ile hesaplanır.
- **Müziği duyar.** `bands.py`, müziğin bas ve tiz enerjisini saniyede 60 kez ölçer; kalp atışı ve parıltılar bunu izler.
- **Alttaki kod gerçek.** Akan satırlar, o an çalışan işlevlerin kendi kaynağıdır.

| Dosya | İçerik |
|---|---|
| `heart.js` | Kalp, damarlar, parçacıklar, kamera |
| `words.js` | İfadeler |
| `bands.py` → `bands.js` | Müziğin ölçülen enerjisi |
| `Bloom.wav` | Müzik |

Müziği değiştirirseniz aynı klasörde `python bands.py` çalıştırın. Dosya stereo, 44,1 kHz, 16 bit PCM WAV olmalıdır.

## Kaynaklar

- [Three.js](https://threejs.org) r159, MIT. Lisans: `THREE-LICENSE.txt`
- Müzik: `Bloom.wav`, Sound ile bu proje için oluşturuldu.
- Anatomi referansı: Leiden University Medical Center, [Thorax dissection visual manual](https://anatomytool.org/sites/default/files/Thorax%20dissection%20visual%20manual_LUMC%20dept%20Anatomy%20DEFINITIVE%20CC%20version.%20Update%202018-05.pdf#page=89). Kalp stilize bir modeldir, tıbbi kaynak değildir.
