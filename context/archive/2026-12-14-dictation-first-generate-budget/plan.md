# Budżet czasu pierwszego Generuj dyktanda graficznego — Implementation Plan

## Overview

Pierwsze Generuj dyktanda dla poziomu i kategorii buduje cały katalog obrysów (`catalogFor`, `src/lib/dictation/generate.ts`), potem korzysta z pamięci. Zmiana dodaje budżet CPU osobno dla każdego poziomu przy kategorii „Wszystkie” i obniża koszt budowania katalogu tak, by pierwsze Generuj trudnego mieściło się z zapasem w regule PRD „generowanie do 5 s” także na wolnym telefonie. Źródło: znalezisko F3 z przeglądu gh563-lato (GitHub 563); jesień (GitHub 564) dołoży kształtów, więc budżet ma złapać każdy następny przyrost.

## Current State Analysis

Pomiar `cpuClock()` zimnego pierwszego `generateDictationCard` (osobny proces, 3 przebiegi, kategoria „Wszystkie”, ten komputer):

| Poziom | kombinacji | różnych obrysów | zimne Generuj |
| ------ | ---------- | --------------- | ------------- |
| lat5   | 574        | 274             | 0,80–0,83 s   |
| lat6   | 660        | 316             | 1,0–1,2 s     |
| lat7   | 956        | 347             | 2,1–2,5 s     |

Telefon jest 4–5× wolniejszy, więc lat7 to 8–12 s: powyżej reguły 5 s. Liczba z przeglądu (ok. 1,1 s) to pomiar rozgrzanego procesu; zimny proces z JIT i wątkami GC (które `cpuClock` liczy) jest dwa razy droższy.

Profil lat7: koszt jest rozłożony na całą ścieżkę jednej kombinacji, w kluczach tekstowych `"col,row"`: `isConnected` 295 ms, `outlineProblems` 214, `silhouetteEdges` 198, `silhouetteOfCells` 147, `dictationCardProblems` 113, `dictationCardFromSilhouette` 106, `dictationSilhouette` 98, `cellSet` 92, `traceOutline` 62. Kombinacje, które różnią się tylko dziurami (wnętrze jest wypełnione), dają tę samą sylwetkę, a każda z nich przechodzi całą walidację od nowa; odrzuca się je dopiero po kluczu obrysu (`byKey`), czyli po zrobieniu całej pracy.

Test `engine.test.ts:33` mierzy trzy poziomy razem w 15 s i nie złapie jednego poziomu, który przekroczy 5 s.

### Key Discoveries:

- `catalogFor` składa kartę z samej sylwetki i poziomu (`dictationCardFromSilhouette`, `generate.ts:141`), więc wynik dla tej samej sylwetki jest zawsze ten sam i można go zapamiętać na czas budowy katalogu.
- `total` i `passing` z `dictationVariantCount` liczą kombinacje, nie różne obrysy; testy (`generate.test.ts:32–49`, `object-categories.test.ts:269–289`) czytają je i `distinctOutlines`, więc zapamiętanie wyniku nie może zmienić tych liczb.
- Katalog jest w pamięci procesu (`catalogs`, `generate.ts:60`); żeby zmierzyć zimne budowanie wiele razy w jednym procesie testu, potrzebna jest funkcja budująca bez pamięci.
- `cpuClock()` liczy czas CPU wszystkich wątków (`cpu-clock.ts`); AGENTS.md: budżet w testach mierzony nim, krótkie budżety przez średnią z wielu przebiegów.

## Desired End State

Zimne Generuj „Wszystkie” na lat7 mierzy poniżej 0,8 s CPU na tym komputerze (zapas 5× na wolny telefon daje poniżej 4 s), lat5 i lat6 mniej. Test dyktanda ma budżet na każdy poziom osobno i przy celowo zepsutej optymalizacji czerwienieje. Zbiór kart w katalogu (klucze, `total`, `passing`, `distinctOutlines`) jest taki sam jak przed zmianą, dla każdego poziomu i każdej kategorii. `npm test`, `npm run lint`, `npx astro check`, `npm run build` zielone.

## What We're NOT Doing

- Leniwego budowania „tylko dla losowanego kształtu” ani podziału katalogu na części: losowanie ma być jednostajne wśród różnych obrysów, a to wymaga znajomości całego zbioru; po optymalizacji pomiar nie uzasadnia ryzyka.
- Wstępnego wyliczania katalogu na etapie budowania (kodgen) ani rozgrzewania w tle po stronie UI.
- Zmiany reguł karty, szablonów, kształtów, poziomów ani wyglądu kartki.
- Budżetów dla innych kart (poza zakresem; dyktando jest tym, które pogłębia Lato).
- Wpisywania zmierzonych liczb kombinacji do testów (liczby rosną z katalogiem, „nie przypinaj liczb”).

