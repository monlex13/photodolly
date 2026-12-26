[English](../../README.md) | [简体中文](README.zh-CN.md) | 繁體中文 | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Português](README.pt-BR.md) | [Français](README.fr.md) | [Italiano](README.it.md) | [Deutsch](README.de.md) | [Nederlands](README.nl.md) | [Polski](README.pl.md) | [Türkçe](README.tr.md) | [Русский](README.ru.md) | [Українська](README.uk.md) | [Bahasa Indonesia](README.id.md) | [Tiếng Việt](README.vi.md) | [हिन्दी](README.hi.md) | [العربية](README.ar.md) | [فارسی](README.fa.md) | [ไทย](README.th.md)

# photodolly

把一張照片變成運鏡影片。

![一張有雕像的廣場照片，變成環繞雕像的鏡頭](../../docs/demo.gif)

**[開啟 photodolly](https://monlex13.github.io/photodolly/)**，選一張照片和一種運鏡，然後下載 MP4 或 GIF。免費，不用註冊帳號，照片只會留在你的裝置上。

它不是把一張平面圖片放大縮小。網頁會推算畫面裡每樣東西的遠近，讓鏡頭在場景中移動，並補畫出原本被主體擋住的部分。它只補畫這張照片需要的地方，也不會憑空加上動作：人不會走起來，水也不會流動。

## 運鏡

| 運鏡 | 鏡頭怎麼動 | 適合 |
|---|---|---|
| 推近 | 往前靠近 | 人像、商品 |
| 拉遠 | 往後退開 | 帶出場景 |
| 環繞 | 繞著主體轉 | 雕像、汽車、美食 |
| 上升 | 一邊升高一邊往前 | 街景、風景 |
| 希區考克變焦 | 一邊靠近一邊放寬視角，背景跟著拉伸 | 單一主體，背後景深很遠 |
| 急推 | 先停住，再猛然衝近 | 搞笑片段、突然帶出細節 |

**MP4** · 強度滑桿可以把運鏡幅度調整為 40% 到 160%。影片長 4 秒，每秒 30 格，畫面比例有 9:16、1:1、4:5 和 16:9。

**GIF** · GIF 為四秒循環，鏡頭沿選定的路徑移動並返回，長邊為 480 像素。只有 MP4 需要 WebCodecs。

## 哪種照片效果好

主體清楚、背後有一段距離的照片。頭髮、動物毛、細樹枝和玻璃比較難處理：強度高時，邊緣可能看起來像剪貼上去的。可以調低強度，或改用「推近」，它需要補畫的地方最少。

## 第一次使用

處理第一張照片時會下載兩個模型，依顯示卡不同，大小為 47 或 55 MB。瀏覽器會把模型存起來，下次開啟就能直接使用。在 Mac mini 上，之後處理一張照片大約要 6 秒，預覽和切換運鏡都是即時的。

**MP4** · 需要支援 WebGL 2 和 WebCodecs 的瀏覽器，例如較新版的 Chrome、Edge 或 Safari。目前在 Mac 版 Chrome 上測試過。手機上應該也能用，但還沒測試。

## 運作方式

1. [Depth Anything V2 Small](https://huggingface.co/onnx-community/depth-anything-v2-small)（Apache-2.0）估算每個點的深度。
2. 照片會分成前景層和背景層。[MI-GAN](https://github.com/Picsart-AI-Research/MI-GAN)（MIT）補畫背景中被主體擋住的部分。
3. WebGL 把兩層畫成有高低起伏的立體面，再移動鏡頭。
4. 瀏覽器內建的影片編碼器產生 MP4，由 [mp4-muxer](https://github.com/Vanilagy/mp4-muxer)（MIT）封裝。

模型透過 [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) 直接在網頁裡執行。沒有伺服器，所以不會上傳任何東西，也沒有任何需要付費的地方。

## 自己架設

任何靜態檔案伺服器都可以：

```sh
git clone https://github.com/monlex13/photodolly
cd photodolly
python3 -m http.server
```

用 `node --test` 執行測試。[CONTRACT.md](../../CONTRACT.md) 說明每個模組。

## 授權

MIT。範例照片屬於公眾領域或採用 CC0，請見 [docs/samples](../../docs/samples/README.md)。使用 Claude 打造。
