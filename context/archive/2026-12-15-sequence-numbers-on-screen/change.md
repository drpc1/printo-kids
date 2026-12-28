---
change_id: sequence-numbers-on-screen
title: Sekwencje na ekranie: stałe, widoczne liczby do wyboru
status: archived
created: 2026-12-15
updated: 2026-12-28
archived_at: 2026-12-28T22:28:58Z
---

## Notes

GitHub drpc1/printo-kids#636: na Poziomie 4 Sekwencji na ekranie liczby do wstawienia pojawiają się dopiero po zaznaczeniu pola z liczbą i są inne w każdym polu (pasek 5 kolejnych liczb, US-47, decyzja 2026-12-04). Oczekiwane: wartości do wyboru są widoczne i nie zmieniają się przy przejściu z pola na pole.

2026-12-15: framing (`frame.md`) i klikalna makieta wariantów (`mockup.mts` → `public/mockup-sequence-numbers.html`, strona tymczasowa na stagingu). Makieta i skrypt usunięte 2026-12-19 (strona nie trafia na `prod`). Kod (`src/lib/sequence/play.ts`, `src/components/SequencePlay.tsx`) i PRD zmieniają się dopiero po wyborze wariantu (`mockup-decisions.md`, US-47, plan).

2026-12-18: wariant B wybrany (`mockup-decisions.md`). Kod: `src/lib/sequence/play.ts` (`numbers`, stempel liczby), `src/components/SequencePlay.tsx`, `src/lib/sequence/wide.ts` (układ w poziomie), `PlayShell` (`controlsBeside`), testy jednostkowe i e2e (4 projekty), US-47 i słownik. Do zrobienia przed wydaniem na `prod`: usunąć `public/mockup-sequence-numbers.html`; sprawdzić na prawdziwym telefonie w poziomie (pole planszy ok. 40 px).
