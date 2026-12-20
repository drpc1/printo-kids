# Test plan po M-8 (S-60) — plan

Tylko dokumentacja w `context/`; CI `ci`/`smoke`/`e2e` się nie uruchomi (wszystkie zmienione ścieżki są pod `context/`).

## Overview

Zaktualizować `context/foundation/test-plan.md` do stanu po M-8: gra na ekranie dziesięciu kart (sudoku, „Kto ma więcej”, „Który nie pasuje”, „Od najmniejszego”, Sekwencje, „Cienie”, Zegar Połącz, Kodowanie, „Labirynt liczbowy”, Krzyżówka matematyczna), jej testy jednostkowe i e2e oraz zakresy Strykera z S-59 i S-71. Przy okazji naprawić tabelę §2, w której wiersze faz M-7 stoją w złym miejscu.

## Current State Analysis

`test-plan.md` ma `checked: 2026-11-28` i opisuje stan po M-7: ryzyka 1–21, fazy 1–11 w §3, 2094 testy. Gra na ekranie występuje tylko w trzech wierszach §5a (`on-screen-clock`, `on-screen-number-maze`, `on-screen-math-crossword`) i w akapicie o S-71, który mówi, że `on-screen-coding` „wejdzie po S-68”, a wiersze zakresów S-59 „dopisze S-60”.

Wiersze `test-plan.md:50-54` (Kodowanie, Cienie, „Od najmniejszego”, „Labirynt liczbowy”, Filtr umiejętności) to wiersze faz z §3 wklejone do tabeli §2; numery 12–16 występują w §2 dwa razy, a §3 kończy się na fazie 11. Wprowadził to commit `cbf61709` (test-plan-m7, faza 1), a jego weryfikacja sprawdzała tylko wiersze 17–21.

### Key Discoveries:

- Wszystkie dziesięć kart ma testy jednostkowe `play.test.ts` (trzynaście plików z `play/digit-entry` i `play/board-zoom`, wszystkie w skrypcie `test`, `package.json:12`) oraz e2e: `*-on-screen.spec.ts` (przepływ, tylko projekt `chromium`) i `*-on-screen-layout.spec.ts` (układ, wszystkie projekty Chromium). Źródło: `research.md`, sekcja 3.
- Test „gra niczego nie zapisuje” jest wbudowany w test „leaving” każdej z dziesięciu specyfikacji przepływu i porównuje nazwy kluczy `localStorage`, nie wartości (np. `tests/e2e/sudoku-on-screen.spec.ts:232,265`).
- `PlayShell` nie ma własnego testu; `connect-play/play.ts` testuje się tylko przez `line-hit`.
- Zakresy Strykera `on-screen-*` istnieją dla dziewięciu kart (`stryker/on-screen-*.config.json`); w §5a brakuje wierszy dla sześciu zakresów S-59 (sudoku, money, odd-one-out, size-order, sequence, shadows) i dla `on-screen-coding`. Wyniki S-59: `context/archive/2026-12-07-stryker-m8-on-screen/reviews/stryker-results.md`; S-71: `context/archive/2026-12-15-stryker-m8-on-screen-2/reviews/stryker-results.md`.
- `on-screen-coding` jest w otwartym PR #654 (wg opisu PR 85,39% → 89,09%, 486 mutantów); do jego merge wiersz nie istnieje w `main`.
- Precedens: M-6 i M-7 edytowały `test-plan.md` bezpośrednio, bez `/10x-test-plan` (`context/archive/2026-11-28-test-plan-m7/plan.md`, `context/archive/2026-11-17-test-plan-m6/plan.md`).

## Desired End State

Otwierając `context/foundation/test-plan.md`, widać stan po M-8: tabela §2 ma ryzyka 1–24 po jednym wierszu (22–24 dla gry na ekranie), tabela §3 fazy 1–17 (12–16 z M-7 we właściwym miejscu, 17 dla M-8), §4–§5 mają aktualne liczby i akapit „Karty na ekranie” ze znanymi granicami, §5a ma wiersze wszystkich dziesięciu zakresów `on-screen-*`, §6 wzorzec gry, a §7 granice. Roadmapa ma S-60 `done`.

