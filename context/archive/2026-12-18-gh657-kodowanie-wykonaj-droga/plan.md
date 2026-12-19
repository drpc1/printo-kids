# Kodowanie na ekranie, Wykonaj: dziecko prowadzi drogę po planszy — Implementation Plan

## Overview

W trybie Wykonaj karty „Kodowanie” na ekranie dziecko dziś stuka obrazek, do którego dojdzie ze strzałek, więc całą drogę liczy w głowie, a plansza (postać na starcie, kratki, przeszkody) wygląda jak coś do prowadzenia, ale nie reaguje na dotyk (GitHub 657). Po zmianie dziecko prowadzi postać po planszy kratka po kratce, stukając sąsiednie kratki albo prowadząc palcem. Droga musi być zgodna ze strzałkami karty i ma tyle kroków co one. Strzałki pod planszą zapalają się według liczby zrobionych kroków. Obrazek, na którym droga się kończy, przestaje być odpowiedzią do stuknięcia.

## Current State Analysis

- Stan gry Wykonaj trzyma jeden `pick` (indeks obrazka w `card.targets`); `tapPicture` go przestawia, a `checkFollow` uznaje kartę za rozwiązaną, gdy `card.targets[pick].isGoal`. Po dobrym wyborze `useWalkReplay` odtwarza chód postaci drogą karty (`src/lib/coding/play.ts:58`, `:267`, `:354`; `src/hooks/useWalkReplay.ts`).
- Plansza `CodingPlayBoard` rysuje kratki z `pointerEvents="none"` (`src/components/CodingPlayBoard.tsx:190`); klika się tylko pola i przezroczyste prostokąty obrazków (`:455`). Stuknięcie kratki nic nie robi.
- Gotowa mechanika „drogi dziecka” jest w „Labiryncie liczbowym”: `tapCell`, `tapTarget` (zapas 1,5 kratki), `cellsAlong` (prowadzenie palcem), ucięcie drogi przez stuknięcie wcześniejszej kratki, `wrongFrom` i `wrongTail`, klawisze strzałek (`src/lib/number-maze/play.ts`). Obsługa palca (`pointerdown`/`pointermove`, `setPointerCapture`) jest w `src/components/NumberMazePlayBoard.tsx`.
- Droga karty w Wykonaj jest losowana po wolnych polach, bez wracania na to samo pole, i nie musi być najkrótsza (`context/foundation/prd.md`, Business Logic „Karta kodowania”). Liczba kroków to `card.path.length`; pól ze strzałkami jest tyle, ile poleceń (`codingCommands`).
- Układ planszy (`arrange`, `layoutBoard`) ma podłogi 44 px dla pola i 24 px dla kratki, bo w Zapisz dziecko nie dotyka kratki.
- Tryb Zapisz po GitHub 659 nie rusza postaci i oznacza wszystkie błędne pola; w drzewie roboczym jest już ten kod, a PRD i glosariusz go opisują. Ten plan zakłada, że ta zmiana jest wcielona w `main`.

## Desired End State

Dziecko w Wykonaj widzi kratkę, postać na starcie i trzy obrazki, a pod spodem podane strzałki (bez tekstu). Prowadzi postać palcem lub stukając sąsiednie wolne kratki; droga nie wchodzi na przeszkody ani na kratkę, na której już była, i nie jest dłuższa niż liczba kroków karty. Postać stoi na końcu drogi i idzie z nią (przy „Brak” kółko „Start” zostaje, rysuje się sama droga). Po k krokach świeci k pierwszych strzałek (Poziom 4: polecenie „n →” świeci po swoich n krokach); gra nie ocenia w trakcie. Stuknięcie wcześniejszej kratki ucina drogę do niej. ✓ jest aktywny, gdy dziecko zrobiło wszystkie kroki. Droga zgodna z drogą karty rozwiązuje kartę i od razu jest pochwała; inna droga pokazuje pierwszą kratkę poza drogą karty z bordową ramką i resztę drogi na bordowo, bez pokazywania dobrej drogi.

