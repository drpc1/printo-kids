---
change_id: gh657-kodowanie-wykonaj-droga
title: Kodowanie na ekranie, Wykonaj: dziecko prowadzi drogę po planszy
status: impl_reviewed
created: 2026-12-18
updated: 2026-12-19
archived_at: null
---

## Notes

GitHub 657: https://github.com/drpc1/printo-kids/issues/657

W Wykonaj dziecko prowadzi drogę po planszy (mechanika „Drogi dziecka” z Labiryntu liczbowego), a obrazek, na którym droga się kończy, jest odpowiedzią. Decyzje: droga swobodna ze sprawdzeniem ✓ (bez trybu prowadzonego), droga nie wchodzi w przeszkody. Głośnik z poleceniem to osobny, późniejszy krok.

Uwaga: w drzewie roboczym leży cudza, niedokończona zmiana w `src/lib/coding/play.ts`, `CodingPlayBoard.tsx` i `play.test.ts` (Zapisz bez chodzenia postaci). Przed planem rozstrzygnąć, czy ją dokończyć, czy odłożyć.
