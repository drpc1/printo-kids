# Karta „Brakujący element” (S-81) — plan implementacji

## Overview

Nowa karta do druku, zawsze w kolorze: w obrazku brakuje kwadratowego kawałka, a dziecko zakreśla pasujący spośród czterech. Najłatwiejszy poziom jest dla dziecka, które rozpoznaje rzecz, ale nie porównuje jeszcze brzegów.

## Current State Analysis

Z `frame.md`: dziecko widzi dziurę, a nie dobry kawałek. Jedna odpowiedź znaczy więc, że żaden z trzech błędnych kawałków nie pasuje do obrazka wokół dziury, ani w kolorze, ani w szarości. Samo porównanie kawałków ze sobą tego nie zapewnia. Kodu karty nie ma; PRD, glosariusz i `prd-index.md` jej nie znają.

### Key Discoveries:

- **Dane o kolorach.** Rysunki to pliki PNG 400×400 (`public/drawings/`, `public/shadows/`), a kod zna tylko maskę 64×64 i histogram kolorów. Generator nie potrzebuje jednak kolorów, tylko odpowiedzi „ten kawałek nie pasuje do tej dziury”. Taka tabela dla całego katalogu i siatki 3×3 ma ok. 37 KB (7 KB po kompresji), a dla 4×4 ok. 91 KB (19 KB). Policzenie jej z plików trwa kilkanaście sekund.
- **Siatka 2×2 odpada** (`grid-check.mts`, 472 rysunki wybranych rodzin). Lewa i prawa ćwiartka bywają lustrzane (korona, czapka), a dziecko, które nie patrzy na brzegi, ich nie odróżni. Po odrzuceniu lustrzanych par zostaje 81 rysunków przy 2×2 i 334 przy 3×3.
- **Losowa dziura nie jest łatwa** (`latwy-siatki.png`). Przy 3×3 często znika miejsce bez nazwy, na przykład dół kubka. Dziecko, które szuka części rzeczy, potrzebuje dziury po głowie, kole albo uchu.
- **Dwa rodzaje rodzin.** Kawałek z rodziny jest podobny tylko tam, gdzie rodzina to jedna rzecz w wersjach (`lokomotywy`, `konewki`, `motyle`). W rodzinach tematycznych (`plaza`, `podroz`, `bajka`) od razu widać, że jest z innej rzeczy.
- **Wady wycięcia** wykrywa tylko oko: automat znalazł plamki na etykiecie `szkola-2`, a smug przy `klucze-3` nie.
- **Geometria.** `drawingBounds` (`src/lib/drawings/bounds.ts`) daje obrys rysunku z maski, więc ten sam kwadrat obrazka da się policzyć w skrypcie, na stronie i w miniaturze.
- **Karta z samym poziomem.** Wzorem ustawień, silnika i strony są „Cienie”: `src/lib/shadows/engine.ts`, `src/components/ShadowsGenerator.tsx`, `ShadowsSheet.tsx`.
- **Drukuj czeka na obrazki** bez dodatkowej pracy: `useSheetPicturesReady` czyta elementy `<image>` z arkusza.
- **Brzeg dobrego kawałka nie jest zerowy** (`reviews/plan-review.md`). Przy 3×3 w 315 z 2419 pól jego niezgodność przekracza 0,06, bo kontur biegnie wzdłuż cięcia. Do tego tolerancja 1 px uznaje ten sam kontur przesunięty o 2–3 mm za niepasujący. Przez to przechodzą zagadki z dwiema rozsądnymi odpowiedziami (`reviews/dwie-odpowiedzi.png`), głównie z kawałkami z rodziny.
- **`sharp`** jest dziś tylko zależnością pośrednią. Test, który go importuje, wymaga wpisu w `devDependencies` (reguła `no-non-package-json` w `.dependency-cruiser.cjs`).

## Desired End State

Rodzic otwiera z katalogu „Brakujący element”, wybiera poziom, klika Generuj i drukuje jedną stronę A4 w kolorze. W każdej zagadce pasuje dokładnie jeden kawałek, także na wydruku w odcieniach szarości. Na najłatwiejszym poziomie zawsze brakuje części, którą dziecko umie nazwać. Zmiana poziomu przy pokazanej karcie układa nową, a zmiana postaci zostawia tę samą. Profil pamięta poziom. Katalog pokazuje kartę pod „Spostrzegawczość”, a „Jak to działa” ją opisuje, w sześciu językach.

## What We're NOT Doing

- Gra na ekranie, głośnik, „Pokaż rozwiązanie”.
- Przełącznik „Kolory”, kategorie obrazków do wyboru.
- Siatka 2×2, kawałki obrócone albo odbite, kształt inny niż kwadrat, dziura poza siatką.
- Rodziny z kreskówkowymi buzkami i pozami (lista niżej). Na innych kartach zostają bez zmian.
- Kolory pikseli w kodzie i liczenie kawałków w przeglądarce.
- Obrazki narysowane dla „Sklepiku”.
- Stryker na nowym module.

## Implementation Approach

