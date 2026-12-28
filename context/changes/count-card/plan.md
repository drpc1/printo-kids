# „Policz” (S-79) — plan implementacji

## Overview

Siedemnasta karta: „Policz” (`/count`, id `policz`). Dziecko liczy rozrzucone obrazki i pokazuje, ile ich jest: kropkami, zakreśloną albo wpisaną liczbą. Poziomy 1–2 to cztery rzędy po jednym rodzaju obrazka, Poziomy 3–4 to jedno pole z wymieszanymi rodzajami. Wejście: PRD US-54, US-55, FR-067, FR-068, Business Logic „Karta „Policz””, Open Questions 33, makieta `mockup.mts`, roadmapa S-79.

## Current State Analysis

Katalog ma szesnaście kart, a zasady „Policz” są w PRD, glosariuszu i roadmapie (PR 771). Kodu karty nie ma. Najbliższy wzór to „Od najmniejszego” (`src/lib/size-order/`, `SizeOrderGenerator.tsx`), ale powstał przed wersjami językowymi.

### Key Discoveries:

- **Układanie.** Losowe rozrzucanie z `mockup.mts` przy sumie 57 udaje się średnio w ok. 64% prób (`change.md`). Siatka, po której obrazki są potem losowo przesuwane, udała się 2000 razy na 2000 (po 500 na poziom), w ok. 8 ms CPU na Poziomie 4 (`placement-check.mts`). Obrazek ma inny, równie wysoki obok siebie (±0,5 mm) w 30% przypadków, a przy czysto losowym rozrzuceniu spodziewalibyśmy się ok. 27%, więc siatki nie widać. Reguły PRD się nie zmieniają.
- **Teksty.** Języki rejestru to pl, en, de, es (`src/i18n/languages.ts`); de i es nie są na produkcji. Zaproponowane niżej polecenia mieszczą się w dymku każdej postaci w 6,2 mm; bez postaci część łamie się na dwie linie (`instructions-check.mts`).
- **Polecenie ma jedno źródło.** `src/lib/sheet/card-instructions.ts` (`allInstructions`) zasila `speech.test.ts` (dymek) i `plain-instruction-cards.test.ts` (bez postaci, lista `TWO_LINES` na język).
- **Rejestry typowane po karcie** wymuszają wpis: `cards.ts`, `card-engines.ts` (i `INVENTORY` w `card-engines.test.ts`), `card-levels.ts`, `card-settings.ts`, `card-summary.ts`.
- **Zmiana ustawienia** układa nową kartę tylko, gdy zmienia się `spec.contentKey` (`src/lib/sheet-state.ts`, `applySettings`).
- **Ikony:** 60 w sześciu kategoriach (`src/lib/odd-one-out/icons.ts`). `iconBounds` leży w `src/lib/size-order/layout.ts`; `IconPicture` z kolorami w `src/components/OddOneOutPicture.tsx`.
- **Lista wyboru na pasku:** `ClockModeChoice.tsx` to cienka nakładka na `LevelChoice`; tak samo powstanie „Odpowiedź”.
- **Miniatury** są per język (`outputFile(language, id)` w `scripts/build-thumbnails.mjs`).

## Desired End State

Rodzic otwiera z katalogu „Policz”, wybiera poziom, na Poziomach 1–2 „Odpowiedź”, ewentualnie „Kolory”, klika Generuj i drukuje jedną stronę A4. Zmiana poziomu przy pokazanej karcie układa nową; zmiana „Odpowiedzi” albo kolorów zostawia te same obrazki w tych samych miejscach. Profil pamięta trzy ustawienia, katalog pokazuje plakietkę i miniaturę, „Jak to działa” opisuje kartę, wszystko w każdym języku rejestru.

## What We're NOT Doing

- „Więcej / mniej”, układ kostki, liczenie powyżej 20, liczenie różnych rysunków jednej rzeczy, nazwy rzeczy w poleceniu, „Odpowiedź” na Poziomach 3–4, kategorie, „Pokaż rozwiązanie”.
- Wersja na ekranie (bez `onScreen`, bez tekstów `speech.*`).
- Issue na GitHubie dla S-79 i zmiany w issue 722 (decyzja użytkowniczki 2026-12-27).
- Zmiany reguł w PRD i glosariuszu (są już na `main`).
- Arkusz przeglądu tłumaczeń (`scripts/translation-review.mjs` i pliki S-72…S-77); nowe teksty de i es trafią do przeglądu w tamtych slice'ach.
- Stryker na nowym module, ocena wpisu dziecka.

