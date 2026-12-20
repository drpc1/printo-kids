<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: Cienie: pięć nowych rodzin z arkuszy Gemini

- **Plan**: brak `plan.md` (zmiana bez planu; baza przeglądu to `change.md` i GitHub #554)
- **Scope**: Full change
- **Reviewed phases**: none (brak faz)
- **Date**: 2026-12-05
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 3 observations

## Verdicts

| Dimension | Verdict |
|-----------|---------|
| Plan Adherence | PASS (zakres z #554: pięć rodzin, poziomy z obu miar, bez wyjątków) |
| Scope Discipline | PASS |
| Safety & Quality | PASS |
| Architecture | PASS (depcruise bez naruszeń; zmiana tylko w danych, rejestrze poziomów i skrypcie) |
| Pattern Consistency | PASS |
| Success Criteria | PASS (npm test 2257/2258 z jednym pominiętym, lint 0 błędów, astro check 0 błędów, Prettier czysty) |

Przegląd wykonany bez agentów, bezpośrednio na diffie. Dodane zasoby: 88 PNG, 6,2 MB (public/shadows ma 65 MB, limity Cloudflare nie są blisko).

## Findings

### F1 — Przeliczenie kolorów zmienia 54 istniejące wpisy

- **Severity**: OBSERVATION
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Pattern Consistency
- **Location**: src/lib/shadows/pictures/kolory.data.ts
- **Detail**: `scripts/shadows-colors.mjs` na obecnym drzewie daje inne histogramy dla 54 z 449 istniejących rysunków niż te w repo (inna wersja `sharp` albo PNG podmienione po ostatnim generowaniu). Dopisałem tylko 44 nowe wpisy i zostawiłem stare. Następne pełne uruchomienie skryptu zmieni miarę wyglądu istniejących rodzin i może przesunąć ich poziomy.
- **Fix**: Zbadać osobno, które 54 wpisy i dlaczego (porównać histogram z PNG), i dopiero potem regenerować; test poziomów rodzin pokaże każdą zmianę poziomu.
- **Decision**: PENDING

### F2 — Powtórzone obiekty między rodzinami

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: public/shadows/bajka-*.png
- **Detail**: Rodzina „bajka” zawiera koronę, klucz i jabłko, które są też w rodzinach korony, klucze i owoce. Na Poziomie 1 (po jednym obrazku z czterech rodzin) ogranicza to próg różnicy cieni (0,08), więc dwa podobne cienie nie trafią na jedną kartę.
- **Fix**: Brak działania; ewentualnie usunąć te trzy z „bajki” po ocenie wydruku.
- **Decision**: PENDING

### F3 — Skrypt wycinający nie był uruchomiony na całej liście

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: scripts/shadows-cutout.mjs
- **Detail**: Arkuszy źródłowych poprzednich rodzin nie ma w tym checkoucie, więc pełnego skryptu nie uruchomiono. Pięć nowych rodzin wycięto tym samym kodem na tymczasowej kopii z pięcioma wpisami i dopisano do danych. Opcja `whiten` w skrypcie w repo jest przeniesiona z tej kopii, ale nie była uruchomiona w tej postaci.
- **Fix**: Przy następnym dodaniu arkuszy uruchomić skrypt z katalogiem `sources/` i sprawdzić, że diff nowych rodzin jest pusty.
- **Decision**: PENDING
