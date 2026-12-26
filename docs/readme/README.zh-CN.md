[English](../../README.md) | 简体中文 | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Português](README.pt-BR.md) | [Français](README.fr.md) | [Italiano](README.it.md) | [Deutsch](README.de.md) | [Nederlands](README.nl.md) | [Polski](README.pl.md) | [Türkçe](README.tr.md) | [Русский](README.ru.md) | [Українська](README.uk.md) | [Bahasa Indonesia](README.id.md) | [Tiếng Việt](README.vi.md) | [हिन्दी](README.hi.md) | [العربية](README.ar.md) | [فارسی](README.fa.md) | [ไทย](README.th.md)

# photodolly

把一张照片变成运镜视频。

![一张带雕像的广场照片，变成了环绕雕像的镜头](../../docs/demo.gif)

**[打开 photodolly](https://monlex13.github.io/photodolly/)**，选一张照片和一种运镜，然后下载 MP4 或 GIF。免费，不用注册账号，照片只留在你的设备上。

它不是把一张平面图片放大缩小。页面会推算画面里每样东西的远近，让镜头在场景中移动，并补画出原本被主体挡住的部分。它只补画这张照片需要的地方，也不会凭空添加动作：人不会走起来，水也不会流动。

## 运镜

| 运镜 | 镜头怎么动 | 适合 |
|---|---|---|
| 推近 | 向前靠近 | 人像、商品 |
| 拉远 | 向后退开 | 展现环境 |
| 环绕 | 绕着主体转 | 雕像、汽车、美食 |
| 上升 | 一边升高一边向前 | 街景、风景 |
| 希区柯克变焦 | 一边靠近一边扩大视角，背景随之拉伸 | 单个主体，背后纵深很大 |
| 急推 | 先停住，再猛地冲近 | 搞笑片段、突然强调细节 |

**MP4** · 强度滑块可以把运镜幅度调到 40% 至 160%。视频长 4 秒，每秒 30 帧，画幅有 9:16、1:1、4:5 和 16:9。

**GIF** · GIF 为四秒循环，镜头沿选定的路径移动并返回，长边为 480 像素。只有 MP4 需要 WebCodecs。

## 什么照片效果好

主体清楚、背后有一定距离的照片。头发、动物毛发、细树枝和玻璃比较难处理：强度高时，它们的边缘可能像剪下来贴上去的。可以调低强度，或者改用“推近”，它需要补画的地方最少。

## 第一次使用

处理第一张照片时会下载两个模型，根据显卡不同，大小为 47 或 55 MB。浏览器会把它们保存下来，下次打开就能直接用。在 Mac mini 上，之后处理一张照片大约需要 6 秒，预览和切换运镜都是即时的。

**MP4** · 需要支持 WebGL 2 和 WebCodecs 的浏览器，例如较新版本的 Chrome、Edge 或 Safari。目前在 Mac 版 Chrome 上测试过。手机上应该也能用，但还没有测试。

## 工作原理

1. [Depth Anything V2 Small](https://huggingface.co/onnx-community/depth-anything-v2-small)（Apache-2.0）估算每个点的深度。
2. 照片被分成前景层和背景层。[MI-GAN](https://github.com/Picsart-AI-Research/MI-GAN)（MIT）补画背景中被主体挡住的部分。
3. WebGL 把两层画成有起伏的立体面，再移动镜头。
4. 浏览器自带的视频编码器生成 MP4，由 [mp4-muxer](https://github.com/Vanilagy/mp4-muxer)（MIT）封装。

模型通过 [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) 在页面里运行。没有服务器，所以不会上传任何东西，也没有任何需要付费的地方。

## 自己运行

任何静态文件服务器都可以：

```sh
git clone https://github.com/monlex13/photodolly
cd photodolly
python3 -m http.server
```

用 `node --test` 运行测试。[CONTRACT.md](../../CONTRACT.md) 说明了每个模块。

## 许可证

MIT。示例照片属于公有领域或采用 CC0，见 [docs/samples](../../docs/samples/README.md)。使用 Claude 构建。
