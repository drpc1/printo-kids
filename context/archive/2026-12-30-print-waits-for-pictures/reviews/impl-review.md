<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Drukuj czeka na obrazki karty

- **Plan**: brak (mała poprawka, opis i decyzje w change.md)
- **Scope**: jedna poprawka
- **Reviewed phases**: none
- **Date**: 2026-12-30
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 2 observations

Przegląd zrobiony w jednej sesji, bez osobnych agentów: zmiana to hook, pięć linii w `CardPage` i test e2e.

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

Kryteria: nowy test e2e jest czerwony bez blokady (6 z 7; siódmy pilnuje, że błąd wczytania nie blokuje) i zielony z nią. Testy `*-reprint` i `print-margins` na `chromium` i `phone-360`: 157 zielonych, 3 pominięte. Lint, depcruise, `npm test`, `npx astro check` i build zielone. Pełny zestaw e2e nie był dokończony lokalnie (1158 testów na samym `chromium`), zostaje dla CI.

Sprawdzone ryzyka bez uwag:

- `window.print()` zostaje w kliknięciu; hook tylko włącza i wyłącza przycisk.
- Podmiana adresu na tym samym `<image>` nie daje zdarzenia `load` starego pliku (Chromium, 30 prób, 0 przedwczesnych).
- W WebKicie Drukuj jest wyłączone przy wstrzymanych plikach i wraca po ich wczytaniu. Firefoksa nie sprawdzono, bo nie jest zainstalowany w Playwright na tym komputerze.
- Fokus po „Nowa karta” trafia na `body` przez Radix (okno nie ma wyzwalacza), niezależnie od tej zmiany.

## Findings

### F1 — Ctrl+P i druk z menu nadal mogą dać puste miejsca

- **Severity**: OBSERVATION
- **Impact**: LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/components/CardPage.tsx (`beforeprint`)
- **Detail**: Przeglądarka nie pozwala przerwać takiego druku. Ograniczenie jest zapisane w PRD (US-22) i w change.md.
- **Fix**: Brak zmian w kodzie.
- **Decision**: ACCEPTED (ograniczenie przeglądarki)

### F2 — Po błędzie wczytania karta drukuje się z pustym miejscem bez komunikatu

- **Severity**: OBSERVATION
- **Impact**: MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Safety & Quality
- **Location**: src/hooks/useSheetPicturesReady.ts
- **Detail**: Zgodnie z zadaniem błąd albo brak sieci nie blokuje Drukuj. Rodzic widzi braki na podglądzie, ale strona ich nie nazywa.
- **Fix**: Krótki komunikat przy pasku, gdy obrazek się nie wczytał (nowy tekst w sześciu językach).
- **Decision**: PENDING
