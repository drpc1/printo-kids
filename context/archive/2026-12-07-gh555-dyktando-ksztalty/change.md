---
change_id: gh555-dyktando-ksztalty
title: Dyktando graficzne: nowe kształty w Jedzeniu i Kształtach
status: archived
created: 2026-12-07
updated: 2026-12-11
archived_at: 2026-12-11T11:44:11Z
---

## Notes

GitHub 555, punkt A. Dyktando graficzne ma za mało kształtów bez osi symetrii: Jedzenie 0, Kształty tylko 8 figur z szablonów. Kandydaci z arkuszy Gemini: Jedzenie: banan, pizza, rogalik, hot dog, kukurydza, arbuz, rożek z lodami. Kształty: błyskawica, strzałka, puzzel, bumerang, dymek, liść. Każdy musi przejść reguły dyktanda (obrys bez dotknięć itd.). Kolejność punktów: C i D zrobione, potem A, na końcu B. PR nie zamyka #555.

## Decyzje z makiety (2026-12-08)

Użytkowniczka zatwierdziła wszystkie 13 kształtów na narysowanych poziomach (`shapes-colored.json`): kukurydza i puzzel bez poziomu łatwego. Rogalik jest symetryczny lewo–prawo, więc w teście kształtów w kodzie (Faza 2) potrzebuje jawnego wyjątku od „odbicie to inny obrys” (lista `SYMMETRIC_OK` jak w `check-shapes.mts`). Arbuz ma subtelną asymetrię (jedna kratka skórki w prawym dolnym rogu), bez wyjątku.

## Decyzje z makiety rogalika (2026-12-08)

Użytkowniczka zatwierdziła szablon rogalika (czarna sylwetka; kolory zostają pomarańczowe z brązowymi prążkami i końcami, dodatkowa czekolada odrzucona). Rozmiary: half4 (9 zestawów), half6 (12), half9 (9, sierp z zagiętymi końcami); mały rozmiar wygląda bardziej jak dzwon, ale został zatwierdzony. Nonogram rogalika jest kruchy: cienkie nogi przy szerokim zagłębieniu psują jedno rozwiązanie, więc każda zmiana rysunku musi przejść `check-rogalik.mts`. Rogalik z dyktanda (`shapes-colored.json`) zostaje tylko zapisem makiety i nie trafia do `DICTATION_SHAPES`.