Cztery fazy (zatwierdzone 2026-12-31). Każda ma osobną sesję, gałąź z `origin/main` i PR do `main`; faza 1 idzie dalej na gałęzi planu. Fazy z kodem mają `/10x-impl-review` przed PR. Faza 2 rusza po akceptacji makiety. „Sklepik” (`shop-card`) jest już w `main` ze wszystkimi fazami kodu, więc faza 3 na nic nie czeka i dopisuje kartę obok niego w katalogu, profilu i tłumaczeniach. Przed każdą fazą gałąź scala `origin/main` i zachowuje cudze wpisy we wspólnych plikach: PRD, `prd-index.md`, glosariuszu, roadmapie i skrypcie `test` w `package.json`.

Nazwy: karta `brakujacy`, strona `/missing-piece`, `src/lib/missing-piece/`, `MissingPieceCard`, `MissingPieceSettings { level }`, `MissingPieceGenerator`, `MissingPieceSheet`. Domena: „zagadka” (`puzzle`), „dziura” (`hole`), „kawałek” (`piece`), „część” (`part`: nazwana rzecz w dziurze, np. głowa).

Model: `MissingPieceCard { levelId, puzzles: { pictureId, hole: Cell, pieces: Cell[] }[] }`, gdzie `Cell { col, row }`. Kawałki są zawsze z obrazka zagadki, a dobry to ten z polem dziury.

**Dane.** Skrypt porównuje kawałki w plikach PNG i zapisuje tabelę dozwolonych par. Generator i reguły czytają tylko tabelę, więc działają od razu, tak samo w przeglądarce i w Node. Osobny test liczy miary od nowa z plików i porównuje je z tabelą.

**Rodziny, które nie wchodzą** (decyzja 2026-12-31): `morskie-kawaii`, `kraby`, `zwierzatka`, `autka`, `astronauci`, `pilkarze`, `baletnice`, `rycerze`, `dziewczynki`, `chlopcy`, `roboty`, `balwanki`, `stracharze`, `samoloty`, `klucze`, `lampki`. Od 2027-01-02 nie wchodzi też 18 rodzin, które stylem odstają od reszty: płaskie (`dinozaury`, `lodki`, `konewki`, `drzewa`, `pojazdy-specjalne`, `psy`, `sport`, `szkola`, `meble`) i z grubą czarną kreską (`chrzaszcze`, `korony`, `kapelusze`, `owoce-lata`, `letnie-rzeczy`, `lato-plaza`, `instrumenty`, `ryby-tropikalne`, `rakiety`). Karta stawia obok siebie trzy rysunki, więc różnice stylu widać od razu. Na innych kartach te rodziny zostają, a tu mogą wrócić, gdy dostaną nowe rysunki w stylu docelowym i ktoś obejrzy ich wycięcia.

Reguły karty, które sprawdza `missingPieceCardProblems`:

1. Liczba zagadek, siatka i rodzaj dziury są zgodne z poziomem, a kawałki to różne pola tej samej siatki tego samego obrazka.
2. Każdy rysunek jest z dopuszczonej rodziny; każda zagadka z innej rodziny.
3. Dziura i kawałki nie są ubogie: rysunek zajmuje co najmniej próg pola (start: 25%). Na najłatwiejszym poziomie dziura jest na zatwierdzonej liście części.
4. Zagadka ma cztery kawałki, a dokładnie jeden to dobry.
5. Każde dwa z czterech kawałków różnią się w kolorze i w szarości co najmniej o próg (start: 0,12).
6. Brzeg każdego błędnego kawałka nie zgadza się z obrazkiem wokół dziury, w kolorze i w szarości. Obowiązują dwa warunki: niezgodność przy tolerancji przesunięcia 3% boku obrazka wynosi co najmniej próg (0,09), a niezgodność przy tolerancji 1% jest większa niż u dobrego kawałka co najmniej o drugi próg (0,045).
7. Błędny kawałek nie jest prawie lustrzanym odbiciem dobrego (start: 0,12).
8. Odpadła razem z kawałkami z rodziny.
9. Dobre kawałki nie stoją we wszystkich zagadkach na tym samym miejscu.

Progi, liczbę zagadek, wielkości i skalę poziomów ustala faza 1. Pewne są dwie rzeczy: najłatwiejszy poziom ma siatkę 3×3, dziurę z listy części i kawałki z tego samego obrazka, a oś trudności wybiera użytkowniczka z wariantów na makiecie. Ustalone wartości są niżej.

## Ustalenia z fazy 1

Te wartości obowiązują w fazach 2–4. Powody i daty: `change.md`, „Decyzje po wydruku makiety”.

**Kartka.** Trzy zagadki na każdym poziomie, obrazek 7 cm. Kawałek ma wielkość dziury: ok. 2,3 cm przy siatce 3×3 i 1,75 cm przy 4×4. Druk zawsze w kolorze.

**Poziomy.** Błędne kawałki są zawsze z tego samego obrazka.

| Poziom | `grid` | `holes`   | Dziury | Rysunki | Rodziny |
| ------ | ------ | --------- | ------ | ------- | ------- |
| łatwy  | 3      | `czesci`  | 74     | 74      | 34      |
| średni | 3      | `dowolne` | 1110   | 195     | 47      |
| trudny | 4      | `dowolne` | 2410   | 293     | 50      |

Liczby pilnuje `generate.test.ts`: 306 rysunków z 53 rodzin, po odjęciu `SKIPPED_PICTURES`, z regułami 3 i 5–7. Dziura się liczy, gdy ma co najmniej jedną trójkę dobrych błędnych kawałków. Każdy poziom ma zapas.

