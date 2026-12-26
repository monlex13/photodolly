[English](../../README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Português](README.pt-BR.md) | [Français](README.fr.md) | [Italiano](README.it.md) | [Deutsch](README.de.md) | [Nederlands](README.nl.md) | Polski | [Türkçe](README.tr.md) | [Русский](README.ru.md) | [Українська](README.uk.md) | [Bahasa Indonesia](README.id.md) | [Tiếng Việt](README.vi.md) | [हिन्दी](README.hi.md) | [العربية](README.ar.md) | [فارسی](README.fa.md) | [ไทย](README.th.md)

# photodolly

Zrób ruch kamery z jednego zdjęcia.

![Zdjęcie placu z pomnikiem zamienione w okrążenie pomnika](../../docs/demo.gif)

**[Otwórz photodolly](https://monlex13.github.io/photodolly/)**, wybierz zdjęcie i ruch, a potem pobierz MP4 lub GIF. Jest za darmo, nie trzeba zakładać konta, a zdjęcie zostaje na twoim urządzeniu.

To nie jest zbliżenie płaskiego obrazka. Strona ustala, jak daleko znajduje się każdy element, przesuwa kamerę przez scenę i domalowuje to, co było zasłonięte przez główny obiekt. Rysuje tylko to, czego wymaga zdjęcie, i nie wymyśla ruchu: ludzie nie zaczynają chodzić, a woda nie płynie.

## Ruchy

| Ruch | Co robi kamera | Dobry do |
|---|---|---|
| Najazd | przybliża się | portretów, produktów |
| Odjazd | oddala się | odsłaniania miejsca |
| Okrążenie | porusza się wokół obiektu | pomników, samochodów, jedzenia |
| Wznoszenie | unosi się i przesuwa do przodu | ulic, krajobrazów |
| Efekt Vertigo | przybliża się, a jednocześnie obiektyw obejmuje coraz szerszy kąt, więc tło się rozciąga | jednego obiektu na tle z dużą głębią |
| Crash zoom | czeka, a potem gwałtownie się przybliża | żartów, nagłych szczegółów |

**MP4** · Suwak siły skaluje ruch od 40% do 160%. Filmy trwają 4 sekundy przy 30 fps, w formacie 9:16, 1:1, 4:5 lub 16:9.

**GIF** · GIF trwa cztery sekundy i odtwarza się w pętli. Kamera pokonuje trasę tam i z powrotem. Dłuższy bok ma 480 pikseli. Tylko MP4 wymaga WebCodecs.

## Co wychodzi dobrze

Zdjęcia z wyraźnym głównym obiektem i pewną przestrzenią za nim. Włosy, sierść, cienkie gałęzie i szkło to trudne przypadki: przy dużej sile ich krawędzie mogą wyglądać jak wycięte. Zmniejsz wtedy siłę albo użyj ruchu Najazd, który odsłania najmniej.

## Pierwsze uruchomienie

Przy pierwszym zdjęciu pobierają się dwa modele, 47 lub 55 MB, zależnie od karty graficznej. Przeglądarka je zapamiętuje, więc przy następnej wizycie można zacząć od razu. Na Macu mini jedno zdjęcie zajmuje potem około 6 sekund, a podgląd i pozostałe ruchy pojawiają się natychmiast.

**MP4** · Potrzebna jest przeglądarka z WebGL 2 i WebCodecs, na przykład aktualny Chrome, Edge lub Safari. Strona jest przetestowana w Chrome na Macu. Na telefonach powinna działać, ale nie zostało to jeszcze sprawdzone.

## Jak to działa

1. [Depth Anything V2 Small](https://huggingface.co/onnx-community/depth-anything-v2-small) (Apache-2.0) szacuje głębię każdego punktu.
2. Zdjęcie jest dzielone na warstwę przednią i tło. [MI-GAN](https://github.com/Picsart-AI-Research/MI-GAN) (MIT) domalowuje tę część tła, którą zasłania główny obiekt.
3. WebGL rysuje obie warstwy jako płaskorzeźbę i porusza kamerą.
4. Koder wideo wbudowany w przeglądarkę zapisuje MP4, a pakuje go [mp4-muxer](https://github.com/Vanilagy/mp4-muxer) (MIT).

Modele działają na stronie dzięki [ONNX Runtime Web](https://github.com/microsoft/onnxruntime). Nie ma serwera, więc nic nie jest wysyłane i nie ma za co płacić.

## Uruchom u siebie

Wystarczy dowolny serwer plików statycznych:

```sh
git clone https://github.com/monlex13/photodolly
cd photodolly
python3 -m http.server
```

Testy uruchomisz poleceniem `node --test`. [CONTRACT.md](../../CONTRACT.md) opisuje każdy moduł.

## Licencja

MIT. Przykładowe zdjęcia należą do domeny publicznej lub są na licencji CC0, zobacz [docs/samples](../../docs/samples/README.md). Zbudowane z Claude.
