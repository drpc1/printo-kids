<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Stryker dla gry na ekranie, część druga (S-71)

- **Plan**: context/changes/stryker-m8-on-screen-2/plan.md
- **Scope**: Full plan
- **Reviewed phases**: 1, 2, 3, 4
- **Date**: 2026-12-16
- **Verdict**: NEEDS ATTENTION (po poprawkach F1–F4 bez otwartych uwag)
- **Findings**: 0 critical, 2 warnings, 2 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | WARNING |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

Zgodność z planem: configi, skrypty, §5a, AGENTS.md i liczby w wynikach zgadzają się; kod produktu bez zmian. Diff `roadmap.md` to status S-71 plus wyrównanie spacji tabeli przez prettier. Bramki (`npm test`, lint, `astro check`, `depcruise`, `build`) zielone po każdej fazie.

## Findings

### F1 — Mutant `dirty: true` po rozwiązaniu w krzyżówce nie jest równoważny

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/lib/math-crossword/play.ts:198
- **Detail**: `MathCrosswordPlayBoard.tsx:73-79` robi `zoom.reset()` tylko, gdy `dirty` zmienia się na `false`. Z mutantem `dirty` zostaje `true` po dobrym ✓, więc plansza zostaje przybliżona podczas pochwały. Opis „równoważny" w stryker-results.md jest błędny dla tego mutanta (mutant `replace: true` w tej samej linii jest równoważny).
- **Fix**: Dopisać `assert.equal(checked.dirty, false)` obok `solved === true` w teście poprawnego sprawdzenia w `math-crossword/play.test.ts`, poprawić opis w wynikach.
- **Decision**: FIXED (przegląd 2026-12-16, commit naprawczy)

### F2 — Wczesny powrót w `setLink` (kreska) nie jest równoważny

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Safety & Quality
- **Location**: src/lib/connect-play/play.ts:87
- **Detail**: Założenie „zaznaczona kropka nie ma kreski" jest fałszywe: zaznacz kropkę A bez kreski, stuknij kropkę B tej samej strony z kreską (przenosi zaznaczenie bez sprawdzania kreski), stuknij kropkę po drugiej stronie, do której B już ma kreskę. Oryginał zostawia stan, mutant ustawia `dirty: true` i zdejmuje B z `wrong`, więc po złym sprawdzeniu dziecko odzyskuje ✓ i traci czerwony znacznik bez zmiany kreski.
- **Fix**: Test w `clock/play.test.ts` (albo `shadows/play.test.ts`): po złym ✓ wykonać tę sekwencję i sprawdzić, że `wrong` i `dirty` się nie zmieniły, a `selected` to `null`; poprawić opis w wynikach i powtórzyć pełny przebieg `connect-play/play.ts`, bo wynik 98,20% pochodzi z przebiegu zawężonego do `line-hit.ts`.
  - Strength: Zamyka realną ścieżkę widoczną dla dziecka (zniknięcie czerwonego znacznika bez zmiany).
  - Tradeoff: Pełny przebieg Zegara trwa ok. 6 min.
  - Confidence: MED — sekwencja wynika z czytania kodu, test ją potwierdzi lub obali.
  - Blind spot: Czy UI pozwala na tę sekwencję (zaznaczenie przenoszone na kropkę z kreską).
- **Decision**: FIXED (przegląd 2026-12-16, commit naprawczy)

### F3 — Mutant regexu bez `^` w `typeDigit` krzyżówki przepuszcza klawisze F1–F12

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/lib/math-crossword/play.ts:96
- **Detail**: `"F1"` pasuje do `/[0-9]$/`; `digit-entry.typeDigit` zwraca tekst bez zmiany, ale linia 100 ustawia `replace: false`, więc klawisz F1–F12 przy uzbrojonym `replace` rozbraja zastępowanie, a następna cyfra dopisuje się do liczby (tylko fizyczna klawiatura). Mutant bez `$` jest równoważny.
- **Fix**: `pressKey(armed, CARD, "F1")` zwraca ten sam stan, `replace` zostaje `true` (obok asercji z `"x"`, `play.test.ts:251`); poprawić opis w wynikach.
- **Decision**: FIXED (przegląd 2026-12-16, commit naprawczy)

### F4 — Test „dokładnie 1,5 komórki” łączy granicę zapasu z remisem

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/lib/number-maze/play.test.ts (test „a point exactly 1.5 cells from the end's centre still reaches; a tie goes to the first free cell")
- **Detail**: Pierwsza asercja sprawdza granicę zapasu, nie remis; remis to dopiero druga.
- **Fix**: Rozdzielić na dwa testy.
- **Decision**: FIXED (przegląd 2026-12-16, commit naprawczy)
