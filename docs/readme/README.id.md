[English](../../README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Português](README.pt-BR.md) | [Français](README.fr.md) | [Italiano](README.it.md) | [Deutsch](README.de.md) | [Nederlands](README.nl.md) | [Polski](README.pl.md) | [Türkçe](README.tr.md) | [Русский](README.ru.md) | [Українська](README.uk.md) | Bahasa Indonesia | [Tiếng Việt](README.vi.md) | [हिन्दी](README.hi.md) | [العربية](README.ar.md) | [فارسی](README.fa.md) | [ไทย](README.th.md)

# photodolly

Ubah satu foto jadi video dengan gerakan kamera.

![Foto alun-alun dengan patung, diubah menjadi gerakan orbit mengelilinginya](../../docs/demo.gif)

**[Buka photodolly](https://monlex13.github.io/photodolly/)**, pilih foto dan gerakan kamera, lalu unduh MP4 atau GIF-nya. Gratis, tanpa akun, dan foto tetap di perangkat Anda.

Ini bukan sekadar zoom pada gambar datar. Halaman ini memperkirakan jarak semua yang ada di foto, menggerakkan kamera di dalam adegan, lalu melukis bagian yang tadinya tertutup objek utama. Yang dilukis hanya bagian yang diperlukan foto itu, dan tidak ada gerakan yang dikarang: orang tidak mendadak berjalan dan air tidak mengalir.

## Gerakan kamera

| Gerakan | Yang dilakukan kamera | Cocok untuk |
|---|---|---|
| Dolly in | mendekat | potret, produk |
| Dolly out | menjauh | memperlihatkan suatu tempat |
| Orbit | mengitari objek utama | patung, mobil, makanan |
| Crane up | naik dan maju | jalan, pemandangan |
| Dolly zoom | mendekat sambil sudut lensa melebar, sehingga latar belakang tampak meregang | satu objek dengan latar belakang yang jauh |
| Crash zoom | diam sebentar, lalu melesat mendekat | lelucon, detail yang muncul tiba-tiba |

**MP4** · Penggeser kekuatan mengatur besar gerakan dari 40% sampai 160%. Video berdurasi 4 detik pada 30 fps, dalam rasio 9:16, 1:1, 4:5, atau 16:9.

**GIF** · GIF berulang setiap empat detik. Kamera bergerak lalu kembali. Sisi panjangnya 480 piksel. Hanya MP4 yang memerlukan WebCodecs.

## Foto yang hasilnya bagus

Foto dengan objek utama yang jelas dan ada jarak di belakangnya. Rambut, bulu, ranting tipis, dan kaca adalah yang paling sulit: pada kekuatan tinggi, tepinya bisa terlihat seperti guntingan. Turunkan kekuatannya atau pakai Dolly in, yang paling sedikit membuka bagian tersembunyi.

## Pertama kali dipakai

Foto pertama akan mengunduh dua model, 47 atau 55 MB tergantung kartu grafis Anda. Browser menyimpannya, jadi pada kunjungan berikutnya bisa langsung mulai. Di Mac mini, satu foto lalu butuh sekitar 6 detik, sedangkan pratinjau dan gerakan lain langsung tampil.

**MP4** · Anda perlu browser yang mendukung WebGL 2 dan WebCodecs, misalnya Chrome, Edge, atau Safari versi baru. Sudah diuji di Chrome pada Mac. Seharusnya juga jalan di ponsel, tetapi belum diuji.

## Cara kerjanya

1. [Depth Anything V2 Small](https://huggingface.co/onnx-community/depth-anything-v2-small) (Apache-2.0) memperkirakan kedalaman setiap titik.
2. Foto dipisah menjadi lapisan depan dan latar belakang. [MI-GAN](https://github.com/Picsart-AI-Research/MI-GAN) (MIT) melukis bagian latar belakang yang tertutup objek utama.
3. WebGL menggambar kedua lapisan sebagai relief dan menggerakkan kamera.
4. Encoder video bawaan browser menulis MP4, yang dikemas oleh [mp4-muxer](https://github.com/Vanilagy/mp4-muxer) (MIT).

Model berjalan di dalam halaman dengan [ONNX Runtime Web](https://github.com/microsoft/onnxruntime). Tidak ada server, jadi tidak ada yang diunggah dan tidak ada yang perlu dibayar.

## Jalankan sendiri

Server file statis apa pun bisa dipakai:

```sh
git clone https://github.com/monlex13/photodolly
cd photodolly
python3 -m http.server
```

Jalankan tes dengan `node --test`. [CONTRACT.md](../../CONTRACT.md) menjelaskan setiap modul.

## Lisensi

MIT. Foto contoh berstatus domain publik atau CC0, lihat [docs/samples](../../docs/samples/README.md). Dibuat dengan Claude.
