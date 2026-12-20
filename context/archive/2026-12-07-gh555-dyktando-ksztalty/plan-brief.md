# Dyktando graficzne: nowe kształty w Jedzeniu i Kształtach — Plan Brief

> Full plan: `context/changes/gh555-dyktando-ksztalty/plan.md`

## What & Why

Jedzenie nie ma kształtów dyktanda, a Kształty mają tylko figury z szablonów, więc losowanie dyktanda i „Skopiuj obrazek” w tych kategoriach szybko się powtarza (GitHub 555, punkt A). Dopisujemy do katalogu kształtów do 13 nowych: 7 z Jedzenia i 6 z Kształtów.

## Starting Point

`DICTATION_SHAPES` ma 22 kształty jako ręcznie rysowane bitmapy liter kredek na trzy poziomy (8, 12, 18 kolumn). Testy iterują po liście i sprawdzają obrys, limit poleceń, asymetrię i kolory „Skopiuj obrazek”, więc nowy kształt dopisuje się bez zmian w generatorach.

## Desired End State

Jedzenie i Kształty mają zatwierdzone kształty z kolorowymi rysunkami na poziomach, gdzie są czytelne. Dyktando i „Skopiuj obrazek” losują je razem z szablonami. PRD opisuje nowe kształty.

## Key Decisions Made

| Decision | Choice | Why (1 sentence) | Source |
| --- | --- | --- | --- |
| Źródło rysunków | Jedzenie z arkusza Gemini, kształty rysuje agent | Arkusz kształtów z Gemini wyszedł źle | User |
| Zakres | 13 kandydatów, wybór po podglądzie | Użytkowniczka ocenia czytelność na PNG | Plan |
| Poziomy | Łatwy tylko gdzie się mieści w 8 kolumnach | Zgodne z dotychczasowymi kształtami | Plan |
| Rogalik | Symetryczny szablon symetrii (Jedzenie), nie kształt dyktanda | Pojawia się też na kartach symetrii i nonogramu | User |
| „Skopiuj obrazek” | Wszystkie nowe kształty z kolorami | PRD: kształty dyktanda służą obu kartom | Plan |

## Scope

**In scope:** bitmapy kształtów, makieta z podglądami, wpisy w `DICTATION_SHAPES`, testy, PRD.

**Out of scope:** punkt B (ikony „Który nie pasuje”), nowe szablony, nowe reguły obrysu, nowe kategorie.

## Architecture / Approach

Skrypt poza produktem buduje bitmapy i sprawdza je regułami produktu, a PNG pokazują czerń i kolory. Po wyborze użytkowniczki zatwierdzone rysunki trafiają do `shapes.ts`.

## Phases at a Glance

| Phase | What it delivers | Key risk |
| --- | --- | --- |
| 1. Makieta | Bitmapy 13 kształtów i podglądy do wyboru | Cienkie lub ostre części łamią reguły obrysu |
| 2. Makieta rogalika | Szablon rogalika (3 rozmiary, części) i podglądy | Nonogram bez jednego rozwiązania, wąski obrys |
| 3. Kod | Zatwierdzone kształty i szablon w katalogach, testy | Wyjątki w testach wariantów |
| 4. Dokumenty i weryfikacja | PRD, pakiet, impl-review | Przeoczone zdanie „Jedzenie nie ma kształtów” |

**Prerequisites:** arkusz Jedzenia (jest), akceptacja podglądu przed Fazą 2.
**Estimated effort:** ~2–3 sesje.

## Open Risks & Assumptions

- Banan, bumerang i błyskawica mają cienkie części; mogą wypaść na łatwym poziomie albo wymagać uproszczenia.
- Rogalik jest symetryczny, więc idzie jako szablon symetrii (niski i szeroki jak auto); jego nonogram musi mieć jedno rozwiązanie.
- Czytelność obrysu na wydruku ocenia użytkowniczka.

## Success Criteria (Summary)

- `npm test`, lint, `astro check`, build i e2e zielone.
- Użytkowniczka akceptuje podglądy przed kodem i potwierdza wydruk próbny.
