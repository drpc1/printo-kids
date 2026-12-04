---
change_id: sequences-on-screen
researched: 2026-12-04
git_commit: c02cfd01
branch: claude/sequences-on-screen-fb82c8
---

# Research: Sekwencje na ekranie (S-64)

Pytanie: co S-64 bierze z gotowej powłoki widoku gry (S-56, S-61), co bierze z S-63 (prerequisite w roadmapie), jak karta Sekwencji wchodzi do widoku gry, i jak rozstrzygnąć PRD Open Questions 28 (liczby w palecie, mieszczenie na telefonie). Źródła: kod w tym worktree (= `origin/main` c02cfd01, po PR 540/541), PRD v8 (US-47, FR-057, „Karty na ekranie”, NFR o 56 px), roadmapa S-64, gałąź PR 542 (S-62) tylko do odczytu.

## Odpowiedź w skrócie

- **Z S-63 S-64 nie bierze nic technicznego.** S-63 jeszcze nie istnieje (brak gałęzi i folderu), a to, czego S-64 potrzebuje (powłoka, przycisk palety, ✓, pochwała, wyjście), jest już w `main` od S-61. Prerequisite „S-56, S-63” w `context/foundation/roadmap.md:50,205` wynika z kolejności decyzji użytkowniczki, nie z zależności w kodzie; do poprawki: „S-61” (powłoka). S-62 (PR 542) też nie zmienia powłoki — jego diff dotyka tylko własnych plików `OddOneOut*`, `src/lib/odd-one-out/play*`, słownika, roadmapy, `package.json` (lista testów) i opisu w `src/lib/cards.ts`.
- **Kształty w palecie: tylko kształty karty.** Odpowiedź pola z kształtem zawsze jest kształtem widocznym w tym samym rzędzie (reguła pokazuje pełną jednostkę przed pierwszą luką, `SHOWN_BEFORE`, `src/lib/sequence/rules.ts:24-34`), więc paleta z kształtami karty niczego nie zdradza i daje na kolorach kredkę każdego kształtu (`SequenceShapeColors` ma wpis tylko dla obecnych kształtów, `colors.ts:23,31-39`).
- **Liczby w palecie: pełne 1–20.** Liczby są tylko na Poziomie 4 (`levels.ts`: `mixed`, `down1`). Paleta z samymi liczbami z odpowiedzi zdradzałaby odpowiedzi, a liczby z kartki (widoczne) nie obejmują liczb z luk. Pomiar (300 kart na poziom, `generateSequenceCard`, skrypt poza repo): Poziom 4 ma w lukach do 11 różnych liczb (średnio 7,2) i do 12 pól z liczbą; Poziomy 1–3 nie mają liczb. 20 przycisków ≥ 56 px razem z kształtami nie mieści się na telefonie bez przewijania (niżej), więc OQ 28 wymaga decyzji w planie i makiety.

## Powłoka widoku gry (zaobserwowane, gotowe do użycia)

- `src/components/PlayShell.tsx:30-229`: pełnoekranowy dialog, wpis historii z tokenem, „Gra trwa. Wyjść?”, pochwała (`Praise`), przycisk „Nowa …”, układ `grid-rows-[auto_minmax(0,1fr)_auto]` i `play-wide:` (wariant w `src/styles/global.css:6`: poziomo i proporcja ≥ 5/4). Sloty: `board`, `boardAspect`, `controls`, `action`, `onGameKey`, `inProgress`, `praise`, `closed`. Komentarz w pliku: jedno zamontowanie na otwarcie.
- `src/components/PlayControls.tsx`: `PaletteButton` (rozmiar z `--tools`: `clamp(56px, (100vw − 12px − (tools−1)·8px)/tools, 88px)`, na szerokim `clamp(56px,13vh,80px)`; `used` = kreskowane puste pole — dla Sekwencji zawsze `false`, bo elementy się nie wyczerpują) i `RoundButton` (✓).
- Zły wynik: `WrongCellMark` (`src/components/WrongCellMark.tsx:11`, kwadrat w jednostkach planszy, `WRONG_SYMBOL_MOTION`) pasuje wprost do pola ciągu; S-61 dodało `WrongRowMark` dla rzędów.
- Wzorzec karty: `MoneyPlay.tsx` (154 linie) — stan w komponencie, reguły w `src/lib/money/play.ts`, `closed` gdy `card === null`, „Nowa karta” = Generuj strony. Paleta sudoku ma 10 narzędzi na 9×9 cyfr i zawija się w dwa rzędy (`SudokuPlay.tsx:133-175`) — precedens dwóch rzędów palety na telefonie.
- Przycisk „Rozwiąż na ekranie”: `CardPage` ma `onPlay` / `playDisabled` (`src/components/CardPage.tsx:43-44,70-75,197-206`).

