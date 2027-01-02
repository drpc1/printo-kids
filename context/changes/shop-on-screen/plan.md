# „Sklepik” na ekranie: plan wdrożenia

## Overview

Karta „Sklepik” dostaje widok gry. Dziecko łączy dwoma stuknięciami towar z ceną z kupką pieniędzy, która jest dokładnie tyle warta, i sprawdza ✓ (proponowane numery: S-84, US-62, FR-075).

Użytkowniczka obejrzała makietę 2026-12-31 i wybrała metkę pod towarem, towary zawsze w kolorze, wszystkie cztery poziomy, bordowe złe kreski i dwie fazy. 2027-01-01 doprecyzowała: „telefon w pionie metka pod towarem, telefon w poziomie metka powinna być obok”.

## Current State Analysis

- Karta do druku jest na `main`. `answerOf(card)` w `src/lib/shop/card.ts` podaje dla każdego towaru rząd jego kupki, czyli dokładnie to, czego potrzebuje gra z kreską.
- Wspólne zasady kreski są w `src/lib/connect-play/play.ts` (`createConnectPlay`), a trafianie gumką w kreskę w `line-hit.ts`. Zegar owija je w ok. 50 liniach (`src/lib/clock/play.ts`).
- Wzory widoku: `ClockPlay.tsx`, `ShadowsPlayBoard.tsx`, `PlayShell.tsx`. `MoneyPile` rysuje już kupki i w druku, i w grze „Kto ma więcej”.
- `ShopGenerator.tsx` nie przekazuje `onPlay` do `CardPage`, więc przycisku „Rozwiąż na ekranie” nie ma.

## Desired End State

Na `/shop` przycisk „Rozwiąż na ekranie” działa na każdym poziomie i w każdej walucie. Gra spełnia US-62 z [zapisy.md](zapisy.md) punkt po punkcie i wygląda jak wybrany wariant makiety. Druk, pasek i profil działają jak przed zmianą, a gra niczego nie zapisuje.

Sprawdzają to testy jednostkowe, e2e na czterech projektach Chromium i próba na telefonie z dzieckiem.

### Key Discoveries:

- **Kupka mieści się dzięki trzem banknotom w rzędzie.** Przy wnętrzu ramki 58 jednostek pieniędzy każda kupka z 250 kart na poziom i walutę ma najwyżej 23,5 jednostki wysokości. Przy 38 i 48 jednostkach sięga 34. Na Poziomie 1 wystarcza 38, więc monety mogą być większe.
- **Wyniki makiety na 360 × 640:** pole stuknięcia co najmniej 88 × 78 px, moneta ok. 34 px na Poziomie 1 i 22–25 px na Poziomie 4. Na telefonie w poziomie pole ma 77 × 69 px, a moneta 19 px. Nic się nie przewija.
- **Kolory nie należą do karty.** `contentKey` w `src/lib/shop/engine.ts` ma tylko walutę i poziom, więc widok dostaje `colors` osobno.
- **Szare rysunki w druku (PR 836) nie zmieniają gry**, bo towary w grze są zawsze kolorowe. PR zmienia jednak `ShopGenerator.tsx`, `pictures.ts` i PRD, czyli pliki tej zmiany.
- **Głośnik czyta zdanie z kartki** (`sheet.sklepik.instruction`), bo dziecko robi to samo co na papierze. Jest już w sześciu językach.

## What We're NOT Doing

- Zmian w druku, generatorze, poziomach, cenach i układzie kartki ani w `context/changes/shop-card/`.
- Przeciągania palcem, kupki bez pary, reszty, groszy i „ułóż tę kwotę”.
- Podpowiedzi, sumy kupki, licznika i pokazania dobrej pary.
- Przybliżania planszy. Jeśli próba pokaże, że monety są za małe, faza 2 zmienia rozmiary, a przybliżanie byłoby osobną decyzją.
- Zapisu gry i podsumowania dla rodzica (S-58) oraz nagrań głośnika (S-77).
- Wspólnego komponentu planszy dla trzech gier z kreską. „Zegar” i „Cienie” zostają bez zmian.

## Implementation Approach

`src/lib/shop/play.ts` owija wspólne zasady kreski. Wymiary planszy są osobnym czystym modułem, żeby test sprawdził, że każda kupka mieści się w ramce, bez uruchamiania przeglądarki. Widok jest wzorowany na „Zegarze”.

