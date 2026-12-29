<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Karta „Policz” na ekranie (S-80)

- **Plan**: context/changes/count-on-screen/plan.md
- **Scope**: Phase 3 of 3
- **Reviewed phases**: 3
- **Date**: 2026-12-28
- **Verdict**: APPROVED (część automatyczna); próba na telefonie i z dzieckiem jest przed nami
- **Findings**: 0 critical, 1 warning, 3 observations

Przegląd zrobiła ta sama sesja, która pisała kod, bez dwóch subagentów ze skilla (nie było prośby o subagentów).

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | WARNING |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | WARNING |

## Sprawdzone komendy

- `npm run mutate:on-screen-count`: 97,75%, 7 ocalałych bez skutku na ekranie (`stryker-results.md`).
- `npm test`: 3783 testy, 3782 przechodzą, 0 błędów, 1 pominięty.
- `npm run lint`: 0 błędów, 1 ostrzeżenie w starym pliku z `context/archive/`.
- `npx astro check`: 0 błędów. `npm run depcruise`: bez naruszeń.

E2E nie było uruchamiane w tej fazie: zmieniły się tylko testy jednostkowe, konfiguracja Strykera i dokumenty. Pełny przebieg daje CI na PR.

## Findings

### F1 — `npm test` na `main` był czerwony po scaleniu fazy 2

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: src/lib/play/screen-instructions.test.ts:280, 295
- **Detail**: GitHub 797 zmienił portugalskie polecenia „Policz” z kartki, a test głośnika z fazy 2 (GitHub 798) wypisywał poprzednie. Każdy PR był zielony osobno. Następny przebieg na `main` (GitHub 799, same dokumenty) pominął testy, więc wyglądał na zielony. Teksty na stronie są dobre, pomylone były tylko oczekiwania w teście.
- **Fix**: Wpisać do testu dwa nowe zdania.
- **Decision**: FIXED

### F2 — Próba na telefonie i z dzieckiem nie jest zrobiona

- **Severity**: OBSERVATION
- **Impact**: 🔎 MEDIUM — worth a look
- **Dimension**: Plan Adherence
- **Location**: context/changes/count-on-screen/proba.md
- **Detail**: Wymaga prawdziwego telefonu, dziecka i stagingu. Lista kroków i pytań jest w `proba.md`. Wiersze 3.3 i 3.4 planu oraz część pytania 33 w PRD o ekranie zostają otwarte do czasu jej wyników.
- **Fix**: Zrobić próbę na stagingu i wpisać wnioski do `change.md` i PRD.
- **Decision**: OPEN

### F3 — Portugalski głośnik mówi inaczej niż nowe polecenie z kartki

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/i18n/messages/pt/play.ts:81-82
- **Detail**: Po GitHub 797 kartka mówi jednym zdaniem („Desenha um ponto por cada imagem.”), a głośnik przy kropkach i trzech liczbach nadal dwoma („Conta as imagens. Põe o mesmo número de pontos.”). Zdania są poprawne i pasują do gry, a portugalskiego nie ma na produkcji.
- **Fix**: Skrócić przy sprawdzaniu tekstów (wiersz 2.7 planu).
- **Decision**: OPEN

### F4 — Pozostałe zakresy Strykera kopiują worktree innych sesji

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: stryker/\*.config.json
- **Detail**: Stryker kopiuje cały katalog razem z `.claude/worktrees`. Build w jednym z nich przerwał tu jeden przebieg. Nowa konfiguracja pomija `.claude`, pozostałe nie.
- **Fix**: Dopisać `ignorePatterns` w pozostałych przy ich następnym użyciu.
- **Decision**: ACCEPTED (poza zakresem tej zmiany)