**Progi** (`LIMITS` w `src/lib/missing-piece/measure.ts`): wypełnienie 25%; różnica kawałków 0,12; niezgodność brzegu 0,09 przy tolerancji 3% i przewaga 0,045 przy 1%; różnica lustrzana 0,12. Progi brzegu obowiązują od decyzji z 2027-01-01 (`change.md`, sesja 6); `miary.mts` i `poziomy.mts` mają jeszcze wartości z fazy 1.

**Odpadło**: kawałki z rodziny, a z nimi reguła 8, osobne progi, lista `VERSION_FAMILIES`, arkusz par granicznych (punkt 3 fazy 1) i krok 1.9. Numery pozostałych reguł się nie zmieniają, bo odwołują się do nich skrypty.

**Rysunki.** Tylko na tej karcie jest pominiętych 6 rysunków z wadą: `safari-5`, `safari-8`, `bajka-9`, `parasole-7`, `auta-8`, `plaza-6`, oraz 6 rysunków, w których błędny kawałek wygląda na pasujący: `wianki-5`, `auta-12`, `pagoda-2`, `szyszka-2`, `blok-2` i `lawenda-2` (`SKIPPED_PICTURES` w `src/lib/missing-piece/pictures.ts`). `pagoda-2`, `szyszka-2` i `blok-2` były jedynymi rysunkami swoich rodzin. Wady mają też `ryby-tropikalne-7`, `sport-1`, `sport-7`, `szkola-2`, `szkola-5` i `instrumenty-3`, a mylący kawałek `pojazdy-specjalne-1`: wypadły z całymi rodzinami i trzeba o nich pamiętać, gdy rodzina wraca. Rysunki z miękkim konturem zostają; ich ostrość na papierze sprawdza faza 4. Większy margines kwadratu mają rysunki z `WIDER_MARGIN` w `miary.mts`.

**Dziury.** Średni i trudny poziom mogą trafić na dziurę z listy części.

Faza 3 dopisuje „Brakujący element” do wiersza „Karty” w `context/domain/glossary.md`; teraz zmiana przesunęłaby całą tabelę, którą edytuje też inna sesja.

## Sesje i modele

| Faza | Model i rozumowanie                                      | Dlaczego wystarczy                                                                                                                      |
| ---- | -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| 2    | Opus 5.6, high                                           | Reguła jednej odpowiedzi, zgodność tabeli na dwóch systemach i testy, które mają wykryć złą zagadkę: błąd tu widać dopiero na papierze. |
| 3    | Sonnet 5.6, high; `/10x-impl-review` na Opus 5.6, medium | Strona, rejestry i teksty idą gotowym wzorem „Cieni” i „Sklepiku”, a testy pilnują kompletności. Mocniejszy model czyta całość raz.     |
| 4    | Sonnet 5.6, medium                                       | Wydruk ocenia użytkowniczka; sesja zmienia co najwyżej kilka wartości i dokumenty.                                                      |

## Critical Implementation Details

- **Jeden kwadrat obrazka.** Skrypt tabeli, arkusz i miniatura muszą brać kwadrat z tej samej funkcji (`pictureSquare`: dłuższy bok obrysu z `drawingBounds` plus 4 jednostki, środek obrysu w środku). Inny kwadrat na stronie przesunąłby kawałki względem tych, które zmierzono. Maska 64×64 gubi cienkie linie, więc kwadrat ucina wąsy `mysz-2` i czubki `latarnia-2` i `pagoda-2`; takie rysunki mają większy margines, zapisany w danych i używany przez tę samą funkcję.
- **Ta sama tabela na każdym komputerze.** `sharp` tylko dekoduje PNG do pikseli RGBA 400×400, bo to jest bezstratne. Białe tło, wycięcie kwadratu i skalowanie do 96×96 (średnia pól ważona powierzchnią, na liczbach całkowitych) liczy własny kod. Test wymaga więc pełnej zgodności z tabelą na Windows i na Linuksie w CI, bez tolerancji.
- **Jedna miara od makiety do produktu.** Progi zatwierdza się na makiecie, a inne skalowanie daje inne wartości. Miary powstają w fazie 1 w `miary.mts`, a faza 2 przenosi je do `measure.ts` bez zmiany wyników.
- **Skrypty w `context/`** sprawdza `astro check`. Skrypt, który zostaje jako historia, dostaje `@ts-nocheck` z notatką.

---

## Phase 1: Makieta i zasady

### Overview

Użytkowniczka wybiera wygląd, liczbę zagadek i oś trudności z kartek 1:1, a z arkusza listę części. Dopiero potem zasady trafiają do dokumentów.

Faza ma dwie sesje na tej samej gałęzi:

- **Sesja 1a**: miary, kartki (punkt 1) i lista części (punkt 2) z przeglądem tylko tych rysunków, które są na kartkach i na liście. Kończy się commitem oraz wydrukiem i decyzjami użytkowniczki. Zamyka kroki 1.1–1.7.
- **Sesja 1b**: przegląd pozostałych rysunków, których potrzebują wybrane poziomy, i zasady w dokumentach (punkt 4). Zamyka kroki 1.8 i 1.10; punkt 3 i krok 1.9 odpadły.

