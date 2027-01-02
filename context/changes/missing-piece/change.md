---
change_id: missing-piece
title: Karta „Brakujący element” (S-81)
status: impl_reviewed
created: 2026-12-31
updated: 2027-01-02
issue: 818
archived_at: null
---

## Notes

Slice S-81 (M-9, MS-08), GitHub 818. Karta tylko do druku: w obrazku brakuje kwadratowego kawałka, a dziecko zakreśla pasujący spośród czterech; pasuje dokładnie jeden. Umiejętność: Spostrzegawczość. Szkic: `context/changes/new-cards-mockups/brakujacy-kawalek.png`.

Framing: `frame.md`. Pomiar kawałków: `pieces-check.mts`, przykłady: `przyklady-kawalkow.png`.

### Decyzje użytkowniczki, 2026-12-31

- Karta drukuje się zawsze w kolorze, bez przełącznika „Kolory”, jak „Cienie”. Generator sprawdza kawałki także w odcieniach szarości, więc karta z drukarki czarno-białej też ma jedną dobrą odpowiedź.
- Najłatwiejszy poziom jest dla dziecka, które rozpoznaje rzecz, ale nie porównuje jeszcze brzegów. Błędne kawałki są tam z tego samego obrazka.

### Decyzje z planowania, 2026-12-31

- Najłatwiejszy poziom: siatka 3×3, a znika tylko część z listy zatwierdzonej na arkuszu (głowa, koło, ucho kubka).
- Bez rodzin z kreskówkowymi buzkami i pozami; na innych kartach zostają. Lista: `plan.md`.
- Cztery fazy: makieta i zasady, logika, strona i języki, wydruk próbny.

Pomiar siatek: `grid-check.mts`, przykłady: `latwy-siatki.png`.

### Decyzje z recenzji planu, 2026-12-31

- Reguła brzegu jest surowsza, a kawałki z rodziny mają wyższe progi, wybrane z arkusza par granicznych. Powód i pomiar: `reviews/plan-review.md`.
- Na liście części użytkowniczka widzi wszystkie dozwolone błędne kawałki i może skreślić pojedynczy.
- Faza 1 ma dwie sesje: 1a (kartki i lista części, potem wydruk i decyzje) i 1b (progi, reszta rysunków, zasady w dokumentach).

### Pomiary z sesji 1a, 2026-12-31

- Reguły z planu, siatka 3×3, kawałki z tego samego obrazka: 1916 dziur, 331 rysunków, 69 rodzin (z 472 rysunków i 74 rodzin).
- Lista części do przejrzenia: 113 dziur, 113 rysunków, 50 rodzin (`czesci.mts`, `czesci-*.png`).
- Większy margines kwadratu: `mysz-2`, `latarnia-2`, `pagoda-2`, `kukurydza-2` (`miary.mts`).
- Podejrzane wycięcia do decyzji: `safari-5`, `safari-8`, `bajka-9` (`wyciecia.png`).
- Kartki: `makieta.pdf`, siedem stron z tymi samymi rysunkami, żeby różnił je tylko jeden wybór.

### Decyzje po wydruku makiety, 2027-01-01

Użytkowniczka wydrukowała kartki 1–3.

- Trzy zagadki na kartce na każdym poziomie, obrazek 7 cm. Dwie zagadki to szkoda papieru, a przy czterech kawałek 4×4 miałby tylko 1,4 cm.
- Rysunki bez wycinania od nowa. Kot jest lekko rozmyty, ząbków nie widać. W sesji 1b rysunek wyraźnie bardziej rozmyty niż `koty-1` jest pomijany na tej karcie.
- Trzy poziomy, na każdym błędne kawałki z tego samego obrazka:
  - łatwy: siatka 3×3, dziura z listy części (kartka 2);
  - średni: siatka 3×3, dowolna dziura (kartka 5);
  - trudny: siatka 4×4, dowolna dziura (kartka 7).
