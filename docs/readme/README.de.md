[English](../../README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Português](README.pt-BR.md) | [Français](README.fr.md) | [Italiano](README.it.md) | Deutsch | [Nederlands](README.nl.md) | [Polski](README.pl.md) | [Türkçe](README.tr.md) | [Русский](README.ru.md) | [Українська](README.uk.md) | [Bahasa Indonesia](README.id.md) | [Tiếng Việt](README.vi.md) | [हिन्दी](README.hi.md) | [العربية](README.ar.md) | [فارسی](README.fa.md) | [ไทย](README.th.md)

# photodolly

Aus einem Foto wird eine Kamerafahrt.

![Das Foto eines Platzes mit einer Statue, daraus eine Kreisfahrt um die Statue](../../docs/demo.gif)

**[Öffne photodolly](https://monlex13.github.io/photodolly/)**, wähle ein Foto und eine Kamerabewegung und lade das MP4 oder GIF herunter. Es ist kostenlos, du brauchst kein Konto, und das Foto bleibt auf deinem Gerät.

Das ist kein Zoom auf ein flaches Bild. Die Seite ermittelt, wie weit alles entfernt ist, bewegt eine Kamera durch die Szene und malt aus, was hinter dem Motiv verborgen war. Sie zeichnet nur, was das Foto braucht, und erfindet keine Bewegung: Menschen fangen nicht an zu laufen und Wasser fließt nicht.

## Kamerabewegungen

| Bewegung | Was die Kamera macht | Gut für |
|---|---|---|
| Zufahrt | kommt näher | Porträts, Produkte |
| Rückfahrt | entfernt sich | einen Ort nach und nach zeigen |
| Kreisfahrt | fährt um das Motiv herum | Statuen, Autos, Essen |
| Kranfahrt | fährt nach oben und vorn | Straßen, Landschaften |
| Vertigo-Effekt | kommt näher, während der Bildwinkel größer wird, sodass sich der Hintergrund dehnt | ein einzelnes Motiv vor einem tiefen Hintergrund |
| Crash-Zoom | wartet und rast dann heran | Witze, plötzliche Details |

**MP4** · Der Regler für die Stärke skaliert eine Bewegung von 40% bis 160%. Videos dauern 4 Sekunden bei 30 fps, in 9:16, 1:1, 4:5 oder 16:9.

**GIF** · Mit GIF herunterladen entsteht eine viersekündige Schleife. Die Kamera fährt hin und zurück. Die lange Seite hat 480 Pixel. Nur MP4 braucht WebCodecs.

## Was gut funktioniert

Fotos mit einem klaren Motiv und etwas Abstand dahinter. Haare, Fell, dünne Äste und Glas sind die schwierigen Fälle: Bei großer Stärke können ihre Ränder wie ausgeschnitten aussehen. Verringere dann die Stärke oder nimm die Zufahrt, bei der am wenigsten Verdecktes zum Vorschein kommt.

## Beim ersten Mal

Beim ersten Foto werden zwei Modelle heruntergeladen, je nach Grafikkarte 47 oder 55 MB. Der Browser behält sie, sodass es beim nächsten Besuch sofort losgeht. Auf einem Mac mini dauert ein Foto dann etwa 6 Sekunden, und die Vorschau und die anderen Bewegungen sind sofort da.

**MP4** · Du brauchst einen Browser mit WebGL 2 und WebCodecs, zum Beispiel ein aktuelles Chrome, Edge oder Safari. Getestet ist die Seite in Chrome auf einem Mac. Auf Handys sollte sie funktionieren, das ist aber noch nicht getestet.

## So funktioniert es

1. [Depth Anything V2 Small](https://huggingface.co/onnx-community/depth-anything-v2-small) (Apache-2.0) schätzt die Tiefe jedes Punktes.
2. Das Foto wird in eine vordere Ebene und einen Hintergrund geteilt. [MI-GAN](https://github.com/Picsart-AI-Research/MI-GAN) (MIT) malt den Teil des Hintergrunds aus, den das Motiv verdeckt.
3. WebGL zeichnet beide Ebenen als Relief und bewegt die Kamera.
4. Der Videoencoder des Browsers schreibt das MP4, verpackt wird es von [mp4-muxer](https://github.com/Vanilagy/mp4-muxer) (MIT).

Die Modelle laufen mit [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) direkt in der Seite. Es gibt keinen Server, also wird nichts hochgeladen und es gibt nichts zu bezahlen.

## Selbst betreiben

Jeder Server für statische Dateien reicht:

```sh
git clone https://github.com/monlex13/photodolly
cd photodolly
python3 -m http.server
```

Die Tests startest du mit `node --test`. [CONTRACT.md](../../CONTRACT.md) beschreibt jedes Modul.

## Lizenz

MIT. Die Beispielfotos sind gemeinfrei oder stehen unter CC0, siehe [docs/samples](../../docs/samples/README.md). Gebaut mit Claude.