## What We're NOT Doing

- Bez zmian w kodzie, PRD i skryptach; bez nowych testów i bez nowych przebiegów Strykera.
- Bez dopisywania testów na luki znalezione w badaniu (porównanie samych kluczy `localStorage`, brak testu `PlayShell`, przepływy tylko na `chromium`, `connect-play/play.ts` bez własnego testu): opisujemy je jako znane granice w §5 i §7.
- Bez przepisywania historycznych liczb z wcześniejszych kamieni.
- Bez opisu wyglądu gry na ekranie ani wydruku: zostaje ręcznym sprawdzeniem (§7).
- Bez zmiany struktury §1–§7 i bez `/10x-test-plan`.
- Bez zamykania issue #621 i #625 oraz bez ingerencji w PR #654.

## Implementation Approach

Edytować dokument bezpośrednio, tą samą metodą co S-46 i S-51: każda liczba i nazwa ma źródło w kodzie, teście albo archiwum. Ryzyka numerować dalej (22–24) w układzie kolumn 1–21. Scenariusze nie cytują `plik:linia` ani nazw funkcji (zasada 3 z §1); ścieżki testów trafiają do Risk Response Guidance i §5, jak w M-7. Faza 3 czeka na merge #654 i na to, że S-71 jest `done` w roadmapie; faza 1 i 2 nie zależą od #654.

## Phase 1: §2 Mapa ryzyk i §3 Stopniowe wdrażanie

### Overview

Naprawić tabelę §2 i dopisać ryzyka oraz fazy M-8.

### Changes Required:

#### 1. Naprawa wierszy 12–16

**File**: `context/foundation/test-plan.md`

**Intent**: Przenieść pięć wierszy z tabeli §2 (`:50-54`: Kodowanie, Cienie, „Od najmniejszego”, „Labirynt liczbowy”, Filtr umiejętności) do tabeli §3 jako fazy 12–16, po fazie 11.

**Contract**: Wiersze mają już siedem kolumn §3 (`#`, Faza, Cel ochrony, Ryzyka, Typy testów, Status, Change folder); przy przenoszeniu dostają numery 12–16 w kolumnie `#`. Po zmianie tabela §2 ma numery 1–21 po jednym wierszu, a §3 numery 1–16.

#### 2. Ryzyka 22–24 (§2) i Risk Response Guidance

**File**: `context/foundation/test-plan.md`

**Intent**: Dopisać trzy ryzyka gry na ekranie, z tym samym układem kolumn co 1–21, a w Risk Response Guidance najtańszą warstwę testu i anty-wzorzec.

**Contract**: Trzy wiersze w tabeli ryzyk i trzy w Risk Response Guidance, każdy ze źródłem (US-43…US-52, FR-053…FR-063, Business Logic „Karty na ekranie”, roadmapa S-56…S-71):

- 22 dotyk i układ: pole, kratka albo paleta mniejsze niż cel stuknięcia, przewijanie planszy na telefonie w pionie i poziomie, tablecie i komputerze, zasłonięte przyciski, gest systemowy przy przeciąganiu (Od najmniejszego, Labirynt liczbowy), plansza krzyżówki poniżej progu przybliżenia; najtańsza warstwa: e2e układu na projektach Chromium (`phone-360`, `pixel-7`, `tablet-768`), WebKit ręcznie;
- 23 sprawdzenie i brak zapisu (reguły wspólne): ✓ aktywny przy niepełnej planszy, zła karta uznana za dobrą albo dobra za złą, po złym sprawdzeniu pokazana dobra odpowiedź, pochwała przed sprawdzeniem, wyjście bez pytania w trakcie gry, gra zapisuje cokolwiek w profilu albo `localStorage`; najtańsza warstwa: test jednostkowy reguł `play.ts` na kartach z silnika i ręcznych plus e2e „leaving” z porównaniem kluczy (granica: nazwy kluczy, nie wartości);
- 24 mechaniki wejścia: kreska łączy złą parę albo jedna kropka ma dwie kreski (Cienie, Zegar Połącz), droga labiryntu liczbowego nie ucina się przy cofnięciu albo wchodzi po skosie, postać w Kodowaniu idzie inaczej niż wynik sprawdzenia, klawiatura cyfr przyjmuje więcej niż trzy cyfry albo zostawia zero wiodące, przybliżenie planszy gubi pole; najtańsza warstwa: test jednostkowy reguł na ręcznych stanach plus Stryker `on-screen-*`.

