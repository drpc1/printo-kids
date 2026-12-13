# „Cienie”: letnie rodziny z arkuszy L1–L5 (Faza 4)

Arkusze: `arkusze/lato-L1.jpg` … `lato-L5.jpg` (Gemini, 2000×1500, 4×2 rysunki). Cięcie: `scripts/shadows-cutout.mjs` w trybie „rodziny” (jak wiosna: `whiten`, `floor: 0.025`, bez `cuts` i `grow`):

```
ONLY=lato-plaza,owoce-lata,letnie-rzeczy,kapelusze,kraby OUT=<plik tymczasowy> CHANGE=gh563-lato \
  node scripts/shadows-cutout.mjs context/changes/gh563-lato/arkusze rodziny
node scripts/shadows-colors.mjs
```

Dane z `OUT` są dopisane na końcu `src/lib/shadows/pictures/rodziny-z-arkuszy.data.ts`, kolory w `kolory.data.ts` (skrypt kolorów przelicza cały katalog, diff to same dopiski). Podgląd: `cienie-podglad.png` (obrazek i cień obok, poziom rodziny i oba wyniki).

## Rodziny

Wszystkie osiem rysunków każdego arkusza wycięło się poprawnie (słońce z promieniami, ogonek wiśni, maszt i bom żaglówki, śledzie namiotu, czułki ważki), więc żadna rodzina nie ma `drop` ani `cuts`. Skrypt nic nie odrzucił: najbliższa para w każdej rodzinie jest powyżej progu 0,08 (także progu Poziomów 2–3), więc test „każde dwa cienie rodziny różnią się o próg jej poziomu” przechodzi.

| Rodzina (id)                    | Arkusz | Rysunki | Cień `familyDifficulty` | Wygląd `familyLook` (kształt × kolor) | Poziom z pomiaru        | Najbliższa para w rodzinie |
| ------------------------------- | ------ | ------- | ----------------------- | ------------------------------------- | ----------------------- | -------------------------- |
| lato na plaży (`lato-plaza`)    | L1     | 8       | 0,384 → Poziom 2        | 0,385 (0,481 × 0,801) → Poziom 2      | **Poziom 2** (`sredni`) | 0,374                      |
| owoce lata (`owoce-lata`)       | L2     | 8       | 0,207 → Poziom 3        | 0,257 (0,335 × 0,765) → Poziom 2      | **Poziom 3** (`trudny`) | 0,181                      |
| letnie rzeczy (`letnie-rzeczy`) | L3     | 8       | 0,353 → Poziom 2        | 0,324 (0,409 × 0,793) → Poziom 2      | **Poziom 2** (`sredni`) | 0,336                      |
| kapelusze (`kapelusze`)         | L4     | 8       | 0,125 → Poziom 4        | 0,131 (0,167 × 0,787) → Poziom 3      | **Poziom 4** (`pozy`)   | 0,109 (5 ~ 7)              |
| kraby (`kraby`)                 | L5     | 8       | 0,135 → Poziom 4        | 0,012 (0,294 × 0,042) → Poziom 4      | **Poziom 4** (`pozy`)   | 0,105 (2 ~ 8)              |

Progi bez zmian: cień 0,15 / 0,26, wygląd 0,052 / 0,25. Poziom to trudniejszy z dwóch (`familyLevelOf`), bez ręcznych wyjątków; wpisy w `LEVEL_OF` (`rodziny-z-arkuszy.ts`) są tylko zapisem wyniku, który `pictures.test.ts` sprawdza obiema miarami. Owoce lata leżą blisko granicy wyglądu (0,257 przy progu 0,25), ale o poziomie i tak decyduje cień (Poziom 3).

Katalog po dodaniu: 76 rodzin, Poziom 2: 24 (było 22), Poziom 3: 27 (było 26), Poziom 4: 25 (było 23); test liczności w `pictures.test.ts` zaktualizowany.

Odrzucone rysunki: brak. Odrzucone rodziny: brak; żadna nie wyszła w pomiarze bezużyteczna (cienie nie są plamami, rozróżnialnych rysunków jest 8 na 8).

Uwagi o kształcie cieni:

- Żaglówka (`letnie-rzeczy-4`): białe żagle z cienkim konturem są w cieniu pełne, kadłub i fala zlewają się w jedną bryłę z wcięciem pod bomem. Cień czytelny jako żaglówka.
- Wiaderko (`lato-plaza-7`): biała przestrzeń pod pałąkiem jest w cieniu wypełniona (biel zamknięta konturem zostaje rysunkiem, jak w poprzednich arkuszach).
- Kraby 2 i 3 (szczypce po lewej / po prawej w górze) to prawie lustrzane odbicia. W trybie „rodziny” skrypt nie porównuje odbić (tak jak lisy i żaby); najmniejsza różnica z odbiciem w rodzinie to 0,028, czyli powyżej progu Poziomu 4 (0,025), więc także test odbić póz by przeszedł.

