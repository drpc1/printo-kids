# „Policz” na ekranie: plan wdrożenia

## Overview

Karta „Policz” dostaje widok gry. Dziecko liczy obrazki, odhacza je stuknięciem, stawia kropki, wybiera jedną z trzech liczb albo wpisuje liczbę klawiaturą cyfr i sprawdza ✓ (S-80, GitHub 791, US-56, FR-069).

Układ przyjęła użytkowniczka 2026-12-28 na makiecie `makieta.html`, razem z odhaczaniem i wszystkimi czterema poziomami. Tego samego dnia przyjęła podział na trzy fazy.

## Current State Analysis

- Karta do druku jest na `main`: `CountCard` z liczbą, miejscami obrazków i trzema liczbami w każdym rzędzie (`src/lib/count/card.ts:14-30`). `choices` są zawsze na poziomach z rzędami, niezależnie od „Odpowiedzi”, więc gra nie potrzebuje niczego nowego z generatora.
- Strona `src/components/CountGenerator.tsx` nie przekazuje `onPlay` do `CardPage`, więc przycisku „Rozwiąż na ekranie” nie ma.
- Gotowe do użycia: `PlayShell`, `RoundButton`, `DigitKeypad` z klawiszem „dalej”, `src/lib/play/digit-entry.ts`, `instructionSpeech`, `IconPicture` i `iconSquare` (rysunek obrazka z miejsca na karcie).
- Najbliższy wzór to „Zegar” w trybie Odczytaj: pasek zadań, jedno duże zadanie, strzałki, klawiatura (`src/lib/clock/read-play.ts`, `src/components/ClockReadPlay.tsx`).

## Desired End State

Na `/count` przycisk „Rozwiąż na ekranie” działa na każdym poziomie i przy każdej „Odpowiedzi”. Widok gry spełnia US-56 punkt po punkcie i wygląda jak makieta. Po dobrym rozwiązaniu jest pochwała i „Nowa karta” z tymi samymi ustawieniami. Druk, pasek i profil działają jak przed zmianą, a gra niczego nie zapisuje.

Sprawdzają to testy jednostkowe reguł, testy e2e przepływu i układu na czterech projektach CI oraz próba na telefonie.

### Key Discoveries:

- „Odpowiedź” i kolory nie należą do `contentKey` karty (`src/lib/count/engine.ts`), więc widok gry musi dostać je osobno, a nie z karty.
- Na Poziomach 3–4 zapamiętana „Odpowiedź” może być „kropki”, ale dziecko zawsze wpisuje liczbę (US-55). Tryb gry wynika więc z poziomu i „Odpowiedzi” razem.
- `screen-instructions.test.ts` wymienia zdania głośnika w każdym języku, a `cards.test.ts:265-296` listę kart na ekranie i nazwę przycisku w opisie karty. Oba testy trzeba uzupełnić, inaczej będą czerwone.
- Test kompletności słowników obejmuje każdy język z rejestru. Francuski powstaje równolegle na innej gałęzi; tak samo rozjechały się „Policz” i portugalski (naprawa w PR 789).

## What We're NOT Doing

- Zmian w generatorze, układzie kartki, druku i poziomach. Obrazki Poziomu 4 zostają małe na telefonie.
- Kategorii, „Pokaż rozwiązanie”, podpowiedzi, licznika odhaczonych obrazków ani wskazania „za dużo / za mało”.
- Gestów przesuwania między rzędami i przeciągania kropek.
- Automatycznego przejścia do następnego rzędu po odpowiedzi.
- Zapisu gry i podsumowania dla rodzica (S-58).
- Nagrań głośnika (S-77); nowe zdania trafiają tylko na listę do nagrania.
- Wydruku próbnego 1:1 z S-79; czeka na drukarkę i nie blokuje tej zmiany.

## Implementation Approach

Reguły gry to czyste funkcje w `src/lib/count/play.ts`, bez Reacta, jak w pozostałych kartach. Widok trzyma stan i zamienia stuknięcia na te funkcje. Jeden stan obsługuje trzy sposoby odpowiedzi, bo pasek, strzałki, ✓, ramki i odhaczanie są wspólne, a różni się tylko odpowiedź.