## Implementation Approach

Trzy fazy (zatwierdzone 2026-12-27), każda z kodem na osobnej gałęzi z `origin/main`, z PR do `main` i `/10x-impl-review` przed PR. Faza 1 to logika bez UI i bez rejestracji w katalogu, faza 2 strona, rejestry i języki, faza 3 wydruk po scaleniu.

Nazwy: `policz`, `/count`, `src/lib/count/`, `CountCard`, `CountGroup`, `CountSettings { level: CountLevelId; answerMode: CountAnswerMode; colors: boolean }`, `CountLevelId = "poziom1" | "poziom2" | "poziom3" | "poziom4"`, `CountAnswerMode = "kropki" | "zakresl" | "wpisz"`, `CountGenerator`, `CountSheet`, `CountAnswerChoice`.

Model karty: `CountCard { levelId, groups: CountGroup[] }`, `CountGroup { iconId, count, spots: { x, y }[], choices: [n, n, n] | null }`. `spots` to lewe górne rogi obrysów w mm względem pola: na Poziomach 1–2 pola rzędu, na 3–4 wspólnego pola. Kolejność grup to kolejność rzędów albo odpowiedzi. `choices` są zawsze na Poziomach 1–2 (niezależnie od „Odpowiedzi”), `null` na 3–4.

## Critical Implementation Details

- **Geometria nie zależy od postaci.** Pole zadania zaczyna się na tej samej wysokości z postacią i bez niej (`10 + SPEECH_BAND.characterSize + 8` mm), więc „Brak” i zmiana postaci nie przesuwają obrazków, a `spots` zostają legalne.
- **Układanie.** Start: losowe komórki siatki o boku `obrazek + odstęp` (zawsze legalny, komórek jest więcej niż obrazków na każdym poziomie). Potem 200 przebiegów: każdy obrazek próbuje małego przesunięcia, co czwarty raz skoku w dowolne miejsce; ruch przechodzi tylko, gdy obrys zostaje w polu i trzyma odstęp. Sam start wygląda jak tabela, więc liczby przebiegów nie wolno obciąć do zera.
- **Obrys.** `iconBounds` nie dolicza połowy grubości figury `line` ani obrotu `rect`; najmniejszy odstęp 3 mm to pokrywa, a przy zmianie odstępu trzeba to sprawdzić ponownie.

## Phase 1: Logika karty

### Overview

Moduł `src/lib/count/` bez UI, silnika i wpisu w `cards.ts`, plus podgląd do akceptacji.

### Changes Required:

#### 1. Obrys ikony

**File**: `src/lib/odd-one-out/icon-bounds.ts`, `src/lib/size-order/layout.ts`

**Intent**: Przenieść `iconBounds` (z pomocniczymi funkcjami ścieżki) obok ikon, żeby nowa karta nie zależała od modułu innej karty.

**Contract**: ta sama sygnatura i wyniki; `size-order/layout.ts` ją reeksportuje, więc pozostałe importy i testy zostają bez zmian.

#### 2. Poziomy i stałe druku

**File**: `src/lib/count/levels.ts`, `src/lib/count/sheet.ts`

**Intent**: Jedno miejsce na tabelę poziomów, „Odpowiedzi” i wymiary, wspólne dla generatora, arkusza, miniatury i testów.

**Contract**: poziom: `id`, `name`, `descriptionKey`, `mixed`, `kinds` (4 / 4 / 4 / 3), `min`, `max` (2–5, 6–10, 4–10, 11–20), `iconMm` (21 / 14 / 19 / 14), `gapMm` (4 / 3 / 3,5 / 3,5), pole (98, 118, 180 × …) i pole kropek (70 × 40, 62 × 42); domyślne `poziom1` i `kropki`. `COUNT_ANSWER_MODES` (`id`, `labelKey`, `descriptionKey`, `instructionKey`). `COUNT_SHEET` z wymiarami z `mockup.mts`: strona, `inset`, ramki (32 × 28, 62 × 28, 28 × 26), rozstaw i wysokość liczb, pas odpowiedzi 52 mm i ikona 19 mm pod polem, linia przerywana, klucz i rozmiar polecenia bez postaci. Nowe klucze `levels.policz.*` i `sheet.policz.*` / `card-page` dla „Odpowiedzi” muszą istnieć we wszystkich słownikach od tej fazy (typy kluczy i `messages.test.ts`); teksty z tabeli w fazie 2, punkt 4.

