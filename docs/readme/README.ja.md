[English](../../README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | 日本語 | [한국어](README.ko.md) | [Español](README.es.md) | [Português](README.pt-BR.md) | [Français](README.fr.md) | [Italiano](README.it.md) | [Deutsch](README.de.md) | [Nederlands](README.nl.md) | [Polski](README.pl.md) | [Türkçe](README.tr.md) | [Русский](README.ru.md) | [Українська](README.uk.md) | [Bahasa Indonesia](README.id.md) | [Tiếng Việt](README.vi.md) | [हिन्दी](README.hi.md) | [العربية](README.ar.md) | [فارسی](README.fa.md) | [ไทย](README.th.md)

# photodolly

1枚の写真を、カメラワークのある動画にします。

![像のある広場の写真が、像のまわりを回り込む映像になる様子](../../docs/demo.gif)

**[photodolly を開く](https://monlex13.github.io/photodolly/)**。写真とカメラワークを選んで、MP4 または GIFをダウンロードするだけです。無料で、アカウントは不要です。写真が端末の外に出ることはありません。

平らな画像を拡大するだけのものではありません。ページが画面内のすべての距離を推定し、その空間の中でカメラを動かして、被写体に隠れていた部分を描き足します。描くのは写真に必要な部分だけで、動きを勝手に作ることはありません。人が歩き出したり、水が流れたりはしません。

## カメラワーク

| 名前 | カメラの動き | 向いているもの |
|---|---|---|
| ドリーイン | 近づく | 人物、商品 |
| ドリーアウト | 遠ざかる | 場所全体を見せる |
| 回り込み | 被写体のまわりを回る | 像、車、料理 |
| 上昇 | 上がりながら前へ進む | 街並み、風景 |
| めまいショット | 画角を広げながら近づき、背景が引き伸ばされる | 奥行きのある背景の前にある1つの被写体 |
| 急ズーム | 少し止まってから一気に寄る | 笑いを取る場面、細部を急に見せる |

**MP4** · 強さのスライダーで、動きの大きさを40%から160%まで調整できます。動画は4秒、30 fpsで、形は9:16、1:1、4:5、16:9から選べます。

**GIF** · GIF はカメラが往復する4秒間のループです。長辺は480ピクセルです。WebCodecs が必要なのは MP4 のみです。

## きれいに仕上がる写真

被写体がはっきりしていて、後ろに距離がある写真です。髪の毛、動物の毛、細い枝、ガラスは苦手です。強くすると、輪郭が切り抜いたように見えることがあります。強さを下げるか、隠れた部分が最も出にくいドリーインを使ってください。

## 初回の利用

最初の写真を読み込むときに、2つのモデルをダウンロードします。容量はグラフィックカードによって47 MBか55 MBです。モデルはブラウザに保存されるので、次からはすぐに始まります。Mac miniの場合、その後は写真1枚の処理が約6秒で、プレビューやカメラワークの切り替えは一瞬です。

**MP4** · WebGL 2とWebCodecsに対応したブラウザが必要です。最近のChrome、Edge、Safariなどが使えます。動作確認はMacのChromeで行っています。スマートフォンでも動くはずですが、まだ確認していません。

## 仕組み

1. [Depth Anything V2 Small](https://huggingface.co/onnx-community/depth-anything-v2-small)（Apache-2.0）が、各点の奥行きを推定します。
2. 写真を手前の層と背景に分けます。背景のうち被写体に隠れている部分は、[MI-GAN](https://github.com/Picsart-AI-Research/MI-GAN)（MIT）が描きます。
3. WebGLが2つの層を凹凸のある立体として描き、カメラを動かします。
4. ブラウザ内蔵の動画エンコーダーがMP4を書き出し、[mp4-muxer](https://github.com/Vanilagy/mp4-muxer)（MIT）がファイルにまとめます。

モデルは [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) を使ってページ内で動きます。サーバーがないので、何もアップロードされず、料金がかかるものもありません。

## 自分で動かす

静的ファイルを配信できるサーバーなら何でも使えます。

```sh
git clone https://github.com/monlex13/photodolly
cd photodolly
python3 -m http.server
```

テストは `node --test` で実行します。各モジュールの説明は [CONTRACT.md](../../CONTRACT.md) にあります。

## ライセンス

MITです。サンプル写真はパブリックドメインまたはCC0です。詳しくは [docs/samples](../../docs/samples/README.md) をご覧ください。Claudeを使って作りました。
