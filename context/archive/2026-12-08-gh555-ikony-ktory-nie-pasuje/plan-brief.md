# „Który nie pasuje”: nowe ikony kategorii — Plan Brief

> Full plan: `context/changes/gh555-ikony-ktory-nie-pasuje/plan.md`

## What & Why

Reguła kategorii na karcie „Który nie pasuje” ma 5 kategorii po 5 ikon, więc wybór jest mały, a te same ikony biorą też „Od najmniejszego”. Dodajemy 25 ikon z arkuszy Gemini (19 nowych i 6 zamienników), zamienionych na wektor (GitHub 555, punkt B, ostatni).

## Starting Point

`ICONS` w `src/lib/odd-one-out/icons.ts` to 25 ikon z prymitywów (ton `ink` z `crayon`, wycięcia jako `paper`). Generator losuje `n−1` ikon z kategorii, więc większa pula działa bez zmian. Próbka śledzenia czterech ikon wyszła wiernie i czytelnie w ok. 15 mm.

## Desired End State

Kategorie mają po 7–10 ikon (razem 50, mniej, gdy użytkowniczka coś odrzuci). Ikony są czytelne w kolorze i w czerni w rzędzie 15 mm; PRD i glosariusz opisują nowy katalog.

## Key Decisions Made

| Decision | Choice | Why (1 sentence) | Source |
| --- | --- | --- | --- |
| Zamiana rastra na wektor | Śledzenie warstwami kolorów do `path` | Próbka (kaczka, słonecznik, kościół, rower) wyszła wierna i mała (1–3 KB) | User (po próbce) |
| Zamienniki | Wybór po makiecie | Użytkowniczka zdecyduje, patrząc na stare i nowe obok siebie | User |
| Dane ikon | Osobny plik na kategorię w `icons/` | Śledzone ścieżki nie zasypią pliku z typami | User |
| Makieta | Arkusz + wiersze karty 15 mm, kolor i czerń | Czytelność oceniana w rozmiarze druku | User |
| Dziury w ścieżkach | `fill-rule="evenodd"` | Oko, okno, pestka mają być dziurami, a dzisiejsze obrysy się nie zmieniają | Plan |
| Krowa, stokrotka | Brąz z białymi łatami, wypełnione płatki | Model nie ma białego ciała | Plan |

## Scope

**In scope:** skrypt makiety i podglądy, pliki ikon na kategorię, `evenodd`, testy, PRD, glosariusz.

**Out of scope:** generator i reguły karty, rastry jako ikony, nowe kategorie, nowa zależność w `package.json`, wydruk próbny (po merge).

## Architecture / Approach

Skrypt poza produktem tnie arkusze na maski kolorów, śledzi je do ścieżek i podaje JSON oraz PNG. Po akceptacji dane idą do `src/lib/odd-one-out/icons/<kategoria>.ts` i są składane w `ICONS`.

## Phases at a Glance

| Phase | What it delivers | Key risk |
| --- | --- | --- |
| 1. Makieta | 25 ikon prześledzonych i uproszczonych, podglądy PNG, wybór zamienników | Cienkie części (rower, komin) i krowa/stokrotka bez białego ciała |
| 2. Kod | Pliki ikon na kategorię, `evenodd`, poprawione testy | Usunięte id w testach, cykl importów |
| 3. Dokumenty i weryfikacja | PRD, glosariusz, bramki, e2e | Przeoczone „po pięć” w PRD |

**Prerequisites:** arkusze w `sheets/` (są), akceptacja makiety przed Fazą 2.
**Estimated effort:** ~2–3 sesje.

## Open Risks & Assumptions

- Ikony z cienkimi częściami mogą wymagać zamiany na grubszą wersję (rower, wiatrak, pagoda).
- Szerokie ikony (autobus, ciężarówka, zamek) zmniejszają rząd w „Od najmniejszego”; sprawdza to istniejący filtr `minStepMm`.
- Czytelność na wydruku potwierdza użytkowniczka po merge.

## Success Criteria (Summary)

- `npm test`, lint, `astro check`, depcruise, build i e2e zielone.
- Użytkowniczka akceptuje makietę przed kodem i potwierdza wydruk próbny.
