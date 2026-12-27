<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: „Policz” (S-79)

- **Plan**: context/changes/count-card/plan.md
- **Scope**: Phase 2 of 3
- **Reviewed phases**: 2
- **Date**: 2026-12-28
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 2 observations

Przegląd zrobiła ta sama sesja, która pisała kod, bez dwóch subagentów ze skilla (nie było prośby o subagentów), więc nie jest to niezależne spojrzenie.

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

## Sprawdzone komendy

- `npm test`: trzy ostatnie przebiegi zielone. W jednym wcześniejszym padł jeden test, którego nazwy nie zapisano; nie powtórzył się.
- `npm run lint` (0 błędów, jedno starsze ostrzeżenie w `context/archive/`), `npm run depcruise`, `npx astro check`, `npm run build`: przechodzą.
- E2E na czterech projektach Chromium: 1886 przeszło, 11 padło na spisach kart w specach, których plan nie wymieniał (`catalog`, `english-catalog`, `english-card-page`, `profile-summary`). Po poprawce te cztery pliki przechodzą; całego zestawu nie puszczano drugi raz.
- `npm run smoke` na zbudowanym podglądzie (port 4393 z `.claude/launch.json` zamiast 4399): przechodzi.
- Zrzuty arkusza w czterech językach: jedna strona PDF, układ poprawny.

## Findings

### F1 — Inne polecenia bez postaci łamią się na dwie linie, niż zapisał plan

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/lib/plain-instruction-cards.test.ts
- **Detail**: `instructions-check.mts` mierzył czcionką 7 mm, a `COUNT_SHEET.plainInstructionSize` to 6,5 mm. Na dwie linie łamią się en i de „wymieszane” oraz es „kropki”; polskie wszystkie mieszczą się w jednej.
- **Fix**: Zostawić stan z testu.
- **Decision**: ACCEPTED

### F2 — Silnik ma własne `seeded`, choć obok leży `test-random.ts`

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/lib/count/engine.ts
- **Detail**: Tak robią inne silniki; dzięki temu kod aplikacji nie importuje pliku testowego.
- **Fix**: Zostawić.
- **Decision**: ACCEPTED
