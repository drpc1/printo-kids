# „Sklepik” na ekranie: skrót planu

> Pełny plan: `context/changes/shop-on-screen/plan.md`
> Propozycje zapisów w PRD i roadmapie: `context/changes/shop-on-screen/zapisy.md`

## What & Why

Dziecko rozwiązuje kartę „Sklepik” na telefonie, tablecie albo komputerze rodzica: łączy towar z ceną z kupką pieniędzy, która jest tyle warta. Karta ćwiczy liczenie pieniędzy, a prowadzenie kreski jest na papierze tylko kosztem. Ekran przejmuje też sprawdzanie.

## Starting Point

Karta do druku jest na `main` i zna swoje pary. Łączenie kropek dwoma stuknięciami działa już w „Cieniach” i „Zegarze”.

## Desired End State

Na stronie „Sklepik” jest przycisk „Rozwiąż na ekranie”. Dziecko łączy pary, sprawdza ✓, poprawia bordowe kreski, a po dobrym rozwiązaniu chwali je postać. Druk zostaje bez zmian.

## Key Decisions Made

| Decyzja           | Wybór                                 | Dlaczego                                                             |
| ----------------- | ------------------------------------- | -------------------------------------------------------------------- |
| Odpowiedź dziecka | dwa stuknięcia w pola albo kropki     | tak samo jak w „Cieniach” i „Zegarze”                                |
| Metka z ceną      | w pionie pod towarem, w poziomie obok | w pionie więcej miejsca na kreski, w poziomie szerokości nie brakuje |
| Towary            | zawsze w kolorze                      | dziecko zawsze je pozna                                              |
| Pieniądze         | według przełącznika „Kolory”          | rodzic wybiera kontur albo kolor, jak w druku                        |
| Szare rysunki     | zmieniają tylko druk (PR 836)         | w grze towary są kolorowe                                            |
| Poziomy i waluty  | wszystkie                             | Poziom 4 mieści się na 360 × 640 bez przewijania                     |
| Błędy             | bordowe złe kreski, bez dobrej pary   | tak samo jak w innych grach z kreską                                 |
| Głośnik           | czyta zdanie z kartki                 | dziecko robi to samo co na papierze                                  |
| Fazy              | dwie                                  | nowych zasad jest mało                                               |

## Scope

**In scope:** gra na czterech poziomach i w czterech walutach, teksty w sześciu językach, tag „Interaktywna”, testy, zapisy w PRD i roadmapie, próba z dzieckiem.

**Out of scope:** zmiany w druku i generatorze, przeciąganie, przybliżanie planszy, podpowiedzi, reszta i grosze, zapis gry.

## Architecture / Approach

Wspólne zasady kreski (`connect-play`) dostają odpowiedź karty z `answerOf`. Nowe są cienka warstwa zasad, moduł z wymiarami planszy, plansza i widok w istniejącej ramie `PlayShell`.

## Phases at a Glance

| Faza               | Co daje                                           | Główne ryzyko                                   | Model i rozumowanie          |
| ------------------ | ------------------------------------------------- | ----------------------------------------------- | ---------------------------- |
| 1. Gra             | działająca gra, teksty, tag, testy, zapisy w PRD  | monety 22–25 px na Poziomach 3–4                | `claude-sonnet-5-6`, średnie |
| 2. Próba i mutacje | wnioski z telefonu i od dziecka, sprawdzone testy | dziecko zamienia bordowe kreski, zamiast liczyć | `claude-sonnet-5-6`, średnie |

Przegląd przed każdym PR: `/10x-impl-review` na `claude-opus-5-6`, rozumowanie średnie.

**Prerequisites:** gałąź fazy 1 ucięta od `claude/shop-on-screen-b1ceb1` z dołączonym najnowszym `main` (PR 836 z szarymi rysunkami jest scalony). Plan trafia na `main` w PR fazy 1.
**Estimated effort:** dwie sesje, po jednej na fazę, i próba z dzieckiem między nimi a zamknięciem zmiany.

## Open Risks & Assumptions

- Czytelność monet oceniono na zrzutach, nie na prawdziwym telefonie. Rozstrzyga faza 2.
- Numery US-60, FR-073, S-84 i MS-11 są propozycją i mogą się przesunąć, jeśli wcześniej zajmie je inna zmiana.
- Nie ma zgłoszenia na GitHubie; `issue` w `change.md` jest puste.

## Success Criteria (Summary)

- Dziecko rozwiązuje na telefonie kartę na swoim poziomie bez pomocy przy obsłudze.
- Zepsuta odpowiedź albo za mała ramka robi testy czerwonymi.
- Druk „Sklepiku” oraz gry „Zegar” i „Cienie” działają jak dotąd.