| Faza               | Model                                                 | Rozumowanie | Dlaczego wystarczy                                                                                        |
| ------------------ | ----------------------------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------- |
| 1. Gra             | `claude-sonnet-5-6`                                   | średnie     | Zasady kreski i widok gry mają gotowe wzory, wymiary są w tym planie, a pomyłki łapią testy i e2e.        |
| 2. Próba i mutacje | `claude-sonnet-5-6`                                   | średnie     | Konfiguracja Stryker jest kopią istniejącej, a wynik próby ocenia użytkowniczka.                          |
| Przegląd faz 1 i 2 | `claude-opus-5-6`, `/10x-impl-review` przed każdym PR | średnie     | Świeże spojrzenie mocniejszego modelu na zgodność z US-62 i na testy, które przechodzą mimo zepsutej gry. |

## Critical Implementation Details

- **Kolejność:** faza 1 rusza z gałęzi uciętej od `claude/shop-on-screen-b1ceb1` z dołączonym najnowszym `main`, na którym jest już PR 836. Folder planu trafia na `main` w PR fazy 1.
- **Wymiary planszy** (jednostka to ok. 1 px na telefonie 360 px; startowe, z `makieta.tsx`, wariant „pod”):

| Wartość                           | Poziomy 1–2      | Poziomy 3–4 |
| --------------------------------- | ---------------- | ----------- |
| Szerokość planszy bez marginesu 3 | 342              | 342         |
| Wysokość rzędu                    | 96               | 78          |
| Pole obrazka                      | 64               | 46          |
| Metka pod obrazkiem               | 56 × 25          | 56 × 25     |
| Wnętrze ramki w jednostkach kupki | 38 (P1), 58 (P2) | 58          |
| Ramka z kupką, najwyżej           | 160 × 90         | 160 × 72    |

Tabela opisuje pion. W poziomie (wariant `play-wide` z `PlayShell`, czyli też tablet obrócony i komputer) metka stoi obok towaru:

| Wartość                           | Poziomy 1–2 | Poziomy 3–4 |
| --------------------------------- | ----------- | ----------- |
| Szerokość planszy bez marginesu 3 | 415         | 415         |
| Wysokość rzędu                    | 96          | 78          |
| Pole obrazka, od x = 0            | 72          | 70          |
| Metka obok, na środku rzędu       | 58 × 28     | 58 × 28     |

Metka stoi 4 za obrazkiem, kropka 12 za metką. Ramka z kupką i skala pieniędzy są jak w pionie. `boardAspect` zależy od układu, a obrót w trakcie gry zostawia kreski.

Skala pieniędzy to największa, przy której ramka mieści się w tym limicie. Jest jedna na poziom, więc wielkość monet nie podpowiada kupki. Kreska ma grubość 7, a zasięg gumki 22.

## Phase 1: Gra

### Overview

Dziecko gra na `/shop` w układzie z makiety, na każdym poziomie, w każdej walucie i w każdym języku z rejestru.

### Changes Required:

#### 1. Zasady gry

**File**: `src/lib/shop/play.ts`, `src/lib/shop/play.test.ts`, `package.json` (skrypt `test`)

**Intent**: Nazwać strony kreski dla tej karty i podać zasadom odpowiedź karty, jak w `clock/play.ts`.

**Contract**: `createConnectPlay<ShopSide>` ze stronami `good` i `pile`; eksporty jak w `clock/play.ts` (`startPlay`, `tapDot`, `tapEraser`, `canErase`, `pressKey`, `canCheck`, `checkPlay`, `playInProgress`, `linkedGood`). Odpowiedź pochodzi z `answerOf(card)`. Testy na kartach z generatora, na czterech poziomach: dobre pary rozwiązują kartę; zamiana dwóch kresek zaznacza dokładnie te dwa towary; kreski prosto w poprzek nigdy nie rozwiązują karty; użycie `pileOrder` zamiast `answerOf` robi test czerwonym (karta z pięcioma parami, na której te listy się różnią).

#### 2. Wymiary planszy

**File**: `src/lib/shop/play-board.ts`, `src/lib/shop/play-board.test.ts`, `package.json` (skrypt `test`)

**Intent**: Trzymać wymiary z tabeli wyżej i policzyć z nich pola, kropki, ramkę i skalę pieniędzy.

