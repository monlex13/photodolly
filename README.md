English | [简体中文](docs/readme/README.zh-CN.md) | [繁體中文](docs/readme/README.zh-TW.md) | [日本語](docs/readme/README.ja.md) | [한국어](docs/readme/README.ko.md) | [Español](docs/readme/README.es.md) | [Português](docs/readme/README.pt-BR.md) | [Français](docs/readme/README.fr.md) | [Italiano](docs/readme/README.it.md) | [Deutsch](docs/readme/README.de.md) | [Nederlands](docs/readme/README.nl.md) | [Polski](docs/readme/README.pl.md) | [Türkçe](docs/readme/README.tr.md) | [Русский](docs/readme/README.ru.md) | [Українська](docs/readme/README.uk.md) | [Bahasa Indonesia](docs/readme/README.id.md) | [Tiếng Việt](docs/readme/README.vi.md) | [हिन्दी](docs/readme/README.hi.md) | [العربية](docs/readme/README.ar.md) | [فارسی](docs/readme/README.fa.md) | [ไทย](docs/readme/README.th.md)

# photodolly

Turn one photo into a camera move.

![A photo of a square with a statue, turned into an orbit around it](docs/demo.gif)

**[Open photodolly](https://monlex13.github.io/photodolly/)**, choose a photo and a move, and download an MP4 video or a looping GIF. It is free, there is no account, and the photo stays on your device.

This is not a zoom on a flat picture. The page works out how far away everything is, moves a camera through the scene, and paints what was hidden behind the subject. It draws only what the photo needs and doesn't invent motion: people don't start walking and water doesn't flow.

## Moves

| Move | What the camera does | Good for |
|---|---|---|
| Push in | comes closer | portraits, products |
| Pull out | moves away | revealing a place |
| Orbit | goes around the subject | statues, cars, food |
| Rise | goes up and forward | streets, landscapes |
| Vertigo | comes closer while the lens widens, so the background stretches | one subject in front of a deep background |
| Crash zoom | waits, then rushes in | jokes, sudden details |

Set the strength from 40% to 160% and choose 9:16, 1:1, 4:5 or 16:9.

**MP4** · Download four seconds of video at 30 frames per second.

**GIF** · Choose Download GIF for a four-second loop. The camera follows your move and returns to the start. The long side is 480 pixels.

## What works well

Photos with a clear subject and some distance behind it. Hair, fur, thin branches and glass are the hard cases: at high strength their edges can look cut out. Turn the strength down or use Push in, which hides the least.

## First run

The first photo downloads two models, 47 or 55 MB depending on your graphics card. The browser keeps them, so the next visit starts at once. On a Mac mini a photo then takes about 6 seconds, and the preview and other moves are instant.

Both formats need WebGL 2. MP4 also needs WebCodecs. Use a recent version of Chrome, Edge or Safari. It is tested in Chrome on a Mac. It should work on phones, but that isn't tested yet.

## How it works

1. [Depth Anything V2 Small](https://huggingface.co/onnx-community/depth-anything-v2-small) (Apache-2.0) estimates the depth of every point.
2. The photo is split into a front layer and a background. [MI-GAN](https://github.com/Picsart-AI-Research/MI-GAN) (MIT) paints the part of the background that the subject covers.
3. WebGL draws both layers as relief and moves the camera.
4. The browser's own video encoder writes the MP4, packed by [mp4-muxer](https://github.com/Vanilagy/mp4-muxer) (MIT).

The models run in the page with [ONNX Runtime Web](https://github.com/microsoft/onnxruntime). There is no server, so nothing is uploaded and there is nothing to pay for.

## Run it yourself

Any static file server will do:

```sh
git clone https://github.com/monlex13/photodolly
cd photodolly
python3 -m http.server
```

Run the tests with `node --test`. [CONTRACT.md](CONTRACT.md) describes every module.

## License

MIT. The sample photos are public domain or CC0, see [docs/samples](docs/samples/README.md). Built with Claude.
