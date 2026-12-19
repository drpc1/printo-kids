# Review fixes queued for later phases

Źródło: `reviews/impl-review-phase-1.md` (2026-12-19).

## Dla fazy 2

- F1: nie otwierać PR po fazie 1. Jeden PR po fazie 2 (commity faz osobno), bo `main` jest stagingiem, a job `e2e` musi być zielony. W tym PR zaktualizować minimalnie e2e Wykonaj (`tests/e2e/coding-on-screen.spec.ts`, `coding-on-screen-layout.spec.ts`): dotyk i prowadzenie palcem zamiast stukania obrazka. Pełne e2e i Stryker zostają w fazie 4.
- F2: `CodingPlay` nadal wywołuje `useWalkReplay` dla sprawdzenia Zapisz (`CodingPlay.tsx:85`). Faza 2 usuwa to wywołanie, prop `replay` w `CodingPlayBoard` oraz flagi `walking` i `done` w obu trybach, a potem plik `src/hooks/useWalkReplay.ts` (reguła `no-orphans`).