**Contract**: `shopPlayBoard(level)` zwraca wymiary jednego rzędu, pozycje kropek, ramkę, skalę i proporcje planszy dla `boardAspect`. Test układa kupki z wielu kart na każdym poziomie i w każdej walucie funkcją `layoutPile` i sprawdza, że mieszczą się w ramce, a części rzędu na siebie nie nachodzą. Zwężenie wnętrza ramki z 58 do 48 ma zrobić test czerwonym.

#### 3. Plansza i widok

**File**: `src/components/ShopPlayBoard.tsx`, `src/components/ShopPlay.tsx`

**Intent**: Narysować kartę, kreski i pola stuknięcia i trzymać stan gry w `PlayShell`.

**Contract**: `ShopPlay` przyjmuje `card`, `colors`, `characterSrc`, `onNewCard`, `onClose`. Towar rysuje `PictureInField` zawsze w kolorze, kupkę `MoneyPile` z `colors`, a cenę `writeMoneyValues`. Atrybuty dla e2e jak w „Zegarze”: `data-shop-play`, `data-dot`, `data-link`, `data-answer`, `data-line`, `data-wrong`. Obrazki rysują się raz na kartę. Kolory tylko z tokenów `global.css`, klasy przez `cn()`.

#### 4. Strona karty

**File**: `src/components/ShopGenerator.tsx`

**Intent**: Przycisk „Rozwiąż na ekranie” i widok gry na pokazanej karcie.

**Contract**: `onPlay` i `playDisabled` jak w `ShadowsGenerator.tsx:122-125`; „Nowa karta” to `handleGenerate`.

#### 5. Teksty i głośnik

**File**: `src/i18n/messages/<język>/play.ts`, `src/i18n/messages/<język>/pages.ts`, `src/lib/play/screen-instructions.test.ts`

**Intent**: Nazwy dostępne pól stuknięcia i zdanie o ekranie w opisie karty, w sześciu językach. Głośnik czyta zdanie z kartki.

**Contract**: Nowe klucze `play.good` i `play.pile` z numerem; `card.sklepik.description` zawiera nazwę przycisku z `play.open`. Wpis „Sklepik” w teście zdań głośnika z `screen: false` i zdaniami w sześciu językach.

| Język | `play.good`       | `play.pile`                |
| ----- | ----------------- | -------------------------- |
| pl    | Towar {number}    | Kupka pieniędzy {number}   |
| en    | Item {number}     | Pile of money {number}     |
| de    | Ware {number}     | Geldhaufen {number}        |
| es    | Artículo {number} | Montón de dinero {number}  |
| pt    | Artigo {number}   | Monte de dinheiro {number} |
| fr    | Article {number}  | Tas d’argent {number}      |

Zdanie w opisie po polsku: „Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko stuka wtedy towar, potem kupkę, a między nimi pojawia się kreska; sprawdza kartę przyciskiem ✓, a za dobre rozwiązanie chwali je postać.” Pozostałe języki biorą brzmienie z opisu „Cieni”.

#### 6. Tag „Interaktywna”

**File**: `src/lib/cards.ts`, `src/lib/cards.test.ts`, `tests/e2e/catalog.spec.ts`, `tests/e2e/how-it-works.spec.ts`

**Intent**: „Sklepik” ma tag i stoi na listach kart na ekranie.

**Contract**: `onScreen: true` przy `sklepik`. Listy i liczniki w trzech testach dostają „Sklepik” na miejscu z kolejności alfabetycznej, między „Sekwencjami” a „Sudoku”. Testy najpierw mają być czerwone po samym dodaniu `onScreen`.

#### 7. Testy e2e

**File**: `tests/e2e/shop-on-screen.spec.ts`, `tests/e2e/shop-on-screen-layout.spec.ts`, `tests/e2e/play-speaker.spec.ts`, `tests/e2e/phone-layout.spec.ts`

**Intent**: Sprawdzić grę od przycisku do pochwały, układ na telefonie i głośnik.

**Contract**:

