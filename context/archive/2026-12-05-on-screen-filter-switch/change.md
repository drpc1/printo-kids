---
change_id: on-screen-filter-switch
title: Przełącznik „Interaktywne karty” zamiast chipa w katalogu
status: archived
created: 2026-12-05
updated: 2026-12-05
archived_at: 2026-12-05T21:13:18Z
---

## Notes

Decyzja użytkowniczki 2026-12-05: chip „Interaktywne” (S-66, PR #550) nie pasuje do pytania „Co dziś ćwiczymy?” i jako jeden wybór wyklucza chipy umiejętności. Zamiast niego przełącznik o nazwie „Interaktywne karty”, osobno pod chipami umiejętności, domyślnie wyłączony, niezapamiętywany, łączący się z wybranym chipem umiejętności (np. Logika + interaktywne). Tag na miniaturze wygląda inaczej niż tagi umiejętności (np. ikona ekranu w innym rogu, w kolorze akcentu). Zakres: PRD (US-05, FR-059, Business Logic „Umiejętności kart”), glosariusz, `CardCatalog.astro`, e2e katalogu, wiersz „Karty na ekranie” w „Jak to działa”. Nazwa stałych: `ON_SCREEN_CHIP` / `ON_SCREEN_FILTER_ID` do przemianowania. Najpierw PRD i glosariusz, potem plan (stop do akceptacji), potem kod.
