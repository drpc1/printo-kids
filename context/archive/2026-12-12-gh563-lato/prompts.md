# Prompty do Gemini (Nano Banana): letnie rodziny „Cieni” (GitHub 563)

Pięć arkuszy po 8 rysunków (L1–L5), wycinanych potem skryptem `scripts/shadows-cutout.mjs`. Prompty w języku angielskim, tak jak w issue 563, ale z podmianami tam, gdzie rysunek dublowałby rodzinę, która już jest w katalogu „Cieni”.

## Instrukcja dla Ciebie

1. Dla każdego arkusza wklej do Gemini najpierw **blok stylu** (jest niżej, jeden dla wszystkich), a zaraz po nim **treść arkusza** (L1…L5). Jedna wiadomość, jeden arkusz.
2. Tło ma być czysto białe (#FFFFFF). Skrypt wybiela piksele jasne (`min(r,g,b) ≥ 215`), więc szare tło, gradient albo **cień pod rzeczami** zepsują cięcie. Jeśli Gemini dorysuje cień, ramki, napisy albo podłogę, wygeneruj arkusz jeszcze raz.
3. Rysunki mają się nie dotykać i mieć szerokie białe odstępy. Jeśli dwa się stykają, popraw prompt: „wider white gaps” i wygeneruj jeszcze raz.
4. Zapisz arkusze pod nazwami: `lato-L1.png`, `lato-L2.png`, `lato-L3.png`, `lato-L4.png`, `lato-L5.png` (L5 jest opcjonalny). Wrzuć je do folderu `context/changes/gh563-lato/arkusze/` (folder utwórz, jeśli go nie ma). Fazę 4 plan zaczyna dopiero po dostarczeniu arkuszy.
5. Gdy dwie rzeczy na arkuszu mają prawie taką samą sylwetkę (np. dwa okrągłe owoce), skrypt odrzuci jedną z nich, bo cienie byłyby nie do odróżnienia. Dlatego listy poniżej mieszają kształty: coś długiego, coś okrągłego, coś z wystającymi częściami.

## Blok stylu (wspólny, wklejany przed każdym arkuszem)

```
Children's educational sticker sheet, 8 illustrations in a clean 4x2 grid on a pure flat white background (#FFFFFF). Flat vector style: smooth shapes, a uniform dark-brown outline of medium thickness, solid flat colors, NO shading, NO gradients, NO textures, NO shadows on the ground. Each illustration is a single closed, chunky, easily recognizable silhouette: avoid thin sticks, strings, whiskers, tiny floating details and spiky grass. Inner details (eyes, windows, spots, stripes) stay inside the outline. All items face the same direction (side or front view, never rotated), are similar in size, centered in their cell with wide white gaps between them, and never touch or overlap. No text, no letters, no numbers, no labels, no borders, no frames, no background elements, no characters from existing franchises.
```

## Co już jest w katalogu „Cieni” i czego nie powtarzać

Obejrzane pliki w `public/shadows/` (rodziny z `src/lib/shadows/pictures/rodziny-z-arkuszy.ts`):

| Rodzina                                                                                                | Co ma                                                                                                                                                  | Konsekwencja dla promptów                                                                                    |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| `plaza` (9 rysunków, Poziom 2)                                                                         | piłka plażowa, japonki, ręcznik, kapelusz plażowy, okulary przeciwsłoneczne, krem z filtrem, wiaderko z łopatką, muszla (ślimakowata), parasol plażowy | dublowane w issue: parasol, wiaderko z łopatką, muszla, okulary (L1), piłka, japonki, kapelusz słomkowy (L3) |
| `lody` (9, Poziom 4)                                                                                   | lody w rożku, różne gałki i rożki                                                                                                                      | lody w rożku z L1 dublują; zamiast nich lodowy patyk                                                         |
| `parasole` (9, Poziom 3)                                                                               | parasole przeciwdeszczowe i plażowe                                                                                                                    | żadnego parasola na arkuszach                                                                                |
| `morskie-kawaii` (9)                                                                                   | ośmiornica, rozdymka, żółw, krab, meduza, wieloryb, kałamarnica, rozgwiazda, ślimak                                                                    | krab z L1 dubluje; krab pojawia się tylko w L5 (pozy)                                                        |
| `morskie-wydluzone` (9)                                                                                | tuńczyk, rekin, delfin, żółw, foka, błazenek, kałamarnica, węgorz, płetwal                                                                             | żadnej ryby ani delfina na arkuszach                                                                         |
| `lodki` (9, Poziom 4)                                                                                  | żaglówki, statki, łódź wikingów                                                                                                                        | żaglówka z L3 dubluje; zamiast niej koło-kaczka                                                              |
| `podroz`                                                                                               | walizka, aparat, kapelusz, okulary, kompas, **namiot**, plecak                                                                                         | namiot z L3 dubluje; kapelusz i okulary też występują                                                        |
| `czapki`                                                                                               | czapka zimowa, kapelusz, czapka z daszkiem, beret, kask, cylinder, kowbojski, fedora, kaszkiet                                                         | L4 w wersji „kapelusze” mocno dubluje; zamiast tego okulary w wariantach                                     |
| `sport`                                                                                                | m.in. lody w rożku (jeden), piłka nożna, rakieta                                                                                                       | żadnych piłek, łyżew ani rakiet                                                                              |
| `kaktusy`, `plac-zabaw`, `safari` (flaming, hipopotam…), `zwierzeta-farma`, `ogrod`, `wiosenne-kwiaty` | kaktusy w doniczkach; huśtawka, zjeżdżalnia; zwierzęta safari; konewka, taczka                                                                         | brak kaktusa, flaminga, zwierząt, kwiatów wiosennych; słonecznik jest bezpieczny                             |

Rozstrzygnięcie dla L1: w issue stały tam słońce, lody, arbuz, parasol, krab, muszla, wiaderko i okulary. Z tego zostaje tylko **słońce** (arbuz przeniesiony do L2). Pozostałe zastąpiłem rzeczami z lata, których katalog jeszcze nie ma.

## L1: lato nad wodą (Poziom 2, pomiar zdecyduje)

Zmiana względem issue: bez parasola, wiaderka, muszli, okularów, lodów i kraba (wszystkie dublują `plaza`, `parasole`, `lody`, `morskie-kawaii`).

```
[blok stylu] The 8 items, each a different thing in a different dominant color: a yellow sun with short thick rays, a sandcastle with three round towers (no flag), a red-and-white lifebuoy ring, an orange surfboard standing upright, a blue diving mask, a white seagull sitting (side view, short beak, no spread wings), a coconut with a pink straw, a pink-and-yellow ice lolly (popsicle) on a short wooden stick.
```

## L2: owoce lata (Poziom 2)

Zmiana: gruszka zamiast moreli i kiść winogron zamiast jagód, żeby sylwetki się różniły (morela, brzoskwinia i jagody są podobnymi kółkami).

```
[blok stylu] The 8 items are summer fruits, each clearly different in shape and color: red strawberry, pair of red cherries joined at the stems, yellow banana, green pear, green-and-red watermelon slice, purple grape bunch (triangle shape), yellow pineapple, peach with a leaf.
```

## L3: lato w ruchu i na wsi (Poziom 2)

Zmiana: bez namiotu (jest w `podroz`), żaglówki (`lodki`), piłki, japonek i kapelusza (`plaza`, `czapki`). Zamiast nich balon, koło-kaczka, koszyk piknikowy, deskorolka i rolka.

```
[blok stylu] The 8 items, each a different thing in a different dominant color: a red bicycle (simple, thick frame and two plain wheels), a hot air balloon with a small basket, a sunflower, a yellow rubber duck swim ring, a brown picnic basket with a closed lid, a green dragonfly with wings spread flat, a blue skateboard (side view), a red roller skate.
```

## L4: okulary przeciwsłoneczne, warianty jednej rzeczy (Poziom 3)

Zmiana względem issue: kapelusze zastąpione okularami. Kapelusze dublowałyby rodzinę `czapki` (kapelusz, czapka z daszkiem, beret, kowbojski, fedora) i kapelusz z `plaza`/`podroz`, a okulary są w katalogu tylko jako jeden rysunek w `plaza`. Jeśli wolisz kapelusze, każ Gemini zrobić je wyraźnie inne niż czapki (np. kapelusz z pióropuszem, z rondem pofalowanym, panama, kapelusz plażowy z szalem), ale ryzyko podobieństwa zostaje.

```
[blok stylu] The 8 items are all pairs of sunglasses (same size, front view, frame only a little thicker than usual), each clearly different in outline: round lenses, square lenses, heart-shaped lenses, star-shaped lenses, cat-eye lenses, aviator (teardrop) lenses, wide one-piece shield lens, hexagon lenses. Different dominant frame colors, dark lenses.
```

## L5 (opcjonalnie): krab w pozach (Poziom 4)

Bez zmian względem issue. Uwaga z planu: pozy kraba mają ryzyko zbyt podobnych cieni (jak wianki i bociany przy wiośnie), więc skrypt może odrzucić część rysunków albo całą rodzinę. Zamów dwie wersje arkusza (L5a i L5b, zapisz jako `lato-L5a.png`, `lato-L5b.png`), żeby było z czego wybierać. Krab dubluje rysunek z `morskie-kawaii` tylko tematycznie; sylwetka kawaii (okrągły, bez szczypiec w górze) jest inna.

```
[blok stylu] The 8 items are the same cute orange crab, always facing the viewer, in 8 poses that differ in exactly one outline detail each: left claw up or down, right claw up or down, one leg lifted, eyes on tall stalks or short stalks. Same size, same colors. No pose is a mirror image of another: every change happens on only one side of the body.
```

## Gdy skrypt odrzuci rysunki

- Odrzucenie przez zbyt podobny cień to normalny wynik, nie błąd arkusza: rodzina zostaje z mniejszą liczbą rysunków albo odpada.
- Gdy cień pary wychodzi za duży albo za mały, popraw w prompcie „similar in size” i wygeneruj arkusz ponownie.
- Poziom rodziny wynika z pomiaru (`familyDifficulty`, `familyLook`), bez ręcznych wyjątków.
