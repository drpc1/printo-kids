---
change_id: gh555-dyktando-ksztalty
title: Dyktando graficzne: nowe kształty w Jedzeniu i Kształtach
status: implementing
created: 2026-12-07
updated: 2026-12-08
archived_at: null
---

## Notes

GitHub 555, punkt A. Dyktando graficzne ma za mało kształtów bez osi symetrii: Jedzenie 0, Kształty tylko 8 figur z szablonów. Kandydaci z arkuszy Gemini: Jedzenie: banan, pizza, rogalik, hot dog, kukurydza, arbuz, rożek z lodami. Kształty: błyskawica, strzałka, puzzel, bumerang, dymek, liść. Każdy musi przejść reguły dyktanda (obrys bez dotknięć itd.). Kolejność punktów: C i D zrobione, potem A, na końcu B. PR nie zamyka #555.

## Decyzje z makiety (2026-12-08)

Użytkowniczka zatwierdziła wszystkie 13 kształtów na narysowanych poziomach (`shapes-colored.json`): kukurydza i puzzel bez poziomu łatwego. Rogalik jest symetryczny lewo–prawo, więc w teście kształtów w kodzie (Faza 2) potrzebuje jawnego wyjątku od „odbicie to inny obrys” (lista `SYMMETRIC_OK` jak w `check-shapes.mts`). Arbuz ma subtelną asymetrię (jedna kratka skórki w prawym dolnym rogu), bez wyjątku.