#### 3. Faza M-8 (§3) i akapit o strażniku

**File**: `context/foundation/test-plan.md`

**Intent**: Dodać fazę 17 „Gra na ekranie (M-8, S-56…S-71)” ze statusem `implementing` (zmienia się na `complete` w fazie 3 tego planu) i foldery archiwalnych zmian; zaktualizować akapit pod mapą ryzyk, jeśli wymienia numery ryzyk.

**Contract**: Wiersz fazy 17 w układzie §3 (ryzyka 22–24, typy testów: jednostkowy na runnerze Node; Playwright przepływu i układu; Stryker), foldery z `context/archive/` (w tym `sudoku-on-screen`, `compare-on-screen`, `odd-one-out-on-screen`, `size-order-on-screen`, `sequences-on-screen`, `shadows-on-screen`, `clock-connect-on-screen`, `number-maze-on-screen`, `math-crossword-on-screen`, `stryker-m8-on-screen`, `stryker-m8-on-screen-2`; dokładne nazwy z `ls context/archive`) i `coding-on-screen` z `context/changes/`, jeśli jeszcze nie w archiwum. Ryzyka 22–24 opisują scenariusze zachowania, nie lokalizacje kodu.

### Success Criteria:

#### Automated Verification:

- Prettier przechodzi: `npx prettier --check context/foundation/test-plan.md`
- Numeracja: w tabeli §2 każdy numer 1–24 występuje raz i każdy wiersz ma pięć kolumn; w tabeli §3 każdy numer 1–17 występuje raz i każdy wiersz ma siedem kolumn (jednorazowy skrypt `node` albo `grep -c`, wynik w opisie commita)
- Risk Response Guidance ma po jednym wierszu dla ryzyk 1–24

#### Manual Verification:

- Ryzyka 22–24 mają źródło w PRD, roadmapie albo archiwum i nie cytują `plik:linia` ani nazw funkcji w scenariuszu (zasada 3 z §1)
- Przeniesione wiersze 12–16 w §3 zachowały treść z commitu `cbf61709`

**Implementation Note**: Po fazie i zielonych kontrolach automatycznych zatrzymaj się na potwierdzenie ręczne przed fazą 2.

---

## Phase 2: §4–§7 i frontmatter

### Overview

Zaktualizować liczby, sprawdzone fakty, tabelę Strykera, podręcznik i granice.

### Changes Required:

#### 1. Frontmatter, §4 i §5

**File**: `context/foundation/test-plan.md`

**Intent**: Podnieść `checked`; zaktualizować liczbę testów i listę plików e2e w §4 i §5 (liczba z ostatniego `npm test`); dopisać w §5 akapit „Karty na ekranie (ryzyka 22–24)” w stylu akapitów „Karty z M-6” i „Karty z M-7”.

**Contract**: Akapit opisuje, co pilnują: reguły `play.ts` każdej karty (trzynaście plików), `*-on-screen.spec.ts` (przepływ, projekt `chromium`), `*-on-screen-layout.spec.ts` (układ, wszystkie projekty Chromium, część tylko `phone-360`), tag „Interaktywna” i „Jak to działa” (`catalog.spec.ts`, `cards.test.ts`, `how-it-works.spec.ts`), okno „Gra trwa. Wyjść?” w każdym „leaving”. Znane granice (każda z jednego zdania, bez obietnicy naprawy): porównanie nazw kluczy `localStorage` zamiast wartości; brak testu `PlayShell`; `connect-play/play.ts` bez własnego testu, tylko `line-hit`; przepływy tylko na `chromium`, WebKit tylko ręcznie. Akapit nie twierdzi, że test istnieje, jeśli go w repozytorium nie ma.

#### 2. §5a Mutacje Strykera: S-59

**File**: `context/foundation/test-plan.md`