Weryfikacja: testy `src/lib/coding/play.test.ts`, e2e `coding-on-screen*.spec.ts`, ręczny przejazd na telefonie w pionie i w poziomie na każdym poziomie.

### Key Discoveries:

- `cellsAlong` i `tapTarget` zależą tylko od geometrii siatki i listy wolnych kratek, więc nadają się do współdzielenia (`src/lib/number-maze/play.ts:103`, `:126`).
- Droga karty w Wykonaj nie wraca na to samo pole, więc zakaz wracania na kratkę nie wyklucza dobrej drogi.
- Kodowanie ma dziś `useWalkReplay` tylko dla Wykonaj; po zmianie Zapisz i Wykonaj nie odtwarzają chodu w czasie, więc hook może stać się osieroconym plikiem (reguła `no-orphans`).
- `Cell` w kodowaniu to `[kolumna, wiersz]`, a labirynt liczbowy indeksuje kratki liczbą (wiersz po wierszu); współdzielone helpery muszą to pogodzić (`src/lib/coding/card.ts`, `src/lib/number-maze/card.ts`).
- Reguły PRD: gra nie ma tekstu do czytania (US-43); stuknięcie z zapasem i prowadzenie palcem są już opisane dla „Labiryntu liczbowego” (glosariusz, „Karty na ekranie”).

## What We're NOT Doing

- Trybu prowadzonego z jedną aktualną strzałką ani oceny drogi w trakcie gry (droga swobodna, ocenia dopiero ✓).
- Ikony z głośnikiem czytającej polecenie (osobny, późniejszy krok).
- Zmian w trybie Zapisz, w papierowej karcie Wykonaj ani w generatorze kart.
- Gumki ani przycisku cofania w Wykonaj (droga cofa się przez stuknięcie wcześniejszej kratki i klawisz Backspace, jak w „Labiryncie liczbowym”).
- Uznawania innej drogi do dobrego obrazka za dobrą: rozwiązuje tylko droga zgodna ze strzałkami karty.
- Zapisu czegokolwiek między grami (gra niczego nie zapisuje).

## Implementation Approach

Reguły przenoszę z obrazka na drogę: w stanie Wykonaj `route` (kratki od startu po kolei) zastępuje `pick`, a sprawdzenie porównuje `route` z `walk(card)` i zwraca pierwszą kratkę poza drogą karty. Geometrię prowadzenia palcem (`cellsAlong`, stuknięcie z zapasem) i obsługę wskaźnika wyciągam do wspólnych modułów, żeby „Labirynt liczbowy” i Wykonaj korzystały z tego samego kodu bez zmiany zachowania pierwszego. Widok Wykonaj dostaje własny układ: pola ze strzałkami są tylko do czytania, więc mogą być mniejsze niż 44 px, a kratka większa; liczby ustalam na makiecie jak w poprzednich kartach. Dokumenty przepisuję po kodzie, żeby opisywały to, co jest. Fazy 1–2 zostawiają `main` działającym: faza 1 zmienia reguły razem z minimalnym przełączeniem widoku, jeśli kompilacja tego wymaga.

## Phase 1: Reguły drogi dziecka

### Overview

Czysta logika Wykonaj w `src/lib/coding/play.ts` oparta na drodze zamiast na wybranym obrazku, plus współdzielone helpery geometrii i testy jednostkowe. Widok ma po tej fazie kompilować się i przejść testy; pełna zmiana widoku jest w fazie 2.

### Changes Required:

#### 1. Współdzielone helpery prowadzenia drogi po siatce

**File**: `src/lib/play/grid-path.ts` (nowy), `src/lib/number-maze/play.ts`

**Intent**: Przenieść z „Labiryntu liczbowego” to, co nie zależy od karty: `cellsAlong` oraz wybór najbliższej wolnej kratki obok końca drogi (stuknięcie z zapasem `TAP_SLACK`). „Labirynt liczbowy” korzysta z nowego modułu i zachowuje się dokładnie jak dziś.

