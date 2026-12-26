[English](../../README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | 한국어 | [Español](README.es.md) | [Português](README.pt-BR.md) | [Français](README.fr.md) | [Italiano](README.it.md) | [Deutsch](README.de.md) | [Nederlands](README.nl.md) | [Polski](README.pl.md) | [Türkçe](README.tr.md) | [Русский](README.ru.md) | [Українська](README.uk.md) | [Bahasa Indonesia](README.id.md) | [Tiếng Việt](README.vi.md) | [हिन्दी](README.hi.md) | [العربية](README.ar.md) | [فارسی](README.fa.md) | [ไทย](README.th.md)

# photodolly

사진 한 장을 카메라가 움직이는 영상으로 만듭니다.

![동상이 있는 광장 사진이 동상 주위를 도는 영상으로 바뀐 모습](../../docs/demo.gif)

**[photodolly 열기](https://monlex13.github.io/photodolly/)**. 사진과 카메라 움직임을 고른 뒤 MP4 또는 GIF를 내려받으세요. 무료이고 계정이 필요 없으며, 사진은 내 기기에만 남습니다.

평면 사진을 확대하기만 하는 것이 아닙니다. 페이지가 화면 속 모든 것의 거리를 계산하고, 그 공간에서 카메라를 움직이며, 피사체에 가려졌던 부분을 그려 넣습니다. 사진에 필요한 부분만 그리고 없는 움직임을 지어내지 않습니다. 사람이 걸어가거나 물이 흐르지는 않습니다.

## 카메라 움직임

| 이름 | 카메라 동작 | 어울리는 사진 |
|---|---|---|
| 돌리 인 | 가까이 다가갑니다 | 인물, 상품 |
| 돌리 아웃 | 멀어집니다 | 장소 보여주기 |
| 오빗 | 피사체 주위를 돕니다 | 동상, 자동차, 음식 |
| 상승 | 위로 오르며 앞으로 갑니다 | 거리, 풍경 |
| 버티고 | 화각을 넓히며 다가가 배경이 늘어납니다 | 깊은 배경 앞의 피사체 하나 |
| 크래시 줌 | 잠시 멈췄다가 확 다가갑니다 | 웃긴 장면, 갑자기 보여주는 디테일 |

**MP4** · 강도 슬라이더로 움직임의 크기를 40%에서 160%까지 조절합니다. 영상은 4초, 30 fps이며 9:16, 1:1, 4:5, 16:9 중에서 고를 수 있습니다.

**GIF** · GIF는 카메라가 움직였다가 돌아오는 4초짜리 반복 영상입니다. 긴 쪽이 480픽셀입니다. WebCodecs는 MP4에만 필요합니다.

## 잘 나오는 사진

피사체가 뚜렷하고 뒤로 어느 정도 거리가 있는 사진이 좋습니다. 머리카락, 동물의 털, 가는 나뭇가지, 유리는 까다롭습니다. 강도가 높으면 가장자리가 오려 붙인 것처럼 보일 수 있습니다. 강도를 낮추거나, 가려진 부분이 가장 적게 드러나는 돌리 인을 사용하세요.

## 처음 실행할 때

첫 사진을 넣으면 모델 두 개를 내려받습니다. 그래픽 카드에 따라 47 MB 또는 55 MB입니다. 브라우저가 모델을 보관하므로 다음부터는 바로 시작합니다. Mac mini에서는 그 뒤로 사진 한 장에 약 6초가 걸리고, 미리보기와 다른 움직임은 바로 나타납니다.

**MP4** · WebGL 2와 WebCodecs를 지원하는 브라우저가 필요합니다. 최신 Chrome, Edge, Safari 등이 해당합니다. Mac의 Chrome에서 테스트했습니다. 휴대전화에서도 작동할 것으로 보이지만 아직 테스트하지 않았습니다.

## 작동 방식

1. [Depth Anything V2 Small](https://huggingface.co/onnx-community/depth-anything-v2-small)(Apache-2.0)이 모든 지점의 깊이를 추정합니다.
2. 사진을 앞 레이어와 배경으로 나눕니다. 배경에서 피사체에 가려진 부분은 [MI-GAN](https://github.com/Picsart-AI-Research/MI-GAN)(MIT)이 그립니다.
3. WebGL이 두 레이어를 입체감 있는 면으로 그리고 카메라를 움직입니다.
4. 브라우저에 내장된 영상 인코더가 MP4를 만들고, [mp4-muxer](https://github.com/Vanilagy/mp4-muxer)(MIT)가 파일로 묶습니다.

모델은 [ONNX Runtime Web](https://github.com/microsoft/onnxruntime)을 통해 페이지 안에서 실행됩니다. 서버가 없으므로 아무것도 업로드되지 않고, 비용이 드는 것도 없습니다.

## 직접 실행하기

정적 파일 서버라면 무엇이든 됩니다.

```sh
git clone https://github.com/monlex13/photodolly
cd photodolly
python3 -m http.server
```

테스트는 `node --test`로 실행합니다. 각 모듈에 대한 설명은 [CONTRACT.md](../../CONTRACT.md)에 있습니다.

## 라이선스

MIT입니다. 예시 사진은 퍼블릭 도메인 또는 CC0입니다. [docs/samples](../../docs/samples/README.md)를 참고하세요. Claude로 만들었습니다.
