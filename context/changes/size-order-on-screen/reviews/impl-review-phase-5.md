<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Karta „Od najmniejszego” na ekranie (S-63)

- **Plan**: context/changes/size-order-on-screen/plan.md
- **Scope**: Phase 5 of 6
- **Reviewed phases**: 5
- **Date**: 2026-12-05
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 3 observations

Przegląd wykonany w jednej sesji, bez podagentów.

## Verdicts

| Dimension           | Verdict                                                                            |
| ------------------- | ---------------------------------------------------------------------------------- |
| Plan Adherence      | PASS                                                                               |
| Scope Discipline    | PASS (obrys kursora klawiatury dodany, F2)                                         |
| Safety & Quality    | PASS                                                                               |
| Architecture        | PASS                                                                               |
| Pattern Consistency | PASS                                                                               |
| Success Criteria    | PASS (automaty zielone, 100 z 100 w e2e z `--repeat-each=4`; 5.3 czeka na telefon) |

## Findings

### F1 — Margines rysunków rastrowych wychodził poza rząd

- **Severity**: OBSERVATION
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Success Criteria
- **Location**: src/components/SizeOrderPlayBoard.tsx
- **Detail**: Bez pola odpowiedzi pod linią dolną pusty margines obrazka rastrowego (`PictureInField`) wystawał poza dolną krawędź planszy; test układu (`phone-360` w poziomie, `chromium` średni) to wychwycił (rząd poza oknem). Chwyt miał też niepewny obszar.
- **Fix**: Każdy obrazek w zagnieżdżonym `<svg>` o rozmiarze komórki (viewBox na współrzędnych planszy), więc chwyt to dokładnie komórka i nic nie wystaje.
- **Decision**: FIXED — 4 projekty Chromium × 4 powtórzenia zielone.

### F2 — Obrys kursora klawiatury poza zakresem planu

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: src/components/SizeOrderPlayBoard.tsx (`data-cursor`)
- **Detail**: Plan faz 1–3 wykluczał rysowany kursor (jak w S-62), ale podnoszenie i upuszczanie spacją bez widocznego zaznaczenia byłoby niewidzialne dla osoby z klawiaturą. Dodany jest przerywany obrys w kolorze `--ring` i podniesienie obrazka; atrybuty `data-cursor` i `data-lifted` czytają testy.
- **Fix**: Zostaje; zapisane tutaj jako świadome odstępstwo.
- **Decision**: ACCEPTED

### F3 — Animacje przesuwania nie są pokryte automatem

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: tests/e2e/size-order-on-screen.spec.ts
- **Detail**: E2E ustawia `prefers-reduced-motion`, więc przesuwanie na żywo i „osiadanie” po upuszczeniu są bez animacji; płynność na palcu sprawdza ręcznie 5.3. Zrzuty w trakcie przeciągania (telefon w pionie i w poziomie) pokazały podniesiony obrazek i przesunięte sąsiady.
- **Fix**: Brak; ręczna pozycja 5.3.
- **Decision**: ACCEPTED
