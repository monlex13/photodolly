[English](../../README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | Español | [Português](README.pt-BR.md) | [Français](README.fr.md) | [Italiano](README.it.md) | [Deutsch](README.de.md) | [Nederlands](README.nl.md) | [Polski](README.pl.md) | [Türkçe](README.tr.md) | [Русский](README.ru.md) | [Українська](README.uk.md) | [Bahasa Indonesia](README.id.md) | [Tiếng Việt](README.vi.md) | [हिन्दी](README.hi.md) | [العربية](README.ar.md) | [فارسی](README.fa.md) | [ไทย](README.th.md)

# photodolly

Convierte una foto en un movimiento de cámara.

![La foto de una plaza con una estatua, convertida en una órbita a su alrededor](../../docs/demo.gif)

**[Abre photodolly](https://monlex13.github.io/photodolly/)**, elige una foto y un movimiento, y descarga el MP4 o GIF. Es gratis, no hace falta cuenta y la foto no sale de tu dispositivo.

No es un zoom sobre una imagen plana. La página calcula a qué distancia está cada cosa, mueve una cámara por la escena y pinta lo que el sujeto tapaba. Solo pinta lo que la foto necesita y no inventa movimiento: la gente no echa a andar y el agua no fluye.

## Movimientos

| Movimiento | Qué hace la cámara | Va bien para |
|---|---|---|
| Acercamiento | se acerca | retratos, productos |
| Alejamiento | se aleja | descubrir un lugar |
| Órbita | rodea al sujeto | estatuas, coches, comida |
| Ascenso | sube y avanza | calles, paisajes |
| Efecto vértigo | se acerca mientras el objetivo se abre, de modo que el fondo se estira | un solo sujeto delante de un fondo profundo |
| Zoom brusco | espera y luego se lanza hacia delante | bromas, detalles repentinos |

**MP4** · El control de intensidad ajusta el movimiento del 40% al 160%. Los videos duran 4 segundos a 30 fps, en 9:16, 1:1, 4:5 o 16:9.

**GIF** · El GIF dura cuatro segundos y se repite. La cámara recorre el trayecto de ida y vuelta. El lado largo mide 480 píxeles. Solo el MP4 requiere WebCodecs.

## Qué fotos funcionan bien

Las que tienen un sujeto claro y cierta distancia por detrás. El pelo, el pelaje de los animales, las ramas finas y el cristal son los casos difíciles: con mucha intensidad, sus bordes pueden parecer recortados. Baja la intensidad o usa Acercamiento, que es el movimiento que menos tiene que rellenar.

## La primera vez

Con la primera foto se descargan dos modelos, de 47 o 55 MB según tu tarjeta gráfica. El navegador los guarda, así que la siguiente visita empieza enseguida. En un Mac mini, cada foto tarda entonces unos 6 segundos, y la vista previa y los demás movimientos son instantáneos.

**MP4** · Necesitas un navegador con WebGL 2 y WebCodecs, como una versión reciente de Chrome, Edge o Safari. Está probado en Chrome en un Mac. Debería funcionar en teléfonos, pero eso aún no se ha probado.

## Cómo funciona

1. [Depth Anything V2 Small](https://huggingface.co/onnx-community/depth-anything-v2-small) (Apache-2.0) calcula la profundidad de cada punto.
2. La foto se separa en una capa delantera y un fondo. [MI-GAN](https://github.com/Picsart-AI-Research/MI-GAN) (MIT) pinta la parte del fondo que tapa el sujeto.
3. WebGL dibuja las dos capas en relieve y mueve la cámara.
4. El codificador de video del propio navegador escribe el MP4, empaquetado con [mp4-muxer](https://github.com/Vanilagy/mp4-muxer) (MIT).

Los modelos se ejecutan en la página con [ONNX Runtime Web](https://github.com/microsoft/onnxruntime). No hay servidor, así que no se sube nada y no hay nada que pagar.

## Ejecútalo por tu cuenta

Sirve cualquier servidor de archivos estáticos:

```sh
git clone https://github.com/monlex13/photodolly
cd photodolly
python3 -m http.server
```

Ejecuta las pruebas con `node --test`. [CONTRACT.md](../../CONTRACT.md) describe todos los módulos.

## Licencia

MIT. Las fotos de ejemplo son de dominio público o CC0, consulta [docs/samples](../../docs/samples/README.md). Hecho con Claude.