**Contract**: Funkcje na indeksach kratek `row * cols + col` i `BoardPoint` (kolumna i wiersz jako liczby rzeczywiste); `TAP_SLACK = 1.5` i kolejność remisów (góra, dół, lewo, prawo) bez zmian. Eksporty `cellsAlong` i `TAP_SLACK` z `number-maze/play.ts` mogą zostać jako re-eksport, jeśli ktoś je importuje (sprawdzić `npm run depcruise`).

#### 2. Stan i reguły Wykonaj

**File**: `src/lib/coding/play.ts`

**Intent**: W Wykonaj zastąpić `pick` drogą dziecka: stuknięcie wolnej, sąsiedniej kratki bez przeszkody przedłuża drogę, stuknięcie wcześniejszej kratki drogi ją ucina, a droga nie jest dłuższa niż `card.path.length` kroków. ✓ jest aktywny, gdy droga ma wszystkie kroki. Sprawdzenie rozwiązuje kartę tylko dla drogi równej `walk(card)`, w przeciwnym razie zapamiętuje pierwszą kratkę poza drogą karty. Policzyć, ile pól ze strzałkami jest „wykonanych” po k krokach. Zapisz bez zmian.

**Contract**: `CodingPlayState` zyskuje `route: readonly Cell[]` (zaczyna się na `card.start`, bez powtórzeń, bez przeszkód, najwyżej `card.path.length + 1` kratek) i `wrongFrom: Cell | null`; znika `pick`. Nowe i zmienione eksporty: `tapRoute(state, card, cell)`, `routeTarget(state, card, point)` (stuknięcie z zapasem), `doneFields(state, card): number` (liczba pierwszych pól, których kroki są zrobione: pole „n →” liczy się, gdy zrobiono wszystkie jego n kroków). `tapPicture` i `CodingFollowCheck.wrongPick` znikają; `CodingFollowCheck` niesie tylko `mode: "wykonaj"` (postać już stoi na końcu drogi). `pressKey` w Wykonaj: strzałka dodaje kratkę obok końca w tym kierunku albo cofa ostatnią, gdy to kratka poprzednia, Backspace i Delete ucinają ostatnią kratkę (nigdy start), Enter sprawdza. `playInProgress`: droga dłuższa niż sam start.

#### 3. Testy jednostkowe

**File**: `src/lib/coding/play.test.ts`, `src/lib/number-maze/play.test.ts`

**Intent**: Przepisać testy Wykonaj na drogę: przedłużanie, przeszkody, zakaz powrotu na kratkę, limit kroków, ucięcie, zapas stuknięcia, `doneFields` na wszystkich poziomach (w tym „n →” na Poziomie 4), dobra droga, zła droga z pierwszą kratką poza drogą karty, klawisze, `canCheck` i `playInProgress`. Test na kartach z silnika: dla każdego poziomu droga karty wprowadzona kratka po kratce rozwiązuje kartę. Testy „Labiryntu liczbowego” przechodzą bez zmian po wyciągnięciu helperów.

**Contract**: Brak nowych eksportów; zachować wzorzec sprawdzania kart z silnika z istniejącego `cards from the engine`. `npm test` uruchamia tylko pliki wymienione w skrypcie `test` w `package.json`, więc każdy nowy plik testowy (np. `src/lib/play/grid-path.test.ts` dla wspólnych helperów) trzeba tam dopisać; inaczej CI go pominie.

### Success Criteria:

#### Automated Verification:

- Testy kodowania i labiryntu liczbowego przechodzą: `node --test src/lib/coding/play.test.ts src/lib/number-maze/play.test.ts`
- Cały zestaw testów przechodzi: `npm test`
- Lint przechodzi: `npm run lint`
- Zależności przechodzą: `npm run depcruise`
- Typy przechodzą: `npx astro check`

