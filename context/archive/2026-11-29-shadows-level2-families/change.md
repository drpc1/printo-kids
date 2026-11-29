---
change_id: shadows-level2-families
title: Dziesięć rodzin różnych przedmiotów na Poziom 2 karty Cienie
status: archived
created: 2026-11-29
updated: 2026-11-29
archived_at: 2026-11-29T08:30:48Z
---

## Notes

GitHub 507. Arkusze Gemini (cukierki, narzędzia, zwierzęta z farmy, plaża, plac zabaw, kuchnia, safari, instrumenty, sport, szkoła, meble) przyszły jako kolaże po cztery arkusze; każdy arkusz wycięto z kolażu (przycięcie panelu, wybielenie tła: min(r,g,b) ≥ 215 i rozrzut kanałów ≤ 16, w arkuszu z tytułem zamalowany pas tytułu) do `sources/` (poza gitem) jako p1–p16, a potem skryptem shadows-cutout.mjs.

Ocena: dzisiejsza miara cienia `familyDifficulty` i iloczyn cienia v7 × koloru (skrypty eksperymentu z #503, cięcia 14 / 24 na całym katalogu); poziom to trudniejszy z dwóch. Na Poziom 2 weszło dziesięć rodzin; słodycze, przybory kuchenne, meble (wersja 1) i drugi arkusz przyborów szkolnych wyszły na Poziom 3. Tabela jest w GitHub 507.

#503 (PR #506) nie jest scalony; ta zmiana nie dotyka progów ani miar, tylko `LEVEL_OF`, dane i test liczb. Po scaleniu #506 rodziny zostają na Poziomie 2 według obu miar.
