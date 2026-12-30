<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Rysunki zamiast 60 prostych ikon

- **Plan**: brak `plan.md`; punktem odniesienia są decyzje z `change.md`
- **Scope**: cała zmiana
- **Reviewed phases**: none
- **Date**: 2026-12-30
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 4 observations

Przegląd zrobiła ta sama sesja, która pisała zmianę, bez osobnych agentów.

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

Wydruk próbny na papierze nie jest zrobiony i zostaje do sprawdzenia przez użytkowniczkę.

## Findings

### F1 — Komentarze dłuższe niż linia i brak miejsca arkuszy w opisie skryptu

- **Severity**: OBSERVATION
- **Impact**: LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/lib/drawings/catalog.ts:3, src/lib/size-order/generate.ts:36, src/lib/size-order/types.ts:13, scripts/shadows-cutout.mjs (`ICON_SHEETS`)
- **Detail**: Trzy komentarze wychodziły poza 120 znaków, a opis `ICON_SHEETS` nie mówił, gdzie leżą arkusze.
- **Fix**: Złamać linie i dopisać ścieżkę arkuszy.
- **Decision**: FIXED

### F2 — Drukuj przed wczytaniem obrazków

- **Severity**: OBSERVATION
- **Impact**: MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Safety & Quality
- **Location**: src/components/OddOneOutPicture.tsx, src/components/SizeOrderRowPicture.tsx
- **Detail**: Ikony były wektorami w HTML, teraz są plikami PNG, więc szybkie Drukuj może wydrukować puste miejsce. Tak samo działały już wcześniej wszystkie karty z rysunkami; ta zmiana zwiększa liczbę takich rzędów na dwóch kartach.
- **Fix**: Osobna zmiana dla wszystkich kart: Drukuj czeka na obrazki arkusza.
- **Decision**: ACCEPTED (osobna sesja)

### F3 — Większa miniatura „Od najmniejszego”

- **Severity**: OBSERVATION
- **Impact**: LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: public/thumbnails/\*/odnajmniejszego.svg
- **Detail**: Miniatura ma ok. 222 KB, bo rysunki są w niej osadzone. Mniej niż miniatura „Cieni” (ok. 448 KB), zbudowana tak samo.
- **Fix**: Brak w tej zmianie.
- **Decision**: ACCEPTED

### F4 — Czarna sylwetka arbuza

- **Severity**: OBSERVATION
- **Impact**: LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: public/drawings/ i `arbuz` w src/lib/odd-one-out/icons.ts
- **Detail**: Bez kolorów arbuz wygląda jak zaokrąglony trójkąt. Plik jest wspólny z „Cieniami”, więc białe pestki wymagałyby osobnej kopii.
- **Fix**: Osobna kopia z białymi pestkami, jeśli wydruk pokaże, że arbuz jest nieczytelny.
- **Decision**: DEFERRED (rozstrzygnie wydruk próbny)