#### Manual Verification:

- „Labirynt liczbowy” na ekranie działa jak przed zmianą (stuknięcia i prowadzenie palcem).
- Przegląd kodu: w Wykonaj nie zostało odwołanie do `pick`, `tapPicture` ani `wrongPick`.

**Implementation Note**: Po tej fazie i zielonych testach uruchom `/10x-impl-review` przed PR i zatrzymaj się na potwierdzenie przed fazą 2.

---

## Phase 2: Widok Wykonaj

### Overview

Plansza i widok gry reagują na dotyk kratek, postać idzie z końcem drogi, strzałki się zapalają, zła droga jest bordowa, a układ daje kratce więcej miejsca.

### Changes Required:

#### 1. Wspólna obsługa palca na planszy

**File**: `src/hooks/useGridPathPointer.ts` (nowy), `src/components/NumberMazePlayBoard.tsx`, `src/components/CodingPlayBoard.tsx`

**Intent**: Wyciągnąć z `NumberMazePlayBoard` obsługę wskaźnika (stuknięcie z zapasem, prowadzenie palcem przez `cellsAlong`, `setPointerCapture`, kliknięcie bez wskaźnika dla technologii asystujących) do hooka i użyć go w obu planszach.

**Contract**: Hook dostaje geometrię planszy i funkcje „która kratka” oraz „dotknij kratki”; zwraca właściwości do przypięcia do `<svg>`. Zachowanie „Labiryntu liczbowego” bez zmian (jego testy e2e są bramką).

#### 2. Plansza Wykonaj

**File**: `src/components/CodingPlayBoard.tsx`

**Intent**: W Wykonaj kratki przyjmują dotyk, postać stoi na końcu drogi (`walker`), a przy „Brak” kółko „Start” zostaje na starcie. Droga jest grubą, półprzezroczystą linią w kolorze akcentu przez środki kratek; po złym ✓ pierwsza kratka poza drogą karty ma ciągłą bordową ramkę (`WrongCellMark`) i reszta drogi jest bordowa. Pola ze strzałkami: zapalone (zrobione) w kolorze tekstu, reszta szara. Znikają przezroczyste przyciski obrazków i obwódka wyboru.

**Contract**: Atrybuty dla testów: `data-route` na linii drogi, `data-cell="c,r"` na kratce, `data-done` na zapalonym polu, `data-wrong-from` na pierwszej złej kratce; `data-walker` zostaje i wskazuje kratkę postaci. Brak tekstu do czytania (US-43).

#### 3. Widok gry

**File**: `src/components/CodingPlay.tsx`

**Intent**: Stan Wykonaj prowadzi drogę zamiast wyboru obrazka, ✓ używa nowego `canCheck`, a po dobrym sprawdzeniu pochwała pojawia się od razu. Usunąć odtwarzanie chodu po sprawdzeniu (tryb Zapisz też go nie używa); jeśli po zmianie nic nie importuje `src/hooks/useWalkReplay.ts`, usunąć plik (reguła `no-orphans`).

**Contract**: `praise={playState.solved}`; klawisze jak w `pressKey`; `PlayShell` bez zmian.

#### 4. Układ Wykonaj

**File**: `src/components/CodingPlayBoard.tsx` (funkcje `arrange` i `layoutBoard`), `context/changes/gh657-kodowanie-wykonaj-droga/mockup.mts` (nowy, jak w `coding-on-screen`)

**Intent**: W Wykonaj pola strzałek są tylko do odczytu, więc ich podłoga spada poniżej 44 px, a podłoga kratki rośnie powyżej 24 px, żeby plansza 10×10 na telefonie dawała kratkę wygodną dla palca. Zapisz zachowuje obecne podłogi. Wartości startowe: pole 32–40 px, kratka co najmniej 32 px; ostateczne wybiera makieta na telefonie w pionie i w poziomie, na wszystkich poziomach.