## Karta Sekwencji (zaobserwowane)

- Model: `SequenceCard { levelId, fieldsPerRow, rows, key, shapeColors }`, `SequenceRow { rule, values (cały ciąg z odpowiedzią), gaps (rosnące indeksy luk) }` (`src/lib/sequence/generate.ts:17-34`). Odpowiedź luki to `row.values[gap]`; sprawdzenie to porównanie wartości, bez solvera. Jedna odpowiedź jest gwarantowana przez generator (odrzuca ciągi dwuznaczne względem całej listy reguł), więc warunek US-47 „ciąg spełniający inną regułę z tą samą odpowiedzią jest dobry” spełnia samo porównanie wartości.
- `SequenceItem = SequenceShape | number`, liczby 1–`SEQUENCE_NUMBER_MAX` = 20 (`rules.ts:5,8`). Kształty: 7 w kolejności katalogu `SEQUENCE_SHAPES` (`shapes.ts:3-13`).
- Poziomy (`levels.ts`): P1 5 pól × 5 rzędów (AB, 1 luka); P2 7 × 6 (1–2 luki); P3 8 × 7 (2 luki); P4 8 × 7 (2–3 luki; `mixed`, `down1`, `ABB`).
- Pomiar kształtów na karcie (300 kart): P1 4–7 różnych (najczęściej 6), P2 4–7 (najczęściej 7), P3 5–7, P4 3–7 (najczęściej 5). Luk z kształtem do 5 / 9 / 14 / 12 na P1–P4.
- Rysunek kształtu: `sequenceShapeOutline` (`shapes.ts`) zwraca `circle | polygon | path`; przełożenie na element SVG jest dziś wpisane w `SequenceSheet` w `SequenceGenerator.tsx:234-266` — do wydzielenia (np. `SequenceShapeGlyph`), żeby plansza gry i paleta nie kopiowały tego `switch`. Kolor: `sequenceShapeInk(shape, colors, card.shapeColors)` (`colors.ts:42-51`); na kolorach wypełnienie i kontur kredką.
- Puste pole na druku: ramka przerywana (`emptyFieldStroke`, `emptyFieldDash`) i „?” w rogu (`SequenceGenerator.tsx:205-229`). Widok gry nie ma tekstu, więc „?” odpada; ramka przerywana zostaje (US-47).
- `SequenceGenerator` nie ma `onPlay`; kolory nie układają nowej karty (`SequenceGenerator.tsx:87-95`), więc gra dostaje `colors` z paska jak `MoneyPlay`.

## Mieszczenie na telefonie (wyliczenie, do potwierdzenia makietą)

Projekt e2e `phone-360` to 360 × 780 (`playwright.config.ts:44-45`). Szerokość treści 348 px.

