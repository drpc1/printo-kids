---
project: PrintoKids
version: 1
status: draft
created: 2026-09-27
updated: 2026-12-21
prd_version: 9
main_goal: quality
top_blocker: decisions
milestone_id: first-card-on-screen
milestone_seq: 8
milestone_status: closed
---

# Roadmap: PrintoKids

> Derived from `context/foundation/prd.md` (v7: US-43, FR-053, Business Logic „Karty na ekranie”, Open Questions 23–26; v8: US-44–US-48, FR-054–FR-059; v9: US-49–US-52, FR-060–FR-063, Open Questions 29–32) + framing i makieta `context/changes/interactive-cards-sudoku/` + codebase baseline.
> Edit-in-place; the next milestone continues this file. Archive only when an independent roadmap replaces it.
> Slices below are listed in dependency order. The "At a glance" table is the index.

## Milestone

**M-8: Pierwsza karta rozwiązywana na ekranie (sudoku)** — Status: closed

- **Intent:** Przedszkolak, który nie czyta, rozwiązuje sam sudoku na telefonie, tablecie albo komputerze rodzica: wstawia kształty stuknięciem zamiast rysowania, sprawdza planszę przyciskiem ✓, a karta bez słów przejmuje sprawdzanie, które dziś robi rodzic. Druk zostaje bez zmian. Kamień sprawdza zasady wspólne dla kolejnych kart na ekranie, zanim wejdzie druga karta.
- **Source materials:** `context/foundation/prd.md` (v7); framing `context/changes/interactive-cards-sudoku/frame.md` i makieta `/mockup-sudoku.html` (strona tymczasowa, usunięta 2026-12-15; skrypt `mockup.mts` zostaje w folderze zmiany).
- **Done when:** every S-NN below is `done`. Sekcje „Po tym kamieniu” i „Parked” nie wliczają się.
- **Scope anchors:** US-43–US-52, FR-053–FR-063; Business Logic „Karty na ekranie”; PRD Open Questions 23–25 (rozstrzyga test makiety z dzieckiem). Dziedziczone bez zmian: US-12, US-13, US-14, US-21, US-22, FR-021–FR-023.

## Vision recap

Rodzic przedszkolaka wyczerpał darmowe karty o właściwej skali trudności, a dziecko wciąż chce kolejną. Brakuje sposobu, żeby wygenerować nową kartę na właściwym poziomie, gdy skończy się dopasowana gotowa biblioteka. Po siedmiu kamieniach jest szesnaście rodzajów kart do druku; M-8 dokłada drugi sposób rozwiązania tej samej karty, na ekranie, zaczynając od sudoku, w którym rysowanie kształtów jest kosztem, a nie ćwiczeniem.

## North star

**S-56: Dziecko rozwiązuje sudoku na ekranie** — najmniejszy kompletny kawałek, który pokazuje, czy przedszkolak sam rozwiąże kartę na ekranie; cel to jakość, więc ten kawałek od razu sprawdza dotyk i układ na telefonach i tabletach.

> Gwiazda przewodnia (north star) — tu: najmniejszy kompletny kawałek, którego dowiezienie pokazuje, że kamień ma sens; stoi możliwie wcześnie, bo reszta ma sens tylko wtedy, gdy ten działa.

## At a glance

| ID   | Change ID                    | Outcome (user can …)                                                                                                                 | Prerequisites                 | PRD refs                       | Status |
| ---- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------- | ------------------------------ | ------ |
| S-56 | sudoku-on-screen             | Rodzic otwiera „Rozwiąż na ekranie” na stronie sudoku, a dziecko wstawia kształty stuknięciem, sprawdza ✓ i dostaje pochwałę postaci | —                             | US-43, FR-053                  | done   |
| S-57 | sudoku-on-screen-wrong-check | Dziecko po złym sprawdzeniu widzi to, co wybrano po teście z dzieckiem (wskazane złe pola albo sam znak, że coś nie gra)             | S-56                          | US-43, FR-053                  | done   |
| S-61 | compare-on-screen            | Dziecko stuka `<`, `>` albo `=` w rzędach karty „Kto ma więcej” na ekranie i sprawdza ✓                                              | S-56                          | US-44, FR-054                  | done   |
| S-62 | odd-one-out-on-screen        | Dziecko stuka w każdym rzędzie obrazek, który nie pasuje, na ekranie i sprawdza ✓                                                    | S-61                          | US-45, FR-055                  | done   |
| S-63 | size-order-on-screen         | Dziecko przeciąga obrazki w rzędzie i wstawia je między inne, aż stoją od najmniejszego, i sprawdza ✓, bez pisania cyfr              | S-62                          | US-46, FR-056                  | done   |
| S-64 | sequences-on-screen          | Dziecko wstawia kształty z palety i liczby z paska liczb w puste pola ciągów i sprawdza ✓                                            | S-61                          | US-47, FR-057                  | done   |
| S-65 | shadows-on-screen            | Dziecko łączy stuknięciem obrazek z jego cieniem i sprawdza ✓                                                                        | S-61                          | US-48, FR-058                  | done   |
| S-66 | interactive-tag              | Rodzic widzi w katalogu tag „Interaktywna” i chip „Interaktywne” oraz czyta o grze na ekranie w „Jak to działa”                      | S-56                          | FR-059                         | done   |
| S-67 | clock-connect-on-screen      | Dziecko łączy dwoma stuknięciami tarczę zegara z zegarem cyfrowym tej samej godziny (tryb Połącz) i sprawdza ✓                       | S-65                          | US-49, FR-060                  | done   |
| S-68 | coding-on-screen             | Dziecko wstawia strzałki drogi w pola (Zapisz) albo stuka obrazek, do którego doszło (Wykonaj), i sprawdza ✓                         | S-62, S-64                    | US-50, FR-061                  | done   |
| S-69 | number-maze-on-screen        | Dziecko prowadzi drogę stuknięciami kolejnych sąsiednich kratek od startu do mety i sprawdza ✓                                       | S-65                          | US-51, FR-062                  | done   |
| S-70 | math-crossword-on-screen     | Dziecko wpisuje liczby w puste pola krzyżówki klawiaturą cyfr i sprawdza ✓                                                           | S-56                          | US-52, FR-063                  | done   |
| S-59 | stryker-m8-on-screen         | Zespół ma logikę gry na ekranie (sudoku i pięć kart) sprawdzoną mutacjami Strykera na zakresie z ryzykiem                            | S-56, S-57, S-61 … S-65       | FR-053 … FR-058                | done   |
| S-71 | stryker-m8-on-screen-2       | Zespół ma logikę gry na ekranie czterech kolejnych kart sprawdzoną mutacjami Strykera na zakresie z ryzykiem                         | S-67 … S-70                   | FR-060 … FR-063                | done   |
| S-60 | test-plan-m8                 | Zespół ma test-plan.md zgodny ze stanem po M-8                                                                                       | S-56, S-57, S-59, S-61 … S-71 | US-43 … US-52, FR-053 … FR-063 | done   |

## Streams

Navigation aid — groups items that share a Prerequisites chain. Canonical ordering still lives in the dependency graph below.

| Stream | Theme              | Chain                                      | Note                                                                                                                                                                                          |
| ------ | ------------------ | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A      | Gra i jakość       | `S-56` → `S-57` → `S-59` → `S-60`          | Najpierw gra w rękach dziecka, potem błąd po teście, Stryker i test-plan.                                                                                                                     |
| D      | Katalog i pomoc    | `S-66`                                     | Tag „Interaktywna” i „Jak to działa”; po S-56, niezależnie od reszty; dołącza w S-60.                                                                                                         |
| C      | Kolejne karty      | `S-61` → `S-62` → `S-63` → `S-64` → `S-65` | Od najprostszej odpowiedzi (stuknięcie) do nowej mechaniki (linia w Cieniach); każda po S-56, S-65 dopiero po makiecie; dołączają do S-60.                                                    |
| E      | Karty liczb i kodu | `S-67` → `S-68` → `S-69` → `S-70` → `S-71` | Dodane 2026-12-14 (GitHub 620–623): od mechaniki z „Cieni” (S-67) do nowych (droga z kratek, klawiatura cyfr); S-68–S-70 po makiecie; Stryker S-71 po wszystkich czterech; dołączają do S-60. |

## Baseline

What's already in place in the codebase as of `2026-11-29` (po M-7; z kodu na `main`, wydanie `v2026.11.29`).
Foundations below assume these are present and do NOT re-scaffold them.

- **Frontend:** present — katalog 16 kart z chipami umiejętności (`CARD_KINDS` w `src/lib/cards.ts`), wspólna strona generatora `CardPage.tsx` z `useCardPage`, karta sudoku rysowana w SVG pod A4 (`src/components/SudokuGenerator.tsx`, `src/lib/sudoku/`), postacie z oknami pór roku i wydarzeń. Widoku gry na ekranie nie ma; jest tylko makieta `public/mockup-sudoku.html`.
- **Backend / API:** absent by design — generowanie działa w przeglądarce.
- **Data:** present — tylko na urządzeniu (`card-settings.ts`, `child-profiles.ts`, `last-used.ts`); `SudokuCard` ma `givens` i jedyne `solution`, więc sprawdzenie to porównanie.
- **Auth:** absent by design — PRD: jeden lokalny rodzic; dziecko korzysta tylko z widoku gry (US-43).
- **Deploy / infra:** present — CI (`ci`, `smoke`, `e2e` na projektach Chromium, w tym telefony i tablet), staging z `main`, produkcja z `prod`.
- **Observability:** partial — dzienniki platformy, bez śledzenia błędów aplikacji.