**Contract**: Stałe podłóg per tryb obok istniejących (`FIELD_MIN_PX`, `CELL_MIN_PX`); `arrange` bierze tryb karty. Układ Zapisz nie zmienia się co do piksela.

### Success Criteria:

#### Automated Verification:

- Testy przechodzą: `npm test`
- Lint przechodzi: `npm run lint`
- Typy przechodzą: `npx astro check`
- Zależności przechodzą (w tym brak osieroconego hooka): `npm run depcruise`
- Budowanie przechodzi: `npm run build`
- e2e „Labiryntu liczbowego” na ekranie przechodzi bez zmian: `npx playwright test tests/e2e/number-maze-on-screen.spec.ts`

#### Manual Verification:

- Na telefonie w pionie i w poziomie, na Poziomach 1–4, droga prowadzi się palcem i stukaniem, kratka jest wygodna, a pola strzałek czytelne.
- Postać idzie z końcem drogi; przy „Brak” rusza się sama droga, a kółko „Start” stoi.
- Strzałki zapalają się według zrobionych kroków (na Poziomie 4 polecenie „n →” po n krokach) i nie oceniają drogi.
- Zła droga pokazuje pierwszą kratkę poza drogą karty i bordowy ogon, bez pokazywania dobrej drogi; ucięcie drogi zdejmuje ramkę.
- Zapisz wygląda i działa jak przed zmianą.

**Implementation Note**: Po tej fazie i zielonych testach uruchom `/10x-impl-review` przed PR i zatrzymaj się na potwierdzenie przed fazą 3.

---

## Phase 3: PRD i glosariusz

### Overview

Dokumenty mówią to, co robi kod: w Wykonaj dziecko prowadzi drogę, a nie stuka obrazek.

### Changes Required:

#### 1. PRD

**File**: `context/foundation/prd.md`

**Intent**: Przepisać regułę, nie dopisywać historii: w US-50 (Then, kryterium Wykonaj, kryterium ✓), FR-061 i w tabeli „Karty na ekranie” (wiersz Kodowanie, kolumna odpowiedzi) zastąpić „stuka obrazek” prowadzeniem drogi. Zapisać decyzje: droga swobodna ze sprawdzeniem ✓, nie wchodzi w przeszkody, zakaz powrotu na kratkę, długość równa liczbie kroków karty, rozwiązuje tylko droga zgodna ze strzałkami, zapalane strzałki, postać idzie z końcem drogi (przy „Brak” rusza się droga). Papierowy opis Wykonaj w „Business Logic” („Zakreśl, dokąd dojdziesz”) zostaje. Co najwyżej jedna krótka referencja „(decyzja 2026-12-19, GitHub 657)”; daty i pomysły odrzucone idą do folderu zmiany.

**Contract**: Sekcje US-50, FR-061 i tabela w „Karty na ekranie”; `context/foundation/prd-index.md` bez zmian (nie ma nowej karty ani US). Sprawdzić wiersz Kodowanie na stronie „Jak to działa” (`rg` po treści strony), jeśli opisuje stukanie obrazka.

#### 2. Glosariusz

**File**: `context/domain/glossary.md`

**Intent**: Wiersz „Przejście postaci” zastąpić tym, co zostało po zmianie (w Wykonaj postać stoi na końcu drogi dziecka; w Zapisz nie rusza się). Dodać wiersze „Droga dziecka (kodowania)” (kratki od startu w kolejności wyboru; `CodingPlayState.route`; nie „droga” bez dopowiedzenia, bo droga karty to `CodingCard.path`) i „Zapalone pole” (pole ze strzałkami, którego kroki dziecko zrobiło; `doneFields`; nie „poprawne pole”). W wierszach „Koniec drogi”, „Ucięcie drogi”, „Prowadzenie palcem”, „Stuknięcie z zapasem” i „Zła droga” dopisać, że dotyczą też „Kodowania” w Wykonaj. Wiersze „Pole kodowania” i „Plansza kodowania” zaktualizować pod nowy układ.

