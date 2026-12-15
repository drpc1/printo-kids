# Sezonowe ikony i kategoria „Ubrania” — Plan Brief

> Full plan: `context/changes/gh588-sezonowe-ikony/plan.md`

## What & Why

Karta „Który nie pasuje” (i „Od najmniejszego”) ma 44 ikony w pięciu kategoriach, ale żadnej zimowej ani wiosennej, poza choinką. Dodajemy 16 ikon z dwóch arkuszy Gemini, zamienionych na wektor jak w GitHub 555, punkt B: 8 sezonowych i nową kategorię „Ubrania” z 8 ikonami (czapka i rękawiczka z issue nie pasują do żadnej istniejącej).

## Starting Point

`ICONS` składa się z plików kategorii w `src/lib/odd-one-out/icons/`; generator losuje `n−1` ikon z jednej kategorii i jedną z drugiej. Narzędzia śledzenia z B są w archiwum, `potrace` mieszka poza repo.

## Desired End State

60 ikon w sześciu kategoriach, czytelnych w kolorze i w czerni w rzędzie 15 mm; wiersze z „Ubraniami” losują się na karcie; PRD i glosariusz opisują nowy katalog.

## Key Decisions Made

| Decision | Choice | Why (1 sentence) | Source |
| --- | --- | --- | --- |
| Rysunki | Arkusze Gemini + śledzenie potrace | Ta sama jakość i narzędzia co 25 ikon z B | User |
| Czapka i rękawiczka | Nowa kategoria „Ubrania” | Nie pasują do pięciu istniejących | User |
| Liczba ubrań | 8 ikon, wybór po makiecie, nie mniej niż 5 | Rząd ma do 6 obrazków, więc kategoria potrzebuje co najmniej 5 | User |
| Kategorie ikon sezonowych | pisanka: Jedzenie; tulipan, bałwanek, płatek: Przyroda; biedronka, bocian, pingwin: Zwierzęta; iglo: Domy i budowle | Najbliższe istniejące kategorie | Plan |
| Okna dat | Brak, ikony przez cały rok | Issue i decyzja z B | Plan |
| Makieta | Arkusz + wiersze 15 mm, kolor i czerń | Czytelność oceniana w rozmiarze druku | Plan |

## Scope

**In scope:** prompty Gemini, skrypty makiety i podglądy, pliki ikon, kategoria „Ubrania”, testy, PRD, glosariusz.

**Out of scope:** generator i reguły karty, okna dat, rastry, nowe zależności, rysunki „Cieni”, skrypt miniatur, wydruk próbny (po merge).

## Architecture / Approach

Skrypty z B w folderze zmiany tną arkusze na maski kolorów, śledzą je do ścieżek i dają JSON oraz PNG. Po akceptacji dane idą do `icons/<kategoria>.ts`, a `ICON_CATEGORIES` dostaje „ubrania”.

## Phases at a Glance

| Phase | What it delivers | Key risk |
| --- | --- | --- |
| 1. Makieta | Prompty, 16 prześledzonych ikon, podglądy, wybór Ubrań | Cienkie części (szalik, rękawiczka), pisanka zlewa się z owalami w czerni |
| 2. Kod | Pliki ikon, kategoria „ubrania”, testy | Testy z liczbami i nazwami kategorii |
| 3. Dokumenty i weryfikacja | PRD, glosariusz, bramki, e2e | Przeoczona liczba ikon w PRD |

**Prerequisites:** dwa arkusze Gemini od użytkowniczki; akceptacja makiety przed Fazą 2.
**Estimated effort:** ~2 sesje.

## Open Risks & Assumptions

- Pisanka i inne owale mogą zlewać się w czerni; sprawdza makieta.
- Szerokie ikony (szalik) zmniejszają rząd w „Od najmniejszego”; filtr `minStepMm` to ogarnia.
- Czytelność na wydruku potwierdza użytkowniczka po merge.

## Success Criteria (Summary)

- `npm test`, lint, `astro check`, depcruise, build i e2e zielone.
- Użytkowniczka akceptuje makietę przed kodem i potwierdza wydruk próbny.

## References

- Archiwum B: `context/archive/2026-12-08-gh555-ikony-ktory-nie-pasuje/`