## Implementation Approach

Najpierw test, który mierzy (Faza 1) i wykazuje, że budżet jest przekroczony lub blisko, potem optymalizacja pod ten test (Faza 2). Optymalizacja w dwóch krokach, mierzonych osobno: (a) zapamiętanie wyniku `dictationCardFromSilhouette` po sygnaturze sylwetki w obrębie jednego budowania katalogu, tak by kombinacje z tą samą sylwetką nie powtarzały walidacji, przy zachowaniu `total` i `passing`; (b) jeśli (a) nie wystarcza do celu, numeryczne klucze komórek zamiast tekstowych w `outline.ts` i `silhouetteEdges`. Równoważność pilnuje test porównujący katalog z naiwnym budowaniem po kombinacjach.

## Phase 1: Budżet CPU na poziom

### Overview

Test, który osobno dla lat5, lat6, lat7 mierzy zimne budowanie katalogu „Wszystkie”.

### Changes Required:

#### 1. Budowanie katalogu bez pamięci

**File**: `src/lib/dictation/generate.ts`

**Intent**: Wydzielić z `catalogFor` samo budowanie (`buildCatalog`) i wyeksportować je do testów, a `catalogFor` zostawić jako cienką pamięć nad nim. Zachowanie publiczne bez zmian.

**Contract**: `export function buildDictationCatalog(level: DictationLevel, category: ObjectCategoryChoiceId): DictationCatalog`-podobny wynik (`total`, `passing`, `cards`); `catalogFor` woła go raz na `level.id:category`. Eksport opisany w komentarzu jako „dla testów”.

#### 2. Budżet na poziom

**File**: `src/lib/dictation/engine.test.ts`

**Intent**: Dla każdego z `DICTATION_LEVELS` zmierzyć `cpuClock()` kilku kolejnych budowań katalogu „Wszystkie” i porównać średnią z budżetem, osobny test na poziom z poziomem w nazwie. Test łączny 15 s zostaje jako dodatkowa siatka albo zostaje zastąpiony, jeśli nic już nie mierzy.

**Contract**: budżet = 5 s reguły PRD podzielone przez 5× (wolny telefon), zapisany w komentarzu z tym wyprowadzeniem; wartość po pomiarze po Fazie 2, w Fazie 1 wpisana wartość docelowa 800 ms średniej z 3 budowań (pierwsze budowanie zimne w procesie). Mierzone tylko `buildDictationCatalog`, bez losowania.

### Success Criteria:

#### Automated Verification:

- Nowe testy budżetu uruchamiają się i na kodzie sprzed optymalizacji lat7 czerwieni (wynik zapisany w `reviews/`): `node --experimental-strip-types --test src/lib/dictation/engine.test.ts`
- Pozostałe testy dyktanda zielone: `node --experimental-strip-types --test src/lib/dictation/generate.test.ts src/lib/object-categories.test.ts`
- Lint: `npm run lint`

#### Manual Verification:

- Wartość budżetu i jej wyprowadzenie w komentarzu są zrozumiałe.

---

## Phase 2: Tańsze budowanie katalogu

### Overview

Obniżyć koszt zimnego budowania przy niezmienionym zbiorze kart.

### Changes Required:

#### 1. Zapamiętanie wyniku po sylwetce

**File**: `src/lib/dictation/generate.ts`

**Intent**: W obrębie jednego budowania katalogu pamiętać wynik `dictationCardFromSilhouette` i werdykt (`maxCommands`, `dictationCardProblems`) po sygnaturze sylwetki (wymiary i komórki), żeby kombinacje o tej samej sylwetce nie przechodziły walidacji ponownie. `total` i `passing` liczą się jak dotąd, po jednym na kombinację.

**Contract**: `buildDictationCatalog` zwraca te same `total`, `passing`, zbiór i kolejność kart (pierwsze wystąpienie klucza) co wersja bez pamięci. Sygnatura zależy tylko od sylwetki (poziom jest stały w obrębie budowania).

#### 2. Numeryczne klucze komórek (jeśli pomiar po kroku 1 nie osiąga celu)