- Bez kawałków z rodziny (kartka 6): dobry kawałek często zdradza kolor. Odpadają reguła 8, progi dla rodziny w regule 6, lista `VERSION_FAMILIES`, arkusz par granicznych i krok 1.9.
- `safari-5`, `safari-8` i `bajka-9` są pomijane na tej karcie z powodu wad wycięcia; na innych kartach zostają bez zmian.
- Lista części przyjęta bez skreśleń: 110 dziur, 110 rysunków, 50 rodzin (`czesci.mts`).
- Szarość: na kartce 4 w każdej zagadce widać jeden pasujący kawałek. Nie zapisano, czy oceniała ją na papierze, więc faza 4 sprawdza szarość na wydruku.

### Sesja 1b, 2027-01-01: pomiary i propozycje

Stan przed decyzją użytkowniczki; decyzje są niżej.

- Dziury po przyjętych pominięciach (`poziomy.mts`): łatwy 110 (110 rysunków, 50 rodzin), średni 1901 (328 rysunków, 69 rodzin), trudny 3862 (453 rysunki, 71 rodzin).
- Po proponowanych pominięciach: łatwy 110, średni 1868 (322 rysunki), trudny 3792 (444 rysunki). Liczba rodzin się nie zmienia.
- Średni i trudny potrzebują razem 454 rysunków. 115 było w sesji 1a, pozostałe 339 obejrzane na arkuszach zbiorczych (`przeglad.mts`), a podejrzane w zbliżeniu.
- Podejrzane z numerami i propozycją: `wyciecia-2.png`, dane w `propozycje.mts`. Propozycja: 9 pominąć, 9 zostawić.
- Ostrość liczona względem `koty-1` (100): mediana 98, najmniej ostre nowe `zwierzeta-farma-5` 65. Poniżej 70 jest też pięć części z przyjętej listy.
- Zasady zapisane w PRD (US-60, US-61, FR-073, FR-074, „Karta „Brakujący element””, Open Questions 35), `prd-index.md`, glosariuszu i roadmapie czekają na akceptację brzmienia.
- Rozstrzygnięte w sesji, do potwierdzenia: opisy poziomów, domyślny łatwy poziom, średni i trudny mogą trafić na część z listy, podsumowanie w profilu to sam poziom.

### Decyzje po sesji 1b, 2027-01-01

Użytkowniczka zaakceptowała całość („Akceptuję całość”):

- Zasady w PRD, `prd-index.md`, glosariuszu i roadmapie, razem z rzeczami rozstrzygniętymi w sesji 1b.
- `wyciecia-2.png`: rysunki 1–9 pomijane na tej karcie, 10–18 zostają.
- Krok 1.9 jest zamknięty jako bezprzedmiotowy: żaden poziom nie ma kawałków z rodziny.

### Sesja 6 (faza 2), 2027-01-01: pomiary