- **Przepływ:** gra ma te same towary, ceny i kupki co kartka. Pary do dobrego rozwiązania test liczy sam z cen i wartości kupek, a nie z `data-answer`, żeby zła odpowiedź w kodzie zrobiła go czerwonym. Dalej: złe kreski bordowe i ✓ czeka na zmianę, gumka, pochwała, „Nowa karta” z tym samym poziomem i walutą, „Gra trwa. Wyjść?”, brak zmian w `localStorage`.
- **Wygląd:** przy wyłączonych kolorach towary są kolorowe, a pieniądze to kontur; po włączeniu pieniądze to obrazki.
- **Układ:** wzór to `clock-on-screen-layout.spec.ts`, cztery poziomy, na 360 × 640, 640 × 360 i na czterech projektach CI. Pole stuknięcia ma co najmniej 56 px, nic się nie przewija ani na siebie nie nachodzi. Napis ceny mieści się w metce także w dolarach po angielsku i w złotych na Poziomie 4.

#### 8. Dokumenty

**File**: `context/foundation/prd.md`, `context/foundation/prd-index.md`, `context/foundation/roadmap.md`, `context/domain/glossary/karty-na-ekranie.md`

**Intent**: Wpisać zasady gry i zdjąć „tylko do druku” przy „Sklepiku”.

**Contract**: Treść i miejsca są w [zapisy.md](zapisy.md). Najpierw sprawdź na świeżym `main`, czy numery są wolne.

### Success Criteria:

#### Automated Verification:

- Testy są zielone, w tym zasady gry, wymiary planszy, słowniki i listy kart: `npm test`
- Lint, zależności, typy i build są zielone: `npm run lint`, `npm run depcruise`, `npx astro check`, `npm run build`
- E2E gry są zielone na czterech projektach Chromium z wolnym `E2E_PORT`: `npx playwright test shop-on-screen.spec shop-on-screen-layout` (samo `shop-on-screen` pasuje też do nazwy folderu worktree i uruchamia wszystkie testy)
- Regresja jest zielona na czterech projektach Chromium: `npx playwright test shop.spec play-speaker catalog how-it-works phone-layout translated-phone clock-on-screen shadows-on-screen coding-on-screen english-play`
- Testy wykrywają zepsutą grę: po podmianie `answerOf` na `pileOrder` i po zwężeniu ramki do 48 są czerwone, a po cofnięciu zielone

#### Manual Verification:

- Poziomy 1 i 4 na telefonie w pionie i w poziomie oraz na tablecie wyglądają jak makieta: w pionie metka pod towarem, w poziomie obok
- Użytkowniczka akceptuje teksty po polsku i angielsku
- `/10x-impl-review` fazy 1 jest zapisany w `reviews/`, a trafne uwagi poprawione przed PR

**Implementation Note**: Po zielonych testach zatrzymaj się na potwierdzenie użytkowniczki. Faza 2 to osobna sesja.

---

## Phase 2: Próba i mutacje

### Overview

Gra jest sprawdzona na prawdziwym telefonie i z dzieckiem, a testy jej logiki mutacjami.

### Changes Required:

#### 1. Mutacje

**File**: `stryker/on-screen-shop.config.json`, `package.json`, `context/changes/shop-on-screen/reviews/stryker-results.md`, `context/foundation/test-plan.md` (§5a), `AGENTS.md`

**Intent**: Wąski zakres na `src/lib/shop/play.ts` i `src/lib/shop/play-board.ts`. Wspólne zasady kreski mają już swój zakres `on-screen-clock`.

**Contract**: Skrypt `mutate:on-screen-shop`. Ocalałe mutanty przejrzane pojedynczo; nowy test tylko dla błędu, który zobaczy dziecko albo rodzic.

#### 2. Próba

**File**: `context/changes/shop-on-screen/change.md`, `context/foundation/prd.md` (Open Questions 34)

**Intent**: Zapisać, czy monety Poziomów 3–4 da się odczytać na telefonie, czy dziecko trafia w pola i czy liczy, zamiast zamieniać bordowe kreski.

**Contract**: Część pytania 34 o ekranie jest zamknięta albo opisana; część o wydruku zostaje przy S-82. Jeśli monety są za małe, zmieniają się tylko wymiary w `play-board.ts`.

### Success Criteria:

#### Automated Verification:

- Mutacje się kończą, a wynik jest w `reviews/stryker-results.md`: `npm run mutate:on-screen-shop`
- Po zmianach fazy 2 testy i lint są zielone: `npm test`, `npm run lint`

#### Manual Verification:

- Na iPhonie w Safari i na Androidzie w Chrome gra działa w pionie i w poziomie bez przewijania, a ceny i monety Poziomu 4 są czytelne
- Dziecko rozwiązało na stagingu kartę na swoim poziomie, a wnioski są w `change.md`
- `/10x-impl-review` fazy 2 jest zapisany w `reviews/`, a trafne uwagi poprawione przed PR

---

## Testing Strategy

### Unit Tests:

- Dobre i złe pary na kartach z generatora, na każdym poziomie.
- Każda kupka mieści się w ramce, na każdym poziomie i w każdej walucie.

### Integration Tests:

- E2E przepływu, wyglądu i układu z fazy 1 oraz regresja „Zegara”, „Cieni”, katalogu i strony „Sklepiku”.

### Manual Testing Steps:

1. Poziom 1 bez kolorów: połącz wszystko, zamień dwie kreski, sprawdź, popraw.
2. Poziom 4 na telefonie: przeczytaj każdą kupkę, zmaż gumką jedną z krzyżujących się kresek.
3. Włącz kolory i otwórz grę na tej samej karcie: zmieniają się tylko pieniądze.
4. Obróć telefon w trakcie gry: kreski zostają.
5. Wyjdź w trakcie: pojawia się „Gra trwa. Wyjść?”.

## Performance Considerations

Plansza ma najwyżej pięć towarów i 30 sztuk pieniędzy. Rysunki nie rysują się ponownie po stuknięciu, jak w „Cieniach”.

## Migration Notes

Brak. Ustawienia karty i zapisane profile się nie zmieniają.

## References

- Makieta: `makieta.tsx`, `makieta.mts` (robi `makieta.html`), porównania w `zrzuty/`
- Propozycje zapisów: `context/changes/shop-on-screen/zapisy.md`
- Wzory: `src/lib/clock/play.ts`, `src/components/ClockPlay.tsx`, `src/components/ShadowsPlayBoard.tsx`, `tests/e2e/clock-on-screen-layout.spec.ts`
- Wcześniejsze plany: `context/archive/2026-12-28-count-on-screen/plan.md`, `context/archive/2026-12-14-clock-connect-on-screen/plan.md`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Gra

#### Automated

- [x] 1.1 Testy są zielone, w tym zasady gry, wymiary planszy, słowniki i listy kart: `npm test` — 1ad8f295
- [x] 1.2 Lint, zależności, typy i build są zielone: `npm run lint`, `npm run depcruise`, `npx astro check`, `npm run build` — 1ad8f295
- [x] 1.3 E2E gry są zielone na czterech projektach Chromium z wolnym `E2E_PORT`: `npx playwright test shop-on-screen` — 1ad8f295
- [x] 1.4 Regresja jest zielona na czterech projektach Chromium: `npx playwright test shop.spec play-speaker catalog how-it-works phone-layout translated-phone clock-on-screen shadows-on-screen` — 1ad8f295
- [x] 1.5 Testy wykrywają zepsutą grę: po podmianie `answerOf` na `pileOrder` i po zwężeniu ramki do 48 są czerwone, a po cofnięciu zielone — 1ad8f295

#### Manual

- [ ] 1.6 Poziomy 1 i 4 na telefonie w pionie i w poziomie oraz na tablecie wyglądają jak makieta: w pionie metka pod towarem, w poziomie obok
- [x] 1.7 Użytkowniczka akceptuje teksty po polsku i angielsku — add9ef81
- [x] 1.8 `/10x-impl-review` fazy 1 jest zapisany w `reviews/`, a trafne uwagi poprawione przed PR — add9ef81

### Phase 2: Próba i mutacje

#### Automated

- [ ] 2.1 Mutacje się kończą, a wynik jest w `reviews/stryker-results.md`: `npm run mutate:on-screen-shop`
- [ ] 2.2 Po zmianach fazy 2 testy i lint są zielone: `npm test`, `npm run lint`

#### Manual

- [ ] 2.3 Na iPhonie w Safari i na Androidzie w Chrome gra działa w pionie i w poziomie bez przewijania, a ceny i monety Poziomu 4 są czytelne
- [ ] 2.4 Dziecko rozwiązało na stagingu kartę na swoim poziomie, a wnioski są w `change.md`
- [ ] 2.5 `/10x-impl-review` fazy 2 jest zapisany w `reviews/`, a trafne uwagi poprawione przed PR
