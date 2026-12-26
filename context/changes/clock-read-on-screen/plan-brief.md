# Zegar w trybie Odczytaj na ekranie: skrót planu

> Pełny plan: `context/changes/clock-read-on-screen/plan.md`
> Research: `context/changes/clock-read-on-screen/research.md`
> Makieta: `context/changes/clock-read-on-screen/makieta.html`

## What & Why

Dziecko ma móc odczytać godzinę z tarczy i wpisać ją na ekranie, a aplikacja ma to sprawdzić. Dziś na ekranie działa tylko tryb Połącz, choć domyślny tryb zegara to Odczytaj (S-78, GitHub 697).

## Starting Point

Powłoka gry, klawiatura cyfr, rysunek tarczy i głośnik są gotowe. Wspólna klawiatura nie wpisze jednak minut „05”, a sześć tarcz naraz jest na telefonie za małych.

## Desired End State

Rodzic generuje zegar w trybie Odczytaj i stuka „Rozwiąż na ekranie”. Dziecko widzi jedną dużą tarczę, wpisuje godzinę i minuty, a „gotowe” prowadzi je do następnej. Po ✓ złe tarcze mają bordową ramkę, a po dobrej karcie chwali postać.

## Key Decisions Made

Wiersze z „czeka” to rekomendacje, które potwierdza użytkowniczka.

| Decyzja                       | Wybór                                        | Dlaczego                                          | Źródło        |
| ----------------------------- | -------------------------------------------- | ------------------------------------------------- | ------------- |
| Układ (wybrany 2026-12-26)    | A: jedna duża tarcza i pasek sześciu małych  | Tarcza 334–348 px na telefonie zamiast 101–121 px | Plan, makieta |
| „Gotowe” (czeka)              | Prowadzi do minut, potem do następnej tarczy | Mniej stuknięć, każda tarcza to osobne zadanie    | Plan          |
| Zakres cyfr (czeka)           | Klawisz niemożliwej cyfry jest nieaktywny    | Nie da się wpisać 19:30 bez „24 h” ani 75 minut   | Plan          |
| Zero w minutach (czeka)       | „5” → „05”, „0” → „00” na koniec wpisu       | Dziecko nie utknie na „7:0”                       | Plan          |
| Pora dnia przy „24 h” (czeka) | Słowo pod tarczą                             | Bez niej 7:30 i 19:30 wyglądają tak samo          | Research      |
| Głośnik                       | Zdanie z kartki                              | Dziecko robi to samo co na papierze               | Research      |
| Tag „Interaktywna”            | Bez zmian                                    | Przycisk gry będzie w trybie domyślnym            | Research      |
| Zła tarcza                    | Jedna ramka wokół obu pól                    | Nie zdradza, które pole jest złe                  | Plan          |

## Scope

**In scope:** reguły gry i testy, widok w pionie i w poziomie, teksty w językach rejestru, PRD, indeks, glosariusz, e2e, mutacje.

**Out of scope:** tryb Dorysuj, druk i generator, nowe zdanie głośnika, podsumowanie dla rodzica (S-58).

## Architecture / Approach

Reguły w nowym `src/lib/clock/read-play.ts`. `digit-entry.ts` dostaje limity pola, a krzyżówka działa jak dotąd. Widok to `ClockReadPlay` i `ClockReadPlayBoard` w `PlayShell`; `ClockGenerator` wybiera grę po trybie.

## Phases at a Glance

| Faza                           | Co daje                            | Główne ryzyko                              |
| ------------------------------ | ---------------------------------- | ------------------------------------------ |
| 1. Słowa i reguły gry          | PRD, glosariusz, reguły z testami  | Zmiana wspólnej klawiatury psuje krzyżówkę |
| 2. Widok gry                   | Gra na stagingu, teksty, e2e       | Układ w poziomie i na niskim ekranie       |
| 3. Mutacje i próba z dzieckiem | Sprawdzone testy i wnioski z próby | Dziecko nie rozumie ↵ albo paska           |

**Prerequisites:** odpowiedzi na cztery pytania z planu (2–5) i zgoda na start. Układ A jest wybrany.
**Estimated effort:** 3 fazy, każda to osobny PR.

## Open Risks & Assumptions

- Makieta nie była sprawdzona na prawdziwym telefonie, w Safari ani z dzieckiem.
- S-72 i S-73 zmieniają `src/i18n/`. Przed fazą 2 trzeba zmergować `main` i dopisać teksty w każdym języku rejestru.
- Telefon w poziomie z paskami przeglądarki bywa niższy niż 330 px, których potrzebuje klawiatura z ✓. Plan zmniejsza ✓, co wystarcza od ok. 306 px. Makieta pokazuje jeszcze ✓ 80 px.
- Przycisk gry pojawi się w domyślnym trybie, więc na telefonie strona zegara dostaje dodatkowy rząd pod Generuj i Drukuj.

## Success Criteria (Summary)

- Dziecko rozwiązuje kartę na telefonie bez pomocy przy obsłudze klawiatury.
- Minuty da się odczytać na Poziomie 5, a klawiatura nie zasłania tarczy.
- Tryb Połącz, krzyżówka i druk działają jak przed zmianą.
