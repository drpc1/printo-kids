---
change_id: seasons-spring-more-objects
title: Więcej wiosennych obiektów: żonkil, jaskółka i kurczak
status: archived
created: 2026-12-06
updated: 2026-12-13
archived_at: 2026-12-13T22:19:43Z
---

## Notes

Ciąg dalszy GitHub 562 ([[seasons-spring-objects]]). Wiosna miała 6 obiektów i 2 kształty dyktanda, więc była cieńsza niż Boże Narodzenie.

## Decyzja użytkowniczki (2026-12-06)

Zostają: **żonkil** (obiekt z szablonów), **jaskółka** i **kurczak** (kształty dyktanda i „Skopiuj obrazek”, Wiosna + Zwierzęta). Odpadły: kurczak w skorupce, zajączek, motyl, żaba na liściu. Rysunki odrzuconych zostają w `mockup-drawings.json` i `shapes*.json` jako zapis makiety; do kodu poszły tylko zatwierdzone (`emit-zonkil.mts`, `emit-shapes.mts`).

Żonkil ma dwie części (kielich, liście), a jego warianty różnią się głównie kolorem kielicha i liśćmi, więc wchodzi do `COLOR_VARIANT_OBJECTS` w `generate.test.ts` (wyjątek od „co najmniej trzy części” i „różne sylwetki”).
