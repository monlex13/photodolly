[English](../../README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Português](README.pt-BR.md) | [Français](README.fr.md) | [Italiano](README.it.md) | [Deutsch](README.de.md) | [Nederlands](README.nl.md) | [Polski](README.pl.md) | Türkçe | [Русский](README.ru.md) | [Українська](README.uk.md) | [Bahasa Indonesia](README.id.md) | [Tiếng Việt](README.vi.md) | [हिन्दी](README.hi.md) | [العربية](README.ar.md) | [فارسی](README.fa.md) | [ไทย](README.th.md)

# photodolly

Tek bir fotoğrafı kamera hareketine dönüştürün.

![Heykelli bir meydan fotoğrafı, heykelin çevresinde dönen bir çekime dönüşmüş](../../docs/demo.gif)

**[photodolly'yi açın](https://monlex13.github.io/photodolly/)**, bir fotoğraf ve bir hareket seçin, MP4 veya GIF'ü indirin. Ücretsizdir, hesap gerekmez ve fotoğraf cihazınızda kalır.

Bu, düz bir resme yapılan bir zoom değildir. Sayfa her şeyin ne kadar uzakta olduğunu hesaplar, sahnenin içinde bir kamera gezdirir ve konunun arkasında gizli kalan yerleri boyar. Yalnızca fotoğrafın gerektirdiğini çizer ve hareket uydurmaz: insanlar yürümeye başlamaz, su akmaz.

## Hareketler

| Hareket | Kamera ne yapar | Neye uygun |
|---|---|---|
| Yaklaşma | yakınlaşır | portreler, ürünler |
| Uzaklaşma | geriye gider | bir mekânı ortaya çıkarmak |
| Yörünge | konunun çevresinde döner | heykeller, arabalar, yemekler |
| Yükselme | yukarı ve ileri gider | sokaklar, manzaralar |
| Vertigo efekti | mercek genişlerken yakınlaşır, böylece arka plan esner | derin bir arka planın önündeki tek bir konu |
| Ani zoom | bekler, sonra hızla yaklaşır | şakalar, birden beliren ayrıntılar |

**MP4** · Güç kaydırıcısı bir hareketi %40 ile %160 arasında ölçekler. Videolar 30 fps hızında 4 saniyedir ve 9:16, 1:1, 4:5 veya 16:9 biçimindedir.

**GIF** · GIF dört saniyelik bir döngüdür. Kamera hareketi tamamlayıp geri döner. Uzun kenar 480 pikseldir. Yalnızca MP4 için WebCodecs gerekir.

## Neler iyi sonuç verir

Konusu belli olan ve konunun arkasında biraz mesafe bulunan fotoğraflar. Saç, tüy, ince dallar ve cam zor durumlardır: yüksek güçte kenarları kesilip yapıştırılmış gibi görünebilir. Gücü azaltın ya da gizli yerleri en az açığa çıkaran Yaklaşma hareketini kullanın.

## İlk kullanım

İlk fotoğrafta iki model indirilir; boyutu ekran kartınıza göre 47 veya 55 MB'tır. Tarayıcı bunları saklar, böylece bir sonraki ziyaretinizde hemen başlarsınız. Bundan sonra bir Mac mini'de bir fotoğraf yaklaşık 6 saniye sürer, önizleme ve diğer hareketler ise anında gelir.

**MP4** · WebGL 2 ve WebCodecs destekleyen bir tarayıcı gerekir, örneğin güncel bir Chrome, Edge veya Safari. Mac üzerinde Chrome'da test edilmiştir. Telefonlarda da çalışması beklenir, ancak henüz test edilmemiştir.

## Nasıl çalışır

1. [Depth Anything V2 Small](https://huggingface.co/onnx-community/depth-anything-v2-small) (Apache-2.0) her noktanın derinliğini tahmin eder.
2. Fotoğraf bir ön katmana ve bir arka plana ayrılır. [MI-GAN](https://github.com/Picsart-AI-Research/MI-GAN) (MIT) arka planın konunun örttüğü kısmını boyar.
3. WebGL iki katmanı da kabartma olarak çizer ve kamerayı hareket ettirir.
4. Tarayıcının kendi video kodlayıcısı MP4'ü yazar, paketlemeyi [mp4-muxer](https://github.com/Vanilagy/mp4-muxer) (MIT) yapar.

Modeller sayfanın içinde [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) ile çalışır. Sunucu yoktur, bu yüzden hiçbir şey yüklenmez ve ödenecek bir şey de olmaz.

## Kendiniz çalıştırın

Herhangi bir statik dosya sunucusu yeterlidir:

```sh
git clone https://github.com/monlex13/photodolly
cd photodolly
python3 -m http.server
```

Testleri `node --test` ile çalıştırın. [CONTRACT.md](../../CONTRACT.md) her modülü anlatır.

## Lisans

MIT. Örnek fotoğraflar kamu malıdır veya CC0 lisanslıdır, bkz. [docs/samples](../../docs/samples/README.md). Claude ile yapıldı.