### Changes Required:

#### 1. Makieta

**File**: `context/changes/missing-piece/miary.mts`, `makieta.mts`, `makieta-*.png`, `makieta.pdf`

**Intent**: Kartki do wydruku w skali 1:1, które odpowiadają na pytania „Zostaje na makietę” z `frame.md`. Punktem wyjścia jest `missingPiece` w `context/changes/new-cards-mockups/mockup.mts`.

**Contract**: `miary.mts` ma miary z `pieces-check.mts` i różnicę lustrzaną z `grid-check.mts`, ale z własnym skalowaniem i z regułą 6 z tego planu. Każda kartka spełnia reguły 1–9, ma postać z poleceniem „Którego kawałka brakuje? Zakreśl go.” i margines co najmniej 10 mm. Kartki:

- łatwy poziom z 2, 3 i 4 zagadkami (obrazek ok. 9, 7 i 5,5 cm);
- jedna z nich drugi raz w odcieniach szarości;
- każde utrudnienie osobno, przy tej samej liczbie zagadek: dowolna dziura z tego samego obrazka, kawałki z rodziny, siatka 4×4.

#### 2. Lista części i przegląd wycięć

**File**: `context/changes/missing-piece/czesci.mts`, `czesci-*.png`, `wyciecia.png`

**Intent**: Na arkuszu jest ok. 100 dziur, każda z nazwą części i wszystkimi dozwolonymi błędnymi kawałkami. Użytkowniczka skreśla dziury, w których dziecko nie wie, czego szuka, i pojedyncze kawałki, które też by pasowały. Sesja ogląda w powiększeniu rysunki, których karta użyje (podział między 1a i 1b wyżej), a na `wyciecia.png` daje tylko podejrzane.

**Contract**: `czesci.mts` zawiera `{ pictureId, col, row, part, without? }[]`, gdzie `without` to pola skreślonych kawałków. Po skreśleniach zostaje co najmniej 60 dziur z co najmniej 20 rodzin, każda z trzema kawałkami, które spełniają regułę 5; jeśli mniej, sesja dokłada nowe do przejrzenia. Rysunek z wadą jest pomijany tylko na tej karcie. Jeśli ma zniknąć także z innych kart, dostaje zamiennik w osobnej zmianie. Rodziny „jedna rzecz w wersjach” są spisane w tym samym pliku.

#### 3. Arkusz par granicznych (odpadł: żaden poziom nie ma kawałków z rodziny)

**File**: `context/changes/missing-piece/graniczne.mts`, `graniczne-*.png`

**Intent**: Użytkowniczka wybiera progi reguły 6 dla kawałków z rodziny, patrząc na to, co one przepuszczają.

**Contract**: Pary z rodzin „jedna rzecz w wersjach”, od najbliższych progowi, z różnych rodzin. Przy każdej: obrazek z dziurą, dobry kawałek, błędny kawałek i obrazek z wklejonym błędnym kawałkiem, w kolorze i w szarości, jak w `reviews/dwie-odpowiedzi.png`. Użytkowniczka wskazuje, od którego miejsca żaden błędny kawałek nie pasuje; ten próg trafia do „Ustaleń z fazy 1”.

#### 4. Zasady w dokumentach

**File**: `context/foundation/prd.md`, `context/foundation/prd-index.md`, `context/domain/glossary/karty.md`, `context/foundation/roadmap.md`, `context/changes/missing-piece/change.md`, `plan.md`

**Intent**: Po akceptacji zapisać regułę w PRD, a decyzje, pomiary i daty w `change.md`. W tym planie powstaje sekcja „Ustalenia z fazy 1” z wartościami, które obowiązują w dalszych fazach.

**Contract**: Dwie US i dwa FR z następnymi wolnymi numerami. US-59 i FR-072 ma już kształt labiryntu, więc tu są to US-60, US-61, FR-073, FR-074 i Open Question 35 (próba z dzieckiem). Sekcja Business Logic „Karta „Brakujący element”” z tabelą poziomów, regułami i polskim poleceniem. Wiersze w tabelach „Profil i zapamiętane ustawienia”, „Umiejętności kart” i poleceń postaci; wpis w Non-Goals. W `prd-index.md` wiersz mapy i karta wśród wyjątków drukowanych zawsze w kolorze. Glosariusz: „Brakujący element”, „dziura”, „kawałek”, „część”. W roadmapie rozstrzygnięte „Unknowns” S-81.

### Success Criteria:

#### Automated Verification:

- Skrypt makiety kończy się bez błędu, a każda kartka spełnia reguły 1–9
- Lista części ma co najmniej 60 dziur z co najmniej 20 rodzin, a każda dziura ma trzy dobre błędne kawałki
- Typy i format: `npx astro check`, `npx prettier --check` na zmienionych plikach

#### Manual Verification:

- Użytkowniczka drukuje kartki w skali 1:1, w kolorze i w szarości, i wybiera liczbę zagadek oraz wielkość obrazka
- Użytkowniczka ocenia ostrość obrazka i, jeśli jest za słaba, wybiera rozwiązanie z listy w `frame.md`
- Użytkowniczka wybiera, co utrudnia wyższe poziomy, i ile ich jest
- Użytkowniczka akceptuje listę części i decyduje o rysunkach z wadą wycięcia
- Użytkowniczka akceptuje brzmienie zasad w PRD
- Użytkowniczka wybiera progi dla kawałków z rodziny z arkusza par granicznych (jeśli wyższy poziom je ma)
- Rysunki potrzebne wybranym poziomom są obejrzane w powiększeniu, a użytkowniczka decyduje o podejrzanych

**Implementation Note**: Po sesji 1a zatrzymaj się na wydruk i decyzje, a po sesji 1b na akceptację całej fazy. Bez niej nie zaczynaj fazy 2. Krótka próba łatwej kartki z dzieckiem jest mile widziana, ale nie blokuje. Jeśli użytkowniczka wybierze wycinanie rysunków od nowa, zmień plan przed fazą 2.

---

## Phase 2: Logika karty

### Overview

Miary, tabela kawałków, reguły, generator i układ A4 z testami, bez strony i bez wpisu w katalogu. Faza idzie przez `/10x-tdd`.

### Changes Required:

#### 1. Rysunki, części i kwadrat obrazka

**File**: `src/lib/missing-piece/pictures.ts`, `src/lib/missing-piece/pictures.test.ts`

**Intent**: Zaakceptowane rodziny, pominięte rysunki i lista części jako dane produktu oraz jedna funkcja kwadratu.

**Contract**: `MISSING_PIECE_FAMILIES`, `SKIPPED_PICTURES`, `TELLING_PARTS: { pictureId, cell, part, without? }[]`, `pictureSquare(id): { x, y, side }` w pudełku 100×100, z większym marginesem dla rysunków z krótkiej listy. Test: identyfikatory istnieją w `src/lib/drawings/catalog.ts`, listy się nie powtarzają. Test w `pieces.test.ts` sprawdza na pikselach PNG, że poza kwadratem nie ma rysunku.

#### 2. Miary, skrypt i tabela

**File**: `src/lib/missing-piece/measure.ts`, `measure.test.ts`, `scripts/missing-piece-table.mjs`, `src/lib/missing-piece/pieces.data.ts`, `pieces.ts`, `pieces.test.ts`, `package.json`

**Intent**: Czyste funkcje liczą miary na tablicach pikseli. Skrypt dekoduje PNG przez `sharp`, resztę liczy `measure.ts`, a wynik zapisuje w tabeli. Karta pyta tabelę o pary.

**Contract**: `measure.ts` ma skalowanie i miary z `miary.mts` (wypełnienie, różnica, różnica lustrzana, dwa warunki brzegu z reguły 6), liczone w kolorze i w szarości, oraz progi z „Ustaleń z fazy 1”. `pieces.ts` udostępnia `isFull(pictureId, grid, cell)`, `differs(pictureId, grid, a, b)`, `isWrongFor(pictureId, grid, hole, piece)`; nieznany rysunek i kawałek z `without` dają `false`, czyli zakaz. Zakaz z `without` dotyczy siatki 3×3 na każdym poziomie. Tabela obejmuje siatki 3×3 i 4×4, tylko pary z tego samego obrazka. Nowy PNG, zmieniona lista rodzin albo próg wymagają `npm run missing-piece:table`; komunikat testu podaje to polecenie. `sharp` trafia do `devDependencies` w wersji z `package-lock.json`.

#### 3. Poziomy, karta, generator, silnik

**File**: `src/lib/missing-piece/levels.ts`, `card.ts`, `generate.ts`, `engine.ts` i ich testy

**Intent**: Generator układa kartę, a reguły sprawdzają ją niezależnie od niego.

**Contract**: Poziom to `{ id, puzzleCount, grid: 3 | 4, holes: "czesci" | "dowolne" }`: łatwy, średni, trudny według tabeli w „Ustaleniach z fazy 1”. `missingPieceCardProblems(card, level)` ma osobny kod dla każdej z reguł 1–7 i 9; `missingPieceCardKey`; `answerOf` zwraca miejsce dobrego kawałka w każdej zagadce. `generateMissingPieceCard(random, level, previousKey)` z limitem prób i kartą różną od poprzedniej. `missingPieceSpec` i `missingPieceEngine` według `src/lib/shadows/engine.ts`, `contentKey` to poziom. `knownBad` co najmniej: dwa dobre kawałki, żaden dobry, błędny kawałek z pasującym brzegiem, uboga dziura, dwie zagadki z jednej rodziny, kawałek z `without`. `MissingPieceSettings` powstaje w `src/lib/missing-piece/`, a do `card-settings.ts` trafia w fazie 3.

#### 4. Układ A4

**File**: `src/lib/missing-piece/sheet.ts`, `layout.ts`, `layout.test.ts`, `package.json`

**Intent**: Milimetry każdego elementu według zaakceptowanej makiety.

**Contract**: `layoutMissingPieceSheet(card, instructionBoxHeight)` zwraca pola obrazka, dziury i czterech kawałków. Kawałek ma dokładnie wielkość dziury. Funkcja rzuca błąd przy przekroczeniu marginesu 10 mm albo nakładaniu się pól. Nowe pliki testów dopisane do skryptu `test`.

### Success Criteria:

#### Automated Verification:

- Testy jednostkowe: `npm test`
- Lint, zależności i typy: `npm run lint`, `npm run depcruise`, `npx astro check`
- Tabela zgadza się z miarami policzonymi od nowa z plików PNG
- Karta na każdym poziomie powstaje w mniej niż 5 s czasu CPU, bez wyczerpania prób na 500 ziarnach

#### Manual Verification:

- Podgląd kart z prawdziwego generatora, po kilka na poziom, w kolorze i w szarości: użytkowniczka nie znajduje zagadki z dwiema dobrymi odpowiedziami
- Podgląd zagadek najbliższych progom na każdym poziomie, z błędnym kawałkiem wklejonym w dziurę: żaden nie pasuje
- `/10x-impl-review` przed PR fazy

**Implementation Note**: Zagadka, którą użytkowniczka uzna za niejednoznaczną, podnosi próg albo wypada z listy, a nie dostaje wyjątku w generatorze.

---

## Phase 3: Strona, katalog, profil i języki

### Overview

Karta staje się dostępna dla rodzica. „Sklepik” jest już w `main`, więc faza rusza po scaleniu fazy 2.

### Changes Required:

#### 1. Ustawienia i rejestry

**File**: `src/lib/card-settings.ts`, `src/lib/cards.ts`, `src/lib/card-engines.ts`, `src/lib/card-levels.ts`, `src/lib/card-summary.ts`, `.dependency-cruiser.cjs` (i testy tych modułów)

**Intent**: Karta w katalogu, a jej poziom w profilu i ostatnich parametrach.

**Contract**: `brakujacy` z domyślnym najłatwiejszym poziomem; nieznana wartość wraca do domyślnej. Wpis katalogu: `href: "/missing-piece"`, `skills: ["spostrzegawczosc"]`, bez `onScreen`, w kolejności polskich tytułów. `INVENTORY` w teście silników: treść to poziom. Do reguły `cards-only-through-engines` dopisać `missing-piece`.

#### 2. Strona i arkusz

**File**: `src/pages/missing-piece.astro`, `src/components/MissingPieceGenerator.tsx`, `src/components/MissingPieceSheet.tsx`

**Intent**: Strona na `CardPage` i `useCardPage` z paskiem Postać · Poziom, według `ShadowsGenerator.tsx`.

**Contract**: Kawałek to zagnieżdżone `<svg>` z `viewBox` wyciętym z `pictureSquare`, z całym rysunkiem jako `<image>`. Dziura jest zakryta białym polem z przerywaną ramką i znakiem „?”, chyba że faza 1 ustali inaczej. Rysunek drukuje się zawsze w kolorze. Obrazki ładują się tak, żeby Drukuj na nie czekał (`useSheetPicturesReady`). Bez hexów i bez własnego `@page`.

#### 3. Teksty

**File**: `src/i18n/messages/<język>/` (`catalog`, `pages`, `levels`, `sheet`), `src/lib/sheet/card-instructions.ts`, `src/lib/plain-instruction-cards.test.ts`

**Intent**: Karta w sześciu językach rejestru. Teksty poza polskim są startowe; angielskie są na produkcji, więc użytkowniczka czyta je przed PR. Hiszpański i portugalski są w wariantach europejskich.

**Contract**: Opisy poziomów po polsku są w PRD (US-61). Opis karty i „Jak to działa” mówią, że karta drukuje się w kolorze i działa też na drukarce czarno-białej. `TWO_LINES` według wyniku testu.

| Język | Tytuł              | Polecenie                            |
| ----- | ------------------ | ------------------------------------ |
| pl    | Brakujący element  | Którego kawałka brakuje? Zakreśl go. |
| en    | Missing Piece      | Which piece is missing? Circle it.   |
| de    | Das fehlende Teil  | Welches Teil fehlt? Kreise es ein.   |
| es    | La pieza que falta | ¿Qué pieza falta? Rodéala.           |
| pt    | A peça que falta   | Que peça falta? Rodeia-a.            |
| fr    | La pièce manquante | Quelle pièce manque ? Entoure-la.    |

#### 4. Miniatury i testy przeglądarkowe

**File**: `scripts/build-thumbnails.mjs`, `public/thumbnails/<język>/brakujacy.svg`, `src/lib/cards.test.ts`, `src/lib/sheet/print-contract.test.ts`, `tests/e2e/missing-piece.spec.ts` i istniejące specy

**Intent**: Miniatura z prawdziwego generatora (najłatwiejszy poziom, stałe ziarno) i pokrycie drogi rodzica.

**Contract**: W miniaturze każdy PNG jest zapisany raz i używany przez `<use>`, bo zagadka pokazuje ten sam rysunek nawet pięć razy; plik nie jest większy niż `cienie.svg` (ok. 450 KB). Istniejące specy, które wyliczają karty, dostają „Brakujący element”, w tym `print-waits-for-pictures.spec.ts`. Nowy `missing-piece.spec.ts`: generowanie na każdym poziomie; poziom układa nową kartę, a postać zostawia tę samą; w każdej zagadce są cztery kawałki wielkości dziury; zapamiętanie po odświeżeniu; na telefonie Generuj i Drukuj się nie zasłaniają.

### Success Criteria:

#### Automated Verification:

- Testy jednostkowe: `npm test`
- Lint, zależności, typy i build: `npm run lint`, `npm run depcruise`, `npx astro check`, `npm run build`
- E2E na czterech projektach Chromium z własnym portem: `E2E_PORT=4399 npx playwright test --project=chromium --project=phone-360 --project=pixel-7 --project=tablet-768`
- Smoke na zbudowanym podglądzie: `BASE_URL=http://localhost:4399 npm run smoke`

#### Manual Verification:

- Użytkowniczka sprawdza każdy poziom i podgląd wydruku (jedna strona A4), z postacią i z „Brak”
- Miniatura, podsumowanie profilu i opis w „Jak to działa” są poprawne
- Teksty angielskie zaakceptowane; de, es, pt i fr sprawdzone wzrokowo na karcie (układ, łamanie)
- `/10x-impl-review` przed PR fazy

---

## Phase 4: Wydruk próbny

### Overview

Karta ze stagingu na papierze i z dzieckiem.

### Changes Required:

#### 1. Poprawki wartości (tylko jeśli wydruk ich wymaga)

**File**: `src/lib/missing-piece/levels.ts`, `sheet.ts`, `measure.ts`, `pictures.ts`, `pieces.data.ts`, `context/foundation/prd.md`, `context/foundation/roadmap.md`, `context/changes/missing-piece/change.md`

**Intent**: Wielkości, progi, liczba zagadek i lista części po próbie; zamknięcie Open Question i S-81.

**Contract**: Zmiana wartości trafia razem do kodu, testów i tabeli w PRD. Zmiana progu, rodzin albo rysunków wymaga nowej tabeli. Jeśli faza zmienia kod, ma `/10x-impl-review` przed PR.

### Success Criteria:

#### Automated Verification:

- Testy i build po poprawkach: `npm test`, `npm run build`

#### Manual Verification:

- Wydruk ze stagingu w skali 1:1, w kolorze i na drukarce czarno-białej, jest ostry i mieści się na jednej stronie (szarości na papierze nikt jeszcze nie sprawdził; do wydruku trzeba też rysunku z miękkim konturem, na przykład `zwierzeta-farma-5`)
- Dziecko, które rozpoznaje rzecz, ale nie porównuje brzegów, rozwiązuje najłatwiejszy poziom; użytkowniczka zapisuje, czy szuka brakującej części i czy rozumie polecenie
- Dziecko nie zakreśla rozsądnego kawałka, który karta uznaje za błędny; każdy taki przypadek użytkowniczka zapisuje
- `/10x-impl-review` przed PR, jeśli faza zmieniła kod
- Wynik próby zapisany w `change.md`, a S-81 zamknięte w roadmapie

---

## Testing Strategy

### Unit Tests:

- Miary na małych sztucznych obrazkach: ten sam kawałek daje różnicę 0; kontur przesunięty o 2% boku nie liczy się jako niezgodność; przy konturze biegnącym wzdłuż cięcia liczy się przewaga nad brzegiem dobrego; kawałek tylko innego koloru o tej samej jasności przechodzi w kolorze, a odpada w szarości; lustrzany odpada.
- Dziura w rogu, na brzegu i w środku: liczą się tylko boki, które stykają się z obrazkiem.
- Tabela: pełna zgodność z miarami z plików PNG. Skalowanie na małym obrazku daje wartości policzone ręcznie. Podmieniony PNG albo zmieniony próg daje czerwony test z poleceniem do uruchomienia.
- Każda z reguł 1–7 i 9 ma kartę, która ją łamie, i dostaje właściwy kod.
- Na wielu ziarnach i na każdym poziomie: karta jest poprawna, zagadki są z różnych rodzin, a na najłatwiejszym poziomie każda dziura jest na liście części.
- Każda pozycja listy części daje się ułożyć w zagadkę.
- Układ: kawałek ma wielkość dziury, nic nie przecina marginesu 10 mm, pola się nie nakładają.

### Integration Tests:

- `missing-piece.spec.ts`: droga rodzica od katalogu do wydruku i zapamiętanie poziomu.
- Istniejące specy wyliczające karty przechodzą z nową kartą.

### Manual Testing Steps:

1. Wydrukować makietę w kolorze i w szarości i rozwiązać każdą kartkę bez zaglądania do odpowiedzi.
2. Na stagingu wygenerować po pięć kart na poziom i szukać zagadki z dwiema rozsądnymi odpowiedziami.
3. Dać dziecku najłatwiejszy poziom, potem następny, bez podpowiadania.

## Performance Considerations

Generator tylko losuje z tabeli, więc budżet 5 s CPU na kartę jest bezpieczny. Kosztowny jest test, który dekoduje PNG (ok. 8 s dla 472 rysunków na komputerze użytkowniczki): stoi w osobnym pliku, żeby szedł równolegle z resztą, i nie ma budżetu czasu. Tabela trafia do kodu strony, dlatego obejmuje tylko używane siatki.

## Migration Notes

Nowy klucz `brakujacy` w ustawieniach jest opcjonalny, więc starsze profile wczytują się bez zmian. Przy wydaniu na produkcję trzeba dopisać kartę do listy w formularzach opinii Google (lista kart jest tam ręczna).

## References