- **Pola ciągu.** 8 pól w rzędzie (P3, P4) na 348 px daje pole ok. 40 px; P2 (7 pól) ok. 46 px; P1 (5 pól) ok. 64 px. NFR PRD mówi o polu stuknięcia ≥ 56 px dla kart na ekranie; w pionie na P2–P4 nie da się tego spełnić rysunkiem pola. Stukalne są tylko luki, więc obszar stuknięcia luki może wychodzić poza ramkę w pionie (do wysokości rzędu) i w poziomie nad pola podane, ale dwie sąsiednie luki (np. dwie ostatnie) dzielą się szerokością (ok. 40–46 px). Precedens: sudoku 9×9 ma pole ok. 38 px (Business Logic „Sudoku na ekranie”). Do decyzji w planie i do zgłoszenia użytkowniczce jako odstępstwo od NFR albo jego interpretacja (56 px dla palety, nie dla pól ciągu).
- **Paleta P1–P3.** Do 7 kształtów + gumka = do 8 przycisków: dwa rzędy po 4–5 przy 56 px (5 × 56 + 4 × 8 = 312 px) — mieści się, jak paleta sudoku 9×9.
- **Paleta P4 z liczbami 1–20 naraz.** Do 7 kształtów + 20 liczb + gumka = do 28 przycisków ≥ 56 px: 6 rzędów po 5 ≈ 376 px samej palety, plus plansza (8 × 7 pól, ok. 300–340 px) i ✓ — nie mieści się w 780 px bez przewijania, a poziomo (780 × 360) tym bardziej.
- **Klawiatura liczb jako druga strona palety.** 20 liczb w siatce 5 × 4 ≈ 248 px na miejscu kształtów, z przełącznikiem stron: pion 360 × 780 ok. na styk (plansza zmniejsza się do ok. 36 px pola); poziom wymaga kolumny sterowania 4 × 56 + ✓ ≈ 330 px przy 348 px wysokości — na styk. Wymaga makiety.

## Wnioski dla planu

1. Bez zmian w powłoce; nowe: `src/lib/sequence/play.ts` (reguły jak `money/play.ts`: wartości luk, `tool`, `selected`, `dirty`, `solved`, `wrong` jako lista luk), `SequencePlayBoard`, `SequencePlay`, integracja w `SequenceGenerator` (`onPlay`, `playDisabled`, karta = `view.verified.card`).
2. Wydzielić rysunek kształtu (`SequenceShapeGlyph`) z `SequenceSheet`, bez zmiany wyglądu druku.
3. Paleta: kształty karty (kolejność katalogu, kredka z paska) + gumka; na P4 liczby 1–20. Rozstrzygnąć OQ 28 (patrz opcje niżej) makietą na `phone-360`, `pixel-7`, `tablet-768` w pionie i poziomie.
4. Pola: luki stukalne, pola podane nie; obszar stuknięcia luki większy niż ramka; odstępstwo od 56 px na P2–P4 w pionie do decyzji.
5. Zły wynik: `WrongCellMark` na złych lukach, bez dobrej odpowiedzi.
6. Konflikty z równoległymi zmianami: słownik (`context/domain/glossary.md`, sekcja „Karty na ekranie”), roadmapa, `package.json` (skrypt `test`) i `src/lib/cards.ts` edytuje też S-62 (PR 542), a S-66 ma dotknąć `cards.ts` i „Jak to działa”. Zmiany S-64 w tych plikach trzymać jako dopisane wiersze; zdanie o ekranie w opisie karty `sekwencje` (`cards.ts:120`) można dodać w miejscu, gdzie sudoku i „Kto ma więcej” mają swoje (S-56, S-61 dodały je w `description`), bez czekania na S-66.
7. Przeciąganie: PRD wyklucza je w M-8 (US-43, Non-Goals M-8: „przeciągania symboli”). Użytkowniczka podniosła temat 2026-12-04; do decyzji w planie, domyślnie bez przeciągania.

## Opcje dla OQ 28 (do decyzji w planie)

- **A. Dwie strony palety** (kształty | liczby) z przełącznikiem bez tekstu (ikony), tylko gdy karta ma liczby; liczby 1–20 w siatce 5 × 4. Przy „pole, potem symbol” wybór luki może sam przełączyć stronę na typ odpowiedzi (typ widać w rzędzie, więc nic nie zdradza).
- **B. Wszystko naraz** — nie mieści się (wyliczenie wyżej).
- **C. Liczby zawężone do zakresu kartki** (np. od najmniejszej do największej liczby rzędów z liczbami, ±2) — mniej przycisków, ale zakres często i tak bliski 1–20, a zawężenie podpowiada.
- **D. Klawiatura cyfr 0–9 z wpisywaniem dwucyfrowych liczb** — 10 przycisków, ale dwa stuknięcia na liczbę i stan „w połowie wpisanej liczby”, trudniejsze dla 7-latka i niezgodne ze stemplem.

## Luki

- Rzeczywiste rozmiary w px (pole, paleta, ✓) w pionie i poziomie potwierdza dopiero makieta / e2e układu.
- Klawiatura komputera: US-47 jej nie wymaga (wymagało US-43 dla sudoku); zakres do decyzji w planie.
