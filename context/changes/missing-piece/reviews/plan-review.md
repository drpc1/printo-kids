<!-- PLAN-REVIEW-REPORT -->

# Plan Review: Karta „Brakujący element” (S-81)

- **Plan**: context/changes/missing-piece/plan.md
- **Mode**: Deep (sprawdzone bezpośrednio, bez subagenta)
- **Date**: 2026-12-31
- **Verdict**: REVISE (po poprawkach: SOUND)
- **Findings**: 1 critical, 3 warnings, 2 observations

## Verdicts

| Dimension             | Verdict |
| --------------------- | ------- |
| End-State Alignment   | FAIL    |
| Lean Execution        | PASS    |
| Architectural Fitness | WARNING |
| Blind Spots           | WARNING |
| Plan Completeness     | WARNING |

## Grounding

Ścieżki i symbole z planu istnieją (`drawingBounds`, `shadowsEngine`, `useSheetPicturesReady`, `INVENTORY`, reguły `no-non-package-json` i `cards-only-through-engines`). `cienie.svg` ma 447 KB, a rysunków po odrzuceniu rodzin jest 472, jak w planie. `sharp` 0.35.4 ma w `package-lock.json` pakiet dla Linuksa. Skrót zgadza się z planem, a `## Progress` z fazami. US-57, US-58, FR-070, FR-071 i pytanie 34 są zajęte na `claude/shop-card`, jak podaje plan. `card-engines.ts` importuje dziś tylko swój test, więc tabela trafi do kodu jednej strony.

## Odpowiedzi na trzy pytania

1. **Tabela na Linuksie i Windows.** Dekodowanie jest bezpieczne: wszystkie 472 pliki to zwykłe PNG sRGB, 8 bitów, z przezroczystością i bez profilu koloru, a ten format jest bezstratny. Skalowanie w `sharp` prawdopodobnie da to samo: z włączonym i wyłączonym SIMD wynik był identyczny co do bajta. Na Linuksie tego nie uruchomiono, a biblioteka tego nie gwarantuje. Własne skalowanie usuwa wątpliwość (F2).
2. **Czy reguły wystarczą.** Dla kawałków z tego samego obrazka i zatwierdzonej listy części tak, po poprawkach F1 i F4. Dla kawałków z rodziny nie (F1).
3. **Czy faza 1 zmieści się w jednej sesji.** Nie, trzeba ją podzielić (F3).

## Findings

### F1 — Reguły przepuszczają zagadki z dwiema rozsądnymi odpowiedziami

- **Severity**: ❌ CRITICAL
- **Impact**: 🔬 HIGH — architectural stakes; think carefully before deciding
- **Dimension**: End-State Alignment
- **Location**: Implementation Approach, reguła 6; faza 1 i 2
- **Detail**: Przykłady w `dwie-odpowiedzi.png` przechodzą wszystkie reguły: ogon innego lisa, inna gałka lodów, inny czubek rakiety. Miara brzegu ma dwie wady. Toleruje przesunięcie o 1 px, czyli ok. 1 mm, więc ten sam kontur przesunięty o 2–3 mm liczy jako „nie pasuje”. Zakłada też, że brzeg dobrego kawałka wynosi ok. 0, a przy siatce 3×3 w 315 z 2419 pól przekracza on próg 0,06 (najwięcej 0,28), bo kontur biegnie wzdłuż cięcia. Z 11 826 dopuszczonych par z rodziny 724 pasują brzegiem przy tolerancji 3 px, a 177 ma brzeg gorszy od dobrego o mniej niż 0,03 lub nawet lepszy. Dla tego samego obrazka to 121 i 45 z 11 351.
- **Fix A ⭐ Recommended**: Reguła 6 dostaje tolerancję 3% boku obrazka i drugi warunek: brzeg błędnego jest gorszy od brzegu dobrego co najmniej o próg (start: 0,03). Kawałki z rodziny mają własne, wyższe progi (start: 0,10 i 0,06). Próg wybiera użytkowniczka z arkusza par najbliższych granicy, z błędnym kawałkiem wklejonym w dziurę, w kolorze i w szarości. W fazie 2 podgląd zaczyna od takich par.
  - Strength: Odrzuca pokazane przykłady, a materiału zostaje dużo: 2005 z 2021 dziur z tego samego obrazka i 1532 z 1886 dziur z rodziny (przy progach dla rodziny).
  - Tradeoff: Jeden arkusz więcej do obejrzenia, jeśli wyższy poziom ma kawałki z rodziny.
  - Confidence: HIGH — policzone na wszystkich 472 rysunkach.
  - Blind spot: Liczba dziur to dziury z co najmniej trzema kandydatami; nie sprawdzono, czy ci trzej różnią się między sobą.