## Foundations

Brak. Strona sudoku, generator z jedynym rozwiązaniem, kształty i postacie już istnieją (Baseline); widok gry powstaje w S-56, pierwszym kawałku, który go potrzebuje.

## Slices

### S-56: Sudoku na ekranie

- **Outcome:** Rodzic generuje kartę sudoku i stuka „Rozwiąż na ekranie” obok Drukuj; dziecko widzi tę samą planszę na całym ekranie bez tekstu, wstawia symbole na dwa sposoby naraz (symbol, potem pola, albo pole, potem symbol), gumka czyści, wykorzystane symbole szarzeją, ✓ jest aktywny przy pełnej planszy, po złym sprawdzeniu widać startowy wariant (ramka na złych polach, bez dobrej odpowiedzi), po dobrym postać wskakuje na planszę, a potem jest nowa plansza. Rodzic wychodzi strzałką w rogu albo Wstecz, a gdy gra trwa, okienko pyta, czy wyjść; gra niczego nie zapisuje, a druk się nie zmienia. „Jak to działa” wspomina o tym w wierszu sudoku.
- **Change ID:** sudoku-on-screen
- **PRD refs:** US-43, FR-053
- **Prerequisites:** —
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:**
  - Czy na 4×4 przycisk ma być w ogóle (PRD Open Questions 24)? Startowo jest na każdym rozmiarze; test z dzieckiem może to zmienić. — Owner: user. Block: no.
  - Nazwy nowych pojęć (widok gry, paleta, stempel, szarzenie) w `context/domain/glossary.md` przed kodem (AGENTS.md). — Owner: team. Block: no.
- **Risk:** Pierwszy kawałek, bo wszystko inne zależy od tego, czy dziecko samo gra na ekranie; jakość wymaga sprawdzenia dotyku na iPhonie (Safari, Chrome, Brave) i tablecie z Androidem, nie tylko w emulacji.
- **Status:** done

### S-57: Co dziecko widzi po złym sprawdzeniu

- **Outcome:** Dziecko po złym sprawdzeniu widzi wariant wybrany po teście z dzieckiem: wskazane złe pola albo sam znak, że coś nie gra; karta nadal nie zdradza dobrej odpowiedzi.
- **Change ID:** sudoku-on-screen-wrong-check
- **PRD refs:** US-43, FR-053
- **Prerequisites:** S-56
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** —
- **Risk:** Osobny kawałek, bo S-56 może wejść z wariantem startowym, a wynik testu zmienia tylko to jedno zachowanie; jeśli test potwierdzi wariant startowy, kawałek zamyka się bez kodu.
- **Status:** done

### S-66: Tag „Interaktywna” i „Jak to działa”

- **Outcome:** Rodzic widzi na miniaturach kart z wersją na ekranie tag „Interaktywna” (obok tagów umiejętności), może zawęzić katalog chipem „Interaktywne” i czyta o grze na ekranie w „Jak to działa” (wiersz „Karty na ekranie” w grupie „Ustawienia i zasady”). Mechanizm to cecha karty (np. `onScreen`); startowo ma ją sudoku, a każdy slice S-61–S-65 przestawia ją swojej karcie i dodaje zdanie w jej wierszu.
- **Change ID:** interactive-tag
- **PRD refs:** FR-059, US-05, US-22
- **Prerequisites:** S-56
- **Parallel with:** S-57, S-61
- **Blockers:** —
- **Unknowns:**
  - Nazwy („tag interaktywna”, chip „Interaktywne”, cecha `onScreen`) w `context/domain/glossary.md` przed kodem (AGENTS.md). — Owner: team. Block: no.
- **Risk:** Wchodzi wcześnie, bo dotyczy tylko katalogu i dokumentacji; chip nie może zasłonić nagłówka ani rogu profilu na telefonie (US-05).
- **Status:** done

### S-59: Stryker dla gry na ekranie

- **Outcome:** Zespół uruchamia Strykera na zakresie z ryzykiem gry na ekranie: sprawdzenie planszy, szarzenie symboli, wstawianie na dwa sposoby w sudoku oraz porównanie odpowiedzi i warunek ✓ w pięciu nowych kartach (znak w rzędzie, wybór obrazka, kolejność, element w polu ciągu, para obrazek–cień); przegląda ocalałe mutanty pojedynczo (AGENTS.md, „Mutation testing”).
- **Change ID:** stryker-m8-on-screen
- **PRD refs:** FR-053 … FR-058
- **Prerequisites:** S-56, S-57, S-61 … S-65
- **Parallel with:** S-66
- **Blockers:** —
- **Unknowns:**
  - Który zakres dostaje Strykera? Rozstrzyga się po S-56, według ryzyk z test-plan.md; zakres wąski, bez ścigania 100%. — Owner: team. Block: no.
- **Risk:** Po S-57, żeby objąć ostateczne zachowanie po złym sprawdzeniu; cel „jakość” trzyma go w kamieniu, a nie w „Po tym kamieniu”.
- **Status:** done

### S-60: Test plan po M-8

- **Outcome:** Zespół ma `context/foundation/test-plan.md` zgodny ze stanem po M-8: gra na ekranie dziesięciu kart w mapie ryzyk §2 (dotyk na telefonach i małych planszach, sprawdzenie, brak zapisu, a od S-67–S-70 także kreska tarcza–zegar cyfrowy, porównanie drogi kodowania i labiryntu liczbowego, ucinanie drogi przy cofaniu, wpisywanie liczb klawiaturą cyfr), §5 (testy i e2e nowych kart) i §5a (zakresy Strykera z S-59 i S-71).
- **Change ID:** test-plan-m8
- **PRD refs:** US-43 … US-52, FR-053 … FR-063
- **Prerequisites:** S-56, S-57, S-59, S-61 … S-71
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** —
- **Risk:** Ostatni kawałek kamienia: opisuje to, co zbudowały i sprawdziły poprzednie.
- **Status:** done

### S-61: „Kto ma więcej” na ekranie

- **Outcome:** Rodzic otwiera „Rozwiąż na ekranie” na stronie „Kto ma więcej”; dziecko stuka `<`, `>` albo `=` między kupkami w każdym rzędzie i sprawdza ✓, a po dobrym rozwiązaniu chwali je postać. Zasady wspólne z S-56 (bez tekstu, brak oceny w trakcie, brak zapisu); karta i ustawienia (poziom, waluta, kolory) z paska.
- **Change ID:** compare-on-screen
- **PRD refs:** US-44, FR-054
- **Prerequisites:** S-56
- **Parallel with:** S-57, S-66
- **Blockers:** —
- **Unknowns:**
  - Jak karta wielorzędowa pokazuje zły wynik: które rzędy są złe czy sam znak (jak S-57)? — Owner: user. Block: no.
- **Risk:** Pierwsza karta z wieloma niezależnymi odpowiedziami zamiast jednej planszy; sprawdza, czy wspólne zasady z S-56 trzymają się poza gridem.
- **Status:** done

### S-62: „Który nie pasuje” na ekranie

- **Outcome:** Dziecko stuka w każdym rzędzie jeden obrazek, który nie pasuje, i sprawdza ✓; kolory i poziom z paska.
- **Change ID:** odd-one-out-on-screen
- **PRD refs:** US-45, FR-055
- **Prerequisites:** S-61
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** Czy zakreślenie na papierze ma na ekranie postać obwódki wokół obrazka. — Owner: team. Block: no.
- **Risk:** Zmiana koloru układa tu nową kartę (US-26), więc widok gry musi to uwzględnić.
- **Status:** done

### S-63: „Od najmniejszego” na ekranie

- **Outcome:** Dziecko przeciąga obrazki w rzędzie i wstawia je między inne (pozostałe się przesuwają), aż stoją od najmniejszego (zamiast wpisywać cyfry albo kropki), i sprawdza ✓. Zmiana kierunku 2026-12-05: pierwsza wersja (stuknięcie nadaje miejsce, kropki pod obrazkiem) nie pozwalała poprawić obrazka w środku rzędu, więc od faz 4–6 jest przeciąganie ze wstawianiem; bez kropek i pól odpowiedzi.
- **Change ID:** size-order-on-screen
- **PRD refs:** US-46, FR-056
- **Prerequisites:** S-62
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** Czy przeciąganie palcem jest płynne i nie wywołuje gestów systemu na telefonie (5.3, 6.3 w planie). — Owner: user. Block: no.
- **Risk:** Odpowiedź to kolejność, nie wybór pól; przeciąganie wymaga zdarzeń wskaźnika i `touch-action: none`, a pozostałe obrazki muszą przesuwać się na żywo.
- **Status:** done

### S-64: Sekwencje na ekranie

- **Outcome:** Dziecko wstawia kształt z palety albo liczbę z paska liczb w puste pola ciągów (kształt: symbol, potem pola, albo pole, potem symbol, jak w sudoku; liczba: pole, potem liczba) i sprawdza ✓.
- **Change ID:** sequences-on-screen
- **PRD refs:** US-47, FR-057
- **Prerequisites:** S-61 (powłoka widoku gry; z S-63 nic nie bierze, decyzja 2026-12-04)
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** Rozstrzygnięte 2026-12-04 (PRD Open Questions 28): paleta to kształty karty i gumka, liczby wstawia się z paska 5 kolejnych liczb po zaznaczeniu pola z liczbą.
- **Risk:** Najbliższa sudoku, więc wspólny kod palety i stempla z S-56 do wydzielenia.
- **Status:** done

