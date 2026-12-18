---
date: 2026-12-18T01:17:29+01:00
researcher: Claude (Sonnet 5.5)
git_commit: 09cc6260
branch: claude/coding-on-screen-close
repository: printo-kids
topic: "Co test-plan.md musi opisać po M-8 (S-60): ryzyka gry na ekranie, testy i e2e dziesięciu kart, zakresy Strykera"
tags: [research, test-plan, m-8, on-screen, stryker, playwright]
status: partial
last_updated: 2026-12-18
last_updated_by: Claude (Sonnet 5.5)
---

# Research: Co test-plan.md musi opisać po M-8 (S-60)

**Date**: 2026-12-18T01:17:29+01:00
**Researcher**: Claude (Sonnet 5.5)
**Git Commit**: 09cc6260
**Branch**: claude/coding-on-screen-close
**Repository**: printo-kids

## Research Question

Roadmapa S-60 (`context/foundation/roadmap.md:156-166`) chce, żeby `context/foundation/test-plan.md` był zgodny ze stanem po M-8: gra na ekranie dziesięciu kart w mapie ryzyk §2, testy i e2e nowych kart w §5, zakresy Strykera z S-59 i S-71 w §5a. Co dziś jest w pliku, co istnieje w kodzie i testach, czego brakuje i na czym zależy zakończenie?

## Summary

`test-plan.md` nie ma dziś żadnej treści o grze na ekranie w §2, §3 i §5. Stan pliku to 2026-11-28 (`checked`, `test-plan.md:3`); jedyna treść M-8 to trzy wiersze §5a (`:185-187`) i akapit `:204`.

Pięć ustaleń, które kształtują plan:

1. **Wada zastana w §2.** Wiersze `test-plan.md:50-54` (Kodowanie, Cienie, „Od najmniejszego”, „Labirynt liczbowy”, Filtr umiejętności, numerowane 12–16) to wiersze fazy z §3, wklejone do tabeli §2. W §2 numery 12–16 występują więc dwa razy (`:50-54` i `:55-59`), a §3 kończy się na wierszu 11 (`:110`) i nie ma faz 12–16 z M-7. Wprowadził to commit `cbf61709` (test-plan-m7, faza 1), którego komunikat mówi „fazy 12-16”. Weryfikacja M-7 sprawdzała tylko wiersze 17–21, więc tego nie zauważyła.
2. **Wszystkie dziesięć kart ma testy jednostkowe i e2e.** Trzynaście plików `play.test.ts` (plus `digit-entry`, `board-zoom`) jest w skrypcie `test`; każda karta ma `*-on-screen.spec.ts` (tylko projekt `chromium`) i `*-on-screen-layout.spec.ts` (wszystkie projekty Chromium).
3. **Stryker.** Zakresy `on-screen-*` istnieją dla dziewięciu kart. W §5a są wiersze tylko dla trzech (`clock`, `number-maze`, `math-crossword`). Brakuje sześciu wierszy S-59 (sudoku, money, odd-one-out, size-order, sequence, shadows) i wiersza `on-screen-coding`, który zależy od otwartego PR #654.
4. **Luki w istniejących testach, widoczne dla ryzyka „gra niczego nie zapisuje”.** Test w każdym z dziesięciu specyfikacji przepływu porównuje tylko nazwy kluczy `localStorage` przed grą i po wyjściu, nie wartości, i tylko na `chromium`. `PlayShell` nie ma własnego testu; `connect-play/play.ts` testuje się tylko przez `line-hit`.
5. **Wzór pracy z M-7.** Poprzednie aktualizacje test-planu szły bez `/10x-test-plan`, bezpośrednią edycją pliku, w trzech fazach (§2+§3; frontmatter+§4+§5+§5a+§6+§7; roadmapa+impl-review). Weryfikacja: prettier, `grep -c` wierszy, `CARD_KINDS.length`, liczba testów równa ostatniemu `npm test`, `git diff --name-only` tylko pod `context/`.

Status badania jest `partial`: S-71 jest nadal `in-progress`, bo PR #654 (`on-screen-coding`) nie jest zmergowany (patrz Open Questions).