#### 3. Karta, reguły, generator, układanie

**File**: `src/lib/count/card.ts`, `src/lib/count/placement.ts`, `src/lib/count/generate.ts`

**Intent**: Karta z jedną odpowiedzią z konstrukcji; każda reguła PRD ma kod problemu; układanie nigdy nie przegrywa losowaniem.

**Contract**: `countCardProblems(card, level)` zwraca kody: `settings-mismatch`, `wrong-group-count`, `count-out-of-range`, `duplicate-count`, `unknown-icon`, `duplicate-icon`, `duplicate-category` (poziomy wymieszane), `wrong-spot-count`, `outside-field`, `too-close`, `choices-missing` (Poziomy 1–2), `choices-unexpected` (3–4), `choices-invalid` (nie trzy kolejne rosnąco z zakresu 1…`max`), `choices-without-answer`, `choices-same-place` (dobra liczba w każdym rzędzie na tym samym miejscu). „Identyczne” wynika z modelu (grupa ma jedno `iconId` i jedną wielkość). `placeSpots(random, sizes, field, gap)` jak w „Critical Implementation Details”. `generateCountCard(random, level, previousKey)`: liczby bez powtórzeń z zakresu, ikony bez powtórzeń (na 3–4 z różnych kategorii), przy rzędach każdy układa się osobno.

#### 4. Układ A4

**File**: `src/lib/count/layout.ts`, `package.json`

**Intent**: Jeden układ w mm dla strony, miniatury, podglądu i testów.

**Contract**: `layoutCountSheet(card, answerMode)` zwraca obrazki (prostokąty w mm na stronie), linie rzędów, ramki i liczby; obrazki nie zależą od `answerMode`. `countCardKey(card)` w `card.ts` z ikon, liczb i pozycji. Nowe testy do skryptu `test`. Silnik wchodzi w fazie 2, bo `CardKindId` powstaje z `CARD_KINDS`.

#### 5. Podgląd

**File**: `context/changes/count-card/preview.mts`

**Intent**: Użytkowniczka ocenia kartę z prawdziwego generatora przed budową strony.

**Contract**: osiem arkuszy jak w makiecie (Poziomy 1–2 × trzy „Odpowiedzi”, Poziomy 3–4) i arkusz Poziomu 4 z największymi liczbami (20, 19, 18), w PNG i PDF 1:1.

### Success Criteria:

#### Automated Verification:

- Testy przechodzą, w tym reguły i układ na wielu ziarnach: `npm test`
- Lint, zależności, typy, build: `npm run lint`, `npm run depcruise`, `npx astro check`, `npm run build`

#### Manual Verification:

- Użytkowniczka akceptuje podgląd z `preview.mts`, w tym rozrzucenie na Poziomie 4
- `/10x-impl-review` przed PR fazy

**Implementation Note**: po tej fazie zatrzymać się na potwierdzenie przed fazą 2.

---

## Phase 2: Strona, katalog, profil i języki

### Overview

Rejestracja karty, `/count`, arkusz, miniatury, teksty i testy przeglądarkowe.

### Changes Required:

#### 1. Silnik, ustawienia i rejestry

**File**: `src/lib/count/engine.ts`, `.dependency-cruiser.cjs`, `src/lib/card-settings.ts`, `src/lib/cards.ts`, `src/lib/card-engines.ts`, `src/lib/card-levels.ts`, `src/lib/card-summary.ts` (i ich testy)

**Intent**: Karta w katalogu, trzy ustawienia w profilu i ostatnich parametrach, podsumowanie profilu.