**File**: `src/lib/dictation/outline.ts`, `src/lib/dictation/generate.ts` (`silhouetteEdges`)

**Intent**: `cellSet`, `isConnected`, `outlineProblems`, `traceOutline`, `silhouetteEdges` na kluczach liczbowych (`row * stride + col`) zamiast tekstowych `"col,row"`. Zwracane wartości i wyjątki bez zmian.

**Contract**: sygnatury eksportowanych funkcji bez zmian; testy `outline.test.ts` przechodzą bez edycji.

#### 3. Test równoważności

**File**: `src/lib/dictation/generate.test.ts`

**Intent**: Test porównujący `buildDictationCatalog` z naiwnym budowaniem po kombinacjach (`dictationCardFor`, `dictationCardFromSilhouette`, `dictationCardProblems`) dla jednego poziomu i „Wszystkie” oraz jednej wąskiej kategorii: te same `total`, `passing`, klucze i kolejność.

**Contract**: referencyjne budowanie w pliku testowym, bez eksportu z kodu produkcyjnego.

### Success Criteria:

#### Automated Verification:

- Równoważność katalogu przed i po (odcisk kluczy, `total`, `passing`, `distinctOutlines` dla każdego poziomu × każdej kategorii, jednorazowy skrypt, wynik w `reviews/`)
- Budżety Fazy 1 zielone: `node --experimental-strip-types --test src/lib/dictation/engine.test.ts`
- Celowe zepsucie (wyłączenie pamięci) czerwieni budżet lat7; wynik w `reviews/`
- Zimne Generuj lat7 „Wszystkie” poniżej 0,8 s CPU w 3 pomiarach osobnych procesów
- `npm test`, `npm run lint`, `npx astro check`, `npm run build`, `npm run depcruise`

#### Manual Verification:

- Generuj dyktanda na poziomie trudnym w przeglądarce (dev) pokazuje kartę bez zauważalnej zwłoki; wygląd karty bez zmian.

---

## Testing Strategy

### Unit Tests:

- Budżet CPU zimnego budowania katalogu osobno dla lat5, lat6, lat7 („Wszystkie”), średnia z 3 przebiegów.
- Równoważność z naiwnym budowaniem (zbiór i liczby).
- Istniejące testy dyktanda, kształtów i kategorii bez edycji, poza dodanymi.

### Manual Testing Steps:

1. `npm run dev`, `/dictation`, poziom trudny, kategoria „Wszystkie”, pierwsze Generuj, potem kilka kolejnych.
2. Podgląd kilku kart na lat5/lat6/lat7 bez zmian wyglądu.

## Performance Considerations

Cel: zimne Generuj lat7 < 0,8 s CPU (reguła 5 s ÷ 5× wolniejszy telefon, z zapasem na rozgrzewkę). Przyrost kształtów jesieni (GitHub 564) ma się mieścić w budżecie; jeśli nie, test czerwieni i wymaga kolejnej optymalizacji, a nie podniesienia budżetu.

## References

- Znalezisko F3: przegląd implementacji `context/changes/gh563-lato` (archiwum lub zmiana)
- `src/lib/dictation/generate.ts:93` (`catalogFor`), `src/lib/dictation/outline.ts`, `src/lib/dictation/engine.test.ts:33`
- `src/lib/cpu-clock.ts`, AGENTS.md „Tests and CI”
- PRD: „generowanie do 5 sekund” (Nonogram i dyktando graficzne, Non-Functional Requirements)

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Budżet CPU na poziom

#### Automated

- [x] 1.1 Nowe testy budżetu uruchamiają się i na kodzie sprzed optymalizacji lat7 czerwieni
- [x] 1.2 Pozostałe testy dyktanda zielone
- [x] 1.3 Lint

#### Manual

- [ ] 1.4 Wartość budżetu i jej wyprowadzenie w komentarzu są zrozumiałe

### Phase 2: Tańsze budowanie katalogu

#### Automated

- [x] 2.1 Równoważność katalogu przed i po (każdy poziom × każda kategoria)
- [x] 2.2 Budżety Fazy 1 zielone
- [x] 2.3 Celowe zepsucie (wyłączenie pamięci) czerwieni budżet lat7
- [x] 2.4 Zimne Generuj lat7 „Wszystkie” poniżej 0,8 s CPU
- [x] 2.5 npm test, lint, astro check, build, depcruise

#### Manual

- [ ] 2.6 Generuj dyktanda na poziomie trudnym bez zauważalnej zwłoki, wygląd bez zmian
