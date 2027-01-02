<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: „Sklepik” na ekranie

- **Plan**: context/changes/shop-on-screen/plan.md
- **Scope**: Phase 1 of 2
- **Reviewed phases**: 1
- **Date**: 2027-01-02
- **Commit**: dd575469 (scalenie `main` 0400ffd3 z grą 1ad8f295)
- **Verdict**: NEEDS ATTENTION
- **Findings**: 1 critical, 3 warnings, 3 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | WARNING |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | FAIL    |

## Bramki po scaleniu

| Bramka                                            | Wynik                                                                   |
| ------------------------------------------------- | ----------------------------------------------------------------------- |
| `npm test` (171 plików)                           | zielone: 4016 testów, 4015 przeszło, 1 pominięty                        |
| `npm run lint`                                    | zielone: 0 błędów, 1 ostrzeżenie w archiwum (po `astro sync`, jak w CI) |
| `npm run depcruise`                               | zielone: 707 modułów, bez naruszeń                                      |
| `npx astro check`                                 | zielone: 0 błędów, 0 ostrzeżeń, 4 podpowiedzi                           |
| `npm run build`                                   | zielone                                                                 |
| `scripts/smoke.mjs`                               | zielone                                                                 |
| E2E gry, cztery projekty Chromium                 | zielone: 34 przeszły, 54 pominięte celowo                               |
| Regresja z wiersza 1.4 + `coding`, `english-play` | **czerwone**: 565 przeszło, 1 nie (F1), 1066 pominiętych celowo         |

### Po poprawkach F1–F4 i F6

Testy jednostkowe 4015 zielonych i 1 pominięty, lint, typy, depcruise i build zielone. E2E gry i `english-play`: 68 zielonych. Regresja: 531 zielonych; 4 testy przerwało uśpienie komputera, a 1 przekroczył czas ładowania strony, wszystkie 5 zielone po powtórzeniu.

## Co sprawdzono poza testami

Skrypt w przeglądarce na zbudowanej grze: Poziomy 1 i 4, złote i funty, pięć rozmiarów ekranu.

- Po każdym obrocie wszystkie kreski trafiają w kropki i żadna nie znika. Bordowe kreski zostają bordowe.
- Zamiana dwóch par zaznacza dokładnie dwie kreski, bez pokazania dobrej pary. Dobre pary dają pochwałę.
- `localStorage` jest taki sam przed grą i po niej.
- Moneta na telefonie 360 × 640: 31 px na Poziomie 1 i 25 px na Poziomie 4. W poziomie: 28 i 22 px.
- `useWideBoardAspect.ts`: zmieniło się tylko miejsce stałej `PLAY_WIDE`, jej treść jest ta sama. Używa jej tylko „Kodowanie”.
- `ShopGenerator.tsx`: karta do druku dostaje te same dane co przedtem; doszły `onPlay`, `playDisabled` i widok gry, jak w „Cieniach”.

Zepsute wersje kodu (w kopii poza repo): `pileOrder` w sprawdzaniu, ramka 48 i kropka za blisko metki robią testy jednostkowe czerwonymi. Trzy inne przechodzą, patrz F3.

## Findings

### F1 — Test angielskiego sudoku otwiera „Sklepik” i jest czerwony

- **Severity**: ❌ CRITICAL
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: tests/e2e/english-play.spec.ts:45 i 291
- **Detail**: Faza 1 wstawiła „Sklepik” na początek listy `CARDS`, a test „/en/sudoku: a solved board offers a new board in English” bierze sudoku jako `CARDS[0]`. Otwiera więc „Sklepik”, szuka w nim przycisku sudoku i kończy się po 30 s. Sudoku działa, zepsuty jest test. Zadanie `e2e` na PR byłoby czerwone. Faza 1 tego nie zauważyła, bo `english-play` nie było w regresji z wiersza 1.4.
- **Fix**: Przenieść wpis „Sklepiku” za sudoku, jak w `translated-phone.spec.ts`, i dopisać `english-play` do regresji w planie.
- **Decision**: FIXED — wpis „Sklepiku” stoi za sudoku, a test bierze kartę po adresie (`cardAt`), nie po numerze

