[English](../../README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Português](README.pt-BR.md) | [Français](README.fr.md) | [Italiano](README.it.md) | [Deutsch](README.de.md) | Nederlands | [Polski](README.pl.md) | [Türkçe](README.tr.md) | [Русский](README.ru.md) | [Українська](README.uk.md) | [Bahasa Indonesia](README.id.md) | [Tiếng Việt](README.vi.md) | [हिन्दी](README.hi.md) | [العربية](README.ar.md) | [فارسی](README.fa.md) | [ไทย](README.th.md)

# photodolly

Maak van één foto een camerabeweging.

![Een foto van een plein met een standbeeld, veranderd in een rondgang om het beeld](../../docs/demo.gif)

**[Open photodolly](https://monlex13.github.io/photodolly/)**, kies een foto en een beweging en download de MP4 of GIF. Het is gratis, je hebt geen account nodig en de foto blijft op je apparaat.

Dit is niet inzoomen op een plat plaatje. De pagina berekent hoe ver alles weg is, beweegt een camera door de scène en schildert wat achter het onderwerp verborgen zat. Ze tekent alleen wat de foto nodig heeft en verzint geen beweging: mensen gaan niet lopen en water stroomt niet.

## Bewegingen

| Beweging | Wat de camera doet | Goed voor |
|---|---|---|
| Push-in | komt dichterbij | portretten, producten |
| Pull-out | gaat naar achteren | een plek onthullen |
| Orbit | draait om het onderwerp heen | standbeelden, auto's, eten |
| Kraanshot | gaat omhoog en naar voren | straten, landschappen |
| Vertigo-effect | komt dichterbij terwijl de lens wijder wordt, zodat de achtergrond uitrekt | één onderwerp voor een diepe achtergrond |
| Crashzoom | wacht en schiet dan naar voren | grappen, onverwachte details |

**MP4** · Met de schuifregelaar voor sterkte stel je een beweging in van 40% tot 160%. Video's duren 4 seconden op 30 fps, in 9:16, 1:1, 4:5 of 16:9.

**GIF** · De GIF duurt vier seconden en blijft herhalen. De camera beweegt heen en terug. De lange zijde is 480 pixels. Alleen MP4 vereist WebCodecs.

## Wat goed werkt

Foto's met een duidelijk onderwerp en wat afstand erachter. Haar, vacht, dunne takken en glas zijn lastig: bij een hoge sterkte kunnen de randen eruitzien als uitgeknipt. Zet de sterkte lager of gebruik Push-in, waarbij het minst van het verborgen deel in beeld komt.

## De eerste keer

Bij de eerste foto worden twee modellen gedownload, 47 of 55 MB, afhankelijk van je videokaart. De browser bewaart ze, dus bij je volgende bezoek kun je meteen beginnen. Op een Mac mini duurt een foto dan ongeveer 6 seconden, en het voorbeeld en de andere bewegingen zijn er direct.

**MP4** · Je hebt een browser met WebGL 2 en WebCodecs nodig, zoals een recente Chrome, Edge of Safari. Het is getest in Chrome op een Mac. Op telefoons zou het moeten werken, maar dat is nog niet getest.

## Hoe het werkt

1. [Depth Anything V2 Small](https://huggingface.co/onnx-community/depth-anything-v2-small) (Apache-2.0) schat de diepte van elk punt.
2. De foto wordt gesplitst in een voorste laag en een achtergrond. [MI-GAN](https://github.com/Picsart-AI-Research/MI-GAN) (MIT) schildert het deel van de achtergrond dat achter het onderwerp zit.
3. WebGL tekent beide lagen als reliëf en beweegt de camera.
4. De videoencoder van de browser schrijft de MP4, die wordt ingepakt door [mp4-muxer](https://github.com/Vanilagy/mp4-muxer) (MIT).

De modellen draaien in de pagina met [ONNX Runtime Web](https://github.com/microsoft/onnxruntime). Er is geen server, dus er wordt niets geüpload en er valt niets te betalen.

## Zelf draaien

Elke server voor statische bestanden is goed:

```sh
git clone https://github.com/monlex13/photodolly
cd photodolly
python3 -m http.server
```

Voer de tests uit met `node --test`. [CONTRACT.md](../../CONTRACT.md) beschrijft elke module.

## Licentie

MIT. De voorbeeldfoto's zijn publiek domein of CC0, zie [docs/samples](../../docs/samples/README.md). Gebouwd met Claude.
