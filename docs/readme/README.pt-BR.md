[English](../../README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | Português | [Français](README.fr.md) | [Italiano](README.it.md) | [Deutsch](README.de.md) | [Nederlands](README.nl.md) | [Polski](README.pl.md) | [Türkçe](README.tr.md) | [Русский](README.ru.md) | [Українська](README.uk.md) | [Bahasa Indonesia](README.id.md) | [Tiếng Việt](README.vi.md) | [हिन्दी](README.hi.md) | [العربية](README.ar.md) | [فارسی](README.fa.md) | [ไทย](README.th.md)

# photodolly

Transforme uma foto em um movimento de câmera.

![Foto de uma praça com uma estátua, transformada em uma órbita ao redor dela](../../docs/demo.gif)

**[Abra o photodolly](https://monlex13.github.io/photodolly/)**, escolha uma foto e um movimento e baixe o MP4 ou GIF. É grátis, não precisa de conta e a foto não sai do seu aparelho.

Não é um zoom em uma imagem chapada. A página calcula a que distância está cada coisa, move uma câmera pela cena e pinta o que estava escondido atrás do assunto principal. Ela só pinta o que a foto precisa e não inventa movimento: as pessoas não saem andando e a água não corre.

## Movimentos

| Movimento | O que a câmera faz | Bom para |
|---|---|---|
| Aproximação | chega mais perto | retratos, produtos |
| Afastamento | se afasta | revelar um lugar |
| Órbita | gira em volta do assunto | estátuas, carros, comida |
| Subida | sobe e avança | ruas, paisagens |
| Efeito vertigo | chega mais perto enquanto a lente abre, e o fundo se estica | um só assunto na frente de um fundo com profundidade |
| Crash zoom | espera e então avança de repente | piadas, detalhes que surgem de repente |

**MP4** · O controle de intensidade ajusta o movimento de 40% a 160%. Os vídeos têm 4 segundos a 30 fps, em 9:16, 1:1, 4:5 ou 16:9.

**GIF** · O GIF dura quatro segundos e se repete. A câmera percorre o caminho de ida e volta. O lado maior tem 480 pixels. Só o MP4 precisa de WebCodecs.

## O que funciona bem

Fotos com um assunto bem definido e alguma distância atrás dele. Cabelo, pelos de animais, galhos finos e vidro são os casos difíceis: com intensidade alta, as bordas podem parecer recortadas. Diminua a intensidade ou use Aproximação, que é o movimento que menos revela áreas escondidas.

## Primeiro uso

A primeira foto baixa dois modelos, de 47 ou 55 MB, conforme a sua placa de vídeo. O navegador guarda os dois, então a próxima visita começa na hora. Em um Mac mini, cada foto leva então cerca de 6 segundos, e a prévia e os outros movimentos são instantâneos.

**MP4** · Você precisa de um navegador com WebGL 2 e WebCodecs, como uma versão recente do Chrome, Edge ou Safari. Foi testado no Chrome em um Mac. Deve funcionar em celulares, mas isso ainda não foi testado.

## Como funciona

1. [Depth Anything V2 Small](https://huggingface.co/onnx-community/depth-anything-v2-small) (Apache-2.0) calcula a profundidade de cada ponto.
2. A foto é dividida em uma camada da frente e um fundo. [MI-GAN](https://github.com/Picsart-AI-Research/MI-GAN) (MIT) pinta a parte do fundo que o assunto encobre.
3. O WebGL desenha as duas camadas em relevo e move a câmera.
4. O codificador de vídeo do próprio navegador grava o MP4, montado pelo [mp4-muxer](https://github.com/Vanilagy/mp4-muxer) (MIT).

Os modelos rodam dentro da página com o [ONNX Runtime Web](https://github.com/microsoft/onnxruntime). Não há servidor, então nada é enviado e não há nada a pagar.

## Rode você mesmo

Qualquer servidor de arquivos estáticos serve:

```sh
git clone https://github.com/monlex13/photodolly
cd photodolly
python3 -m http.server
```

Rode os testes com `node --test`. [CONTRACT.md](../../CONTRACT.md) descreve todos os módulos.

## Licença

MIT. As fotos de exemplo são de domínio público ou CC0, veja [docs/samples](../../docs/samples/README.md). Feito com Claude.