- **Fix B**: Zrezygnować z kawałków z rodziny; trudność rośnie przez dowolną dziurę i siatkę 4×4. Miara poprawiona jak w A, bez progów dla rodziny i bez arkusza.
  - Strength: Mniejsza tabela, bez reguły 8 i bez listy rodzin „w wersjach”.
  - Tradeoff: Odpada wariant trudności, który miał być na makiecie.
  - Confidence: MEDIUM — nie wiadomo, czy sama siatka 4×4 jest wystarczająco trudna.
  - Blind spot: Nikt jeszcze nie widział tych wariantów na papierze.
- **Decision**: FIXED via Fix A

### F2 — Zgodność tabeli między Windows a Linuksem zależy od `sharp`

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Architectural Fitness
- **Location**: Critical Implementation Details, „Tolerancja testu tabeli”; faza 2, punkt 2
- **Detail**: Plan godzi się na niepewność i pomija pary bliżej niż 0,005 od progu, a to właśnie one są najważniejsze. Tolerancja nie jest potrzebna: dekodowanie PNG jest bezstratne, a resztę można policzyć na liczbach całkowitych.
- **Fix**: `sharp` tylko dekoduje plik. Białe tło, wycięcie i skalowanie (średnia pól na liczbach całkowitych) liczy `measure.ts`, a test wymaga pełnej zgodności z tabelą. Makieta w fazie 1 używa tej samej miary, bo inne skalowanie daje inne wartości, a progi zatwierdza się na niej.
- **Decision**: FIXED

### F3 — Faza 1 jest za duża na jedną sesję

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Plan Completeness
- **Location**: Phase 1
- **Detail**: Faza łączy skrypt makiety z co najmniej siedmioma kartkami, arkusz ok. 100 dziur, przegląd 472 rysunków w powiększeniu i zmiany w sześciu dokumentach. W środku czeka na wydruk i decyzje, od których zależą zasady w PRD. Zależy też od nich, które rysunki trzeba obejrzeć.
- **Fix**: Dwie sesje w tej samej fazie i na tej samej gałęzi. Sesja 1a: kartki, lista części i przegląd tylko rysunków, które są na kartkach i na liście; kończy się wydrukiem i decyzjami. Sesja 1b: przegląd pozostałych rysunków potrzebnych wybranym poziomom, arkusz par granicznych (jeśli są kawałki z rodziny), zasady w dokumentach.
  - Strength: Przegląd obejmuje tylko to, czego karta użyje, a zasady pisze się po decyzjach.
  - Tradeoff: Jedna sesja więcej.
  - Confidence: HIGH — podział wypada tam, gdzie praca i tak czeka na wydruk.
  - Blind spot: None significant
- **Decision**: FIXED

### F4 — Zatwierdzona dziura może dostać kawałki, których użytkowniczka nie widziała

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Blind Spots
- **Location**: Phase 1, punkt 2; Phase 2, punkt 1
- **Detail**: Arkusz pokazuje przy dziurze trzy błędne kawałki, ale lista zapisuje tylko dziurę i nazwę części. Generator losuje z całej tabeli, a przy siatce 3×3 kandydatów jest do ośmiu.
- **Fix**: Arkusz pokazuje wszystkie dozwolone błędne kawałki przy dziurze. Użytkowniczka może skreślić dziurę albo pojedynczy kawałek, a lista zapisuje skreślone kawałki w polu `without`.
- **Decision**: FIXED

### F5 — Test kwadratu nie zauważy uciętych wąsów i czubków

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Blind Spots
- **Location**: Phase 2, punkt 1
- **Detail**: Kwadrat powstaje z maski 64×64, która gubi cienkie linie, a test sprawdza go z tą samą maską. W plikach PNG kwadrat ucina wąsy `mysz-2` oraz czubki `latarnia-2` i `pagoda-2` (śladowo także `kukurydza-2`).
- **Fix**: Skrypt tabeli i test sprawdzają na pikselach PNG, że poza kwadratem nie ma rysunku. Rysunek, który wystaje, dostaje większy kwadrat z tej samej funkcji `pictureSquare`.
- **Decision**: FIXED

### F6 — Konflikty ze „Sklepikiem” zaczynają się przed fazą 3

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Completeness
- **Location**: Implementation Approach
- **Detail**: Plan pilnuje kolejności dopiero w fazie 3. Fazy 1 i 2 „Sklepika” nie są jeszcze w `main`, a zmieniają te same miejsca: tabele w PRD i `prd-index.md`, glosariusz, roadmapę i jednolinijkowy skrypt `test` w `package.json`.
- **Fix**: Dopisać, że gałąź, która wchodzi druga, scala `origin/main` i zachowuje wpisy obu kart, a po scaleniu sprawdza, czy skrypt `test` ma pliki obu kart.
- **Decision**: FIXED
