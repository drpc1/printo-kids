---
change_id: shadows-families-level4
title: Kolejne rodziny z arkuszy autorki w karcie Cienie (Poziom 4)
status: archived
created: 2026-11-28
updated: 2026-11-28
archived_at: 2026-11-28T22:12:40Z
---

## Notes

Arkusze Gemini (samoloty, lampki, lody, czapki, buty) wycięte skryptem shadows-cutout.mjs; baza PR #496.

Arkusze ludzi (astronauci, piłkarze, baletnice, rycerze, dziewczynki, chłopcy) to n16–n21. Arkusze n19–n21 miały szare kafelki w tle: przed wycięciem wybielono piksele z min(r,g,b) ≥ 215 i rozrzutem kanałów ≤ 16 (sharp), a wynik zapisano pod tą samą nazwą w `sources/`. Przy ponownym wycinaniu trzeba ten krok powtórzyć. Rycerze: `drop: [10]` (pasek cienia pod arkuszem).
