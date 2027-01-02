<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Karta „Brakujący element” (S-81)

- **Plan**: context/changes/missing-piece/plan.md
- **Scope**: Phase 2 of 4
- **Reviewed phases**: 2
- **Date**: 2027-01-01
- **Verdict**: NEEDS ATTENTION
- **Findings**: 0 critical 2 warnings 6 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | WARNING |

## Findings

### F1 — Próg brzegu przepuszcza kawałki, które wyglądają na pasujące

- **Severity**: ⚠️ WARNING
- **Impact**: 🔬 HIGH — architectural stakes; think carefully before deciding
- **Dimension**: Success Criteria
- **Location**: src/lib/missing-piece/measure.ts (`LIMITS`)
- **Detail**: Progi są takie jak w planie, więc to nie odstępstwo. W podglądzie przy progach kilka błędnych kawałków wygląda jednak na pasujące: `wianki-2` i `ryby-tropikalne-3` (trudny), `wianki-6` (średni), `wieze-8` (łatwy). Na stronach z podobieństwem dochodzą `ryby-tropikalne-1`, `blok-2` i `wiosna-polska-6` (trudny). Krok 2.7 wymaga, żeby żaden nie pasował.
- **Fix A ⭐ Recommended**: Podnieść oba progi brzegu dwa razy (0,12 i 0,06) i pominąć `ser-2`, `pizza-2` i `pojazdy-specjalne-8`.
  - Strength: Usuwa wszystkie wątpliwe pary znalezione w podglądzie (bez trzech pominiętych rysunków ich miara brzegu to 1,0–1,5 progu); zostaje 100 / 1726 / 3584 dziur przed pominięciem trzech rysunków.
  - Tradeoff: Lista części traci 10 pozycji ze 110, a średni i trudny ok. 5–8% dziur.
  - Confidence: MEDIUM — obejrzane są tylko pary najbliższe progom, po jednej z rysunku.
  - Blind spot: Pary dalej od progu na rysunkach z powtarzalnym wzorem.
- **Fix B**: Podnieść oba progi półtora raza (0,09 i 0,045) i pominąć pojedyncze rysunki.
  - Strength: Lista części traci tylko 3 pozycje.
  - Tradeoff: Zostają wątpliwe `lokomotywy-5` i `kosciol-2`, więc więcej rysunków trzeba pominąć ręcznie.
  - Confidence: MEDIUM — jak wyżej.
  - Blind spot: Jak wyżej.
- **Decision**: FIXED (Fix B, decyzja użytkowniczki 2027-01-01: 0,09 i 0,045). Decyzja z 2027-01-02: siedem rysunków pominiętych, `lokomotywy-5` zostaje (`change.md`, sesja 6)

### F2 — Testy nie sprawdzały różnorodności kart

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: src/lib/missing-piece/generate.test.ts
- **Detail**: Bez losowania rodzin, rysunków, dziur albo błędnych kawałków testy zostawały zielone, a rodzic dostawałby prawie te same zagadki.
- **Fix**: Test liczy różne rodziny, rysunki, dziury i zestawy kawałków na 500 ziarnach.
- **Decision**: FIXED

### F3 — Układ nie pilnował górnego marginesu

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/lib/missing-piece/layout.ts
- **Detail**: Ujemna wysokość polecenia dawała obrazek nad górnym marginesem bez błędu. Tylko przez błąd wywołującego.
- **Fix**: Granica pola to co najmniej 10 mm od góry; test z wysokością −30.
- **Decision**: FIXED

### F4 — Zabezpieczenia bez testu

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: src/lib/missing-piece/card.test.ts, layout.test.ts, levels.test.ts
- **Detail**: Podobieństwo do dobrego kawałka, którego nie ma na karcie, i poziomy nie miały testu; test układu nie mówił, który błąd sprawdza.
- **Fix**: Dopisane testy. Gałąź „two fields overlap” zostaje bez testu: przy równych rzędach wcześniej działa sprawdzenie marginesu.
- **Decision**: FIXED

### F5 — Rodziny z jednym rysunkiem trafiają się częściej

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Safety & Quality
- **Location**: src/lib/missing-piece/generate.ts (`drawPuzzles`)
- **Detail**: Rodziny losują się po równo, jak w „Cieniach”, więc np. `zoladz-2` wraca częściej niż pojedynczy kot. Na 3000 kartach łatwych najczęstszy rysunek był 204 razy, najrzadszy 20; na trudnym 147 i 5.
- **Fix**: Losować rodzinę z wagą liczby jej rysunków. · Strength: mniej powtórek · Tradeoff: duże rodziny (koty, lokomotywy) trafiają się częściej · Confidence: HIGH — mała zmiana w jednym miejscu · Blind spot: nie wiadomo, czy rodzic zauważy powtórki.
- **Decision**: PENDING

### F6 — Test tabeli jest drogi

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/lib/missing-piece/pieces.test.ts
- **Detail**: Ok. 30 s czasu CPU, 45–64 s na bardzo zajętym komputerze; plan zakładał kilkanaście. Test nie ma budżetu czasu i idzie równolegle z resztą, więc nie przerywa `npm test`.
- **Fix**: Liczyć brzeg dobrego kawałka raz na dziurę, jeśli CI pokaże, że test jest najdłuższy.
- **Decision**: PENDING

### F7 — Nowa rodzina `zwierzeta-swiata` nie jest na karcie

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Plan Adherence
- **Location**: src/lib/missing-piece/pictures.ts (`MISSING_PIECE_FAMILIES`)
- **Detail**: Rodzina doszła do katalogu po przeglądzie wycięć. Plan zatwierdza 74 rodziny i 460 rysunków, więc lista jest jawna, a nowa rodzina czeka.
- **Fix**: Obejrzeć 9 rysunków w powiększeniu, dopisać rodzinę i uruchomić `npm run missing-piece:table`. · Strength: więcej zwierząt · Tradeoff: nowe liczby dziur w teście i w planie · Confidence: HIGH — dane, nie kod · Blind spot: wycięć nikt nie oglądał.
- **Decision**: PENDING

### F8 — Nieaktualny komentarz o `sharp`

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: scripts/money-cut-images.mjs:4
- **Detail**: Komentarz mówił, że `sharp` nie jest zależnością projektu, a od tej fazy jest w `devDependencies`.
- **Fix**: Zostaje samo polecenie uruchomienia.
- **Decision**: FIXED