### S-65: „Cienie” na ekranie

- **Outcome:** Dziecko łączy stuknięciem kropkę obrazka z kropką jego cienia i sprawdza ✓.
- **Change ID:** shadows-on-screen
- **PRD refs:** US-48, FR-058
- **Prerequisites:** S-61 (powłoka widoku gry; z S-64 nic nie bierze, decyzja 2026-12-04)
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** Rozstrzygnięte 2026-12-06 (PRD Open Questions 27): stuknięcie połączonej kropki zdejmuje kreskę, kreska gruba w kolorze akcentu, zła kreska po sprawdzeniu bordowa, pole stuknięcia to obrazek albo kropka.
- **Risk:** Pierwsza nowa mechanika (linia zamiast wstawienia symbolu); stoi ostatnia, żeby wcześniejsze karty ustaliły wspólne zasady.
- **Status:** done

### S-67: Zegar na ekranie (Połącz)

- **Outcome:** Rodzic otwiera „Rozwiąż na ekranie” na stronie „Zegar” w trybie Połącz; dziecko łączy dwoma stuknięciami każdą tarczę z zegarem cyfrowym tej samej godziny, sprawdza ✓, a po dobrym rozwiązaniu chwali je postać. Kreska, gumka i zła kreska jak w „Cieniach”; karta i ustawienia (poziom, tryb, „24 h”) z paska. Tryby Odczytaj i Dorysuj nie mają gry na ekranie.
- **Change ID:** clock-connect-on-screen
- **PRD refs:** US-49, FR-060
- **Prerequisites:** S-65 (kreska z dwóch stuknięć)
- **Parallel with:** S-68, S-70
- **Blockers:** —
- **Unknowns:**
  - Co widzi rodzic w trybach Odczytaj i Dorysuj (brak przycisku czy przycisk, który przełącza na Połącz) i czy tag „Interaktywna” na karcie z jednym trybem gry nie myli (PRD Open Questions 29). — Owner: user. Block: no.
- **Risk:** Pięć rzędów tarcz bez przewijania na telefonie 360 px: tarcza ok. 100–120 px, a Poziomy 4–5 mają kreski minut; sprawdzić czytelność na iPhonie i Androidzie. Logikę kreski z `src/lib/shadows/play.ts` lepiej wydzielić niż skopiować.
- **Status:** done

### S-68: Kodowanie na ekranie

- **Outcome:** Rodzic otwiera „Rozwiąż na ekranie” na stronie kodowania; w trybie Zapisz dziecko wstawia strzałki z palety (Poziom 4: polecenia „n →”) w pola pod kratką, w trybie Wykonaj stuka obrazek, do którego doszło. Sprawdza ✓, a po dobrym rozwiązaniu chwali je postać. Pola przykładu są polami podanymi.
- **Change ID:** coding-on-screen
- **PRD refs:** US-50, FR-061
- **Prerequisites:** S-62 (obwódka wybranego obrazka), S-64 (paleta i pasek liczb)
- **Parallel with:** S-67, S-70
- **Blockers:** —
- **Unknowns:**
  - ~~Co pokazuje złe sprawdzenie w Zapisz (złe pola, pierwsze złe pole albo postać idąca po strzałkach dziecka) i jak wpisać „n →” na Poziomie 4 (PRD Open Questions 30).~~ Rozstrzygnięte 2026-12-15 po makiecie: postać idzie po strzałkach dziecka i staje przed przeszkodą, ramka na polu, na którym stanęła; na Poziomie 4 dwie palety (liczby 1–9 i strzałki); zaznaczenie przechodzi na następne puste pole (`context/archive/2026-12-15-coding-on-screen/mockup-decisions.md`).
- **Risk:** Poziom 4 (kratka 10×10, 5–13 pól odpowiedzi) z dwiema paletami: na telefonie 360 px w pionie mieści się (kratka 32–34 px, pole 53–56 px), w poziomie przy 9 i więcej polach panel trzeba przewinąć w makiecie; układ w poziomie rozwiązuje plan. Chodzenie postaci po strzałkach to nowa animacja z blokadą pól na czas chodzenia. Sprawdzenie jest proste: pól jest tyle, ile kroków jedynej najkrótszej drogi, więc każda dobra droga w polach to ta droga.
- **Status:** done

### S-69: „Labirynt liczbowy” na ekranie

- **Outcome:** Rodzic otwiera „Rozwiąż na ekranie” na stronie „Labirynt liczbowy”; dziecko prowadzi drogę od startu, stukając kolejne sąsiednie kratki (stuknięcie wcześniejszej kratki drogi ucina drogę do niej), sprawdza ✓, gdy droga doszła do mety, a po dobrym rozwiązaniu chwali je postać. W trakcie gry droga może wejść na pułapkę, jak ołówek na papierze.
- **Change ID:** number-maze-on-screen
- **PRD refs:** US-51, FR-062
- **Prerequisites:** S-65 (linia w kolorze akcentu)
- **Parallel with:** S-70
- **Blockers:** —
- **Unknowns:**
  - ~~Co pokazuje złe sprawdzenie i czy prowadzenie palcem ma być drugim sposobem obok stuknięć (PRD Open Questions 31).~~ Rozstrzygnięte 2026-12-14 po makiecie: pierwsza zła kratka i bordowa droga za nią, stuknięcia i palec, stuknięcie z zapasem przy końcu drogi (`context/changes/number-maze-on-screen/mockup-decisions.md`).
- **Risk:** Poziom 4 (8×9) i 6 (7×8) dają na telefonie 360 px kratkę ok. 42–50 px, poniżej startowych 56 px; sprawdzić na prawdziwym telefonie. Makieta: Poziom 4 42 px w pionie i 38 px w poziomie, Poziom 6 48 px; wyrównują to stuknięcie z zapasem i prowadzenie palcem.
- **Status:** done

### S-70: Krzyżówka matematyczna na ekranie

- **Outcome:** Rodzic otwiera „Rozwiąż na ekranie” na stronie krzyżówki matematycznej; dziecko stuka puste pole i wpisuje liczbę klawiaturą cyfr (cyfry 0–9 i cofnięcie), sprawdza ✓, a po dobrym rozwiązaniu chwali je postać. Klawiatura cyfr to wspólna część widoku gry, z której potem skorzysta Zegar w trybie Odczytaj.
- **Change ID:** math-crossword-on-screen
- **PRD refs:** US-52, FR-063
- **Prerequisites:** S-56 (pole, potem symbol; złe pole)
- **Parallel with:** S-67, S-68, S-69
- **Blockers:** —
- **Unknowns:**
  - ~~Które poziomy mieszczą się na telefonie (Poziom 7: pole ok. 25–30 px) i co z pozostałymi (PRD Open Questions 32).~~ Rozstrzygnięte 2026-12-14 po makiecie: każdy poziom na każdym urządzeniu, mała kratka przybliża planszę (US-52, `context/changes/math-crossword-on-screen/mockup-decisions.md`).
- **Risk:** Największa nowa mechanika z czterech (wpisywanie liczb wielocyfrowych, przybliżanie i przesuwanie planszy na telefonie).
- **Status:** done

### S-71: Stryker dla gry na ekranie, część druga

- **Outcome:** Zespół uruchamia Strykera na zakresie z ryzykiem gry na ekranie czterech kart z S-67–S-70, w nowych zakresach `on-screen-clock`, `on-screen-coding`, `on-screen-number-maze` i `on-screen-math-crossword` (plik w `stryker/` i skrypt `npm run mutate:<zakres>` dla każdego, na `src/lib/<karta>/play.ts`): kreska tarcza–zegar cyfrowy i jej zdejmowanie, strzałki i polecenia „n →” w polach oraz wybór obrazka-celu, przedłużanie i ucinanie drogi oraz jej porównanie z drogą karty, wpisywanie i cofanie cyfr w polu oraz warunek ✓ i sprawdzenie w każdej karcie; przegląda ocalałe mutanty pojedynczo (AGENTS.md, „Mutation testing”), a wyniki zapisuje w `reviews/stryker-results.md` zmiany.
- **Change ID:** stryker-m8-on-screen-2
- **PRD refs:** FR-060 … FR-063
- **Prerequisites:** S-67, S-68, S-69, S-70
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:**
  - Czy wspólna logika kreski (wydzielona z „Cieni” w S-67) i klawiatury cyfr (S-70) dostaje osobny zakres, czy wchodzi do zakresu karty. Rozstrzyga plan S-71 według tego, gdzie leży kod. — Owner: team. Block: no.
- **Risk:** Ostatni przed S-60, żeby objąć ostateczne zachowanie po złym sprawdzeniu z makiet S-68–S-70; zakresy wąskie, bez ścigania 100%. Jeśli któraś karta się przeciągnie, S-71 może ruszyć na gotowych kartach i dołożyć resztę osobno.
- **Status:** done

## Backlog Handoff

Issues na GitHubie z etykietą `roadmap-slice` idą za „At a glance” i „Done”. Sekcje „Po tym kamieniu” i „Parked” nie dostają issue, dopóki ich kamień nie jest otwarty.