**Intent**: Dopisać wiersze tabeli dla sześciu zakresów S-59 (`on-screen-sudoku`, `on-screen-money`, `on-screen-odd-one-out`, `on-screen-size-order`, `on-screen-sequence`, `on-screen-shadows`) z wynikami z `context/archive/2026-12-07-stryker-m8-on-screen/reviews/stryker-results.md` i zaktualizować akapit S-71 tak, by odsyłał do S-59.

**Contract**: Kolumny istniejącej tabeli (zakres, ryzyko, mutanty, wynik przed, wynik po, ocalałe przed → po). Plik wyników S-59 nie podaje łącznej liczby mutantów; kolumna „Mutanty” dostaje sumę ubitych i ocalałych z tabeli w źródle albo „—”, z zasadą zapisaną w akapicie. Rozjazd w źródle (shadows: cztery ocalałe, trzy punkty uzasadnienia) wolno wspomnieć jednym zdaniem.

#### 3. §6 Podręcznik i §7 Poza budżetem

**File**: `context/foundation/test-plan.md`

**Intent**: Dodać w §6 wzorzec nazwany po zachowaniu („Gra na ekranie: reguły bez DOM, brak zapisu, sprawdzenie bez dobrej odpowiedzi”), a w §7 granice gry.

**Contract**: Nowe `###` w §6 po „Próg różnicy cieni”; w §7 punkty: wygląd gry na ekranie i animacji przejścia postaci zostaje ręcznym sprawdzeniem; test z dzieckiem jako dowód zrozumiałości (PRD Open Questions 23–25, 27, 28, 32) poza budżetem; Stryker na `PlayShell` i komponentach React poza zakresem.

### Success Criteria:

#### Automated Verification:

- Prettier przechodzi: `npx prettier --check context/foundation/test-plan.md`
- Liczba rodzajów kart w dokumencie zgadza się z `CARD_KINDS`: `node --experimental-strip-types -e 'import("./src/lib/cards.ts").then(m=>console.log(m.CARD_KINDS.length))'`
- Liczba testów w §4 i §5 zgadza się z ostatnim `npm test`: `npm test`
- Pliki testów wymienione w nowym akapicie §5 istnieją: `ls` na liście z akapitu

#### Manual Verification:

- Każda liczba w nowych wierszach Strykera zgadza się z `stryker-results.md` z S-59
- Żaden nowy akapit nie twierdzi, że test istnieje, jeśli go w repozytorium nie ma

**Implementation Note**: Po fazie i zielonych kontrolach automatycznych zatrzymaj się na potwierdzenie ręczne przed fazą 3.

---

## Phase 3: Kodowanie na ekranie, roadmapa i przegląd

### Overview

Po merge PR #654 dopisać wiersz `on-screen-coding`, zamknąć S-60 w roadmapie i sprawdzić dokument przeglądem. Faza nie zaczyna się, dopóki #654 nie jest `MERGED` i S-71 nie jest `done` w roadmapie.

### Changes Required:

#### 1. Wiersz `on-screen-coding` w §5a

**File**: `context/foundation/test-plan.md`

**Intent**: Dopisać wiersz zakresu `on-screen-coding` z liczbami z `context/changes/coding-on-screen/reviews/stryker-results.md` (albo z archiwum, jeśli zmiana jest już zarchiwizowana) i zastąpić zdanie „Kodowanie na ekranie (`on-screen-coding`) wejdzie po S-68” stanem faktycznym.

**Contract**: Ten sam układ kolumn co pozostałe wiersze `on-screen-*`. Liczby czytane z pliku wyników po merge, nie z opisu PR (opis PR podaje 85,39% → 89,09%, 486 mutantów, 53 ocalałe, 6 testów jako wartości do porównania). Faza 17 w §3 zmienia status na `complete`.

#### 2. Roadmapa

**File**: `context/foundation/roadmap.md`

**Intent**: S-60 `done` w „At a glance” i w ciele slice'a, wiersz w Backlog Handoff, `updated` we frontmatterze; wpis do „Done” i zamknięcie milestone'u M-8 robią osobne kroki (`/10x-archive`, `/10x-roadmap`).