Każda faza to osobny PR do `main`, z `/10x-impl-review` przed PR.

## Critical Implementation Details

- **Miejsca kropek:** kropka ma współrzędne w jednostkach pola z `level.dots`, a pole jest rysowane w stałych proporcjach. Gdyby zapisywać ułamki szerokości i wysokości ekranu, po obrocie telefonu kropki mogłyby na siebie nachodzić.
- **Stuknięcie obok kropki:** zdejmuje ją tylko stuknięcie w samą kropkę, z małym zapasem na palec (`COUNT_DOT.reach`). Stuknięcie tuż obok stawia nową, w najbliższym wolnym miejscu, tak że kropki się nie stykają. Pierwotny jeden próg zdejmowałby kropkę dziecku, które stawia je gęsto (zmiana w fazie 1).
- **Pole stuknięcia obrazka:** obejmuje obrazek z połową odstępu poziomu z każdej strony. Większe nachodziłoby na sąsiada.

## Phase 1: Reguły gry

### Overview

Zasady US-56 są w kodzie i w testach. Na stronie nic się nie zmienia. Do tego PR wchodzą też zapisy w PRD, indeksie, glosariuszu i roadmapie oraz makieta.

### Changes Required:

#### 1. Reguły gry

**File**: `src/lib/count/play.ts`

**Intent**: Stan gry i wszystkie przejścia: odpowiedź w trzech sposobach, przechodzenie między rzędami albo rodzajami, odhaczanie i sprawdzenie. Odpowiedzią karty jest `count` każdej grupy.

**Contract**: `startPlay(card, answerMode)` zwraca `CountPlayState`: sposób odpowiedzi (na Poziomach 3–4 zawsze „wpisz”), `answers` po jednej na grupę, bieżąca grupa, `marks` (odhaczone obrazki), `replace`, `dirty`, `solved`, `wrong`. Eksporty: `tapGroup`, `canTurn`/`turnGroup`, `tapDots`, `chooseNumber`, `acceptsDigit`/`typeDigit`, `canErase`/`eraseDigit`, `goOn`, `toggleMark`, `pressKey`, `canCheck`, `checkPlay`, `playInProgress`. Niezmienniki:

- po sprawdzeniu ✓ czeka na zmianę odpowiedzi; odhaczenie nią nie jest, a zmiana odpowiedzi zdejmuje ramkę tylko tej grupy;
- złe sprawdzenie pokazuje pierwszą złą grupę; po powrocie do wpisanej liczby pierwsza cyfra ją zastępuje;
- „0” nie wchodzi do pustego pola, a liczba ma najwyżej dwie cyfry, na każdym poziomie tak samo;
- `goOn` idzie do następnej grupy bez odpowiedzi albo złej, od początku, gdy dalej takiej nie ma; gdy nie ma żadnej, zostaje;
- samo odhaczanie liczy się jako gra w toku (`playInProgress`), żeby wyjście pytało „Gra trwa. Wyjść?”;
- po rozwiązaniu nic już się nie zmienia.

#### 2. Testy reguł

**File**: `src/lib/count/play.test.ts`, `package.json` (skrypt `test`)

**Intent**: Sprawdzić każdy niezmiennik i każdy sposób odpowiedzi na prawdziwych kartach z generatora.

**Contract**: Testy obejmują cztery poziomy i trzy „Odpowiedzi”, próg stawiania i zdejmowania kropki, dopisanie pliku do listy w skrypcie `test`.

#### 3. Dokumenty

**File**: `context/foundation/prd.md`, `context/foundation/prd-index.md`, `context/foundation/roadmap.md`, `context/domain/glossary/karty-na-ekranie.md`, `context/changes/count-on-screen/`

**Intent**: Zapisy powstały razem z planem. W tej fazie nazwy w kodzie w glosariuszu mają się zgadzać z `play.ts`.

**Contract**: US-56, FR-069, tabele „Karty na ekranie”, trzy nowe terminy glosariusza, S-80.

### Success Criteria:

#### Automated Verification:

- Testy są zielone, w tym reguły gry: `npm test`
- Lint, zależności i typy są zielone: `npm run lint`, `npm run depcruise`, `npx astro check`

#### Manual Verification:

- Reguły w `play.ts` zgadzają się z US-56 punkt po punkcie
- `/10x-impl-review` fazy 1 jest zapisany w `reviews/`, a trafne uwagi poprawione przed PR

**Implementation Note**: Po zielonych testach zatrzymaj się na potwierdzenie przed następną fazą.

---

## Phase 2: Widok gry

### Overview

Dziecko gra na `/count` w układzie z makiety, w każdym języku z rejestru.

### Changes Required:

#### 1. Plansza i widok

**File**: `src/components/CountPlayBoard.tsx`, `src/components/CountPlay.tsx`

**Intent**: Plansza rysuje pole z obrazkami, pasek, odpowiedź i pole na kropki. Widok trzyma stan, układ w pionie i w poziomie, klawiaturę cyfr i ✓ w `PlayShell`.

**Contract**: `CountPlay` przyjmuje `card`, `answerMode`, `colors`, `characterSrc`, `onNewCard`, `onClose`, jak `ClockReadPlay`. Obrazki rysuje `IconPicture` z `iconSquare`. Obrazek jest przyciskiem z `aria-pressed`, ale nie jest osobnym przystankiem klawisza Tab, bo na Poziomie 4 jest ich ponad 40. Zła odpowiedź i jej miejsce w pasku mają ramkę w kolorze `destructive`. Na niskim telefonie w pionie na Poziomach 3–4 ✓ stoi obok pól odpowiedzi, jak w makiecie. Kolory tylko z tokenów `global.css`.

#### 2. Strona karty

**File**: `src/components/CountGenerator.tsx`

**Intent**: Przycisk „Rozwiąż na ekranie” i otwieranie widoku gry na pokazanej karcie.

**Contract**: `onPlay` i `playDisabled` w `CardPage` jak w `ClockGenerator.tsx:145-152`; „Nowa karta” to `handleGenerate`.

#### 3. Głośnik

**File**: `src/lib/count/levels.ts`, `src/lib/play/screen-instructions.test.ts`

**Intent**: „Narysuj kropki” i „Zakreśl liczbę” mają własne zdania ekranowe, a „Wpisz liczbę” i Poziomy 3–4 czytają zdanie z kartki.

**Contract**: `CountAnswerModeInfo` dostaje `screenInstructionKey`; dla „Wpisz liczbę” to ten sam klucz co `instructionKey`. Wybór zdania z poziomem to jedna funkcja, której używa widok i test. Test dostaje cztery wpisy ze zdaniami w każdym języku.

#### 4. Teksty

**File**: `src/i18n/messages/<język>/play.ts`, `src/i18n/messages/<język>/pages.ts`

**Intent**: Zdania głośnika, nazwy dostępne przycisków i zdanie o ekranie w opisie karty, w każdym języku z rejestru w dniu tej fazy.

**Contract**: Klucze `speech.policz.kropki.instruction`, `speech.policz.zakresl.instruction` i `play.count.*`; `card.policz.description` wymienia nazwę przycisku z `play.open`. Propozycje zdań:

| Język | „Narysuj kropki”                                    | „Zakreśl liczbę”                               |
| ----- | --------------------------------------------------- | ---------------------------------------------- |
| pl    | Policz obrazki. Postaw tyle samo kropek.            | Policz obrazki. Wybierz, ile ich jest.         |
| en    | Count the pictures. Put in the same number of dots. | Count the pictures. Choose how many there are. |
| de    | Zähle die Bilder. Setze genauso viele Punkte.       | Zähle die Bilder. Wähle die richtige Zahl.     |
| es    | Cuenta los dibujos. Pon el mismo número de puntos.  | Cuenta los dibujos. Elige cuántos hay.         |
| pt    | Conta as imagens. Põe o mesmo número de pontos.     | Conta as imagens. Escolhe o número certo.      |

Jeśli francuski jest już w rejestrze, dostaje te same klucze. Jeśli nie, dopisz je do otwartych punktów `context/changes/french-version/`.

#### 5. Tag i lista kart

**File**: `src/lib/cards.ts`, `src/lib/cards.test.ts`, `tests/e2e/catalog.spec.ts`

**Intent**: „Policz” ma tag „Interaktywna” i jest na liście kart na ekranie.