| Roadmap ID | Change ID                    | Suggested issue title                | Ready for `/10x-plan` | Notes                                                                                                                |
| ---------- | ---------------------------- | ------------------------------------ | --------------------- | -------------------------------------------------------------------------------------------------------------------- |
| S-56       | sudoku-on-screen             | Sudoku na ekranie                    | yes                   | Run `/10x-new sudoku-on-screen`, potem `/10x-research` i `/10x-plan`; framing i makieta w `interactive-cards-sudoku` |
| S-57       | sudoku-on-screen-wrong-check | Co dziecko widzi po złym sprawdzeniu | no                    | Zamknięte bez kodu: PRD Open Questions 23 rozstrzygnięte                                                             |
| S-59       | stryker-m8-on-screen         | Stryker dla gry na ekranie           | no                    | Po S-56 i S-57                                                                                                       |
| S-61       | compare-on-screen            | „Kto ma więcej” na ekranie           | yes                   | Run `/10x-new compare-on-screen`; PRD US-44, FR-054 gotowe                                                           |
| S-62       | odd-one-out-on-screen        | „Który nie pasuje” na ekranie        | no                    | Po S-61                                                                                                              |
| S-63       | size-order-on-screen         | „Od najmniejszego” na ekranie        | no                    | Po S-62                                                                                                              |
| S-64       | sequences-on-screen          | Sekwencje na ekranie                 | no                    | Po S-61                                                                                                              |
| S-65       | shadows-on-screen            | „Cienie” na ekranie                  | no                    | Po S-61                                                                                                              |
| S-66       | interactive-tag              | Tag „Interaktywna” i „Jak to działa” | yes                   | Run `/10x-new interactive-tag`; PRD FR-059 gotowe                                                                    |
| S-67       | clock-connect-on-screen      | Zegar na ekranie: tryb Połącz        | no                    | Zrobione; zarchiwizowane 2026-12-15; GitHub 620                                                                      |
| S-68       | coding-on-screen             | Kodowanie na ekranie                 | no                    | Zrobione; zarchiwizowane 2026-12-20 (`context/archive/2026-12-15-coding-on-screen/`); GitHub 621                     |
| S-69       | number-maze-on-screen        | Labirynt liczbowy na ekranie         | no                    | Zrobione; `/10x-archive number-maze-on-screen` po sprawdzeniu na stagingu; GitHub 622                                |
| S-70       | math-crossword-on-screen     | Krzyżówka matematyczna na ekranie    | yes                   | Makieta rozstrzygnięta 2026-12-14 (US-52); `/10x-research math-crossword-on-screen`; GitHub 623                      |
| S-71       | stryker-m8-on-screen-2       | Stryker dla gry na ekranie, część 2  | no                    | Po S-67–S-70; GitHub 625; wzór S-59: `context/archive/2026-12-07-stryker-m8-on-screen/`                              |
| S-60       | test-plan-m8                 | Test plan po M-8                     | no                    | Zrobione; ostatni kawałek kamienia                                                                                   |

## Open Roadmap Questions

1. **Insight — czemu gotowe paczki PDF nie rozwiązują tego poza skończoną biblioteką?** — Owner: user. Block: no (PRD Open Questions 1).
2. ~~Co dziecko widzi po złym sprawdzeniu sudoku na ekranie?~~ — Rozstrzygnięte 2026-12-06 (PRD Open Questions 23): złe pola w ciągłej bordowej ramce, bez dobrej odpowiedzi.
3. **Czy na 4×4 ekran daje coś ponad papier?** — Owner: user. Block: no; może zmienić S-56 albo S-57 (PRD Open Questions 24).
4. **„Jak poszło” dla rodzica i zapis gry** — Owner: user. Block: S-58 w następnym kamieniu, nie w M-8 (PRD Open Questions 25).
5. ~~Głos postaci czytający polecenie~~ — Rozstrzygnięte 2026-12-20 (PRD Open Questions 26, GitHub 683): polecenie czyta głośnik obok strzałki wyjścia, tylko po stuknięciu i polskim głosem przeglądarki, a nie postać.
6. ~~Która karta jako druga na ekranie?~~ — Rozstrzygnięte 2026-12-02: do M-8 wchodzą „Kto ma więcej”, „Który nie pasuje”, „Od najmniejszego”, Sekwencje i „Cienie” (S-61–S-65), w tej kolejności. PRD v8 uzupełnione (US-44–US-48, FR-054–FR-059).
7. **Czy poziomy „Kto ma więcej” i „Który nie pasuje” pasują dziecku, a wygląd monety i banknotu jest czytelny bez kopiowania wzorów NBP?** — Owner: user. Block: no (PRD Open Questions 14).

## Parked

- **Nonogram i Zegar w trybie Odczytaj na ekranie** — Why parked: PRD §Non-Goals; kandydaci w „Po tym kamieniu”.
- **Tryb gry na stronie głównej, w którym dziecko samo wybiera kartę** — Why parked: PRD §Non-Goals i Business Logic „Karty na ekranie”; widok gry otwiera rodzic.
- **Podpowiedzi w trakcie gry (np. powtórki w rzędzie)** — Why parked: PRD §Non-Goals (M-8).
- **Licznik rozwiązanych kart, czas, punkty, rankingi** — Why parked: PRD §Non-Goals (M-8); użytkowniczka chce wiedzieć, jak poszło, a nie ile kart (S-58).
- **„Zacznij od nowa” w oknie profilu (FR-032)** — Why parked: nice-to-have; to samo da się zrobić paskiem każdej karty.
- **Pieniądze: grosze, banknoty powyżej 20 zł, ceny, reszta i „Ułóż dokładnie tę kwotę”** — Why parked: PRD §Non-Goals (2026-11-01); ostatnie czeka na regułę z jednym układem.
- **Ocena rysunku dziecka przez aplikację** — Why parked: PRD §Non-Goals; kopiowanie i szlaczki znają wzór, nie rozpoznają rysunku.
- **Postać jako treść zadania (obrysy postaci na kratce)** — Why parked: PRD Po MVP; postać jest ozdobą przy poleceniu.
- **Samouczek przy pierwszym wejściu i okno pomocy** — Why parked: PRD §Non-Goals; pomoc to podpowiedzi w miejscu wyboru i strona „Jak to działa”.
- **Generowanie albo ocena kart modelem językowym** — Why parked: PRD §Non-Goals; rezultat ma wynikać z jawnych reguł algorytmicznych.
- **Konta rodziców i synchronizacja między urządzeniami** — Why parked: PRD §Non-Goals; ustawienia i profile zostają na urządzeniu.
- **Zapis i archiwum wygenerowanych kart** — Why parked: PRD §Non-Goals; cykl życia karty kończy się po wydruku albo po zamknięciu widoku gry.
- **Biblioteka gotowych kart (FR-011)** — Why parked: PRD §Non-Goals; nice-to-have poza MVP.

## Po tym kamieniu

Nie wlicza się do „Done when” M-8.

- **S-58: „Jak poszło” dla rodzica** (change `sudoku-on-screen-parent-view`, US-43) — przeniesiony z M-8 2026-12-20, status `blocked`. Rodzic po grze widzi, jak poszło (błędy, gdzie dziecko się myliło), w kształcie wybranym po teście z dzieckiem: na ekranie po grze albo zapisane w profilu. Prerequisites: S-56. Blokuje test makiety z dzieckiem i decyzja w PRD (Open Questions 25): zapis wymaga zmiany NFR o nieprzechowywaniu kart i dotyka profilu (US-08).

- **Kolejne karty na ekranie** (PRD „Po MVP”, Business Logic „Karty na ekranie”) — docelowo więcej kart, ale nie wszystkie. Już w M-8: „Kto ma więcej”, „Który nie pasuje”, „Od najmniejszego”, Sekwencje, „Cienie” (S-61–S-65) oraz Zegar w trybie Połącz, Kodowanie, Labirynt liczbowy i Krzyżówka matematyczna (S-67–S-70). Pozostali kandydaci (karty bez umiejętności „Rysowanie”): Zegar w trybie Odczytaj (po klawiaturze cyfr z S-70) i Nonogram; każdy z makietą, gdy wstawia się inaczej niż stuknięciem w pole.
- **Przeciąganie symboli we wszystkich kartach na ekranie** — drugi sposób wstawiania obok stuknięć, po teście z dzieckiem (decyzja 2026-12-04); w M-8 zostaje poza zakresem (PRD §Non-Goals).
- **Obrysy postaci na kratce** — warunek dla „Połącz kropki” i „Nonogram i dyktando postaci”.
- **Rysunki wektorowe do kart obrazkowych** — warunek dla „Połącz kropki” i „Znajdź różnice”.
- **Połącz kropki**, **Znajdź różnice**, **Nonogram i dyktando postaci**, **Pieniądze, ciąg dalszy** — nowe karty do druku z PRD „Po MVP”.
- **Policz**, **Piramidy liczbowe**, **Futoshiki** (rozważone 2026-11-18) — kandydaci na karty do druku.

Kolorowanki oraz działania na liczbach z dopiskiem waluty zostają poza tą listą.

## Milestone History