- Framing: `context/changes/missing-piece/frame.md`
- Pomiary: `pieces-check.mts` i `przyklady-kawalkow.png` (cały katalog), `grid-check.mts` i `latwy-siatki.png` (wybrane rodziny, siatki 2×2 i 3×3)
- Recenzja planu: `reviews/plan-review.md`, przykłady: `reviews/dwie-odpowiedzi.png`
- Szkic: `context/changes/new-cards-mockups/brakujacy-kawalek.png`
- Wzory: `src/lib/shadows/engine.ts`, `src/lib/shadows/layout.ts`, `src/components/ShadowsGenerator.tsx`, `src/components/ShadowsSheet.tsx`, `scripts/build-thumbnails.mjs`
- Wzór planu: `context/changes/count-card/plan.md`, `context/changes/shop-card/plan.md`
- Issue: drpc1/printo-kids#818

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: Makieta i zasady

#### Automated

- [x] 1.1 Skrypt makiety kończy się bez błędu, a każda kartka spełnia reguły 1–9
- [x] 1.2 Lista części ma co najmniej 60 dziur z co najmniej 20 rodzin, a każda dziura ma trzy dobre błędne kawałki
- [x] 1.3 Typy i format: `npx astro check`, `npx prettier --check` na zmienionych plikach

#### Manual

- [x] 1.4 Użytkowniczka drukuje kartki w skali 1:1, w kolorze i w szarości, i wybiera liczbę zagadek oraz wielkość obrazka
- [x] 1.5 Użytkowniczka ocenia ostrość obrazka i, jeśli jest za słaba, wybiera rozwiązanie z listy w `frame.md`
- [x] 1.6 Użytkowniczka wybiera, co utrudnia wyższe poziomy, i ile ich jest
- [x] 1.7 Użytkowniczka akceptuje listę części i decyduje o rysunkach z wadą wycięcia
- [x] 1.8 Użytkowniczka akceptuje brzmienie zasad w PRD — 11655a51
- [x] 1.9 Użytkowniczka wybiera progi dla kawałków z rodziny z arkusza par granicznych (jeśli wyższy poziom je ma) — 11655a51
- [x] 1.10 Rysunki potrzebne wybranym poziomom są obejrzane w powiększeniu, a użytkowniczka decyduje o podejrzanych — 11655a51

### Phase 2: Logika karty

#### Automated

- [x] 2.1 Testy jednostkowe: `npm test` — ac5a6356
- [x] 2.2 Lint, zależności i typy: `npm run lint`, `npm run depcruise`, `npx astro check` — ac5a6356
- [x] 2.3 Tabela zgadza się z miarami policzonymi od nowa z plików PNG — ac5a6356
- [x] 2.4 Karta na każdym poziomie powstaje w mniej niż 5 s czasu CPU, bez wyczerpania prób na 500 ziarnach — ac5a6356

#### Manual

- [x] 2.5 Podgląd kart z prawdziwego generatora, po kilka na poziom, w kolorze i w szarości: użytkowniczka nie znajduje zagadki z dwiema dobrymi odpowiedziami — 0285ddf6
- [x] 2.6 `/10x-impl-review` przed PR fazy — ac5a6356
- [x] 2.7 Podgląd zagadek najbliższych progom na każdym poziomie, z błędnym kawałkiem wklejonym w dziurę: żaden nie pasuje — 0285ddf6

### Phase 3: Strona, katalog, profil i języki

#### Automated

- [ ] 3.1 Testy jednostkowe: `npm test`
- [ ] 3.2 Lint, zależności, typy i build: `npm run lint`, `npm run depcruise`, `npx astro check`, `npm run build`
- [ ] 3.3 E2E na czterech projektach Chromium z własnym portem: `E2E_PORT=4399 npx playwright test --project=chromium --project=phone-360 --project=pixel-7 --project=tablet-768`
- [ ] 3.4 Smoke na zbudowanym podglądzie: `BASE_URL=http://localhost:4399 npm run smoke`

#### Manual

- [ ] 3.5 Użytkowniczka sprawdza każdy poziom i podgląd wydruku (jedna strona A4), z postacią i z „Brak”
- [ ] 3.6 Miniatura, podsumowanie profilu i opis w „Jak to działa” są poprawne
- [ ] 3.7 Teksty angielskie zaakceptowane; de, es, pt i fr sprawdzone wzrokowo na karcie (układ, łamanie)
- [ ] 3.8 `/10x-impl-review` przed PR fazy

### Phase 4: Wydruk próbny

#### Automated

- [ ] 4.1 Testy i build po poprawkach: `npm test`, `npm run build`

#### Manual

- [ ] 4.2 Wydruk ze stagingu w skali 1:1, w kolorze i na drukarce czarno-białej, jest ostry i mieści się na jednej stronie
- [ ] 4.3 Dziecko, które rozpoznaje rzecz, ale nie porównuje brzegów, rozwiązuje najłatwiejszy poziom; użytkowniczka zapisuje, czy szuka brakującej części i czy rozumie polecenie
- [ ] 4.4 Dziecko nie zakreśla rozsądnego kawałka, który karta uznaje za błędny; każdy taki przypadek użytkowniczka zapisuje
- [ ] 4.5 `/10x-impl-review` przed PR, jeśli faza zmieniła kod
- [ ] 4.6 Wynik próby zapisany w `change.md`, a S-81 zamknięte w roadmapie