## Nakładanie z istniejącymi rodzinami

Porównanie obejrzanych PNG (`plaza`, `czapki`, `lodki`, `lody`, `parasole`, `podroz`, `morskie-kawaii`, `plaszczki`, `kaktusy`, `ogrod`, `sport`, `buty`, `motyle`, `chrzaszcze`, `bajka`, `wiosna-polska`) i rysunków wektorowych (`owoce`, `ubrania`, `zabawki`) oraz najbliższy cień z innej rodziny (`shadowDifference`). Nakładanie nie łamie żadnej reguły karty: Poziomy 2–4 biorą obrazki z jednej rodziny, a Poziom 1 (po jednym z różnych rodzin) odrzuca kartę, gdy dwa cienie różnią się mniej niż o 0,08, więc dwa arbuzy (0,030) albo dwie piłki (0,008) nie staną na jednej karcie. To kwestia powtórzonej treści, nie poprawności. Propozycje dla użytkowniczki; w kodzie zostaje wszystko.

| Rysunek                                                                                       | Dubluje się z                                                                                                         | Najbliższy cień poza rodziną     | Propozycja                                                                                                    |
| --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `lato-plaza-3` arbuz                                                                          | `owoce-lata-5` arbuz (prawie ten sam rysunek z dwóch arkuszy), wektorowy `arbuz` (owoce)                              | `owoce-lata-5` 0,030             | drop w jednej z rodzin (np. w `lato-plaza`, bo w owocach pasuje lepiej); w obu rodzinach zostaje ≥ 7 rysunków |
| `lato-plaza-2` lody w rożku                                                                   | `lody` (9 rożków), `podroz-8` (lody)                                                                                  | `lody-2` 0,166                   | zostaw (inna rodzina i inny poziom niż `lody`), ewentualnie drop, jeśli lody mają być tylko w `lody`          |
| `lato-plaza-4` parasol plażowy                                                                | `plaza-9` (parasol plażowy), `parasole`                                                                               | `parasole-1` 0,323               | zostaw (parasol na piasku, inny cień)                                                                         |
| `lato-plaza-5` krab                                                                           | `kraby` (ten sam krab), `plaszczki-9`, `morskie-kawaii-4`                                                             | `kraby-4` 0,239                  | zostaw (różne rodziny, cień wyraźnie inny); drop, jeśli krab ma być tylko w `kraby`                           |
| `lato-plaza-6` muszla                                                                         | `plaza-8` (muszla ślimakowa, inny kształt)                                                                            | `ryby-tropikalne-3` 0,111        | zostaw                                                                                                        |
| `lato-plaza-7` wiaderko z łopatką                                                             | `plaza-7` (wiaderko z łopatką)                                                                                        | `owoce-lata-4` 0,204             | zostaw albo drop; temat ten sam co w `plaza`                                                                  |
| `lato-plaza-8` okulary                                                                        | `plaza-5`, `podroz-4` (okulary)                                                                                       | `podroz-4` 0,217                 | zostaw albo drop; trzecie okulary w katalogu                                                                  |
| `owoce-lata-1` truskawka                                                                      | wektorowa `truskawka` (owoce), `ogrod-6` (ul, podobny cień)                                                           | `ogrod-6` 0,137                  | zostaw                                                                                                        |
| `owoce-lata-2` wiśnie                                                                         | wektorowe `wiśnie` (owoce)                                                                                            | `podroz-7` 0,276                 | zostaw                                                                                                        |
| `owoce-lata-3` banan                                                                          | wektorowy `banan` (owoce)                                                                                             | `lisy-1` 0,361                   | zostaw                                                                                                        |
| `owoce-lata-7` ananas                                                                         | brak w Cieniach (ananas jest w obiektach symetrii)                                                                    | `kamienica` 0,180                | zostaw                                                                                                        |
| `letnie-rzeczy-2` namiot                                                                      | `podroz-6` (namiot)                                                                                                   | `cebula` 0,247                   | zostaw (cień wyraźnie inny)                                                                                   |
| `letnie-rzeczy-4` żaglówka                                                                    | `lodki` (9 żaglówek)                                                                                                  | `czapki-1` 0,188                 | zostaw (inna rodzina, inny poziom)                                                                            |
| `letnie-rzeczy-5` piłka plażowa                                                               | `plaza-1` (piłka plażowa), `sport-1` (piłka nożna), wektorowa `piłka plażowa` (zabawki)                               | `plaza-1` 0,008, `sport-1` 0,010 | **drop** (cień to koło, trzecie takie w katalogu; w rodzinie zostaje 7)                                       |
| `letnie-rzeczy-6` kapelusz                                                                    | `podroz-3` (kapelusz z kokardą, ten sam rysunek), `czapki-2`, `plaza-4`, `kapelusze`                                  | `podroz-3` 0,047                 | **drop** (prawie ten sam cień co w `podroz`; kapelusze mają własną rodzinę; w rodzinie zostaje 7, z piłką 6)  |
| `letnie-rzeczy-7` japonka                                                                     | `plaza-2` (para japonek)                                                                                              | `szkola-6` 0,152                 | zostaw (jedna japonka, inny cień)                                                                             |
| `letnie-rzeczy-3` słonecznik, `-1` rower, `-8` ważka                                          | brak w Cieniach                                                                                                       | ≥ 0,26                           | zostaw                                                                                                        |
| `kapelusze` (8)                                                                               | `czapki` (czapki 2, 3, 7, 8: kapelusz z kokardą, czapka z daszkiem, kowbojski, fedora), `sport-5` (czapka z daszkiem) | `czapki-8` 0,145 (`kapelusze-6`) | zostaw: inna rodzina i inny poziom (Poziom 4 vs Poziom 3 `czapki`)                                            |
| `kraby` (8)                                                                                   | `lato-plaza-5`, `plaszczki-9`, `morskie-kawaii-4`                                                                     | ≥ 0,22                           | zostaw                                                                                                        |
| `lato-plaza-1` słońce, `lato-plaza-6` muszla, `owoce-lata-4/6/8` morela, borówki, brzoskwinia | brak (morela i brzoskwinia mają cień jak jabłko: 0,130 do `jablko`)                                                   |                                  | zostaw                                                                                                        |

