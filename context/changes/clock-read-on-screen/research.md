---
date: 2026-12-26T01:20:00+0100
researcher: Claude (sesja nocna)
git_commit: 8362788febced0edd5699ef65a9a31554cbbb690
branch: claude/distracted-ritchie-521e74
repository: printo-kids
topic: "S-78: Zegar w trybie Odczytaj na ekranie (GitHub 697)"
tags: [research, clock, game-view, digit-keypad, i18n]
status: complete
last_updated: 2026-12-26
last_updated_by: Claude (sesja nocna)
---

# Research: Zegar w trybie Odczytaj na ekranie

Numery linii dotyczą commita 8362788f. Research i plan powstały bez subagentów i bez rozmowy z użytkowniczką.

## Research Question

Co trzeba wiedzieć, żeby dać dziecku tryb Odczytaj zegara w widoku gry: jak wpisywać i porównywać godzinę, jak zmieścić tarczę obok klawiatury cyfr, i jak rozstrzygnąć pytania z GitHub 697 (zdanie głośnika, pora dnia, tag „Interaktywna”).

## Summary

1. **Części wspólne wystarczą.** `PlayShell`, `DigitKeypad`, `RoundButton`, rysunek tarczy `ClockDialFace` i głośnik są gotowe. Nowe są reguły gry i plansza.
2. **Wspólna klawiatura nie wpisze dziś minut „05”.** `typeDigit` zamienia samotne „0” na następną cyfrę („0”, „5” → „5”) i pozwala na trzy cyfry. Zegar potrzebuje własnych limitów pola.
3. **Sześć tarcz naraz jest na telefonie za małych.** Na 360×800 tarcza ma 121 px (z „24 h” 101 px). Jedna tarcza naraz ma 348 px (z „24 h” 334 px). Tarcza na kartce ma ok. 60 mm.
4. **Zdanie głośnika jest gotowe.** Dziecko robi na ekranie to samo co na papierze (wpisuje godzinę pod zegarem), więc według zasady z PRD głośnik czyta zdanie z kartki. Nie zawiera cyfr ani znaków, których zabrania test.
5. **Pora dnia ma już precedens.** W Połącz przy „24 h” słowo stoi pod tarczą jako jedyny tekst widoku gry (US-49). Bez niego karta z „24 h” nie ma jednej odpowiedzi.
6. **Tag „Interaktywna” po zmianie pasuje lepiej niż dziś.** Tryb domyślny zegara to Odczytaj, więc dziś rodzic po wejściu z tagu nie widzi przycisku gry. Po S-78 przycisk jest od razu, a brakuje go tylko w Dorysuj.
7. **Nowe teksty to dwa klucze słownika** (nazwy dostępne pól) i jedna zmiana opisu karty, w każdym języku rejestru.

## Detailed Findings

### Reguły zegara i gra w trybie Połącz

- `startPlay` w [play.ts](../../../src/lib/clock/play.ts) rzuca błąd dla trybu innego niż `polacz` (`src/lib/clock/play.ts:22-27`). Reguły kreski są w `src/lib/connect-play/play.ts` i do wpisywania cyfr się nie nadają.
- Karta Odczytaj ma sześć tarcz (`src/lib/clock/levels.ts`, `CLOCK_MODES`). Odpowiedzią jest `card.times[i]`: `h` od 1 do 12 bez „24 h”, a z „24 h” od 0 do 23, z czego kontrola karty odrzuca 0 i godziny graniczne pór dnia (`src/lib/clock/card.ts`, `clockProblems`).
- `formatClockTime` daje „7:30” i „19:05”, bez zera przed godziną, z dwiema cyframi minut (`src/lib/clock/card.ts`).
- PRD ustala zapis bez „24 h”: 1:00–12:59, „12:30, nie 0:30” (US-33). To rozstrzyga porównanie: 19:30 na karcie bez „24 h” nie jest odpowiedzią.
- `drawDial` liczy grubości wskazówek z minimum w mm, więc gra rysuje tarczę w promieniu z papieru i skaluje całość (`src/components/ClockPlayBoard.tsx`, `FACE_RADIUS`).

