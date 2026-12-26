[English](../../README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Português](README.pt-BR.md) | Français | [Italiano](README.it.md) | [Deutsch](README.de.md) | [Nederlands](README.nl.md) | [Polski](README.pl.md) | [Türkçe](README.tr.md) | [Русский](README.ru.md) | [Українська](README.uk.md) | [Bahasa Indonesia](README.id.md) | [Tiếng Việt](README.vi.md) | [हिन्दी](README.hi.md) | [العربية](README.ar.md) | [فارسی](README.fa.md) | [ไทย](README.th.md)

# photodolly

Transformez une photo en mouvement de caméra.

![La photo d'une place avec une statue, transformée en une orbite autour d'elle](../../docs/demo.gif)

**[Ouvrez photodolly](https://monlex13.github.io/photodolly/)**, choisissez une photo et un mouvement, puis téléchargez le MP4 ou GIF. C'est gratuit, sans compte, et la photo reste sur votre appareil.

Ce n'est pas un zoom sur une image plate. La page évalue la distance de chaque élément, déplace une caméra dans la scène et peint ce que le sujet cachait. Elle ne peint que ce dont la photo a besoin et n'invente pas de mouvement : les gens ne se mettent pas à marcher et l'eau ne coule pas.

## Mouvements

| Mouvement | Ce que fait la caméra | Idéal pour |
|---|---|---|
| Avancée | se rapproche | portraits, produits |
| Recul | s'éloigne | faire découvrir un lieu |
| Orbite | tourne autour du sujet | statues, voitures, plats |
| Montée | monte et avance | rues, paysages |
| Effet vertigo | se rapproche pendant que l'objectif s'élargit, ce qui étire l'arrière-plan | un seul sujet devant un arrière-plan profond |
| Zoom éclair | attend, puis fonce vers l'avant | les blagues, les détails soudains |

**MP4** · Le curseur d'intensité règle le mouvement de 40 % à 160 %. Les vidéos durent 4 secondes à 30 images par seconde, en 9:16, 1:1, 4:5 ou 16:9.

**GIF** · Le GIF dure quatre secondes et tourne en boucle. La caméra fait un aller-retour. Le grand côté mesure 480 pixels. Seul le MP4 demande WebCodecs.

## Les photos qui marchent bien

Celles qui ont un sujet net et de la distance derrière lui. Les cheveux, les poils, les branches fines et le verre sont les cas difficiles : à forte intensité, leurs bords peuvent sembler découpés. Baissez l'intensité ou utilisez Avancée, le mouvement qui dévoile le moins de zones cachées.

## Première utilisation

La première photo déclenche le téléchargement de deux modèles, 47 ou 55 Mo selon votre carte graphique. Le navigateur les conserve, et la visite suivante démarre aussitôt. Sur un Mac mini, une photo prend alors environ 6 secondes, et l'aperçu et les autres mouvements sont instantanés.

**MP4** · Il vous faut un navigateur avec WebGL 2 et WebCodecs, par exemple une version récente de Chrome, Edge ou Safari. L'outil est testé dans Chrome sur un Mac. Il devrait fonctionner sur téléphone, mais ce n'est pas encore testé.

## Comment ça marche

1. [Depth Anything V2 Small](https://huggingface.co/onnx-community/depth-anything-v2-small) (Apache-2.0) estime la profondeur de chaque point.
2. La photo est séparée en un premier plan et un arrière-plan. [MI-GAN](https://github.com/Picsart-AI-Research/MI-GAN) (MIT) peint la partie de l'arrière-plan que le sujet recouvre.
3. WebGL dessine les deux couches en relief et déplace la caméra.
4. L'encodeur vidéo du navigateur écrit le MP4, assemblé par [mp4-muxer](https://github.com/Vanilagy/mp4-muxer) (MIT).

Les modèles tournent dans la page avec [ONNX Runtime Web](https://github.com/microsoft/onnxruntime). Il n'y a pas de serveur : rien n'est envoyé et il n'y a rien à payer.

## Le lancer chez soi

N'importe quel serveur de fichiers statiques convient :

```sh
git clone https://github.com/monlex13/photodolly
cd photodolly
python3 -m http.server
```

Lancez les tests avec `node --test`. [CONTRACT.md](../../CONTRACT.md) décrit tous les modules.

## Licence

MIT. Les photos d'exemple sont dans le domaine public ou sous CC0, voir [docs/samples](../../docs/samples/README.md). Réalisé avec Claude.