## Detailed Findings

### 1. Stan `test-plan.md` względem M-8

- Frontmatter: `checked: 2026-11-28` (`test-plan.md:3`).
- §2 kończy się na ryzyku 21 (`:64`); zgodnie z agentem sprawdzającym tabelę nie ma ryzyka dotyczącego gry na ekranie ani wiersza M-8 w §2, §3 i Risk Response Guidance (`:70-92`, wiersze 1–21).
- §3 kończy się na wierszu 11 „Sezonowe okno” (`:110`).
- §4 podaje 2094 testy (stan 2026-11-28) i lista plików w skrypcie `test` kończy się na rodzajach kart do M-7 (`:118`); §5 ma akapity „Karty z M-6” (`:151`) i „Karty z M-7” (`:153`), bez M-8.
- §5a: trzy wiersze M-8 (`:185-187`) i akapit `:204`, który mówi, że „Kodowanie na ekranie (`on-screen-coding`) wejdzie po S-68” i że wiersze zakresów S-59 „dopisze S-60”.
- §7 nie wymienia niczego z M-8 (np. wyglądu gry, przeciągania, gestów systemowych).

### 2. Wada tabeli §2 (wiersze 12–16 zdublowane)

- `test-plan.md:50-54`: pięć wierszy o kształcie siedmiu kolumn §3 (Faza, Cel ochrony, Ryzyka 17–21, Typy testów, Status `complete`, Change folder) w tabeli §2 o pięciu kolumnach (nagłówek `:37`).
- Tabela §2 ma więc numery 1–11, potem 12–16 (zabłąkane), potem 12–16 (prawdziwe, `:55-59`), potem 17–21.
- Poprawka bez zgadywania: przenieść `:50-54` na koniec tabeli §3 po `:110` jako wiersze 12–16. Treść tych wierszy ma już poprawny kształt §3.
- Źródło wprowadzenia: `git log -S"Kodowanie (M-7, S-42)"` zwraca jeden commit, `cbf61709` (2026-11-28). Weryfikacja M-7 (`plan.md:72` w archiwum) sprawdzała `grep -c` tylko dla wierszy `| 17 |`–`| 21 |`.

### 3. Testy kart na ekranie (inwentarz)

Wszystkie liczby to `grep -c 'test('`, a nie uruchomione testy (agent nie uruchamiał niczego).

| Karta             | Test jednostkowy (przypadki)                                    | E2E przepływu (testy)          | E2E układu (testy) |
| ----------------- | --------------------------------------------------------------- | ------------------------------ | ------------------ |
| Sudoku            | `sudoku/play.test.ts` (21)                                      | `sudoku-on-screen.spec.ts` (6) | (3)                |
| Kto ma więcej     | `money/play.test.ts` (42)                                       | (8)                            | (2)                |
| Który nie pasuje  | `odd-one-out/play.test.ts` (22)                                 | (9)                            | (2)                |
| Od najmniejszego  | `size-order/play.test.ts` (28)                                  | (10)                           | (2)                |
| Sekwencje         | `sequence/play.test.ts` (44)                                    | (7)                            | (2)                |
| Cienie            | `shadows/play.test.ts` (33)                                     | (10)                           | (2)                |
| Zegar Połącz      | `clock/play.test.ts` (13), `connect-play/line-hit.test.ts` (10) | (9)                            | (2)                |
| Kodowanie         | `coding/play.test.ts` (36)                                      | (13)                           | (2)                |
| Labirynt liczbowy | `number-maze/play.test.ts` (47)                                 | (9)                            | (2)                |
| Krzyżówka         | `math-crossword/play.test.ts` (31)                              | (9)                            | (6)                |
| Wspólne           | `play/digit-entry.test.ts` (7), `play/board-zoom.test.ts` (13)  | brak własnych                  | —                  |