**Contract**: `onScreen: true` przy `policz`; listy w obu testach uzupełnione.

#### 6. Testy e2e

**File**: `tests/e2e/count-on-screen.spec.ts`, `tests/e2e/count-on-screen-layout.spec.ts`, `tests/e2e/play-speaker.spec.ts`, `tests/e2e/phone-layout.spec.ts`

**Intent**: Przepływ każdego sposobu odpowiedzi od otwarcia do pochwały, złe sprawdzenie i układ na telefonie.

**Contract**: Przepływ: kropki (postawienie, zdjęcie, zła liczba, poprawka), wybór liczby, wpisanie na Poziomie 2 i 4, odhaczanie bez wpływu na ✓, zgodność obrazków i kolorów z kartą, brak zapisu w `localStorage`. Układ: nic nie wychodzi poza ekran i nic na siebie nie nachodzi na 360×640, 360×780, 740×360 i 768×1024, a przyciski odpowiedzi mają co najmniej 52 px. W makiecie trzy liczby na telefonie w poziomie miały 51 px, więc układ trzeba tam poszerzyć. Strona „Policz” na telefonie z trzecim przyciskiem nie zasłania karty.

### Success Criteria:

#### Automated Verification:

- Testy są zielone, w tym kompletność słowników: `npm test`
- Lint, zależności, typy i build są zielone: `npm run lint`, `npm run depcruise`, `npx astro check`, `npm run build`
- E2E gry są zielone na czterech projektach Chromium z wolnym `E2E_PORT`: `npx playwright test count-on-screen`
- Regresja jest zielona: `npx playwright test count play-speaker catalog how-it-works phone-layout translated-phone language english`

#### Manual Verification:

- Widok na telefonie w pionie i w poziomie oraz na komputerze wygląda jak przyjęta makieta
- Głośnik czyta właściwe zdanie przy każdej „Odpowiedzi” i na Poziomach 3–4
- Teksty angielskie są zaakceptowane; pozostałe języki sprawdzone wzrokowo
- `/10x-impl-review` fazy 2 jest zapisany w `reviews/`, a trafne uwagi poprawione przed PR

**Implementation Note**: Po zielonych testach zatrzymaj się na potwierdzenie przed następną fazą.

---

## Phase 3: Mutacje i próba

### Overview

Reguły gry są sprawdzone mutacjami, a gra na prawdziwym telefonie i z dzieckiem.

### Changes Required:

#### 1. Zakres mutacji

**File**: `stryker/on-screen-count.config.json`, `package.json`, `context/changes/count-on-screen/reviews/stryker-results.md`

**Intent**: Wąski zakres na `src/lib/count/play.ts`. Ocalałe mutanty przejrzane pojedynczo; nowy test tylko dla błędu, który zobaczy dziecko albo rodzic.

**Contract**: Skrypt `mutate:on-screen-count` jak `mutate:on-screen-clock`; zakres i wynik dopisane do `context/foundation/test-plan.md` §5a i do listy w `AGENTS.md`.

#### 2. Próba

**File**: `context/changes/count-on-screen/change.md`, `context/foundation/prd.md` (Open Questions 33)

**Intent**: Zapisać, czy Poziom 4 da się policzyć i odhaczyć palcem na telefonie, czy dziecko liczy, czy zgaduje, i co z tego wynika.

**Contract**: Część pytania 33 o ekranie zamknięta albo opisana; część o wydruku zostaje przy S-79.

### Success Criteria:

#### Automated Verification:

- Mutacje się kończą, a wynik jest w `reviews/stryker-results.md`: `npm run mutate:on-screen-count`
- Testy i lint są zielone: `npm test`, `npm run lint`

#### Manual Verification:

- Safari na iPhonie i Chrome na Androidzie: gra działa w pionie i w poziomie bez przewijania
- Dziecko rozwiązało na stagingu kartę na swoim poziomie, a wnioski są w `change.md`
- `/10x-impl-review` fazy 3 jest zapisany w `reviews/`, a trafne uwagi poprawione przed PR

---

## Testing Strategy

### Unit Tests:

- Każdy sposób odpowiedzi od pustej karty do rozwiązania, na kartach z generatora.
- Kropka tuż przed progiem i tuż za nim; kropka przy brzegu pola.
- Złe sprawdzenie: pierwsza zła grupa, ✓ czeka na zmianę, ramka znika tylko tam, gdzie zmieniono odpowiedź.
- Zapamiętane „kropki” na Poziomie 3 i 4 dają wpisywanie liczby.

### Integration Tests:

- E2E przepływu i układu z fazy 2 oraz regresja kart i katalogu.

### Manual Testing Steps:

1. Poziom 1, „Narysuj kropki”: policz rząd, postaw kropki, zdejmij jedną, sprawdź, popraw.
2. Poziom 2, „Zakreśl liczbę”: odhacz obrazki, wybierz liczbę, przejdź strzałką dalej.
3. Poziom 4 na telefonie: policz jeden rodzaj z odhaczaniem, wpisz liczbę, przejdź klawiszem „dalej”.
4. Obróć telefon w trakcie gry: odpowiedzi, kropki i odhaczenia zostają.
5. Wyjdź w trakcie: pojawia się „Gra trwa. Wyjść?”.

## Performance Considerations

Poziom 4 rysuje do ok. 55 obrazków. Stuknięcie ma odpowiadać bez widocznego opóźnienia, jak na planszy sudoku.

## Migration Notes

Brak. Ustawienia karty i zapisane profile się nie zmieniają.

## References

- Makieta: `context/changes/count-on-screen/makieta.html`, zrzuty w `zrzuty/`
- PRD: US-56, FR-069, Business Logic „Karty na ekranie” i „Karta „Policz””
- Wzór: `context/archive/2026-12-26-clock-read-on-screen/plan.md`, `src/lib/clock/read-play.ts`, `src/components/ClockReadPlay.tsx`
- Karta do druku: `context/changes/count-card/plan.md`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Reguły gry

#### Automated

- [x] 1.1 Testy są zielone, w tym reguły gry: `npm test` — e532a868
- [x] 1.2 Lint, zależności i typy są zielone: `npm run lint`, `npm run depcruise`, `npx astro check` — e532a868

#### Manual

- [x] 1.3 Reguły w `play.ts` zgadzają się z US-56 punkt po punkcie
- [x] 1.4 `/10x-impl-review` fazy 1 jest zapisany w `reviews/`, a trafne uwagi poprawione przed PR — e532a868

### Phase 2: Widok gry

#### Automated

- [x] 2.1 Testy są zielone, w tym kompletność słowników: `npm test` — 17eca354
- [x] 2.2 Lint, zależności, typy i build są zielone: `npm run lint`, `npm run depcruise`, `npx astro check`, `npm run build` — 17eca354
- [x] 2.3 E2E gry są zielone na czterech projektach Chromium z wolnym `E2E_PORT`: `npx playwright test count-on-screen` — 17eca354
- [x] 2.4 Regresja jest zielona: `npx playwright test count play-speaker catalog how-it-works phone-layout translated-phone language english` — 17eca354

#### Manual

- [x] 2.5 Widok na telefonie w pionie i w poziomie oraz na komputerze wygląda jak przyjęta makieta
- [x] 2.6 Głośnik czyta właściwe zdanie przy każdej „Odpowiedzi” i na Poziomach 3–4
- [x] 2.7 Teksty angielskie są zaakceptowane; pozostałe języki sprawdzone wzrokowo
- [x] 2.8 `/10x-impl-review` fazy 2 jest zapisany w `reviews/`, a trafne uwagi poprawione przed PR — 17eca354

### Phase 3: Mutacje i próba

#### Automated

- [x] 3.1 Mutacje się kończą, a wynik jest w `reviews/stryker-results.md`: `npm run mutate:on-screen-count` — ce8ecee3
- [x] 3.2 Testy i lint są zielone: `npm test`, `npm run lint` — ce8ecee3

#### Manual

- [ ] 3.3 Safari na iPhonie i Chrome na Androidzie: gra działa w pionie i w poziomie bez przewijania
- [x] 3.4 Dziecko rozwiązało na stagingu kartę na swoim poziomie, a wnioski są w `change.md`
- [x] 3.5 `/10x-impl-review` fazy 3 jest zapisany w `reviews/`, a trafne uwagi poprawione przed PR — ce8ecee3
