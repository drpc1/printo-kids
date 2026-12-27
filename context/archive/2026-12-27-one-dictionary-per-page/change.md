---
change_id: one-dictionary-per-page
title: Strona wysyła do przeglądarki tylko słownik swojego języka
status: archived
created: 2026-12-27
updated: 2026-12-27
issue: null
archived_at: 2026-12-27T14:12:30Z
---

## Notes

Strona ma wysyłać do przeglądarki tylko słownik języka z adresu, a nie słowniki wszystkich języków z rejestru.

- Powód: próg 5% gzip na `/maze` z planów języków. Niemiecki dodał 2,5% (PR 757), hiszpański 2,4% (PR 766), razem 165 931 → 174 329 B gzip, czyli 5,1%. Decyzję zostawił otwartą przegląd fazy 3 hiszpańskiego (`context/changes/spanish-version/reviews/impl-review-phase-3.md`, F4).
- Kolejność: przed fazą 3 portugalskiego (S-75) i francuskiego (S-76). Obie zmieniają `src/i18n/t.ts` i rejestr, więc nie mogą iść równolegle z tą zmianą.
- Kod zmienia się dopiero po decyzji użytkowniczki o planie.