### Klawiatura cyfr i krzyżówka matematyczna

- `src/lib/play/digit-entry.ts:9,18-27,34-36`: najwyżej trzy cyfry, samotne „0” zastępuje następna cyfra, `replace` zastępuje całą liczbę.
- `DigitKeypad` umie wyłączyć tylko wszystkie cyfry naraz (`digitsDisabled`, `src/components/DigitKeypad.tsx:42-62`). Używa go jeden widok, `MathCrosswordPlay.tsx`.
- W krzyżówce „gotowe” zdejmuje zaznaczenie, a pole nie przechodzi dalej samo (`src/lib/math-crossword/play.ts`). Klawisz „dalej” został tam odrzucony, bo dziecko traci z oczu działanie, które liczy (`context/archive/2026-12-14-math-crossword-on-screen/mockup-decisions.md`).
- W Kodowaniu zaznaczone jest od początku pierwsze puste pole, a po wypełnieniu zaznaczenie idzie dalej; po złym sprawdzeniu prowadzi przez złe pola (US-50, `src/lib/coding/play.ts:253-276`).
- `Enter` na klawiaturze komputera działa jak „gotowe”, a bez zaznaczenia jak ✓. `DigitKeypad` zatrzymuje `pointerdown`, żeby skupienie zostało na widoku. Pola jako przyciski HTML muszą robić to samo.

### Powłoka widoku gry i układ

- `PlayShell` w pionie układa rząd wyjścia, planszę i kolumnę klawiatury z ✓. W poziomie plansza stoi między dwiema kolumnami, a szerokość bierze z `boardAspect`.
- `useWideBoardAspect` (Kodowanie) daje planszy cały wolny środek. Wymaga, żeby `controls` był bezpośrednim dzieckiem kolumny sterowania (`src/hooks/useWideBoardAspect.ts`).
- Pochwała leży na planszy i liczy rozmiar w `cqmin` jej pojemnika.
- `ClockGenerator` pokazuje przycisk gry tylko przy `modeId === "polacz"` (`src/components/ClockGenerator.tsx:141-147`) i zawsze montuje `ClockPlay`.

### Pomiary z makiety

Średnica tarczy w px, `makieta.html`, Chromium. Skala B po przybliżeniu w nawiasie.

| Ekran           | A, bez „24 h” | A, „24 h” | B, bez „24 h” | B, „24 h”     |
| --------------- | ------------- | --------- | ------------- | ------------- |
| telefon 360×800 | 348           | 334       | 121 (242)     | 101 (203)     |
| telefon 360×640 | 206           | 174       | 85 (170)      | 71 (142)      |
| telefon 800×360 | 262           | 232       | 114 (228)     | 99 (198)      |
| tablet 768×1024 | 460 (limit)   | 460       | 172 (ok. 344) | 144 (ok. 288) |

- 360×640 przybliża telefon 360×800 z paskami przeglądarki. Przy 174 px minuta na obwodzie tarczy ma ok. 9 px, przy 101 px ok. 5 px.
- W wariancie A klawiatura, ✓, strzałka i głośnik nie nachodzą na planszę na sześciu sprawdzonych ekranach (te cztery oraz 1024×768 i 1280×720), na Poziomie 1 i 5, z „24 h” i bez.
- Klawisz ma 53×56 px w pionie i 60×52 px w poziomie, czyli tyle co w krzyżówce (próg testu 52 px). Mała tarcza w pasku ma 53×66 px w pionie i 56×55 px w poziomie.

### Głośnik