- Wszystkie trzynaście plików jednostkowych jest w skrypcie `test` (`package.json:12`).
- Specyfikacje przepływu pomijają się poza projektem `chromium` (np. `sudoku-on-screen.spec.ts:10`); specyfikacje układu biegną na wszystkich projektach, a część (boczny telefon, zoom) tylko na `phone-360` (np. `sudoku-on-screen-layout.spec.ts:133`, `math-crossword-on-screen-layout.spec.ts:199,206,227`).
- Projekt `iphone-13` (WebKit) działa tylko z `E2E_WEBKIT=1` albo w ręcznym workflow (`playwright.config.ts:16,37-57`).
- Wspólne zachowania: okno „Gra trwa. Wyjść?” jest sprawdzane osobno w „leaving” każdej z dziesięciu specyfikacji (np. `sudoku-on-screen.spec.ts:225-265`); `playInProgress` ma testy jednostkowe w co najmniej pięciu kartach (sudoku, money, clock, coding, math-crossword; pozostałych pięciu nie sprawdzono); tag „Interaktywna”: `catalog.spec.ts:535-557`, `cards.test.ts:162`, `how-it-works.spec.ts:221`.
- Brak zapisu: dziesięć „leaving” robi snapshot `Object.keys(localStorage).sort()` i porównuje po wyjściu (sudoku `:232`/`:265`; clock `279/302`, coding `506/529`, math-crossword `268/292`, money `231/261`, number-maze `315/338`, odd-one-out `207/236`, sequences `327/351`, shadows `336/362`, size-order `354/384`). Porównanie dotyczy nazw kluczy, nie wartości.
- Nie sprawdzono: ciała pojedynczych testów poza sudoku, `PlayShell.tsx` i `PlayLeaveDialog.tsx`, czy `phone-layout.spec.ts` dotyka gry.

### 4. Stryker: stan zakresów gry na ekranie

Dziewięć konfiguracji `stryker/on-screen-*.config.json` (sudoku, money, odd-one-out, size-order, sequence, shadows, clock, number-maze, math-crossword), skrypty `mutate:on-screen-<x>` w `package.json:18-40`. Konfiguracji `on-screen-coding` nie ma na bieżącej gałęzi.

S-59 (`context/archive/2026-12-07-stryker-m8-on-screen/reviews/stryker-results.md`, przebieg 1 → 2, ocalałe przed → po):

| Zakres             | Wynik           | Ocalałe | Dopisane testy |
| ------------------ | --------------- | ------- | -------------- |
| sudoku (`play.ts`) | 85,77% → 94,47% | 36 → 14 | 5              |
| money              | 96,63% → 100%   | 6 → 0   | 3              |
| odd-one-out        | 89,09% → 98,79% | 18 → 2  | 5              |
| size-order         | 94,39% → 99,49% | 11 → 1  | 4              |
| sequence           | 95,82% → 98,48% | 11 → 4  | 3              |
| shadows            | 95,65% → 98,26% | 10 → 4  | 4              |

- Plik wyników S-59 nie podaje łącznej liczby mutantów ani liczby asercji; kolumna „Mutanty” w §5a dla tych wierszy da się policzyć jako ubite + ocalałe, ale z tej sumy wynik obejmuje tylko tabele w pliku.
- Plik opisuje cztery ocalałe w shadows trzema punktami, więc w źródle jest rozjazd o jeden (liczba 4, punkty 3).
- S-71 (`context/archive/2026-12-15-stryker-m8-on-screen-2/reviews/stryker-results.md`): clock 278 mutantów 96,04% → 98,92%; number-maze 326 mutantów 81,60% → 89,88%; math-crossword 351 mutantów 91,74% → 95,44%. Te trzy wiersze już są w §5a.
- PR #654: „Stryker dla reguł gry Kodowanie na ekranie”, stan OPEN, `mergeStateStatus` BLOCKED, `changes`, `ci`, `smoke` zielone, `e2e` w toku w chwili sprawdzenia. Według opisu PR: 85,39% → 89,09%, 486 mutantów, 53 ocalałe, 6 nowych testów w `coding/play.test.ts`. Pięć plików: `stryker/on-screen-coding.config.json`, `package.json`, `src/lib/coding/play.test.ts`, `context/changes/coding-on-screen/reviews/stryker-results.md`, `AGENTS.md`. Liczby pochodzą z opisu PR; zawartości plików agent nie czytał.
- Zdanie w archiwalnym `stryker-results.md` S-71 (linia 3), że `on-screen-coding` „wejdzie po S-68”, jest nieaktualne względem #654.