### F2 — Na iPadzie w poziomie ✓ wystaje za ekran i styka się z kupkami

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/lib/shop/play-board.ts:11 (`WIDTH.wide`)
- **Detail**: Plansza w poziomie ma 440 jednostek szerokości, więc na ekranach o proporcjach około 4:3 nie zostaje miejsca na kolumnę z ✓ i gumką (80 px). Na 1024 × 768, Poziom 1: ✓ wystaje 1,1 px za ekran, a od kupek dzieli go 0,9 px. Poziom 4: 2,1 px od krawędzi i 4,1 px od kupek. Na 1280 × 1000 ✓ nachodzi na pole kupki o 1,5 px. „Cienie” mają na 1024 × 768 ponad 55 px luzu z obu stron. Dziecko może trafić w ✓ zamiast w kupkę. Liczba 440 jest z planu, więc to błąd planu, nie odstępstwo. Testy układu nie mają tabletu w poziomie.
- **Fix**: Zmniejszyć `WIDTH.wide` z 440 do około 400 (z wyliczenia ok. 12 px luzu z każdej strony na 1024 × 768) i dodać rozmiar 1024 × 768 do testu układu z wymaganym odstępem. Kreski będą krótsze, a wielkość towarów i monet na telefonie w poziomie się nie zmieni, bo ogranicza ją wysokość.
- **Decision**: FIXED — `WIDTH.wide` 415 zamiast 400 z propozycji (dłuższe kreski); na 1024 × 768 ✓ ma 11 px do krawędzi i 13 px do kupek; test układu dostał ten rozmiar

### F3 — Trzy usterki gry nie robią testów czerwonymi

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: src/lib/shop/play.test.ts, src/lib/shop/play-board.test.ts, tests/e2e/shop-on-screen-layout.spec.ts:166
- **Detail**: Testy jednostkowe zostają zielone, gdy: (1) Enter sprawdza z `pileOrder` zamiast z odpowiedzią karty, (2) prawa kropka w poziomie stoi tam, gdzie w pionie, (3) zasięg gumki spada z 22 do 2. E2E też tego nie sprawdzają: nie używają klawiszy, nie porównują końców kresek z kropkami i gumką stukają tylko w kropki. Test obrotu patrzy na liczbę kresek i `data-link`. Dziś kod działa dobrze we wszystkich trzech miejscach.
- **Fix**: Dodać test Entera jak w `src/lib/clock/play.test.ts:156`, w teście obrotu porównać końce kreski z kropkami w obu układach oraz stuknąć gumką w środek kreski. Zasięg gumki może zostać na testy mutacyjne fazy 2.
- **Decision**: FIXED — Enter i kropka przy ramce w testach jednostkowych, końce kresek i gumka obok kreski w teście obrotu

### F4 — Polecenie z planu uruchamia wszystkie testy e2e

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: context/changes/shop-on-screen/plan.md (kryterium 1.3)
- **Detail**: Filtr `shop-on-screen` pasuje też do nazwy folderu worktree `shop-on-screen-p1-…`, więc z takiego folderu wybiera cały zestaw (4892 testy), a nie 88.
- **Fix**: W planie wpisać `npx playwright test shop-on-screen.spec shop-on-screen-layout`.
- **Decision**: FIXED — kryteria 1.3 i 1.4 w fazie 1; tytuły kroków w Progress bez zmian

### F5 — Opis karty nie mówi, że na ekranie towary są zawsze kolorowe

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/i18n/messages/pl/pages.ts:32 i pięć pozostałych języków
- **Detail**: Opis mówi „Po włączeniu kolorów towary i pieniądze są kolorowe”. To prawda na kartce. W grze towary są kolorowe zawsze, a przełącznik zmienia tylko pieniądze. Tekst jest zgodny z planem.
- **Fix**: Zostawić. Gdyby tekst i tak się zmieniał, dopisać „na kartce”.
- **Decision**: SKIPPED — użytkowniczka nie wybrała tej uwagi

### F6 — Brak kropek między zdaniami w glosariuszu

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: context/domain/glossary/karty-na-ekranie.md:48-50
- **Detail**: Dopisek „Także w „Sklepiku”…” zaczyna się bez kropki po poprzednim zdaniu, w trzech wierszach.
- **Fix**: Dodać kropki.
- **Decision**: FIXED

### F7 — Kolorowe pieniądze są na telefonie nieczytelne

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Safety & Quality
- **Location**: src/components/MoneyPile.tsx
- **Detail**: Przegląd tego nie wykrył: dotychczasowe zrzuty Poziomu 4 były z wyłączonymi kolorami, więc pokazywały czytelny czarny kontur. Przy włączonych kolorach wartość jest wydrukowana na obrazku, a moneta na telefonie ma 22–25 px. Zauważyła to użytkowniczka w próbie na telefonie.
- **Fix**: Duża cyfra na gładkim polu na środku każdej sztuki, gdy moneta ma na ekranie mniej niż 42 px; tylko w grze „Sklepik”.
- **Decision**: FIXED — decyzja użytkowniczki 2027-01-02, wzór w `zrzuty/porownanie-monety.png`

## Czeka na użytkowniczkę

- 1.6: wygląd na telefonie i tablecie, w tym czytelność monet Poziomu 4.
- 1.7: teksty po polsku i angielsku.
- Potwierdzenie założenia: metka stoi obok towaru także na obróconym tablecie i na komputerze.
