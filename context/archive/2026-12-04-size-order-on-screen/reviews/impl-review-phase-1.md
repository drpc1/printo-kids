<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Karta „Od najmniejszego” na ekranie (S-63)

- **Plan**: context/changes/size-order-on-screen/plan.md
- **Scope**: Phase 1 of 3
- **Reviewed phases**: 1
- **Date**: 2026-12-04
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 2 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

Bramki: `npm test` 2254 z 2255 (1 pominięty, wcześniej), `npm run lint` 0 błędów, `npx astro check` 0 błędów, `npm run depcruise` bez naruszeń; kontrola celowego zepsucia (`checkPlay` z odwróconym porównaniem miejsc) czerwona w 7 testach, plik przywrócony. Sprawdzenie ręczne 1.2 (spójność słownika) czeka na potwierdzenie.

## Findings

### F1 — Słownik wskazywał komponent, którego jeszcze nie ma

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: context/domain/glossary.md (wiersz „Kropki miejsca”)
- **Detail**: Kolumna „W kodzie” brzmiała `SizeOrderPlayBoard` (komponent, faza 2), a komponent powstaje dopiero w fazie 2; wpisy S-61 i S-62 wskazują istniejący kod.
- **Fix**: Zastąpić opisem „plansza gry „Od najmniejszego””.
- **Decision**: FIXED (Fix now)

### F2 — Stan gry ma pole `itemCount` spoza kontraktu planu

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/lib/size-order/play.ts:19
- **Detail**: Kontrakt fazy 1 listuje `taken`, `cursor`, `dirty`, `solved`, `wrong`; implementacja dodaje `itemCount` (liczba obrazków w rzędzie), bo `tapPicture` i klawiatura muszą znać granicę kolumn, a stan nie ma karty. Zmiana jest jawna, mała i pokryta testami; nie zmienia kontraktu publicznego funkcji.
- **Fix**: Brak; uwaga do pamięci przy fazie 2 (plansza może czytać `state.itemCount`).
- **Decision**: ACCEPTED (pole jest minimalne, wynika z reguł)