**Contract**: `countSpec` i `countEngine` jak w `size-order/engine.ts`: `contentKey` zależy tylko od `level`, `keyOf` to `countCardKey`, `knownBad` co najmniej: dwa obrazki za blisko, powtórzona liczba, powtórzona ikona, zakreślanie bez dobrej liczby. Do reguły `cards-only-through-engines` dopisać `count`. `CountSettings` z domyślnymi `poziom1` / `kropki` / bez kolorów; nieznane wartości wracają do domyślnych jak w „Zegarze”. „Odpowiedź” zapisana zostaje nietknięta przy Poziomach 3–4. Wpis `CARD_KINDS`: `href: "/count"`, `skills: ["liczby"]`, bez `onScreen`, w kolejności polskich tytułów. `INVENTORY`: treść to poziomy, dekoracja to „Odpowiedź” i kolory. Podsumowanie: plakietka poziomu; dopiski: nazwa „Odpowiedzi” (tylko Poziomy 1–2, także domyślna) i „kolory”, gdy włączone.

#### 2. Strona i arkusz

**File**: `src/pages/count.astro`, `src/components/CountGenerator.tsx`, `CountSheet.tsx`, `CountAnswerChoice.tsx`, `OddOneOutPicture.tsx` (eksport `IconPicture`)

**Intent**: Strona na `CardPage` i `useCardPage` z paskiem Postać · Poziom · Odpowiedź · Kolory.

**Contract**: `/count` działa też pod `/pl/`, `/en/`, `/de/`, `/es/` jak pozostałe strony. Zmiana poziomu: `remember` + `applySettings`; „Odpowiedź” i kolory: tylko `remember`. „Odpowiedź” jest na pasku tylko na Poziomach 1–2. Polecenie zależy od „Odpowiedzi”, a na 3–4 jest stałe; przy poleceniu `CharacterInstruction`. SVG A4 bez własnego `@page`, tekst z jawnym przesunięciem linii bazowej. Kolory przez `IconPicture` i tokeny, bez hexów; obrys ikony przelicza się na środek kwadratu 100 × 100, którego chce `IconPicture`. Bez „Pokaż rozwiązanie”.

#### 3. Polecenia bez postaci

**File**: `src/lib/sheet/card-instructions.ts`, `src/lib/plain-instruction-cards.test.ts`

**Intent**: Testy dymka i marginesów obejmują wszystkie cztery polecenia w każdym języku.

**Contract**: `countPlainInstruction` z wariantami `kropki`, `zakresl`, `wpisz` i `wymieszane`; `TWO_LINES`: pl `wymieszane`; en i es `kropki`, `wymieszane`; de `zakresl`, `wymieszane` (wynik `instructions-check.mts`).

#### 4. Teksty

**File**: `src/i18n/messages/<język>/` (`catalog`, `pages`, `levels`, `sheet`, `card-page`) dla każdego języka rejestru

**Intent**: Karta po polsku, angielsku, niemiecku i hiszpańsku; jeśli do tego czasu rejestr dostanie portugalski albo francuski, także w nich (z własnymi poleceniami sprawdzonymi tymi samymi testami). Pliki są wspólne z równoległymi pracami językowymi, więc tylko dopisywać nowe klucze.

**Contract**: polski z PRD dosłownie (tytuł „Policz”, opisy poziomów i „Odpowiedzi”, polecenia). Pozostałe, startowe:

| Tekst             | en                                                     | de                                                  | es                                                    |
| ----------------- | ------------------------------------------------------ | --------------------------------------------------- | ----------------------------------------------------- |
| Tytuł             | Counting                                               | Zählen                                              | Contar                                                |
| „Odpowiedź”       | Answer                                                 | Antwort                                             | Respuesta                                             |
| Narysuj kropki    | Draw dots                                              | Punkte malen                                        | Dibujar puntos                                        |
| Zakreśl liczbę    | Circle the number                                      | Zahl einkreisen                                     | Rodear el número                                      |
| Wpisz liczbę      | Write the number                                       | Zahl schreiben                                      | Escribir el número                                    |
| Polecenie kropki  | Count the pictures. Draw the same number of dots.      | Zähle die Bilder. Male genauso viele Punkte.        | Cuenta los dibujos. Dibuja el mismo número de puntos. |
| Polecenie zakreśl | Count the pictures. Circle how many there are.         | Zähle die Bilder. Kreise die richtige Zahl ein.     | Cuenta los dibujos. Rodea cuántos hay.                |
| Polecenie wpisz   | Count the pictures. Write how many there are.          | Zähle die Bilder. Schreibe die Anzahl auf.          | Cuenta los dibujos. Escribe cuántos hay.              |
| Wymieszane        | Count the matching pictures. Write how many there are. | Zähle die gleichen Bilder. Schreibe die Anzahl auf. | Cuenta los dibujos iguales. Escribe cuántos hay.      |