### 5. Co PRD i roadmapa każą pilnować (kandydaci do ryzyk §2)

Reguły wspólne (Business Logic „Karty na ekranie”, `prd.md:1630-1668`, US-43 `prd.md:764-789`):

- Brak tekstu w widoku gry poza oknem „Gra trwa. Wyjść?”, które pojawia się tylko, gdy gra trwa.
- Gra niczego nie zapisuje (FR-053; NFR `prd.md:1132`).
- Pochwała tylko po dobrym sprawdzeniu; ✓ aktywny przy pełnych polach; po złym sprawdzeniu ciągła bordowa ramka `--destructive`, bez dobrej odpowiedzi.
- Ta sama karta i generator co do druku; druk bez zmian.
- Brak przewijania na telefonie w pionie i poziomie, tablecie i komputerze; cel stuknięcia co najmniej 56 px (sudoku: kratka ok. 38 px na 9×9, paleta 56 px; `prd.md:1648-1650`).

Cechy, które mają własne ryzyka (źródła: slice'y w `roadmap.md` i US):

- Sudoku (US-43): użyty symbol szarzeje, stempel wyłącza się sam, dwa porządki wstawiania.
- „Od najmniejszego” (US-46, GH 600): przeciągnięcie bez gestów systemowych (`touch-action: none`), upuszczenie poza rzędem nic nie zmienia.
- „Cienie” i Zegar Połącz (US-48, US-49): dwa stuknięcia rysują kreskę; kropka ma najwyżej jedną kreskę.
- Kodowanie (US-50): postać idzie krok po kroku, pola zablokowane w czasie przejścia, zatrzymanie z ramką na złym polu, dłuższa droga na Poziomie 4 jest zła.
- Labirynt liczbowy (US-51): kratka 42–50 px na telefonie przy celu 56 px (roadmapa S-69, `:265`), kompensowana stuknięciem z zapasem i prowadzeniem palcem; ucięcie drogi przy cofnięciu.
- Krzyżówka (US-52): klawiatura cyfr, najwyżej trzy cyfry, przybliżenie planszy poniżej ok. 40 px.
- Katalog (FR-059): tag „Interaktywna”, przełącznik „Interaktywne karty”, wiersz „Karty na ekranie” w „Jak to działa”.

Agent nie przeczytał w całości kryteriów US-44, US-47, US-49 ani końcówki US-50 (opis z trafień grep).

### 6. Wzór poprzednich aktualizacji

- M-6 (`archive/2026-11-17-test-plan-m6/plan.md`, 50 linii): jedna faza, bez `/10x-test-plan` (jawna decyzja `:9`), edycja §2, §3, §4/§5, §5a, §6, §7 i roadmapy.
- M-7 (`archive/2026-11-28-test-plan-m7/plan.md`): trzy fazy (`:37-78`, `:82-127`, `:131-165`), kolejne commity `cbf61709`, `85dc40df`, `4d243334`; review APPROVED z dwiema obserwacjami (F1: brakujące foldery zmian w §3 w fazach 3 i 8).
- Weryfikacja M-7: prettier na test-plan.md i roadmap.md; `grep -c` wierszy 17–21; `CARD_KINDS.length`; liczba testów równa ostatniemu `npm test`; `git diff --name-only origin/main` tylko `context/`. Nie było sprawdzenia kształtu tabel.

## Code References

- `context/foundation/test-plan.md:50-54` — pięć wierszy fazy M-7 w tabeli §2 (wada).
- `context/foundation/test-plan.md:110` — ostatni wiersz tabeli §3 (11), po którym trzeba dodać fazy 12–16.
- `context/foundation/test-plan.md:185-187` — jedyne wiersze `on-screen-*` w §5a.
- `context/foundation/test-plan.md:204` — akapit S-71, nieaktualne zdanie o `on-screen-coding`.
- `context/foundation/roadmap.md:156-166` — zakres S-60; `:57-59` — statusy S-59, S-71, S-60.
- `package.json:12` — skrypt `test`; `package.json:18-40` — skrypty `mutate:on-screen-*`.
- `playwright.config.ts:16,37-57` — projekty i warunek WebKit.
- `tests/e2e/*-on-screen.spec.ts` (10 plików) — „leaving” z porównaniem kluczy `localStorage` (numery linii w §3 powyżej).
- `context/archive/2026-11-28-test-plan-m7/plan.md:37-165` — wzór faz.

## Architecture Insights

- Strategia §1 reguła 3 zakazuje w §2 `plik:linia` i nazw modułów; scenariusze M-8 muszą opisywać zachowanie (np. „dziecko rysuje kreskę, a kropka ma dwie”), a ścieżki zostają w §5 i Risk Response Guidance (kolumna „Najtańsza warstwa” w M-7 wymienia pliki testów).
- Karty na ekranie dzielą te same generatory i silniki (`card-engines.ts`), więc ryzyko „jedna odpowiedź” zostaje w ryzykach 7–20; M-8 dokłada warstwę gry (stan, dotyk, sprawdzenie, brak zapisu), która ma własny typ testu: jednostkowe reguły `play.ts` + Playwright przepływu i układu + Stryker na `play.ts`.
- Układ gry na telefonach jest sprawdzany w Chromium (`phone-360`, `pixel-7`, `tablet-768`), WebKit tylko ręcznie. To zgodne z §1 „koszt × sygnał”, ale granica jest warta zapisania w §5 albo §7.

## Historical Context (from prior changes)

- `context/archive/2026-11-28-test-plan-m7/plan.md` — wzór trzech faz i weryfikacji.
- `context/archive/2026-11-17-test-plan-m6/plan.md` — jedna faza, decyzja bez `/10x-test-plan`.
- `context/archive/2026-12-07-stryker-m8-on-screen/reviews/stryker-results.md` — wyniki S-59.
- `context/archive/2026-12-15-stryker-m8-on-screen-2/reviews/stryker-results.md` — wyniki S-71 (bez kodowania).
- `context/changes/coding-on-screen/` — S-68 (done w roadmapie), `reviews/stryker-results.md` dopiero w PR #654.

## Related Research

Brak innych badań dla tej zmiany. Badanie `context/changes/coding-on-screen/research.md` dotyczy mechaniki gry kodowania, nie test planu.

## Open Questions

1. **PR #654 (`on-screen-coding`)** nie jest zmergowany (BLOCKED, e2e w toku). Do czasu merge wiersz `on-screen-coding` w §5a i zamknięcie S-71 są niepełne. Czy plan ma zakładać merge przed fazą z §5a, czy zapisać wiersz z liczbami z opisu PR i potwierdzić po merge?
2. **Zakres §2:** jedno zbiorcze ryzyko „gra na ekranie” czy kilka (np. dotyk i cel stuknięcia, sprawdzenie bez ujawniania odpowiedzi, brak zapisu, kreska/przeciąganie/przejście postaci, klawiatura cyfr i przybliżenie)? Roadmapa wylicza pięć, a M-7 dawał jedno ryzyko na kartę.
3. **Luki testów** (porównanie samych kluczy `localStorage`, brak testu `PlayShell`, tylko `chromium` w przepływach): opisać w §5/§7 jako znane granice, czy dopisać testy? Zakres S-60 w roadmapie to dokument, a plan M-7 wprost wykluczał nowe testy (`plan.md:26-31`).
4. **Naprawa tabeli §2/§3** (wiersze 12–16): poza zakresem roadmapy S-60 dosłownie, ale ten sam plik i ta sama zmiana. Wymaga decyzji, czy robić w S-60.
5. **Aktualna liczba testów dla §4/§5:** ostatni zapis w pliku to 2094 (2026-11-28); raport review fazy 2 w innej sesji podaje 2549, ale tego nie uruchamiałem w tym badaniu. Do ustalenia przez `npm test` w fazie implementacji.
6. **Nie sprawdzono:** testów `playInProgress` w pięciu kartach, PRD Open Questions 23/27/28/32 w pełni, czy `phone-layout.spec.ts` dotyka gry, oraz zawartości plików PR #654.
