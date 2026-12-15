<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Kategoria „Lato” z obiektami na kartach

- **Plan**: context/changes/gh563-lato/plan.md
- **Scope**: Full plan (Faza 4 „Cienie” wydzielona do PR #616, gałąź `claude/gh563-cienie-37e976`)
- **Reviewed phases**: 1, 2, 3, 5
- **Date**: 2026-12-13
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 4 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | WARNING |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

Bramki (uruchomione po każdej fazie): `npm test` 2384 testy, 0 niezaliczonych; lint 0 błędów; `npx astro check` 0 błędów; `npm run depcruise` bez naruszeń; `npm run build` przechodzi. Break-check w Fazach 2 i 3 przeszedł. e2e `summer-category.spec.ts` tylko w CI. Ręczne 2.6, 2.7, 3.5 czekają na staging. Kolejność paska w lipcu (Wszystkie, Lato, stałe; kreska po Lato) sprawdzona na funkcjach `objectCategoryChoicesOn` i `objectCategorySeparatorAfterOn`. `lato.ts` i kształty zgodne z JSON makiety pole po polu; 63 obiekty szablonów w każdym rozmiarze.

## Findings

### F1 — Wiersze stałych kategorii w PRD bez nowych obiektów wielokategoryjnych

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: context/foundation/prd.md:1170-1172
- **Detail**: Krab (Zwierzęta), kawałek arbuza (Jedzenie) i rozgwiazda (Przyroda) są w kodzie w tych kategoriach, ale wiersze Zwierzęta, Jedzenie, Przyroda tabeli katalogu ich nie wymieniają; wzór zimy wpisuje pingwina w Zwierzęta „(też Zima)”.
- **Fix**: Dopisać „krab ✓ (też Lato)”, „kawałek arbuza ✓ (też Lato)”, „rozgwiazda ✓ (też Lato)” w odpowiednich wierszach.
- **Decision**: FIXED — dopisane „krab ✓ (też Lato)”, „kawałek arbuza ✓ (też Lato)”, „rozgwiazda ✓ (też Lato)” w wierszach Zwierzęta, Jedzenie, Przyroda.

### F2 — Komentarz budżetu testu nonogramu myli liczbę wariantów

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: src/lib/nonogram/generate.test.ts:119-121
- **Detail**: „With Lato (gh563, 1023 hard variants)” czyta się jak 1023 wariantów Lata; 1023 to cały katalog na poziomie trudnym (Lato ma 195). Pomiary w przeglądzie: 4,2 s osobno, 11,4 s równolegle (komentarz mówi ~9 s i ~15,5 s; zależne od maszyny).
- **Fix**: Przeredagować na „cały katalog, z Latem 1023 warianty trudne; czas zależy od maszyny i równoległych plików”.
- **Decision**: FIXED — komentarz mówi o całym katalogu (1023 warianty trudne po Lecie) i o czasie zależnym od maszyny i równoległych plików.

### F3 — Pierwsze Generuj dyktanda „Wszystkie” na trudnym rośnie z każdą kategorią

- **Severity**: 💬 OBSERVATION
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Safety & Quality
- **Location**: src/lib/dictation/generate.ts:93 (`catalogFor`), src/lib/dictation/engine.test.ts:33
- **Detail**: Pierwsze Generuj na poziom i kategorię buduje katalog obrysów (potem z pamięci). Pomiar na komputerze: „Wszystkie” lat7 ok. 1,1 s (1099 kombinacji); na wolnym telefonie 4–5× wolniej, czyli blisko reguły 5 s. Test chroni łącznie trzy poziomy w 15 s, więc nie złapie przekroczenia na jednym. Nie powstało w tej zmianie, ale Lato i kolejne pory roku dokładają.
- **Fix A ⭐ Recommended**: Osobne zgłoszenie: budżet per poziom w `engine.test.ts` i ewentualnie leniwe budowanie katalogu
  - Strength: łapie problem, zanim jesień (#564) go przesunie; nie rozszerza tej zmiany.
  - Tradeoff: kolejna zmiana do zaplanowania.
  - Confidence: MED — pomiar z jednej maszyny.
  - Blind spot: rzeczywisty czas na telefonie nie zmierzony.
- **Fix B**: Zacieśnić budżet testu teraz, w tej gałęzi
  - Strength: od razu ochrona.
  - Tradeoff: poza zakresem planu; ryzyko fałszywych czerwonych na Windows.
  - Confidence: MED.
  - Blind spot: dobór progu bez pomiaru na telefonie.
- **Decision**: DEFERRED — Fix A: osobne zadanie (budżet per poziom w `engine.test.ts`, ewentualnie leniwy katalog), poza tą zmianą.

### F4 — „Jak to działa”: lista Lata bez obiektów wspólnych

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/pages/how-it-works.astro:45
- **Detail**: Lista Wiosny w tym samym zdaniu zawiera obiekty wspólne (tulipan, biedronka); lista Lata tylko nowe.
- **Fix**: Dopisać kilka wspólnych (truskawka, ananas, latarnia, rożek z lodami) do listy Lata.
- **Decision**: FIXED — lista Lata ma też truskawkę, ananasa, latarnię morską i rożek z lodami.

### F5 — Stara liczba kształtów „Skopiuj obrazek” w PRD

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: context/foundation/prd.md:1287
- **Detail**: „17 z 18 kształtów”; kod ma 38 kształtów dyktanda, 37 z `onCopyDrawing`. Nieaktualne już przed tą zmianą, Lato pogłębia rozjazd.
- **Fix**: Zmienić na „37 z 38 kształtów” (bez klucza poziomego).
- **Decision**: FIXED — „37 z 38 kształtów, wszystkie poza kluczem poziomym”.