- **M-8: Karty rozwiązywane na ekranie, od sudoku do dziesięciu kart** (`first-card-on-screen`) — closed 2026-12-21. Rodzic otwiera „Rozwiąż na ekranie” na dziesięciu kartach (sudoku, „Kto ma więcej”, „Który nie pasuje”, „Od najmniejszego”, Sekwencje, „Cienie”, Zegar w trybie Połącz, Krzyżówka matematyczna, Kodowanie, Labirynt liczbowy), a dziecko bez czytania rozwiązuje je stuknięciem i sprawdza ✓; katalog ma tag „Interaktywna” i przełącznik, głośnik czyta polecenie, a Stryker i test-plan są zaktualizowane; wydane na produkcji jako v2026.12.20. Slice'y S-56, S-57, S-59 do S-71; S-58 („Jak poszło” dla rodzica) przeszedł do następnego kamienia (2026-12-20).
- **M-7: Karty kodowania, trzy kolejne karty, pory roku, filtr katalogu i porządek w profilu i pomocy** (`more-cards-and-catalog-filter`) — closed 2026-11-29. Rodzic generuje i drukuje karty kodowania, „Cienie”, „Od najmniejszego” i „Labirynt liczbowy”, zawęża katalog 16 kart chipami umiejętności, ma okno profilu, które nie rośnie z liczbą kart, zwijane „Jak to działa”, postacie i obiekty pór roku oraz „Skopiuj obrazek” z kształtami niesymetrycznymi; Stryker i test-plan są zaktualizowane, wydane na produkcji jako v2026.11.29. Slice'y S-42, S-43 i S-47 do S-55.
- **M-6: Sezonowe postacie i obiekty oraz dwie nowe karty (krzyżówka matematyczna, zegar)** (`seasonal-cards-and-catalog-filter`) — closed 2026-11-17. Rodzic wybiera świąteczne obiekty (kategoria „Boże Narodzenie”, 15.11–6.01) i świąteczne postacie, generuje i drukuje krzyżówkę matematyczną i zegar; „Jak to działa”, Stryker i test-plan są zaktualizowane; katalog ma 12 rodzajów, wydane na produkcji jako v2026.11.17. Slice'y S-38 do S-41 oraz S-44 do S-46; S-42 (karty kodowania) i S-43 (filtr katalogu) przeszły do M-7 (2026-11-16).
- **M-5: Cztery nowe rodzaje kart: pieniądze, który nie pasuje, kopiowanie rysunku i szlaczki** (`four-new-card-kinds`) — closed 2026-11-13. Rodzic generuje i drukuje cztery nowe rodzaje kart („Kto ma więcej”, „Który nie pasuje”, „Skopiuj rysunek na kratce”, szlaczki) z własnymi poziomami bez wieku, profil pamięta pasek każdej z nich, a postać stoi przy poleceniu; katalog ma dziesięć rodzajów, wydane na produkcji jako v2026.11.13. Slice'y S-33 do S-37.
- **M-4: Poziomy bez wieku, profil pamiętający karty i postać na każdej karcie** (`profile-levels-and-character`) — closed 2026-11-01. Rodzic wybiera poziom każdej karty bez nazw wieku, profil sam pamięta pasek każdej karty i pokazuje go w katalogu, ulubiona postać stoi przy poleceniu na każdej karcie i zmienia się tylko jawnie, a strona „Jak to działa” tłumaczy zasady. Slice'y S-27 do S-32.
- **M-3: Sekwencje, sudoku, nonogram i dyktando graficzne** (`sequences-and-sudoku-cards`) — closed 2026-10-26. Rodzic generuje i drukuje cztery nowe rodzaje kart (sekwencje, sudoku 4×4/6×6/9×9 z kolorami, nonogram i dyktando graficzne) z własnymi poziomami albo rozmiarami, a symetria, nonogram i dyktando biorą obiekty z katalogu 22 szablonów w pięciu kategoriach z wyborem kategorii. S-14 (wiek w profilu) nie wrócił w M-3; zastąpiły go S-28 i S-29 w M-4.
- **M-2: Karta symetrii na A4** (`symmetry-card-a4`) — closed 2026-10-23. Rodzic wybiera rodzaj karty w katalogu, generuje kartę symetrii na poziomie nazwanym wiekiem, włącza kolory i drukuje ją jako jedną stronę A4 także z telefonu. S-14 (wiek i poziomy w profilu) wyjęty z kamienia i odłożony na prośbę użytkownika do czasu, gdy będzie więcej rodzajów kart.
- **M-1: Pierwsza drukowalna karta A4** (`first-printable-a4-maze`) — closed 2026-10-22. Rodzic generuje labirynt na wybranym poziomie, wybiera postać, korzysta z profili dzieci i drukuje kartę jako jedną stronę A4 także z telefonu.

## Done

- **S-59: Zespół ma logikę gry na ekranie (sudoku i pięć kart) sprawdzoną mutacjami Strykera na wąskich zakresach, z ocalałymi mutantami przejrzanymi pojedynczo.** — Archived 2026-12-10 → `context/archive/2026-12-07-stryker-m8-on-screen/`. Lesson: —.
- **S-65: Dziecko łączy stuknięciem kropkę obrazka z kropką jego cienia i sprawdza ✓.** — Archived 2026-12-07 → `context/archive/2026-12-04-shadows-on-screen/`. Lesson: —.
- **S-66: Rodzic widzi w katalogu tag „Interaktywna”, zawęża katalog przełącznikiem „Interaktywne karty” (zastąpił chip) i czyta o grze na ekranie w „Jak to działa”.** — Archived 2026-12-07 → `context/archive/2026-12-04-interactive-tag/`. Lesson: —.
- **S-57: Dziecko po złym sprawdzeniu widzi złe pola w ciągłej bordowej ramce (`--destructive`), bez dobrej odpowiedzi.** — Closed 2026-12-07 without new code: shipped in `context/archive/2026-12-06-wrong-mark-destructive/` (GH 558) after PRD Open Questions 23 was decided. Lesson: —.
- **S-63: Dziecko przeciąga obrazki w rzędzie i wstawia je między inne (pozostałe się przesuwają), aż stoją od najmniejszego, i sprawdza ✓, bez pisania cyfr.** — Archived 2026-12-05 → `context/archive/2026-12-04-size-order-on-screen/`. Lesson: —.
- **S-64: Dziecko wstawia kształt z palety albo liczbę z paska liczb w puste pola ciągów (kształt: symbol, potem pola, albo pole, potem symbol, jak w sudoku; liczba: pole, potem liczba) i sprawdza ✓.** — Archived 2026-12-04 → `context/archive/2026-12-04-sequences-on-screen/`. Lesson: —.
- **S-62: Dziecko stuka w każdym rzędzie obrazek, który nie pasuje, i sprawdza ✓; kolory i poziom z paska.** — Archived 2026-12-04 → `context/archive/2026-12-04-odd-one-out-on-screen/`. Lesson: —.
- **S-61: Rodzic otwiera „Rozwiąż na ekranie” na stronie „Kto ma więcej”; dziecko stuka `<`, `>` albo `=` między kupkami w każdym rzędzie i sprawdza ✓, a po dobrym rozwiązaniu chwali je postać. Zasady wspólne z S-56 (bez tekstu, brak oceny w trakcie, brak zapisu); karta i ustawienia (poziom, waluta, kolory) z paska.** — Archived 2026-12-03 → `context/archive/2026-12-02-compare-on-screen/`. Lesson: —.
- **S-56: Rodzic generuje kartę sudoku i stuka „Rozwiąż na ekranie” obok Drukuj; dziecko widzi tę samą planszę na całym ekranie bez tekstu, wstawia symbole na dwa sposoby naraz (symbol, potem pola, albo pole, potem symbol), gumka czyści, wykorzystane symbole szarzeją, ✓ jest aktywny przy pełnej planszy, po złym sprawdzeniu widać startowy wariant (ramka na złych polach, bez dobrej odpowiedzi), po dobrym postać wskakuje na planszę, a potem jest nowa plansza. Rodzic wychodzi strzałką w rogu albo Wstecz, a gdy gra trwa, okienko pyta, czy wyjść; gra niczego nie zapisuje, a druk się nie zmienia. „Jak to działa” wspomina o tym w wierszu sudoku.** — Archived 2026-11-30 → `context/archive/2026-11-29-sudoku-on-screen/`. Lesson: —.
- **S-53: Rodzic otwiera „Jak to działa” i szybko znajduje opis właściwej karty, choć kart jest 16; zasada profilu, poziomów i postaci zostaje na górze, a każda karta jest zwijanym wierszem z opisem, poziomami i linkiem do generatora.** — Archived 2026-11-24 → `context/archive/2026-11-23-how-it-works-m7/`. Lesson: —.
- **S-50: Zespół uruchamia Strykera na zakresach z ryzykiem z M-7 (generatory i reguły jednoznaczności kart kodowania i trzech nowych kart, a dla filtra tylko jego logikę, jeśli ją ma) i przegląda ocalałe mutanty pojedynczo (AGENTS.md, „Mutation testing”).** — Archived 2026-11-23 → `context/archive/2026-11-23-stryker-m7-cards/`. Lesson: —.
- **S-54: Rodzic wybiera obiekty i postacie kolejnej pory roku (np. wiosny) w jej oknie dat na kartach z szablonów i przy poleceniu, tak jak świąteczne z M-6, i drukuje kartę jako jedną stronę A4.** — Archived 2026-11-23 → `context/archive/2026-11-22-seasons-objects-characters/`. Lesson: —.
- **S-43: Rodzic zawęża katalog na stronie głównej do kart z wybraną umiejętnością i szybciej znajduje właściwy rodzaj karty (chipy „Co dziś ćwiczymy?”, tagi na miniaturze).** — Archived 2026-11-23 → `context/archive/2026-11-22-card-tags-filter/`. Lesson: —.
- **S-42: Rodzic otwiera z katalogu karty kodowania, wybiera poziom, generuje kartę A4 z kratką, przeszkodami, postacią i metą, na której dziecko zapisuje strzałkami najkrótszą drogę albo wykonuje podane strzałki, podgląda ją i drukuje także z telefonu; profil pamięta pasek, a postać stoi przy poleceniu. Karta ma miniaturę i opis w „Jak to działa”; tagi dochodzą w S-43 (M-7).** — Archived 2026-11-21 → `context/archive/2026-11-17-coding-card/`. Lesson: —.
- **S-49: Rodzic otwiera z katalogu „Labirynt liczbowy”, wybiera poziom i dostaje kartę A4 z kratką liczb, na której dziecko rysuje drogę od startu do mety po kolejnych liczbach, omijając pułapki** — Archived 2026-11-20 → `context/archive/2026-11-20-number-maze-card/`. Lesson: —.
- **S-48: Rodzic otwiera z katalogu „Od najmniejszego”, wybiera poziom, uruchamia generowanie i dostaje kartę A4 z rzędami obrazków tego samego obiektu w różnych wielkościach; dziecko wpisuje pod nimi kolejność od najmniejszego do największego (1, 2, 3…).** — Archived 2026-11-18 → `context/archive/2026-11-18-size-order-card/`. Lesson: —.