- Miary w `src/lib/missing-piece/measure.ts` dają to samo co `miary.mts`: 0 rozbieżności na 143 520 parach z 460 rysunków. Dziury: 110 / 1868 / 3792, jak w fazie 1.
- Tabela ma 86 KB, po kompresji 22 KB.
- Rodzina `zwierzeta-swiata` (9 rysunków, doszła do katalogu po przeglądzie) nie jest na karcie: lista rodzin jest jawna. Wejdzie, gdy ktoś obejrzy jej wycięcia.
- Podgląd: `podglad.mts` (`karty`, `progi 1.25 1.5 2 2.5`); pliki nie są w repozytorium.
- Na 12 kartach z generatora (36 zagadek, każda w kolorze i w szarości) sesja nie znalazła zagadki z dwiema odpowiedziami. Przy samym progu brzegu znalazła błędne kawałki, które wyglądają na pasujące, m.in. `wianki-2` i `ryby-tropikalne-3` (trudny), `wianki-6` (średni), `wieze-8` (łatwy).
- Koszt podniesienia obu progów brzegu (0,06 i 0,03), w dziurach łatwy / średni / trudny: ×1,5: 107 / 1823 / 3716; ×2: 100 / 1726 / 3584; ×2,5: 92 / 1567 / 3379. Karta ma dziś parę poniżej 1,5 progu w 30% / 26% / 40% przypadków, a poniżej 2 progów w 58% / 58% / 74%; większość takich par i tak widocznie nie pasuje.
- Przy ×1,5 zostają wątpliwe `lokomotywy-5` (średni) i `kosciol-2` (trudny), przy ×2 `ser-2`, `pizza-2` i `pojazdy-specjalne-8` (trudny).
- **Decyzja użytkowniczki: oba progi brzegu ×1,5**, czyli 0,09 i 0,045. Dziury: 107 / 1823 / 3716. Z listy części wypadły `buty-9` (pompony), `narzedzia-9` (rączka) i `zwierzeta-farma-2-9` (głowa), bo nie mają już trzech dobrych błędnych kawałków; te rysunki zostają na średnim i trudnym.
- Po zmianie progu: 12 nowych kart z generatora (36 zagadek) bez zagadki z dwiema odpowiedziami. Przejrzana najbliższa progowi para z każdego rysunku, który ma parę poniżej 1,34 progu (łatwy 26, średni 197, trudny 395 rysunków), ok. 50 z nich w powiększeniu.
- **Decyzja użytkowniczki (2027-01-02, po arkuszu ośmiu wątpliwych rysunków): siedem pominiętych na tej karcie**: `wianki-5`, `auta-12`, `pojazdy-specjalne-1`, `pagoda-2`, `szyszka-2`, `blok-2` i `lawenda-2`. Błędny kawałek przedłuża w nich powtarzalny wzór albo dokłada pasujące koło. Na innych kartach zostają.
- **`lokomotywy-5` zostaje z jej decyzji**, mimo że na średnim poziomie błędny kawałek z dodatkowym kołem może wyglądać na pasujący. Generator nie ma dla niej wyjątku.
- Po pominięciu: 453 rysunki, dziury 106 / 1782 / 3652, rodziny 49 / 65 / 68. Z listy części wypadły drzwi bloku. Na średnim nie ma już rodziny `auta`, bo `auta-12` było jej jedynym rysunkiem z dziurą; na trudnym auta zostają.
- `kosciol-2`, `ser-2`, `pizza-2` i `pojazdy-specjalne-8` w powiększeniu widocznie nie pasują, więc zostają.
- **Ocena użytkowniczki po obejrzeniu podglądu kart (2027-01-02, krok 2.5)**: „zagadki da sie rozwiazać bez problemu. Martwi mnie jednak rozjazd stylów obrazków”.
- **Decyzja użytkowniczki (2027-01-02): „pomin 18”**, czyli 18 rodzin o innym stylu nie wchodzi na tę kartę. Płaskie: `dinozaury`, `lodki`, `konewki`, `drzewa`, `pojazdy-specjalne`, `psy`, `sport`, `szkola`, `meble`. Z grubą czarną kreską: `chrzaszcze`, `korony`, `kapelusze`, `owoce-lata`, `letnie-rzeczy`, `lato-plaza`, `instrumenty`, `ryby-tropikalne`, `rakiety`. `lokomotywy` zostają. Na innych kartach rodziny zostają; tu mogą wrócić z nowymi rysunkami w stylu docelowym, po obejrzeniu wycięć.
- Po tej zmianie: 306 rysunków z 53 rodzin, dziury 74 / 1110 / 2410, rodziny 34 / 47 / 50. Z listy części wypadły 32 pozycje z tych rodzin. Minimum z fazy 1 (60 dziur z 20 rodzin na łatwym) jest spełnione.
- Przegląd po tej zmianie: 12 nowych kart bez zagadki z dwiema odpowiedziami. Na stronach progów, poza przyjętą `lokomotywy-5`, na pasujące wyglądają jeszcze `plaza-5` (trudny, dziura 2/3, kawałek 4/3) i `wieze-7` (trudny, dziura 3/2, kawałek 3/3). **Decyzja użytkowniczki (2027-01-02, krok 2.7)**: „jak dla mnie nic nie jest mylace”. Oba rysunki zostają, tak jak `lokomotywy-5`; generator nie ma dla nich wyjątku.
- **Ocena użytkowniczki nowych kart, także pod względem stylu (2027-01-02, krok 2.5)**: „Są w porządku”. Niczego więcej nie pomijamy.
- Styl, który według sesji nadal trochę odstaje (zostaje na karcie): płaskie z ciemną kreską `auta`, `wieze`, `morskie-wydluzone`, `parasole` i w mniejszym stopniu `motyle`, `czajniki`; kreskówkowe buzie `ogrod-8`, `plac-zabaw-7`, `wiosna-polska-3`, `wiosna-polska-5`.