**Contract**: Nazwy w kodzie zgodne z fazą 1 (`route`, `doneFields`, `wrongFrom`, `tapRoute`).

### Success Criteria:

#### Automated Verification:

- Prettier przechodzi: `npx prettier --check context/foundation/prd.md context/domain/glossary.md`
- Brak śladów starej reguły w PRD i glosariuszu: `rg -n "stuka obrazek|Stuknięty obrazek|wrongPick" context/foundation/prd.md context/domain/glossary.md` nic nie zwraca
- Nazwy z glosariusza istnieją w kodzie: `rg -n "doneFields|tapRoute" src/lib/coding/play.ts`

#### Manual Verification:

- US-50, FR-061 i tabela „Karty na ekranie” mówią to samo co działający widok.
- PRD nie ma historii zmian ani dat poza jedną krótką referencją.

**Implementation Note**: Po tej fazie uruchom `/10x-impl-review` przed PR i zatrzymaj się na potwierdzenie przed fazą 4.

---

## Phase 4: e2e, Stryker, przegląd

### Overview

Testy przeglądarkowe i mutacyjne dla nowej mechaniki oraz pełny przebieg bramek CI.

### Changes Required:

#### 1. Testy e2e

**File**: `tests/e2e/coding-on-screen.spec.ts`, `tests/e2e/coding-on-screen-layout.spec.ts`

**Intent**: Przepisać testy Wykonaj: zamiast stukania obrazka — droga stukaniem i prowadzeniem palcem, zapalanie strzałek, ucięcie, zła droga z bordową ramką, dobra droga z pochwałą, klawiatura (strzałki, Backspace, Enter), przy „Brak” rusza się droga, a kółko „Start” stoi. Test układu: kratka w Wykonaj nie mniejsza niż podłoga na wszystkich poziomach w pionie i w poziomie, Zapisz bez zmian.

**Contract**: Atrybuty z fazy 2 (`data-route`, `data-cell`, `data-done`, `data-wrong-from`, `data-walker`); testy czytają rozwiązanie z `data-answer` jak dziś.

#### 2. Stryker

**File**: `stryker/on-screen-coding.config.json`, `context/changes/gh657-kodowanie-wykonaj-droga/reviews/stryker-results.md` (nowy)

**Intent**: Uruchomić scope `on-screen-coding` zawężony do zmienionych linii `src/lib/coding/play.ts` (`--mutate "src/lib/coding/play.ts:start-end"`), przejrzeć przeżywające mutanty po kolei i dodać asercję tylko tam, gdzie mutant oznacza błąd widoczny dla dziecka lub biznesowy; nie gonić za 100%.

**Contract**: Wyniki zapisane w folderze zmiany; komendę i zakres dopisać do `AGENTS.md` tylko jeśli powstaje nowy scope (nie powstaje).

#### 3. Przegląd i bramki

**File**: cały diff zmiany

**Intent**: `/10x-impl-review` na całej zmianie, potem pełny przebieg lokalnych bramek CI.

### Success Criteria:

#### Automated Verification:

- e2e kodowania na ekranie przechodzą na projektach Chromium: `npx playwright test tests/e2e/coding-on-screen.spec.ts tests/e2e/coding-on-screen-layout.spec.ts --project=chromium --project=phone-360 --project=pixel-7 --project=tablet-768`
- Stryker dla zawężonego zakresu zakończony, wyniki w `reviews/stryker-results.md`: `npm run mutate:on-screen-coding -- --mutate "src/lib/coding/play.ts:start-end"`
- Lint, depcruise, testy, typy i budowanie: `npm run lint`, `npm run depcruise`, `npm test`, `npx astro check`, `npm run build`

#### Manual Verification:

- `/10x-impl-review` całej zmiany bez otwartych istotnych uwag.
- Przejazd na stagingu po scaleniu: Wykonaj na każdym poziomie, telefon w pionie i w poziomie, Safari, Chrome i Brave na iOS.