- **S-45: Rodzic dostaje nowe karty i logikę M-6 sprawdzone mutacjami Strykera na zakresach z ryzykiem (solver krzyżówki, reguły jednoznaczności).** — Archived 2026-11-17 → `context/archive/2026-11-16-stryker-m6-cards/`. Lesson: —.

- **S-38: Rodzic wybiera świąteczne obiekty (np. bombka, choinka z ozdobami, Mikołaj, bałwanek, piernik, gwiazda betlejemska) na kartach symetrii, nonogramu, dyktanda graficznego i „Skopiuj obrazek”, generuje kartę, podgląda ją i drukuje jako jedną stronę A4 także z telefonu. Obiekty dochodzą do katalogu szablonów w trzech rozmiarach (połowa 4×12, 6×15, 9×24) i spełniają reguły każdej z czterech kart (jedno rozwiązanie nonogramu, obrys dyktanda bez styku).** — Archived 2026-11-16 → `context/archive/$C-$id/`. Lesson: —. Wydanie main → prod przed 1.12.2026 idzie osobno i nie jest kryterium zamknięcia slice'a (decyzja 2026-11-16).

- **S-39: Rodzic wybiera świąteczną postać (np. Mikołaj, renifer, bałwanek) z listy postaci przy poleceniu na każdej karcie, w oknie profilu jako ulubioną i na labiryncie przy starcie; postać drukuje się w kolorze jak pozostałe. Lista pokazuje wszystkie postacie bez ucięcia także przy niskiej rozdzielczości.** — Archived 2026-11-16 → `context/archive/$C-$id/`. Lesson: —.