Jeśli użytkowniczka zgodzi się na drop arbuza w `lato-plaza`, piłki i kapelusza w `letnie-rzeczy`, trzeba przeciąć ponownie (`drop: [3]` w `lato-plaza`, `drop: [5, 6]` w `letnie-rzeczy`), usunąć PNG o numerach powyżej nowej liczby, podmienić dane i przeliczyć kolory; poziom rodzin trzeba wtedy zmierzyć jeszcze raz (pomiar zależy od składu rodziny).

## „Który nie pasuje” i „Od najmniejszego”

- „Od najmniejszego” bierze rysunki „Cieni” automatycznie: `DRAWING_IDS` w `src/lib/size-order/drawings.ts` to wszystkie `SHADOW_PICTURES`, więc 40 nowych rysunków jest w puli od razu (testy `size-order` przechodzą).
- „Który nie pasuje” bierze tylko rodziny wpisane w `PICTURE_CATEGORIES` (`src/lib/odd-one-out/pictures.ts`). Wzór wiosny ich nie dopisywał (`wiosenne-kwiaty`, `wiosna-polska` nie są w żadnej kategorii), więc nowe rodziny też nie są tam dopisane. Kandydaci, gdyby użytkowniczka chciała: `owoce-lata` do „Jedzenie”, `kraby` do „Morze”, `kapelusze` do „Ubrania”; `lato-plaza` i `letnie-rzeczy` mieszają kategorie (jedzenie, zwierzęta, rzeczy), więc nie pasują do rozłącznych kategorii.
- Plan (Overview) zakłada, że rodziny wchodzą „przez nią” do obu kart; dla „Który nie pasuje” to wymaga osobnej decyzji (Faza 5 albo osobny krok).

## Bramki

Wyniki uruchomień po zmianie (2026-12-12):

| Bramka              | Wynik                                                                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test`          | zielone: 2367 testów, 2366 pass, 0 fail, 1 skipped (pominięty już wcześniej)                                                                                  |
| `npm run lint`      | 0 błędów, 1 ostrzeżenie `no-console` w `context/archive/2026-11-29-gh498-odd-one-out-shadows/verify.mjs` (istniejące, poza zmianą)                            |
| `npx astro check`   | 0 błędów, 0 ostrzeżeń, 4 podpowiedzi (hints) w starych plikach `context/archive/` (christmas-characters, gh555); w plikach makiety `gh563-lato` brak zgłoszeń |
| `npm run depcruise` | brak naruszeń (467 modułów)                                                                                                                                   |
| `npm run build`     | Complete                                                                                                                                                      |

Ręczne sprawdzenie (Progress 4.5, 4.6) czeka na użytkowniczkę: „Cienie” na Poziomach 2–4 z letnimi rodzinami oraz „Od najmniejszego” z letnimi rysunkami, w kolorze i w czerni.

## Po decyzji użytkowniczki (2026-12-13)

Odpadł tylko arbuz z `lato-plaza` (`drop: [3]`); piłka plażowa i kapelusz zostają w `letnie-rzeczy`. Przecięto `lato-plaza` ponownie (7 rysunków, najmniejsza różnica 0,374), przeliczono kolory, usunięto `lato-plaza-8*.png`. Pomiar po zmianie: lato-plaza cień 0,394, wygląd 0,405 → Poziom 2 (bez zmiany); pozostałe rodziny jak w tabeli wyżej. Liczności katalogu bez zmian (76 rodzin; Poziom 2: 24, Poziom 3: 27, Poziom 4: 25). Nowy `cienie-podglad.png`.