**Implementation Note**: Po tej fazie plan jest wykonany; archiwizacja przez `/10x-archive` po scaleniu wszystkich PR.

---

## Testing Strategy

### Unit Tests:

- Przedłużanie drogi tylko o sąsiednią wolną kratkę bez przeszkody i bez powtórzenia; limit `card.path.length` kroków.
- Ucięcie przez stuknięcie wcześniejszej kratki; klawisze strzałek i Backspace.
- Stuknięcie z zapasem 1,5 kratki; `cellsAlong` w obu modułach daje te same wyniki co przed wyciągnięciem.
- `doneFields` po k krokach na Poziomach 1–3 (jedno pole na krok) i na Poziomie 4 (pole „n →” po n krokach, w tym w połowie polecenia).
- Dobra droga rozwiązuje kartę; droga do dobrego obrazka inną trasą nie; zła droga zapamiętuje pierwszą kratkę poza drogą karty; zmiana drogi zdejmuje ramkę.
- Karty z silnika: na każdym poziomie droga karty wprowadzona kratka po kratce rozwiązuje kartę.

### Integration Tests:

- e2e z fazy 4 na Chromium (pion, poziom, telefon, tablet); „Labirynt liczbowy” e2e jako bramka po wyciągnięciu wspólnego kodu.

### Manual Testing Steps:

1. Otwórz kartę kodowania w Wykonaj na każdym poziomie, stuknij „Rozwiąż na ekranie”.
2. Poprowadź drogę palcem do końca zgodnie ze strzałkami: pochwała od razu.
3. Poprowadź w złą stronę: pierwsza zła kratka z ramką, reszta bordowa; ucięcie drogi zdejmuje ramkę.
4. Spróbuj wejść na przeszkodę, na kratkę, na której już byłaś, i dalej niż liczba kroków: nic się nie dzieje.
5. Z postacią „Brak”: kółko „Start” stoi, rysuje się sama droga.
6. Telefon w poziomie na Poziomie 4: pola i kratka czytelne, strzałki zapalają się według zrobionych kroków.

## Performance Considerations

Brak nowych kosztów: stan to kilkadziesiąt kratek, a sprawdzenie porównuje dwie krótkie listy. Linia drogi i zapalanie pól przerysowują się przy każdym kroku palca, jak w „Labiryncie liczbowym”.

## Migration Notes

Brak danych do migracji: gra niczego nie zapisuje, a ustawienia karty (poziom, tryb) się nie zmieniają.

## References

- Zgłoszenie: https://github.com/drpc1/printo-kids/issues/657
- Mechanika do ponownego użycia: `src/lib/number-maze/play.ts:77` (`tapCell`), `:103` (`tapTarget`), `:126` (`cellsAlong`); `src/components/NumberMazePlayBoard.tsx` (obsługa wskaźnika)
- Dotykane miejsca: `src/lib/coding/play.ts:267` (`tapPicture`), `:354` (`checkFollow`); `src/components/CodingPlayBoard.tsx:190`, `:455`; `src/components/CodingPlay.tsx`
- Reguły produktu: `context/foundation/prd.md` US-43, US-50, FR-061, „Karty na ekranie”; `context/domain/glossary.md` „Karty na ekranie”
- Zmiana poprzedzająca (Zapisz): `context/changes/gh659-on-screen-fixes/change.md`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Reguły drogi dziecka

#### Automated

- [x] 1.1 Testy kodowania i labiryntu liczbowego przechodzą: `node --test src/lib/coding/play.test.ts src/lib/number-maze/play.test.ts` — 901cf4af
- [x] 1.2 Cały zestaw testów przechodzi: `npm test` — 901cf4af
- [x] 1.3 Lint przechodzi: `npm run lint` — 901cf4af
- [x] 1.4 Zależności przechodzą: `npm run depcruise` — 901cf4af
- [x] 1.5 Typy przechodzą: `npx astro check` — 901cf4af