- Zasada: ta sama czynność co na papierze oznacza zdanie z kartki, inna oznacza własne zdanie ekranowe (PRD, „Karty na ekranie”). Krzyżówka, w której dziecko też wpisuje liczbę, czyta zdanie z kartki.
- Zdania: „Która godzina? Wpisz pod zegarem.” i „What time is it? Write it under the clock.” (`src/i18n/messages/pl/sheet.ts:38`, `en/sheet.ts:32`). W obu wariantach pola stoją pod tarczą także w poziomie, więc zdanie się zgadza.
- `src/lib/play/screen-instructions.test.ts:170-172` liczy zdania i wycina z nazwy tylko „Połącz”. Nowy wiersz wymaga obu poprawek.

### Pora dnia

- Słowo wynika z `partOfDay(time.h)` i klucza `sheet.zegar.partOfDay.*`, przetłumaczonego w obu językach. Ikonę odrzuciła decyzja 2026-11-15 (słońce i księżyc są dwuznaczne).
- Przy „24 h” tarcza 7:30 bez słowa pasuje i do 7:30, i do 19:30. Usunięcie słowa łamie zasadę jednej odpowiedzi.

### Tag i katalog

- `onScreen: true` przy zegarze już jest (`src/lib/cards.ts:157-162`), więc katalog, przełącznik i lista na „Jak to działa” się nie zmieniają.
- Opis `card.zegar.description` mówi tylko o grze w trybie łączenia (`src/i18n/messages/pl/pages.ts:39`, `en/pages.ts:37`). Trzeba dopisać Odczytaj.

### Tłumaczenia

- Rejestr ma dziś `pl` i `en` (`src/i18n/languages.ts`). `messages.test.ts` wymaga każdego klucza w każdym języku.
- Plan niemieckiego (gałąź `claude/german-version-plan`) dodaje `de` w swojej fazie 3. Kto wejdzie drugi, dopisuje brakujące teksty.
- Potrzebne nowe klucze: godzina i minuty pola (dziś „Tarcza {number}” i „Pole {number}: {value}” nie mówią, które to pole). „Klawiatura cyfr”, „Cofnij”, „Gotowe”, „Sprawdź”, „Nowa karta” i „puste” już są.

### Testy

- E2E zegara na ekranie sprawdza, że w Odczytaj przycisku nie ma (`tests/e2e/clock-on-screen.spec.ts`, test „Rozwiąż na ekranie is only in the Połącz mode”). Trzeba to zmienić.
- Zdania i nazwy dostępne sprawdzają też `tests/e2e/play-speaker.spec.ts:144` i `tests/e2e/english-play.spec.ts:103`.
- Skrypt `test` w `package.json` wymienia pliki wprost. Nowy plik testu trzeba dopisać.

## Architecture Insights

- Każda gra to czyste funkcje na niezmiennym stanie w `src/lib/<karta>/`, a widok trzyma stan. Szybkie stuknięcia obsługuje `setState((current) => …)` (`ClockPlay`, `CodingPlay`).
- Zmiana karty zaczyna nową grę po porównaniu klucza karty podczas renderu.
- Gdy strona nie ma karty (np. „Nowa karta” się nie udała), widok musi zostać zamontowany z `closed`, żeby `PlayShell` zdjął swój wpis historii.

## Historical Context

- Pytanie 29 PRD (zamknięte 2026-12-14) zostawiło Odczytaj bez gry i ukryło przycisk. Zostawiło też porę dnia pod tarczą. S-78 zmienia pierwszą część, druga zostaje.
- `context/archive/2026-12-14-clock-connect-on-screen/` i `context/archive/2026-12-14-math-crossword-on-screen/` to wzorce podziału na fazy.

## Related Research

- `context/archive/2026-12-14-math-crossword-on-screen/research.md`
- `context/changes/german-version/research.md` na gałęzi `claude/german-version-plan`

## Open Questions

Decyzje użytkowniczki są w `plan.md`, sekcja „Otwarte pytania”. Nie sprawdzono: gry z dzieckiem, prawdziwego telefonu, Safari.
