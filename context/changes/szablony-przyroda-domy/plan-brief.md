# Nowe obiekty szablonów w Przyrodzie i Domach i budowlach — Plan Brief

> Full plan: `context/changes/szablony-przyroda-domy/plan.md`

## What & Why

Dokładamy po 3 obiekty szablonów w Przyrodzie (słonecznik, szyszka, żołądź) i w Domach i budowlach (brama zamku, kościół, wieża zegarowa; wiatrak odpadł po makiecie, bo w czerni był nieczytelny). To dwie kategorie z najmniejszym wyborem; ten sam katalog zasila Symetrię, Nonogram, Dyktando i „Skopiuj obrazek”, więc kolejne karty mają się wyraźnie rzadziej powtarzać (GitHub 555, punkt 1).

## Starting Point

Obie kategorie mają po 4 obiekty, a test katalogu wymaga co najmniej czterech na rozmiar. Obiekt to trzy ręcznie rysowane lewe połówki (4×12, 6×15, 9×24) z częściami losowanymi przez generator. Katalog składa się z tablic w `przyroda.ts` i `budowle.ts`, więc zmiana nie dotyka silników.

## Desired End State

Każda z dwóch kategorii ma 7 obiektów w każdym rozmiarze, a katalog 51 (było 45). Nowe obiekty przeszły reguły symetrii, nonogramu (jedno rozwiązanie) i obrysu dyktanda, a użytkowniczka zaakceptowała ich wygląd przed wejściem do kodu.

## Key Decisions Made

| Decision          | Choice                                                                 | Why (1 sentence)                                         | Source |
| ----------------- | ---------------------------------------------------------------------- | -------------------------------------------------------- | ------ |
| Zakres            | po 3 obiekty w każdej kategorii                                        | Jeden PR do przejrzenia, 6 obiektów × 3 rozmiary         | User   |
| Odpadnięcie       | zamiennik z listy (stokrotka, palma; brama zamku, pagoda)              | Zawsze dobijamy do 3 obiektów w kategorii                | User   |
| Makieta           | rysunki z opisu, reguły liczy skrypt, podglądy PNG akceptuje użytkowniczka | Jak w S-54; nic nieakceptowanego nie wchodzi do kodu | User   |
| Silniki i testy   | bez zmian                                                              | Katalog jest listą tablic, test progu już obejmuje obiekty | Plan   |

## Scope

**In scope:** 6 obiektów w 3 rozmiarach, skrypt reguł i podglądy, `przyroda.ts`, `budowle.ts`, PRD.

**Out of scope:** kształty dyktanda, ikony „Który nie pasuje”, pule Szlaczków i Sekwencji, nowe kategorie, zmiany generatorów.

## Architecture / Approach

Makieta przed kodem: rysunki w `mockup-drawings.json`, skrypt z S-54 liczy reguły na prawdziwych modułach, a po akceptacji podglądów skrypt emituje TypeScript do plików kategorii.

## Phases at a Glance

| Phase                      | What it delivers                          | Key risk                                  |
| -------------------------- | ----------------------------------------- | ----------------------------------------- |
| 1. Makieta                 | Rysunki, skrypt reguł, podglądy PNG       | Czytelność w 4×12, nonogram trudny        |
| 2. Przyroda                | 3 obiekty w `przyroda.ts`                 | Styk rogiem, brak jednego rozwiązania     |
| 3. Domy i budowle          | 3 obiekty w `budowle.ts`                  | Szczegóły (zegar, skrzydła) znikają w 4×12 |
| 4. Dokumenty i weryfikacja | PRD, pełny pakiet, e2e, wydruk            | Przeoczone miejsce z liczbą 45            |

**Prerequisites:** akceptacja podglądów przed Fazami 2–3.
**Estimated effort:** ~3 sesje.

## Open Risks & Assumptions

- Kościół i wieża zegarowa mają drobne detale (okna, wieżyczka, tarcza), które mogą nie przejść nonogramu trudnego; wtedy zamiennik. (Wiatrak odpadł po makiecie; zastąpiła go brama zamku.)
- Pagoda byłaby tylko w dużych siatkach, więc jako zamiennik ma ograniczone zastosowanie.
- Pomiar plonu liczy skrypt, a ocenę czytelności i wydruk zostawiamy użytkowniczce.

## Success Criteria (Summary)

- Po 7 obiektów w obu kategoriach, `npm test`, lint, `astro check`, build i e2e zielone.
- Użytkowniczka akceptuje podglądy przed kodem i potwierdza wydruk próbny na stagingu.