Opis karty (`card.policz.description`, US-05) mówi, co dziecko robi, co jest na kartce i co zmieniają poziom, „Odpowiedź” i kolory; zdanie pod nagłówkiem strony jest wspólne dla wszystkich kart (`page.cardDescription` z tytułem karty), więc nie ma własnego klucza. Angielski jest na produkcji, więc użytkowniczka czyta teksty en przed PR.

#### 5. Miniatura i testy

**File**: `scripts/build-thumbnails.mjs`, `public/thumbnails/<język>/policz.svg`, `src/lib/cards.test.ts`, `src/lib/sheet/print-contract.test.ts`, `tests/e2e/count.spec.ts` i istniejące specy

**Intent**: Miniatura z prawdziwego generatora (Poziom 1, „Narysuj kropki”, bez kolorów, stałe ziarno) i pokrycie przepływu rodzica.

**Contract**: aktualizacje: lista „Liczby” w `cards.test.ts` dostaje „Policz”; liczby kart w `profile-summary.spec.ts` (16 → 17, 15 → 16); wpis w `print-contract.test.ts`; „Policz” w `character-speaks`, `phone-layout`, `phone-settings-rows`, `card-settings`, `english-cards`, `english-print`, `translated-phone` tam, gdzie te specy wyliczają karty. Nowy `count.spec.ts`: generowanie na czterech poziomach, „Odpowiedź” i kolory zostawiają te same obrazki w tych samych miejscach, poziom układa nowe, „Odpowiedź” znika na 3–4 i wraca na 1–2, zapamiętanie po odświeżeniu, na telefonie Generuj i Drukuj się nie zasłaniają.

### Success Criteria:

#### Automated Verification:

- Testy jednostkowe: `npm test`
- Lint, zależności, typy, build: `npm run lint`, `npm run depcruise`, `npx astro check`, `npm run build`
- E2E na czterech projektach Chromium z własnym portem: `E2E_PORT=4399 npx playwright test --project=chromium --project=phone-360 --project=pixel-7 --project=tablet-768`
- Smoke na zbudowanym podglądzie: `BASE_URL=http://localhost:4399 npm run smoke`

#### Manual Verification:

- Użytkowniczka sprawdza cztery poziomy, trzy „Odpowiedzi”, kolory i podgląd wydruku (jedna strona A4), z postacią i z „Brak”
- Miniatura, plakietka, podsumowanie w oknie profilu i opis w „Jak to działa” są poprawne
- Teksty angielskie zaakceptowane; de i es sprawdzone wzrokowo na karcie (układ, łamanie)
- `/10x-impl-review` przed PR fazy

---

## Phase 3: Wydruk próbny

### Overview

Po scaleniu, nie blokuje wydania: wydruk 1:1 i próba z dzieckiem (PRD Open Questions 33).

### Changes Required:

#### 1. Poprawki wartości (tylko jeśli wydruk ich wymaga)

**File**: `src/lib/count/levels.ts`, `src/lib/count/sheet.ts`, `context/foundation/prd.md`, `context/foundation/roadmap.md`

**Intent**: Dopasować liczby, wielkość obrazków albo pola odpowiedzi; commit mówi, co wymusiło zmianę.

**Contract**: PRD Business Logic i Open Questions 33 zgodne z kodem.

### Success Criteria:

#### Automated Verification:

- Po ewentualnej poprawce: `npm test` i `npm run build`

#### Manual Verification:

- Wydruk na A4 w skali 1:1 jest jedną stroną w Safari, Chrome iOS i Brave iOS
- Próba z dzieckiem według pytań z Open Questions 33 (kropki bez liczenia, zgadywanie przy zakreślaniu, obrazek nad polem odpowiedzi, 20 obrazków)
- Open Questions 33 zamknięte albo opisane, co zostaje otwarte