**Contract**: Tylko pole `Status` slice'a S-60 i wiersz Backlog Handoff; nie ruszać statusu S-71, S-68 ani M-8.

#### 3. Przegląd

**File**: `context/foundation/test-plan.md`

**Intent**: Przegląd `/10x-impl-review` (reguła repozytorium przed PR-em fazy) sprawdzający liczby, numerację ryzyk i spójność z PRD i roadmapą.

**Contract**: Raport w `context/changes/test-plan-m8/reviews/impl-review.md`.

### Success Criteria:

#### Automated Verification:

- PR #654 jest zmergowany: `gh pr view 654 --json state`
- Prettier przechodzi: `npx prettier --check context/foundation/test-plan.md context/foundation/roadmap.md`
- `git diff --name-only origin/main` zawiera tylko pliki pod `context/`

#### Manual Verification:

- Liczby wiersza `on-screen-coding` zgadzają się z plikiem wyników Strykera
- Raport `/10x-impl-review` ma werdykt APPROVED

---

## Testing Strategy

Brak nowego kodu, więc brak nowych testów. Weryfikacja jest dokumentowa: Prettier, kontrola numeracji i kształtu tabel (której brakowało w M-7), zgodność liczb z `CARD_KINDS` i `npm test`, przegląd każdej liczby względem kodu i archiwum.

## References

- Research: `context/changes/test-plan-m8/research.md`
- Precedens: `context/archive/2026-11-28-test-plan-m7/plan.md`, `context/archive/2026-11-17-test-plan-m6/plan.md`
- Wyniki Strykera: `context/archive/2026-12-07-stryker-m8-on-screen/reviews/stryker-results.md`, `context/archive/2026-12-15-stryker-m8-on-screen-2/reviews/stryker-results.md`
- Roadmapa: `context/foundation/roadmap.md` (S-60, M-8)

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: §2 Mapa ryzyk i §3 Stopniowe wdrażanie

#### Automated

- [x] 1.1 Prettier przechodzi: `npx prettier --check context/foundation/test-plan.md` — f3c10e07
- [x] 1.2 Numeracja i kształt tabel: §2 numery 1–24 po jednym wierszu z pięcioma kolumnami, §3 numery 1–17 z siedmioma kolumnami — f3c10e07
- [x] 1.3 Risk Response Guidance ma po jednym wierszu dla ryzyk 1–24 — f3c10e07

#### Manual

- [x] 1.4 Ryzyka 22–24 mają źródło w PRD, roadmapie albo archiwum i nie cytują `plik:linia` ani nazw funkcji w scenariuszu — f3c10e07
- [x] 1.5 Przeniesione wiersze 12–16 w §3 zachowały treść z commitu `cbf61709` — f3c10e07

### Phase 2: §4–§7 i frontmatter

#### Automated

- [x] 2.1 Prettier przechodzi: `npx prettier --check context/foundation/test-plan.md` — f3c10e07
- [x] 2.2 Liczba rodzajów kart w dokumencie zgadza się z `CARD_KINDS` — f3c10e07
- [x] 2.3 Liczba testów w §4 i §5 zgadza się z ostatnim `npm test` — f3c10e07
- [x] 2.4 Pliki testów wymienione w nowym akapicie §5 istnieją — f3c10e07

#### Manual

- [x] 2.5 Każda liczba w nowych wierszach Strykera zgadza się z `stryker-results.md` z S-59
- [x] 2.6 Żaden nowy akapit nie twierdzi, że test istnieje, jeśli go w repozytorium nie ma

### Phase 3: Kodowanie na ekranie, roadmapa i przegląd

#### Automated

- [x] 3.1 PR #654 jest zmergowany: `gh pr view 654 --json state` — db96a771
- [x] 3.2 Prettier przechodzi: `npx prettier --check context/foundation/test-plan.md context/foundation/roadmap.md` — db96a771
- [x] 3.3 `git diff --name-only origin/main` zawiera tylko pliki pod `context/` — db96a771

#### Manual

- [x] 3.4 Liczby wiersza `on-screen-coding` zgadzają się z plikiem wyników Strykera — db96a771
- [x] 3.5 Raport `/10x-impl-review` ma werdykt APPROVED — db96a771
