---
change_id: odd-one-out-kolorowe-ikony
title: Który nie pasuje - ikony kategorii kolorowe przy włączonych kolorach
status: archived
created: 2026-12-05
updated: 2026-12-06
archived_at: 2026-12-06T16:49:11Z
---

## Notes

GitHub 557 (bug): na karcie „Który nie pasuje” przy włączonych kolorach wiersz kategorii z ikon zostaje czarno-biały (ikony to zawsze `ink` / `paper` w `IconPicture`, generator ich nie koloruje; komentarz w `categoryRow`: „Icons stay black”). Rysunki katalogu „Cienie” są kolorowe. Oczekiwane: z kolorami karta nie ma czarno-białych obiektów; bez kolorów druk zostaje czarny. Pliki: src/lib/odd-one-out/generate.ts (categoryRow), src/components/OddOneOutPicture.tsx (IconPicture). Uwaga: PRD (Business Logic „Który nie pasuje”) mówi dziś „Ikony zostają czarne także z kolorami” - do zmiany razem z kodem.