- **F-01: (foundation) Wejście na stronę główną pokazuje, do czego jest narzędzie, i przycisk generowania labiryntu (na razie nie działa).** — Archived 2026-09-29 → `context/archive/2026-09-28-worksheet-page-shell/`. Lesson: —.
- **S-01: Rodzic może wygenerować rozwiązywalny labirynt i zobaczyć go jako kartę A4 na stronie.** — Archived 2026-10-01 → `context/archive/2026-09-28-first-printable-maze/`. Lesson: —.
- **S-02: Rodzic może wydrukować tę kartę jako jedną stronę A4.** — Archived 2026-10-03 → `context/archive/2026-09-29-print-a4-maze/`. Lesson: —.
- **S-03: Rodzic może wybrać postać z dostarczonego zestawu; postać stoi przy starcie labiryntu.** — Archived 2026-10-04 → `context/archive/2026-10-04-maze-character-choice/`. Lesson: —.
- **S-04: Rodzic bez profilu dziecka dostaje ostatnio użyte parametry jako widoczne, edytowalne wartości domyślne.** — Archived 2026-10-05 → `context/archive/2026-10-05-last-used-print-params/`. Lesson: —.
- **S-05: Rodzic może utworzyć opcjonalny lokalny profil dziecka z ulubioną postacią oraz wybrać zapisany profil, gdy istnieje rzeczywisty wybór.** — Archived 2026-10-08 → `context/archive/2026-10-06-child-profile-create-select/`. Lesson: —.
- **S-06: Rodzic może jawnie zapisać zmienione ustawienia profilu dziecka i usunąć profil po potwierdzeniu.** — Archived 2026-10-09 → `context/archive/2026-10-08-child-profile-save-delete/`. Lesson: —.
- **F-02: (foundation) Wejście do aplikacji to kartka do druku; nie ma już ekranów logowania ani dashboardu ze startera, a automatyczny sprawdzian HTTP pilnuje strony produktu.** — Archived 2026-10-11 → `context/archive/2026-10-03-remove-starter-scaffold/`. Lesson: —.
- **S-08: Rodzic może wybrać dowolną postać z katalogu jedenastu, także przy tworzeniu profilu i przy zapisie ulubionej postaci, a pełna lista zostaje widoczna na węższym oknie.** — Archived 2026-10-11 → `context/archive/2026-10-11-full-character-catalog/`. Lesson: —.
- **S-07: Rodzic może wybrać jeden z sześciu poziomów nazwanych wiekiem i dostać labirynt A4 zgodny z szerokością alejki i długością drogi tego poziomu.** — Archived 2026-10-16 → `context/archive/2026-10-11-maze-difficulty-levels/`. Lesson: —. Wybór poziomu przy tworzeniu i edycji profilu (FR-007, FR-009) domknęło `profile-level-choice` — archived 2026-10-17 → `context/archive/2026-10-17-profile-level-choice/`.
- **S-09: Rodzic może na telefonie wygenerować labirynt i wydrukować go jako jedną stronę A4; Generuj i Drukuj nie nachodzą na siebie, a labirynt nie wychodzi poza stronę ani na szerokość, ani na długość.** — Archived 2026-10-21 → `context/archive/2026-10-13-phone-worksheet/`. Lesson: —.
- **S-11: Rodzic może wydrukować kartę, na której labirynt wraz z postacią jest odrobinę niżej, a margines górny i dolny zostają takie same także wtedy, gdy postać stoi u góry.** — Archived 2026-10-22 → `context/archive/2026-10-22-printed-maze-equal-margins/`. Lesson: —.
- **F-03: (foundation) Strona główna to katalog kart z miniaturą labiryntu; labirynt działa bez zmian pod własnym adresem, ze wspólną powłoką strony generatora** — Archived 2026-10-23 → `context/archive/2026-10-22-card-catalog-home/`. Lesson: —.
- **S-12: Rodzic może wejść z katalogu na stronę symetrii (`/symetria`), wygenerować kartę z połową obiektu (np. rakieta, robot, truskawka) i jedną odpowiedzią, zobaczyć podgląd i wydrukować ją jako jedną stronę A4, także na telefonie.** — Archived 2026-10-23 → `context/archive/2026-10-23-symmetry-first-printable/`. Lesson: —.
- **S-13: Rodzic może wybrać poziom symetrii nazwany wiekiem (kratka, obiekty, podpowiedź) na pasku strony symetrii.** — Archived 2026-10-23 → `context/archive/2026-10-23-symmetry-difficulty-levels/`. Lesson: —.
- **S-15: Rodzic może niezależnie od poziomu włączyć kolory na karcie symetrii: kratki obiektu (także okno, oczy i pestki) mają prawdziwe kolory, bez liter i bez legendy, a dziecko koloruje odbicie kredkami według wzoru. Domyślnie obiekt jest czarną sylwetką.** — Archived 2026-10-23 → `context/archive/2026-10-23-symmetry-color-codes/`. Lesson: —.
- **S-16: Rodzic może wejść z katalogu na stronę „Sekwencje” (`/sekwencje`), wygenerować kartę z kilkoma ciągami liczb i kształtów, w których brakuje elementów, i jedną odpowiedzią każdego ciągu, zobaczyć podgląd i wydrukować ją jako jedną stronę A4, także na telefonie.** — Archived 2026-10-24 → `context/archive/2026-10-23-sequences-first-printable/`. Lesson: —.
- **S-18: Rodzic może wejść z katalogu na stronę „Sudoku” (`/sudoku`), wygenerować planszę 4×4 z czterema prostymi kształtami jako czarnymi konturami (w każdym wierszu brakuje jednego, miejsce losowe) i jednym rozwiązaniem, zobaczyć podgląd i wydrukować ją jako jedną stronę A4, także na telefonie. Generator i sprawdzenie jednego rozwiązania powstają od razu dla 4×4, 6×6 i 9×9 (bloki 2×2, 2×3, 3×3), ale strona pokazuje tylko 4×4.** — Archived 2026-10-24 → `context/archive/2026-10-23-picture-sudoku-first-printable/`. Lesson: —.
- **S-17: Rodzic może wybrać poziom sekwencji nazwany wiekiem (4–7 lat: długość ciągu, rodzaj reguł, liczba pustych pól i ciągów) na pasku strony sekwencji.** — Archived 2026-10-24 → `context/archive/2026-10-24-sequence-difficulty-levels/`. Lesson: —.
- **S-19: Rodzic może wybrać na pasku strony sudoku rozmiar (4×4, 6×6, 9×9) i poziom (łatwy, średni, trudny: 6×6 — 12/18/22 pustych z 36, 9×9 — 35/45/52 z 81; 4×4 ma jeden poziom), a przy 6×6 przełącznikiem „Kształty / Cyfry” wybrać symbole.** — Archived 2026-10-24 → `context/archive/2026-10-24-picture-sudoku-levels/`. Lesson: —.
- **S-20: Rodzic może włączyć kolory na karcie sudoku z kształtami; każdy kształt ma jeden stały kolor kredki na całej planszy, a przełącznik nie zmienia planszy. Domyślnie czarne kontury; przy cyfrach przełącznika nie ma.** — Archived 2026-10-25 → `context/archive/2026-10-25-picture-sudoku-colors/`. Lesson: —.
- **S-23: Rodzic może wejść z katalogu na stronę „Dyktando graficzne”, wygenerować kartę z poleceniami (liczba kratek i strzałka) prowadzącymi od kropki startu po zewnętrznym obrysie obiektu z katalogu szablonów (poziom 6 lat, obiekty 12×15), zobaczyć podgląd i wydrukować ją jako jedną stronę A4 bez rysunku odpowiedzi, także na telefonie.** — Archived 2026-10-25 → `context/archive/2026-10-25-graphic-dictation-first-printable/`. Lesson: —.
- **S-22: Rodzic może wejść z katalogu na stronę „Nonogram”, wygenerować nonogram średni (12×15) z liczbami przy wierszach i nad kolumnami, którego jedynym rozwiązaniem jest cała sylwetka obiektu z katalogu szablonów, zobaczyć podgląd i wydrukować go jako jedną stronę A4 bez rozwiązania, także na telefonie.** — Archived 2026-10-25 → `context/archive/2026-10-25-nonogram-first-printable/`. Lesson: —.
- **S-21: Rodzic klikający Generuj na karcie symetrii widzi więcej obiektów niż rakieta, robot i truskawka. Katalog ma pięć kategorii (Zwierzęta, Jedzenie, Przyroda, Kosmos i maszyny, Domy i budowle) po co najmniej cztery obiekty, każdy w trzech rozmiarach szablonu (połowa 4×12, 6×15, 9×24), z losowanymi częściami, kolorem kredki każdej kratki i etykietą kategorii. Wyboru kategorii na pasku jeszcze nie ma (S-26); generator losuje ze wszystkich. Nonogram i dyktando biorą obiekty z tego samego katalogu.** — Archived 2026-10-25 → `context/archive/2026-10-25-template-object-catalog/`. Lesson: —.
- **S-25: Rodzic może wybrać poziom dyktanda graficznego nazwany wiekiem (5 lat: kratka około 14 mm i obiekty 8×12; 6 lat: 11 mm i 12×15; 7 lat: 8 mm i 18×24) na pasku strony dyktanda.** — Archived 2026-10-25 → `context/archive/2026-10-25-graphic-dictation-levels/`. Lesson: —.
- **S-26: Rodzic może wybrać na pasku strony symetrii, nonogramu i dyktanda graficznego „Kategoria”: Wszystkie, Zwierzęta, Jedzenie, Przyroda, Kosmos i maszyny albo Domy i budowle. Można wybrać dokładnie jedną, domyślnie „Wszystkie”; kolejne Generuj losuje obiekt tylko z niej.** — Archived 2026-10-25 → `context/archive/2026-10-25-object-category-choice/`. Lesson: —.
- **S-24: Rodzic może wybrać na pasku strony nonogramu poziom: łatwy (prosty wariant dla przedszkolaków), średni (klasyczny 12×15) albo trudny (klasyczny 18×24).** — Archived 2026-10-26 → `context/archive/2026-10-25-nonogram-sizes/`. Lesson: —.
- **S-27: Rodzic wybiera Poziom 1–6 w labiryncie, Poziom 1–4 w symetrii i sekwencjach oraz łatwy / średni / trudny w dyktandzie; każdy wiersz listy poziomów (także w sudoku i nonogramie) ma pół zdania o tym, co zmienia poziom. Zapisane identyfikatory poziomów zostają, więc profile i ostatnie parametry wczytują się bez zmian.** — Archived 2026-10-26 → `context/archive/2026-10-26-level-labels-without-age/`. Lesson: —.
- **S-28: Rodzic wraca na stronę dowolnej z sześciu kart i ma na pasku ustawienia, które ostatnio wybrał dla tej karty (tabela w PRD Business Logic „Profil i zapamiętane ustawienia”): przy aktywnym profilu każda zmiana zapisuje się w profilu od razu i potwierdza ją krótki komunikat „Zapamiętane dla {imię}”; bez profilu urządzenie pamięta je osobno dla każdej karty. Karta, której profil jeszcze nie używał, startuje z ustawieniami domyślnymi. Stare profile i ostatnie parametry nadal się wczytują, a dawny poziom zostaje poziomem labiryntu.** — Archived 2026-10-27 → `context/archive/2026-10-26-card-settings-memory/`. Lesson: —.
- **S-30: Rodzic widzi pasek „Postać” na stronie każdej karty. Na symetrii, sekwencjach, sudoku, nonogramie i dyktandzie wybrana postać (z katalogu albo własny obrazek) stoi w kolorze przy zdaniu polecenia, a polecenie jest w jej dymku; przy „Bez postaci” zostaje samo polecenie. Zadanie, odpowiedź, druk na jednej stronie A4 i margines 10 mm zostają bez zmian.** — Archived 2026-10-27 → `context/archive/2026-10-27-character-speaks-instruction/`. Lesson: —.
- **S-29: Rodzic tworzy profil, podając tylko imię i postać; okno profilu nie ma już kontrolek poziomu, pokazuje jedno zdanie o zasadzie i podsumowanie ustawień kart tylko do odczytu („Labirynt: Poziom 4 · Nonogram: średni, Zwierzęta”), z których każda pozycja prowadzi do strony karty. W katalogu przy wybranym profilu miniatura każdej karty, której profil używał, ma plakietkę z zapamiętanym poziomem.** — Archived 2026-10-27 → `context/archive/2026-10-27-profile-window-summary/`. Lesson: —.
- **S-31: Rodzic przy aktywnym profilu wybiera inną postać na pasku tylko na bieżącą wizytę na stronie; pod listą widzi „Tylko na tę kartę” i może jednym wyborem „Ustaw jako ulubioną {imię}” zapisać ją w profilu. Przy następnym wejściu wraca ulubiona. Bez profilu ostatnio użyta postać jest wspólna dla wszystkich kart.** — Archived 2026-10-27 → `context/archive/2026-10-27-favorite-character-explicit/`. Lesson: —.
- **S-32: Rodzic otwiera ze stopki krótką stronę „Jak to działa” z zasadą poziomów, profilu i postaci. Strona `/how-it-works` jest statyczna, a stopka z linkiem jest na katalogu i na stronach generatorów, ukryta w druku A4. Bez samouczka i bez okna pomocy.** — Archived 2026-10-31 → `context/archive/2026-10-31-s32-how-does-it-work/`. Lesson: —.
- **S-33: Rodzic otwiera z katalogu „Kto ma więcej”, wybiera poziom (łatwy / średni / trudny), uruchamia generowanie i dostaje kartę A4 z pięcioma rzędami po dwie kupki monet i banknotów (1, 2, 5, 10, 20 zł) oddzielone pustym polem, w którym dziecko wpisuje „<”, „>” albo „=”. Widzi podgląd, drukuje kartę jako jedną stronę A4 także z telefonu, profil pamięta poziom, a wybrana postać stoi przy poleceniu. Karta ma własną miniaturę i wpis w katalogu na stronie głównej. Okno profilu i plakietka na miniaturze pokazują zapamiętany poziom, a opis karty trafia do listy „Rodzaje kart” na stronie „Jak to działa”. Generator liczy wartość każdej kupki i nie pokazuje kart łamiących reguły poziomu (remis najwyżej w jednym rzędzie). Jako pierwsza z czterech kart zamienia wpisaną na sztywno liczbę sześciu kart w testach (zapis ustawień, podsumowanie profilu, plakietki na telefonie, katalog) na liczbę z katalogu, żeby S-34 do S-36 dokładały karty bez zmiany tych testów.** — Archived 2026-11-01 → `context/archive/2026-11-01-coins-who-has-more/`. Lesson: —.
- **S-34: Rodzic otwiera z katalogu „Który nie pasuje”, wybiera poziom (łatwy / średni / trudny) i opcjonalnie włącza kolory, uruchamia generowanie i dostaje kartę A4 z 5–6 rzędami obrazków (4–6 w rzędzie), w których dokładnie jeden łamie regułę rzędu (kształt, rozmiar, liczba, kolor po włączeniu kolorów albo kategoria obiektu). Zakreśla ten jeden, podgląda i drukuje kartę; profil pamięta poziom i kolory, a postać stoi przy poleceniu. Karta ma własną miniaturę i wpis w katalogu na stronie głównej. Okno profilu i plakietka na miniaturze pokazują zapamiętany poziom, a opis karty trafia do „Jak to działa”. Generator nie pokazuje rzędu, w którym inna reguła wskazuje inny obrazek.** — Archived 2026-11-09 → `context/archive/2026-11-08-odd-one-out-card/`. Lesson: —.
- **S-35: Rodzic otwiera z katalogu „Skopiuj rysunek na kratce”, wybiera poziom (łatwy / średni / trudny) i kategorię obiektów, uruchamia generowanie i dostaje kartę A4 z dwiema kratkami tej samej siatki: w jednej czarna sylwetka obiektu z katalogu szablonów, druga pusta. Dziecko przerysowuje sylwetkę; rodzic podgląda i drukuje kartę, profil pamięta poziom i kategorię, a postać stoi przy poleceniu. Karta ma własną miniaturę i wpis w katalogu na stronie głównej. Okno profilu i plakietka na miniaturze pokazują zapamiętany poziom, a opis karty trafia do „Jak to działa”. Aplikacja nie ocenia rysunku dziecka.** — Archived 2026-11-10 → `context/archive/2026-11-09-copy-the-drawing-card/`. Lesson: —.
- **S-36: Rodzic otwiera z katalogu „Szlaczki”, wybiera poziom (Poziom 1–4), uruchamia generowanie i dostaje kartę A4 z 4–7 rzędami szlaczków (liczba zależy od poziomu): na Poziomach 1–2 dziecko prowadzi ołówek po kropkach, na Poziomie 3 po dwóch powtórzeniach po kropkach rysuje dalej samo, na Poziomie 4 kontynuuje wzór narysowany linią w liniaturze. Rodzic podgląda i drukuje kartę; profil pamięta poziom, a postać stoi przy poleceniu. Karta ma własną miniaturę i wpis w katalogu na stronie głównej. Okno profilu i plakietka na miniaturze pokazują zapamiętany poziom, a opis karty trafia do „Jak to działa”. Aplikacja nie ocenia rysunku dziecka.** — Archived 2026-11-10 → `context/archive/2026-11-09-pattern-lines-card/`. Lesson: —.
- **S-37: Rodzic otwiera ze stopki „Jak to działa” i znajduje opisy dziesięciu rodzajów kart, a akapit „Poziomy” mówi prawdę o wszystkich dziesięciu (trzy poziomy, numery, wiek tylko przy czterech starych kartach).** — Archived 2026-11-10 → `context/archive/2026-11-10-how-it-works-new-cards/`. Lesson: —.
- **S-40: Rodzic otwiera z katalogu „Krzyżówkę matematyczną”, wybiera poziom, uruchamia generowanie i dostaje kartę A4 z siatką działań, które krzyżują się we wspólnych polach; część liczb jest wpisana, reszta pusta do uzupełnienia. Widzi podgląd i drukuje kartę jako jedną stronę A4 także z telefonu. Profil pamięta pasek, postać stoi przy poleceniu, karta ma miniaturę i opis w „Jak to działa”; tagi dochodzą w S-43. Generator sprawdza, że każde puste pole ma jedno rozwiązanie.** — Archived 2026-11-14 → `context/archive/2026-11-13-math-crossword-card/`. Lesson: —.
- **S-41: Rodzic otwiera z katalogu „Zegar”, wybiera poziom (Poziom 1–5: od pełnych godzin po co minutę), tryb (Odczytaj, Dorysuj, Połącz) i zapis 24-godzinny, generuje kartę A4 z tarczami zegara ze wskazówkami, podgląda ją i drukuje także z telefonu; profil pamięta poziom, tryb i 24 h, a postać stoi przy poleceniu. Karta ma miniaturę i opis w „Jak to działa”; tagi dochodzą w S-43.** — Archived 2026-11-16 → `context/archive/2026-11-15-clock-card/`. Lesson: —.
- **S-44: Rodzic otwiera ze stopki „Jak to działa” i widzi opisy wszystkich rodzajów kart, poziomy i profil oraz krótką sekcję o świątecznych postaciach i obiektach (15.11–6.01).** — Archived 2026-11-16 → `context/archive/2026-11-16-how-it-works-m6/`. Lesson: —.
- **S-46: Zespół otwiera `context/foundation/test-plan.md` i widzi stan po M-6: nowe karty i sezonową zawartość w mapie ryzyk (§2), w tym, co jest już sprawdzone (§5), w zakresach Strykera (§5a) i w podręczniku (§6), bez nieaktualnych liczb kart.** — Archived 2026-11-17 → `context/archive/2026-11-17-test-plan-m6/`. Lesson: —.
- **S-47: Rodzic otwiera z katalogu „Cienie”, wybiera poziom, uruchamia generowanie i dostaje kartę A4: w jednej kolumnie kolorowe obrazki z własnego katalogu karty, w drugiej ich czarne cienie w innej kolejności; dziecko łączy kreską każdy obrazek z jego cieniem. Podgląda kartę i drukuje ją jako jedną stronę A4 także z telefonu; profil pamięta pasek, a postać stoi przy poleceniu. Karta ma miniaturę i opis w „Jak to działa”; tag dochodzi w S-43. Generator sprawdza, że cienie na karcie różnią się wyraźnie.** — Archived 2026-11-22 → `context/archive/2026-11-20-shadows-card/`. Lesson: —.
- **S-55: Rodzic dostaje na karcie „Skopiuj obrazek” także obrazki niesymetryczne lewo–prawo (np. skarpeta, laska cukrowa, ryba, dinozaur) z katalogu kształtów dyktanda, w wybranej kategorii i z kolorami po włączeniu kolorów; karta nadal ma jedną sprawdzalną odpowiedź i mieści się na A4.** — Archived 2026-11-22 → `context/archive/2026-11-21-copy-drawing-asymmetric-shapes/`. Lesson: —.
- **S-52: Rodzic otwiera okno profilu i widzi ustawienia kart w postaci, która nie rośnie z każdą nową kartą (wiersze kart użytych i zwinięte „Domyślne (N)” z linkami); każda pozycja prowadzi do strony karty.** — Archived 2026-11-27 → `context/archive/2026-11-27-profile-card-summary/`. Lesson: —.
- **S-51: Zespół ma `context/foundation/test-plan.md` zgodny ze stanem po M-7: nowe karty i filtr w mapie ryzyk, §5 i §5a (zakresy Strykera z S-50), bez nieaktualnych liczb kart.** — Archived 2026-11-29 → `context/archive/2026-11-28-test-plan-m7/`. Lesson: —.
- **S-70: Dziecko stuka puste pole krzyżówki matematycznej, wpisuje liczbę klawiaturą cyfr i sprawdza ✓, a na telefonie stuknięcie małego pola przybliża planszę.** — Archived 2026-12-15 → `context/archive/2026-12-14-math-crossword-on-screen/`. Lesson: —.
- **S-69: Rodzic otwiera „Rozwiąż na ekranie” na stronie „Labirynt liczbowy”; dziecko prowadzi drogę od startu, stukając kolejne sąsiednie kratki (stuknięcie wcześniejszej kratki drogi ucina drogę do niej), sprawdza ✓, gdy droga doszła do mety, a po dobrym rozwiązaniu chwali je postać. W trakcie gry droga może wejść na pułapkę, jak ołówek na papierze.** — Archived 2026-12-15 → `context/archive/2026-12-14-number-maze-on-screen/`. Lesson: —.
- **S-67: Rodzic otwiera „Rozwiąż na ekranie” na stronie „Zegar” w trybie Połącz; dziecko łączy dwoma stuknięciami każdą tarczę z zegarem cyfrowym tej samej godziny, sprawdza ✓, a po dobrym rozwiązaniu chwali je postać. Kreska, gumka i zła kreska jak w „Cieniach”; tryby Odczytaj i Dorysuj nie mają gry na ekranie.** — Archived 2026-12-15 → `context/archive/2026-12-14-clock-connect-on-screen/`. Lesson: —.
- **S-68: Rodzic otwiera „Rozwiąż na ekranie” na stronie kodowania; w trybie Zapisz dziecko wstawia strzałki z palety (Poziom 4: polecenia „n →”) w pola pod kratką, w trybie Wykonaj stuka obrazek, do którego doszło. Sprawdza ✓, a po dobrym rozwiązaniu chwali je postać. Pola przykładu są polami podanymi.** — Archived 2026-12-20 → `context/archive/2026-12-15-coding-on-screen/`. Lesson: —.
- **S-71: Zespół uruchamia Strykera na zakresie z ryzykiem gry na ekranie czterech kart z S-67–S-70 (`on-screen-clock`, `on-screen-coding`, `on-screen-number-maze`, `on-screen-math-crossword`) i przegląda ocalałe mutanty pojedynczo.** — Archived 2026-12-16 → `context/archive/2026-12-15-stryker-m8-on-screen-2/` (zakres `on-screen-coding` w `context/archive/2026-12-15-coding-on-screen/`). Lesson: —.
- **S-60: Zespół ma `context/foundation/test-plan.md` zgodny ze stanem po M-8: gra na ekranie dziesięciu kart w mapie ryzyk §2 (dotyk na telefonach i małych planszach, sprawdzenie, brak zapisu, a od S-67–S-70 także kreska tarcza–zegar cyfrowy, porównanie drogi kodowania i labiryntu liczbowego, ucinanie drogi przy cofaniu, wpisywanie liczb klawiaturą cyfr), §5 (testy i e2e nowych kart) i §5a (zakresy Strykera z S-59 i S-71).** — Archived 2026-12-20 → `context/archive/2026-12-18-test-plan-m8/`. Lesson: —.
