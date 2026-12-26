[English](../../README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Português](README.pt-BR.md) | [Français](README.fr.md) | Italiano | [Deutsch](README.de.md) | [Nederlands](README.nl.md) | [Polski](README.pl.md) | [Türkçe](README.tr.md) | [Русский](README.ru.md) | [Українська](README.uk.md) | [Bahasa Indonesia](README.id.md) | [Tiếng Việt](README.vi.md) | [हिन्दी](README.hi.md) | [العربية](README.ar.md) | [فارسی](README.fa.md) | [ไทย](README.th.md)

# photodolly

Trasforma una foto in un movimento di camera.

![La foto di una piazza con una statua, trasformata in un'orbita attorno a essa](../../docs/demo.gif)

**[Apri photodolly](https://monlex13.github.io/photodolly/)**, scegli una foto e un movimento e scarica un MP4 o una GIF. È gratis, non serve un account e la foto resta sul tuo dispositivo.

Non è uno zoom su un'immagine piatta. La pagina calcola quanto è lontana ogni cosa, muove una camera dentro la scena e dipinge quello che era nascosto dietro il soggetto. Dipinge solo quello che serve alla foto e non inventa movimenti: le persone non si mettono a camminare e l'acqua non scorre.

## Movimenti

| Movimento | Cosa fa la camera | Adatto a |
|---|---|---|
| Avvicinamento | si avvicina | ritratti, prodotti |
| Allontanamento | si allontana | svelare un luogo |
| Orbita | gira attorno al soggetto | statue, auto, cibo |
| Salita | sale e avanza | strade, paesaggi |
| Vertigo | si avvicina mentre l'obiettivo si allarga, così lo sfondo si dilata | un solo soggetto davanti a uno sfondo profondo |
| Crash zoom | aspetta, poi si lancia in avanti | battute, dettagli improvvisi |

**MP4** · Il cursore dell'intensità regola il movimento dal 40% al 160%. I video durano 4 secondi a 30 fps, in 9:16, 1:1, 4:5 o 16:9.

**GIF** · La GIF dura quattro secondi e si ripete. La fotocamera va avanti e torna al punto di partenza. Il lato lungo è di 480 pixel. Solo il formato MP4 richiede WebCodecs.

## Cosa viene bene

Le foto con un soggetto chiaro e un po' di distanza alle sue spalle. Capelli, pelo, rami sottili e vetro sono i casi difficili: con un'intensità alta i loro bordi possono sembrare ritagliati. Abbassa l'intensità o usa Avvicinamento, il movimento che scopre meno parti nascoste.

## Il primo avvio

Con la prima foto si scaricano due modelli, 47 o 55 MB a seconda della scheda grafica. Il browser li conserva, quindi alla visita successiva si parte subito. Su un Mac mini una foto richiede allora circa 6 secondi, e l'anteprima e gli altri movimenti sono immediati.

**MP4** · Serve un browser con WebGL 2 e WebCodecs, come una versione recente di Chrome, Edge o Safari. È provato in Chrome su un Mac. Dovrebbe funzionare sui telefoni, ma non è ancora stato provato.

## Come funziona

1. [Depth Anything V2 Small](https://huggingface.co/onnx-community/depth-anything-v2-small) (Apache-2.0) stima la profondità di ogni punto.
2. La foto viene divisa in un livello in primo piano e uno sfondo. [MI-GAN](https://github.com/Picsart-AI-Research/MI-GAN) (MIT) dipinge la parte di sfondo coperta dal soggetto.
3. WebGL disegna i due livelli in rilievo e muove la camera.
4. Il codificatore video del browser scrive l'MP4, confezionato da [mp4-muxer](https://github.com/Vanilagy/mp4-muxer) (MIT).

I modelli girano nella pagina con [ONNX Runtime Web](https://github.com/microsoft/onnxruntime). Non c'è un server, quindi non viene caricato nulla e non c'è niente da pagare.

## Eseguirlo in proprio

Va bene qualsiasi server di file statici:

```sh
git clone https://github.com/monlex13/photodolly
cd photodolly
python3 -m http.server
```

Esegui i test con `node --test`. [CONTRACT.md](../../CONTRACT.md) descrive tutti i moduli.

## Licenza

MIT. Le foto di esempio sono di pubblico dominio o CC0, vedi [docs/samples](../../docs/samples/README.md). Realizzato con Claude.