#### Manual

- [x] 1.6 „Labirynt liczbowy” na ekranie działa jak przed zmianą (stuknięcia i prowadzenie palcem) — 901cf4af
- [x] 1.7 Przegląd kodu: w Wykonaj nie zostało odwołanie do `pick`, `tapPicture` ani `wrongPick` — 901cf4af

### Phase 2: Widok Wykonaj

#### Automated

- [x] 2.1 Testy przechodzą: `npm test` — 38969e33
- [x] 2.2 Lint przechodzi: `npm run lint` — 38969e33
- [x] 2.3 Typy przechodzą: `npx astro check` — 38969e33
- [x] 2.4 Zależności przechodzą (w tym brak osieroconego hooka): `npm run depcruise` — 38969e33
- [x] 2.5 Budowanie przechodzi: `npm run build` — 38969e33
- [x] 2.6 e2e „Labiryntu liczbowego” na ekranie przechodzi bez zmian: `npx playwright test tests/e2e/number-maze-on-screen.spec.ts` — 38969e33

#### Manual

- [x] 2.7 Na telefonie w pionie i w poziomie, na Poziomach 1–4, droga prowadzi się palcem i stukaniem, kratka jest wygodna, a pola strzałek czytelne — 38969e33
- [x] 2.8 Postać idzie z końcem drogi; przy „Brak” rusza się sama droga, a kółko „Start” stoi — 38969e33
- [x] 2.9 Strzałki zapalają się według zrobionych kroków (na Poziomie 4 polecenie „n →” po n krokach) i nie oceniają drogi — 38969e33
- [x] 2.10 Zła droga pokazuje pierwszą kratkę poza drogą karty i bordowy ogon, bez pokazywania dobrej drogi; ucięcie drogi zdejmuje ramkę — 38969e33
- [x] 2.11 Zapisz wygląda i działa jak przed zmianą — 38969e33

### Phase 3: PRD i glosariusz

#### Automated

- [x] 3.1 Prettier przechodzi: `npx prettier --check context/foundation/prd.md context/domain/glossary.md` — 402f0c33
- [x] 3.2 Brak śladów starej reguły w PRD i glosariuszu: `rg -n "stuka obrazek|Stuknięty obrazek|wrongPick" context/foundation/prd.md context/domain/glossary.md` nic nie zwraca — 402f0c33
- [x] 3.3 Nazwy z glosariusza istnieją w kodzie: `rg -n "doneFields|tapRoute" src/lib/coding/play.ts` — 402f0c33

#### Manual

- [x] 3.4 US-50, FR-061 i tabela „Karty na ekranie” mówią to samo co działający widok — 402f0c33
- [x] 3.5 PRD nie ma historii zmian ani dat poza jedną krótką referencją — 402f0c33

### Phase 4: e2e, Stryker, przegląd

#### Automated

- [x] 4.1 e2e kodowania na ekranie przechodzą na projektach Chromium: `npx playwright test tests/e2e/coding-on-screen.spec.ts tests/e2e/coding-on-screen-layout.spec.ts --project=chromium --project=phone-360 --project=pixel-7 --project=tablet-768` — 3dbd208a
- [x] 4.2 Stryker dla zawężonego zakresu zakończony, wyniki w `reviews/stryker-results.md`: `npm run mutate:on-screen-coding -- --mutate "src/lib/coding/play.ts:start-end"` — 3dbd208a
- [x] 4.3 Lint, depcruise, testy, typy i budowanie: `npm run lint`, `npm run depcruise`, `npm test`, `npx astro check`, `npm run build` — 3dbd208a

#### Manual

- [ ] 4.4 `/10x-impl-review` całej zmiany bez otwartych istotnych uwag
- [ ] 4.5 Przejazd na stagingu po scaleniu: Wykonaj na każdym poziomie, telefon w pionie i w poziomie, Safari, Chrome i Brave na iOS