---

## Testing Strategy

### Unit Tests:

- Na wielu ziarnach dla każdego poziomu: niezależne od `countCardProblems` sprawdzenie odstępów, pola, marginesu 10 mm, liczb, ikon i trzech liczb do zakreślenia.
- Najgorszy przypadek układania: same kwadratowe obrazki i największe liczby (Poziom 4: 20 + 19 + 18).
- Po jednej karcie na każdy kod problemu.
- `contentKey` nie zależy od „Odpowiedzi” ani kolorów; `layoutCountSheet` daje te same obrazki dla trzech „Odpowiedzi”.
- Ustawienia: nieznane wartości, zapamiętana „Odpowiedź” przy Poziomie 3.

### Integration Tests:

- `count.spec.ts` i aktualizacje z fazy 2.

### Manual Testing Steps:

1. Wygenerować cztery poziomy; policzyć obrazki i porównać z trzema liczbami.
2. Przy pokazanej karcie przełączyć „Odpowiedź” i kolory: obrazki stoją w miejscu.
3. Wydrukować Poziom 4 i sprawdzić, czy czarne sylwetki 14 mm są rozróżnialne.

## Performance Considerations

Układanie to stała liczba przebiegów: ok. 8 ms CPU na Poziomie 4 (57 obrazków), daleko od granicy 5 s.

## Migration Notes

Brak: `cards.policz` w zapisanych profilach dostaje wartości domyślne przez `parseStoredCards`.

## References

- `context/changes/count-card/change.md`, `frame.md`, `mockup.mts`, `placement-check.mts`, `instructions-check.mts`
- Wzór: `context/archive/2026-11-18-size-order-card/plan.md`, `src/lib/size-order/engine.ts`, `src/components/SizeOrderGenerator.tsx`, `ClockModeChoice.tsx`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: Logika karty

#### Automated

- [x] 1.1 Testy przechodzą, w tym reguły i układ na wielu ziarnach: `npm test` — cb488d96
- [x] 1.2 Lint, zależności, typy, build: `npm run lint`, `npm run depcruise`, `npx astro check`, `npm run build` — cb488d96

#### Manual

- [x] 1.3 Użytkowniczka akceptuje podgląd z `preview.mts`, w tym rozrzucenie na Poziomie 4 — cb488d96
- [x] 1.4 `/10x-impl-review` przed PR fazy — cb488d96

### Phase 2: Strona, katalog, profil i języki

#### Automated

- [x] 2.1 Testy jednostkowe: `npm test` — 768fa603
- [x] 2.2 Lint, zależności, typy, build: `npm run lint`, `npm run depcruise`, `npx astro check`, `npm run build` — 768fa603
- [x] 2.3 E2E na czterech projektach Chromium z własnym portem: `E2E_PORT=4399 npx playwright test --project=chromium --project=phone-360 --project=pixel-7 --project=tablet-768` — 768fa603
- [x] 2.4 Smoke na zbudowanym podglądzie: `BASE_URL=http://localhost:4399 npm run smoke` — 768fa603

#### Manual

- [x] 2.5 Użytkowniczka sprawdza cztery poziomy, trzy „Odpowiedzi”, kolory i podgląd wydruku (jedna strona A4), z postacią i z „Brak” — 768fa603
- [x] 2.6 Miniatura, plakietka, podsumowanie w oknie profilu i opis w „Jak to działa” są poprawne — 768fa603
- [x] 2.7 Teksty angielskie zaakceptowane; de i es sprawdzone wzrokowo na karcie (układ, łamanie) — 768fa603
- [x] 2.8 `/10x-impl-review` przed PR fazy — 768fa603

### Phase 3: Wydruk próbny

#### Automated

- [ ] 3.1 Po ewentualnej poprawce: `npm test` i `npm run build`

#### Manual

- [ ] 3.2 Wydruk na A4 w skali 1:1 jest jedną stroną w Safari, Chrome iOS i Brave iOS
- [ ] 3.3 Próba z dzieckiem według pytań z Open Questions 33
- [ ] 3.4 Open Questions 33 zamknięte albo opisane, co zostaje otwarte
