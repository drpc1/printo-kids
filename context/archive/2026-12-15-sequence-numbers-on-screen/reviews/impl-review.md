<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: Sekwencje na ekranie: stałe, widoczne liczby do wyboru (GitHub 636)

- **Plan**: brak `plan.md`; kontraktem jest `context/changes/sequence-numbers-on-screen/mockup-decisions.md` (wariant B, 2026-12-18)
- **Scope**: Full change (commit b0df217d)
- **Reviewed phases**: none (zmiana bez planu fazowego)
- **Date**: 2026-12-18
- **Verdict**: APPROVED
- **Findings**: 0 critical, 2 warnings, 1 observation

## Verdicts

| Dimension | Verdict |
|-----------|---------|
| Plan Adherence | WARNING |
| Scope Discipline | WARNING |
| Safety & Quality | PASS |
| Architecture | PASS |
| Pattern Consistency | PASS |
| Success Criteria | PASS |

Success Criteria: `npm test` (2566/2567 pass, 0 fail), `astro check` 0 errors, `depcruise` bez naruszeń, e2e `sequences-on-screen*.spec.ts` 12 passed na 4 projektach, lint bez błędów.

## Findings

### F1 — Decyzja 6 obiecuje co najmniej 6 przycisków w rzędzie w poziomie, kod daje 3–5

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: context/changes/sequence-numbers-on-screen/mockup-decisions.md (decyzja 6), src/lib/sequence/wide.ts
- **Detail**: Dokument mówi „w poziomie blok ma co najmniej 6 przycisków w rzędzie”. `wideColumns` liczy kolumny z wysokości ekranu (min 3; 4 na 780×360, 5 na 568×320). Makieta mogła dać 6, bo przesuwała planszę w lewo; wdrożenie trzyma planszę większą.
- **Fix**: Przepisać decyzję 6: „w poziomie tyle przycisków w rzędzie, ile potrzeba, żeby rzędy mieściły się w wysokości (min. 3; 4 na 780×360), plansza bierze resztę”.
- **Decision**: FIXED (decyzja 6 przepisana na stan faktyczny)

### F2 — Układ „obok siebie” włączony także na Poziomach 1–3, bez liczb

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Scope Discipline
- **Location**: src/components/SequencePlay.tsx (`controlsBeside`, `--wide-width`)
- **Detail**: `controlsBeside` i szerokość bloku są ustawione zawsze. Na kartach bez liczb (Poziomy 1–3, ok. 7 przycisków) plansza w poziomie przestaje stać pośrodku ekranu i przesuwa się w lewo, choć issue 636 ich nie dotyczy. e2e tego nie łapie.
- **Fix**: `controlsBeside={hasNumbers}` oraz `--wide-width` i `boardAspect` z `wide.ts` tylko przy `hasNumbers`; bez liczb zostaje dawny układ.
  - Strength: nie zmienia kart, których issue nie dotyczy.
  - Tradeoff: dwa układy w poziomie w jednym widoku.
  - Confidence: HIGH — wystarczy warunek na jednej fladze.
  - Blind spot: nie sprawdziłem wizualnie Poziomu 1 w poziomie.
- **Decision**: FIXED (`controlsBeside` i szerokość bloku tylko przy liczbach)

### F3 — Na bardzo małych telefonach w poziomie plansza się mocno zmniejsza, a `wide.ts` nie ma testu jednostkowego

- **Severity**: 💬 OBSERVATION
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Safety & Quality
- **Location**: src/lib/sequence/wide.ts
- **Detail**: Przy 568×320 (np. iPhone SE 1. gen.) blok ma 5 kolumn (312 px), plansza dostaje ok. 236 px szerokości, pole ok. 28 px zamiast ok. 40 px na 780×360. Reguły układu pokrywa tylko e2e na 780×360 i pionowo, nie sama funkcja.
- **Fix**: Dodać `wide.test.ts` (kolumny i szerokość dla kilku rozmiarów, `wideBoardAspect` nie większy od naturalnego) i dopisać plik do skryptu `test`; rozmiar pola na małych telefonach zaakceptować albo sprawdzić na urządzeniu.
- **Decision**: PENDING
